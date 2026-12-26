// The tutorial pages of the example apps, src/examples/<app>/tutorial/README.md, are made from the blueprints' own
// files at the commit named in example-tutorials.json. Nobody edits them by hand: change the blueprint, name its new
// commit there, and make them again.
//
//   node scripts/example-tutorials.mjs --write <clone of blueprints>   make the pages
//   node scripts/example-tutorials.mjs --check                         fail if a page is missing, was edited by hand,
//                                                                      or is of another commit (offline)
//   node scripts/example-tutorials.mjs --newer <clone of blueprints>   fail if a tutorial or formula has changed on
//                                                                      the clone's origin/main since that commit
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url);
const pageOf = (app) => new URL(`src/examples/${app.page}/tutorial/README.md`, ROOT);
const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16);

// Runs `change` on each piece of Markdown that is no code.
export function outsideCode(text, change) {
  return text.split(/(^```[\s\S]*?^```$|`[^`\n]+`)/m).map((piece, n) => (n % 2 ? piece : change(piece))).join('');
}

// Links within the repository lead to the file at that commit, so that a quoted line is there when somebody looks.
export function linksOut(text, { repository, commit }, folder) {
  return text.replace(/(\]\()([^)\s]+)(\))/g, (all, open, to, close) => {
    if (/^([a-z]+:|#)/.test(to)) return all;
    const [path, anchor] = to.split('#');
    const full = posix.join(folder, path);
    if (full.startsWith('..')) throw new Error(`${folder}: the link ${to} leaves the repository`);
    const kind = path.endsWith('/') || !posix.extname(path) ? 'tree' : 'blob';
    return `${open}${repository}/${kind}/${commit}/${full.replace(/\/$/, '')}${anchor ? `#${anchor}` : ''}${close}`;
  });
}

// A table wider than a phone moves sideways by itself, and not the whole page.
// `relative`: the links carry a hidden label with a place of its own, which would stick out otherwise.
export function tablesFit(text) {
  return text.replace(/^\|[^\n]*(?:\n\|[^\n]*)*/gm, (table) => `<div style="position: relative; overflow-x: auto">\n\n${table}\n\n</div>`);
}

// The README's section "The formula", without its heading.
export function formula(readme, folder) {
  const [, rest] = readme.split('\n## The formula\n');
  if (rest === undefined) throw new Error(`${folder}/README.md has no section "The formula"`);
  return rest.split('\n## ')[0].trim();
}

export function page(app, next, source, { tutorial, readme }) {
  const [heading, ...rest] = tutorial.replaceAll('\r\n', '\n').trim().split('\n');
  if (!heading.startsWith('# ')) throw new Error(`${app.folder}/TUTORIAL.md does not begin with its title`);
  const title = heading.slice(2);
  const { repository, commit } = source;
  const play = `/examples/${app.page}/`;
  const actions = (...buttons) => `<div class="music-actions">${buttons.map(([to, words], n) => `<a class="music-button ${n ? 'secondary' : 'primary'}" href="${to}">${words}</a>`).join('')}</div>`;
  const cloneDir = app.folder.startsWith("next/") ? "blueprints/next" : "blueprints";
  const made = `---
title: ${JSON.stringify(title)}
description: ${JSON.stringify(`${title}, with Rust components you can use in your own app. Play the finished ${app.name} in the browser and read its code.`)}
editLink: false
---

# ${title}

<a href="${play}"><img src="${play}${app.page}.jpg" width="1200" height="630" style="height:auto" alt="The finished ${app.name}"></a>

This is what you will have at the end.

${actions([play, 'Play it'], [`${repository}/tree/${commit}/${app.folder}`, 'Read its code'])}

To run the commands below, install [Rust](https://rustup.rs) and get the code:

\`\`\`sh
git clone ${repository}.git
cd ${cloneDir}
\`\`\`

${outsideCode(tablesFit(rest.join('\n').trim()), (text) => linksOut(text, source, app.folder))}

## The formula

${outsideCode(tablesFit(formula(readme.replaceAll('\r\n', '\n'), app.folder)), (text) => linksOut(text, source, app.folder))}

## The next one

${actions([`/examples/${next.page}/tutorial/`, `Build the ${next.name}`], ['/examples/', 'All example apps'])}
`;
  return `${made}\n<!-- Made by scripts/example-tutorials.mjs from ${app.folder} at ${commit}. Do not edit: ${hash(made)} -->\n`;
}

// What is wrong with a page that is there, or nothing.
export function problem(text, { commit }) {
  const [, made, from, sum] = text.match(/^([\s\S]*)\n<!-- Made by \S+ from \S+ at (\w+)\. Do not edit: (\w+) -->\n$/) ?? [];
  if (!made) return 'has no line that says what it was made from';
  if (from !== commit) return `is of ${from.slice(0, 8)}, and example-tutorials.json names ${commit.slice(0, 8)}`;
  if (hash(made) !== sum) return 'was edited by hand';
  return undefined;
}

const show = (clone, commit, file) => execFileSync('git', ['-C', clone, 'show', `${commit}:${file}`], { encoding: 'utf8', maxBuffer: 1 << 26 });

function main([mode, clone]) {
  const source = JSON.parse(readFileSync(new URL('scripts/example-tutorials.json', ROOT), 'utf8'));
  const { apps, commit } = source;
  const make = (app, at) => page(app, apps[(apps.indexOf(app) + 1) % apps.length], { ...source, commit: at },
    { tutorial: show(clone, at, `${app.folder}/TUTORIAL.md`), readme: show(clone, at, `${app.folder}/README.md`) });
  const wrong = [];
  if (mode === '--write' && clone) {
    for (const app of apps) {
      mkdirSync(new URL('.', pageOf(app)), { recursive: true });
      const made = make(app, commit);
      for (const [, path] of made.matchAll(new RegExp(`/(?:blob|tree)/${commit}/([^)#"]+)`, 'g'))) {
        try {
          execFileSync('git', ['-C', clone, 'cat-file', '-e', `${commit}:${path}`], { stdio: 'ignore' });
        } catch {
          wrong.push(`${app.folder}: a link leads to ${path}, which is not there`);
        }
      }
      writeFileSync(pageOf(app), made);
      console.log(fileURLToPath(pageOf(app)));
    }
  } else if (mode === '--check') {
    for (const app of apps) {
      const why = existsSync(pageOf(app)) ? problem(readFileSync(pageOf(app), 'utf8'), source) : 'is missing';
      if (why) wrong.push(`/examples/${app.page}/tutorial/ ${why}`);
    }
    for (const { name } of readdirSync(new URL('src/examples/', ROOT), { withFileTypes: true }).filter((one) => one.isDirectory())) {
      if (!apps.some((app) => app.page === name)) wrong.push(`/examples/${name}/ is not in example-tutorials.json`);
    }
  } else if (mode === '--newer' && clone) {
    const now = execFileSync('git', ['-C', clone, 'rev-parse', 'origin/main'], { encoding: 'utf8' }).trim();
    // Without the commit in the links, only what a reader reads is compared.
    const words = (app, at) => make(app, at).split('\n<!-- Made by')[0].replaceAll(at, '');
    for (const app of apps) if (words(app, commit) !== words(app, now)) wrong.push(`/examples/${app.page}/tutorial/ is older than ${app.folder} at ${now}`);
  } else {
    wrong.push('node scripts/example-tutorials.mjs --write <clone> | --check | --newer <clone>');
  }
  for (const line of wrong) console.error(line);
  process.exitCode = wrong.length ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
