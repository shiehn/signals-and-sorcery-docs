// Is what the public documents say there? Every link, and every name of ours in Rust: `use` lines and paths such as
// `cantrips::Limiter`, in code blocks and in the text.
//
//   node scripts/public-docs.mjs                     this site: its pages, llms.txt and agents.md
//   node scripts/public-docs.mjs --repos <folder>    and README.md and AGENTS.md of the repositories cloned into <folder>
//   ... --no-links                                   names only
//
// Names are looked up in the crates as crates.io serves them, at the version in crates.json, because that is what
// `cargo add` gives a reader. The documents of the repositories are held against the newest source of all of them too.
// A crate that isn't published yet can only be looked up with --repos. A name passes when its crate has a public item
// called that. Whether the code compiles, or the item is where the path says, only a compiler knows.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SITE = 'https://signalsandsorcery.com';

/** The paths a `use` tree names: `a::{b, c::{d as e}}` gives a::b and a::c::d. */
export function useTree(text, before = []) {
  const parts = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i <= text.length; i++) {
    if (text[i] === '{') depth++;
    if (text[i] === '}') depth--;
    if (i === text.length || (text[i] === ',' && depth === 0)) {
      parts.push(text.slice(from, i).trim());
      from = i + 1;
    }
  }
  return parts.filter(Boolean).flatMap((part) => {
    const brace = part.indexOf('{');
    const head = (brace < 0 ? part.replace(/\s+as\s+\w+$/, '') : part.slice(0, brace)).split('::').map((s) => s.trim()).filter(Boolean);
    const path = [...before, ...head];
    return brace < 0 ? [path] : useTree(part.slice(brace + 1, part.lastIndexOf('}')), path);
  });
}

