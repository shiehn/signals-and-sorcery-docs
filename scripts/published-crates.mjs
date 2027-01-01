// The "Published on crates.io" section of llms.txt, and the versions in agents.md, come from src/.vuepress/public/crates.json.
//
//   node scripts/published-crates.mjs --write      regenerate the section and the versions
//   node scripts/published-crates.mjs --check      fail if the section, or a component's `add` list, is not what crates.json gives (offline)
//   node scripts/published-crates.mjs --registry   fail if crates.json is not what crates.io serves
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PUBLIC = new URL('../src/.vuepress/public/', import.meta.url);
const HEADING = '## Published on crates.io\n';

export function section(data) {
  const lines = data.crates.map((c) => {
    const note = c.note ? ` (${c.note})` : '';
    return `- \`cargo add ${c.name}\`: ${c.version}. Repository: ${c.repository}${note}`;
  });
  return [
    HEADING,
    `Checked ${data.checked}. All versions start with 0, and a repository's main branch can be ahead of its crate. Components not listed here have no published crate. The same list as data: https://signalsandsorcery.com/crates.json`,
    '',
    ...lines,
    '',
    '',
  ].join('\n');
}

export function replaceSection(text, data) {
  const start = text.indexOf(HEADING);
  if (start < 0) throw new Error(`llms.txt has no "${HEADING.trim()}" heading`);
  const next = text.indexOf('\n## ', start + HEADING.length);
  return text.slice(0, start) + section(data) + (next < 0 ? '' : text.slice(next + 1));
}

/** `cargo add name@version` with the version that is published. A crate that is not published stays as it is: see versionProblems. */
export function replaceVersions(text, data) {
  const published = new Map(data.crates.map((c) => [c.name, c.version]));
  return text.replace(/cargo add ([a-z0-9-]+)@(\d+\.\d+\.\d+)/g, (line, name) => (published.has(name) ? `cargo add ${name}@${published.get(name)}` : line));
}

export function versionProblems(text, data) {
  const names = new Set(data.crates.map((c) => c.name));
  const missing = [...text.matchAll(/cargo add ([a-z0-9-]+)@/g)].map((m) => m[1]).filter((name) => !names.has(name));
  return [...new Set(missing)].map((name) => `agents.md: ${name} is not in crates.json`);
}

/** The path of a crate in the crates.io sparse index. */
export function indexPath(name) {
  const n = name.toLowerCase();
  if (n.length <= 2) return `${n.length}/${n}`;
  if (n.length === 3) return `3/${n[0]}/${n}`;
  return `${n.slice(0, 2)}/${n.slice(2, 4)}/${n}`;
}

/** The newest version of an index file that is not yanked. crates.io appends one line per publish. */
export function latest(index) {
  const live = index.trim().split('\n').map((l) => JSON.parse(l)).filter((v) => !v.yanked);
  return live.length ? live[live.length - 1].vers : null;
}

export async function registryProblems(data, lookup) {
  const problems = [];
  for (const c of data.crates) {
    const index = await lookup(indexPath(c.name));
    const found = index === null ? null : latest(index);
    if (found !== c.version) problems.push(`${c.name}: crates.json says ${c.version}, crates.io has ${found ?? 'nothing'}`);
  }
  return problems;
}

// A component's `add` list is shown as a `cargo add` line, so each name in it has to be a published crate.
export function addProblems(components, data) {
  const names = new Set(data.crates.map((c) => c.name));
  return components.flatMap((c) => (c.add ?? []).filter((n) => !names.has(n)).map((n) => `${c.name}: ${n} is not in crates.json`));
}

async function fetchIndex(path) {
  const response = await fetch(`https://index.crates.io/${path}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`crates.io index answered ${response.status} for ${path}`);
  return response.text();
}

async function main(mode) {
  const file = new URL('llms.txt', PUBLIC);
  const data = JSON.parse(readFileSync(new URL('crates.json', PUBLIC), 'utf8'));
  const text = readFileSync(file, 'utf8');
  const page = new URL('agents.md', PUBLIC);
  const agents = readFileSync(page, 'utf8');
  if (mode === '--write') {
    writeFileSync(file, replaceSection(text, data));
    return void writeFileSync(page, replaceVersions(agents, data));
  }
  let problems;
  if (mode === '--check') {
    // The site's own .js files are ES modules for the bundler only, so Node gets this one as a data URL.
    const source = readFileSync(new URL('../components-data.js', PUBLIC));
    const { COMPONENTS } = await import(`data:text/javascript;base64,${source.toString('base64')}`);
    problems = addProblems(COMPONENTS, data);
    problems.push(...versionProblems(agents, data));
    if (replaceVersions(agents, data) !== agents) problems.push('agents.md is stale: run node scripts/published-crates.mjs --write');
    if (replaceSection(text, data) !== text) problems.push('llms.txt is stale: run node scripts/published-crates.mjs --write');
  }
  else if (mode === '--registry') problems = await registryProblems(data, fetchIndex);
  else throw new Error('usage: published-crates.mjs --write|--check|--registry');
  problems.forEach((p) => console.error(p));
  if (problems.length) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv[2]);