/** Every path in `text` that starts with one of our crates, as arrays of names, each once. */
export function rustPaths(text, crates) {
  const found = new Map();
  const add = (path) => {
    const names = path.filter((n) => n !== 'self' && n !== '*');
    if (crates.has(names[0]) && names.length > 1) found.set(names.join('::'), names);
  };
  const code = text.replace(/^(\s*)\/\/.*$/gm, '$1');
  for (const m of code.matchAll(/\buse\s+((?:::)?\w+\s*::[^;`]+);/g)) useTree(m[1]).forEach(add);
  const rest = code.replace(/\buse\s+(?:::)?\w+\s*::[^;`]+;/g, '');
  for (const m of rest.matchAll(/(?<![\w:./-])[a-z]\w*(?:::\w+)+/g)) add(m[0].split('::'));
  return [...found.values()];
}

/** The names a Rust source makes public, generously: also enum variants, methods and macros. */
export function publicNames(source) {
  const names = new Set();
  const code = source.replace(/\/\/.*$/gm, '');
  for (const m of code.matchAll(/\b(?:fn|struct|enum|trait|type|const(?!\s+(?:unsafe\s+|async\s+|extern\s+"C"\s+)*fn\b)|static|mod|union|macro_rules!)\s+(?:mut\s+)?(\w+)/g)) names.add(m[1]);
  for (const m of code.matchAll(/^\s*([A-Z]\w*)\s*(?:[,({=]|$)/gm)) names.add(m[1]);
  for (const m of code.matchAll(/\bpub\s+use\s+([^;]+);/g)) {
    for (const path of useTree(m[1])) names.add(path[path.length - 1]);
    for (const as of m[1].matchAll(/\bas\s+(\w+)/g)) names.add(as[1]);
  }
  return names;
}

/** The addresses a document links to, without what stands in code. */
export function links(text) {
  const prose = text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, 'code');
  const found = new Set();
  for (const m of prose.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) found.add(m[1]);
  for (const m of prose.matchAll(/\b(?:href|src)="([^"]+)"/g)) found.add(m[1]);
  for (const m of prose.matchAll(/(?<![("<\w])https?:\/\/[^\s<>()[\]"'`]+/g)) found.add(m[0].replace(/[.,;:]+$/, ''));
  return [...found].filter((l) => !/^(mailto:|tel:|data:|#)|\$\{|\{\{|localhost|127\.0\.0\.1|example\.(com|org)/.test(l));
}

/** The places in a page that a link with a # can name: its headings, as VuePress names them, and every id. */
export function anchors(text) {
  const prose = text.replace(/^(`{3,}|~{3,})[\s\S]*?^\1\s*$/gm, '');
  const found = new Set([...prose.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const seen = new Map();
  for (const [, heading] of prose.matchAll(/^#{1,6}\s+(.+?)\s*$/gm)) {
    const slug = /\{#([^}]+)\}/.exec(heading)?.[1] ?? heading.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, '')
      .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-').replace(/^-|-$/g, '').replace(/^(\d)/, '_$1').toLowerCase();
    const before = seen.get(slug) ?? 0;
    seen.set(slug, before + 1);
    found.add(before ? `${slug}-${before}` : slug);
  }
  return found;
}

/** Files under `dir` whose names match, without what is built or fetched. */
function files(dir, match, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (/^(\.git|\.cache|\.temp|node_modules|target|dist)$/.test(e.name)) continue;
    const path = join(dir, e.name);
    if (e.isDirectory()) files(path, match, out);
    else if (match.test(e.name)) out.push(path);
  }
  return out;
}

const libName = (dir, name) => {
  const toml = readFileSync(join(dir, 'Cargo.toml'), 'utf8');
  return (/\[lib\][^[]*?\bname\s*=\s*"([^"]+)"/.exec(toml)?.[1] ?? name).replaceAll('-', '_');
};
/** What a crate in `dir` offers, and the crates whose names it passes on with `pub use`. */
function offered(dir, label) {
  const source = files(dir, /\.rs$/).map((f) => readFileSync(f, 'utf8')).join('\n');
  return { label, names: publicNames(source), from: [...source.matchAll(/\bpub\s+use\s+(?:::)?(\w+)/g)].map((m) => m[1]) };
}

async function published(data, into) {
  const crates = new Map();
  await Promise.all(data.crates.map(async (c) => {
    const response = await fetch(`https://static.crates.io/crates/${c.name}/${c.name}-${c.version}.crate`);
    if (!response.ok) throw new Error(`crates.io has no ${c.name} ${c.version} (${response.status})`);
    const file = join(into, `${c.name}.tar.gz`);
    writeFileSync(file, Buffer.from(await response.arrayBuffer()));
    execFileSync('tar', ['-xzf', file, '-C', into]);
    const dir = join(into, `${c.name}-${c.version}`);
    crates.set(libName(dir, c.name), offered(dir, `${c.name} ${c.version}`));
  }));
  return crates;
}

function inRepository(dir) {
  const crates = new Map();
  for (const toml of files(dir, /^Cargo\.toml$/)) {
    const name = /^\[package\][^[]*?\bname\s*=\s*"([^"]+)"/m.exec(readFileSync(toml, 'utf8'))?.[1];
    const home = join(toml, '..');
    if (name && existsSync(join(home, 'src'))) crates.set(libName(home, name), offered(home, `${name} in its repository`));
  }
  return crates;
}

const has = (crates, crate, name, seen = new Set()) => {
  if (!crates.has(crate) || seen.has(crate)) return false;
  seen.add(crate);
  return crates.get(crate).names.has(name) || (crates.get(crate).from ?? []).some((other) => has(crates, other, name, seen));
};

/** What is wrong with the names in `text`. `crates` maps the name in code to { label, names, from }. */
export function nameProblems(text, crates) {
  return rustPaths(text, crates).flatMap((path) => {
    const crate = crates.get(path[0]);
    const unknown = path.slice(1).find((n) => !has(crates, path[0], n));
    return unknown ? [`${path.join('::')}: no public "${unknown}" in ${crate.label}`] : [];
  });
}

/** The file on this site that serves `path`, or null. */
function sitePage(path) {
  const clean = decodeURIComponent(path.split(/[?#]/)[0]);
  const at = [`src${clean}README.md`, `src${clean}index.md`, `src${clean.replace(/\.html$/, '')}.md`, `src/.vuepress/public${clean}`, `src${clean}`, `src${clean}/README.md`];
  return at.map((p) => join(ROOT, p)).find((p) => existsSync(p) && !p.endsWith('/')) ?? (existsSync(join(ROOT, `src/.vuepress/public${clean}index.html`)) ? clean : null);
}

async function answers(url) {
  // npmjs.com turns programs away. Its registry doesn't.
  url = url.replace('https://www.npmjs.com/package/', 'https://registry.npmjs.org/');
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, { headers: { 'user-agent': 'public-docs-check', accept: 'text/html,*/*' }, signal: AbortSignal.timeout(30000) });
      await response.body?.cancel();
      if (response.status === 429 || response.status >= 500) throw new Error(String(response.status));
      return response.status;
    } catch (error) {
      if (attempt === 2) return error.message;
      await new Promise((done) => setTimeout(done, 2000 * (attempt + 1)));
    }
  }
}

async function main(args) {
  const repos = args.includes('--repos') ? args[args.indexOf('--repos') + 1] : null;
  const data = JSON.parse(readFileSync(join(ROOT, 'src/.vuepress/public/crates.json'), 'utf8'));
  const temp = mkdtempSync(join(tmpdir(), 'public-docs-'));
  const problems = [];
  const outside = new Map();
  let names = 0;
  try {
    const crates = await published(data, temp);
    const clones = repos ? readdirSync(repos).filter((repo) => existsSync(join(repos, repo, '.git'))) : [];
    const newest = new Map(crates);
    for (const repo of clones) {
      for (const [name, crate] of inRepository(join(repos, repo))) {
        newest.set(name, { ...crate, names: new Set([...crate.names, ...(crates.get(name)?.names ?? [])]) });
        if (!crates.has(name)) crates.set(name, crate);
      }
    }
    const documents = [...files(join(ROOT, 'src'), /\.md$/), join(ROOT, 'src/.vuepress/public/llms.txt'), join(ROOT, 'src/.vuepress/public/agents.md')]
      .map((file) => ({ file, name: relative(ROOT, file), crates, site: true }));
    for (const repo of clones) {
      const dir = join(repos, repo);
      for (const file of files(dir, /^(README|AGENTS)\.md$/)) documents.push({ file, name: join(repo, relative(dir, file)), crates: newest });
    }
    const inComponents = anchors(files(join(ROOT, 'src/.vuepress/components'), /\.vue$/).map((file) => readFileSync(file, 'utf8')).join('\n'));
    for (const d of documents) {
      const text = readFileSync(d.file, 'utf8');
      names += rustPaths(text, d.crates).length;
      for (const p of nameProblems(text, d.crates)) problems.push(`${d.name}: ${p}`);
      if (args.includes('--no-links')) continue;
      if (d.site) {
        const inPage = [...text.replace(/```[\s\S]*?```/g, '').matchAll(/\]\((#[^)\s]+)\)/g)].map((m) => m[1]);
        for (const link of [...inPage, ...links(text)]) {
          const own = link.startsWith(SITE) ? link.slice(SITE.length) || '/' : link;
          const place = decodeURIComponent(own.split('#')[1] ?? '');
          if (!place || /^https?:/.test(own)) continue;
          const at = own.startsWith('#') ? d.file : own.startsWith('/') ? sitePage(own) : join(d.file, '..', own.split(/[?#]/)[0].replace(/\.html$/, '.md'));
          if (at?.endsWith('.md') && existsSync(at) && !inComponents.has(place) && !anchors(readFileSync(at, 'utf8')).has(place)) problems.push(`${d.name}: no place ${own}`);
        }
      }
      for (const link of links(text)) {
        const own = d.site && link.startsWith(SITE) ? link.slice(SITE.length) || '/' : link;
        if (/^https?:/.test(own)) outside.set(own.split('#')[0], [...(outside.get(own.split('#')[0]) ?? []), d.name]);
        else if (own.startsWith('/')) {
          if (d.site && !sitePage(own)) problems.push(`${d.name}: no page ${own}`);
        } else {
          const target = join(d.file, '..', decodeURIComponent(own.split(/[?#]/)[0]));
          if (!existsSync(target) && !(d.site && existsSync(target.replace(/\.html$/, '.md')))) problems.push(`${d.name}: no file ${own}`);
        }
      }
    }
    const queue = [...outside.keys()];
    await Promise.all(Array.from({ length: 8 }, async () => {
      for (let url = queue.shift(); url; url = queue.shift()) {
        const status = await answers(url);
        if (status !== 200) problems.push(`${[...new Set(outside.get(url))].join(', ')}: ${url} answers ${status}`);
      }
    }));
    console.log(`${documents.length} documents, ${names} names, ${outside.size} outside links, ${problems.length} problems`);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
  for (const p of problems.sort()) console.error(p);
  return problems.length ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(await main(process.argv.slice(2)));
