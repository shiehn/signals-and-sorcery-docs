import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addProblems, indexPath, latest, registryProblems, replaceSection, replaceVersions, versionProblems } from './published-crates.mjs';

const crate = (name, version) => ({ name, version, repository: 'https://example.com/r' });
const data = { checked: '2026-01-01', crates: [crate('demo', '0.2.0')] };

test('only its own section changes, and writing twice changes nothing', () => {
  const text = 'before\n\n## Published on crates.io\n\nold\n\n## After\n\nkept\n';
  const once = replaceSection(text, data);
  assert.match(once, /cargo add demo`: 0\.2\.0/);
  assert.doesNotMatch(once, /old/);
  assert.ok(once.startsWith('before\n\n## Published') && once.endsWith('\n\n## After\n\nkept\n'));
  assert.equal(replaceSection(once, data), once);
});

test('a missing heading is an error', () => assert.throws(() => replaceSection('nothing', data)));

test('index paths follow the sparse index layout', () => {
  assert.deepEqual(['ab', 'abc', 'Orrery-time'].map(indexPath), ['2/ab', '3/a/abc', 'or/re/orrery-time']);
});

test('a component may only name published crates to add', () => {
  assert.deepEqual(addProblems([{ name: 'A', add: ['demo'] }, { name: 'B', add: ['demo', 'later'] }, { name: 'C' }], data), ['B: later is not in crates.json']);
});

test('a yanked version is not the latest', () => {
  assert.equal(latest('{"vers":"0.1.0","yanked":false}\n{"vers":"0.2.0","yanked":true}\n'), '0.1.0');
});

test('a wrong version and a missing crate are both reported', async () => {
  const all = { crates: [crate('good', '1.0.0'), crate('late', '1.0.0'), crate('gone', '1.0.0')] };
  const index = { 'go/od/good': '1.0.0', 'la/te/late': '1.1.0' };
  const problems = await registryProblems(all, async (p) => (p in index ? `{"vers":"${index[p]}","yanked":false}\n` : null));
  assert.deepEqual(problems.map((p) => p.split(':')[0]), ['late', 'gone']);
});

test('the page for coding agents gets the published versions, and a crate that is not published is named', () => {
  const page = 'Add `cargo add demo@0.1.0` or `cargo add demo@0.1.0 --features x`, then `cargo add new-one@0.1.0`.';
  const once = replaceVersions(page, data);
  assert.equal(once, 'Add `cargo add demo@0.2.0` or `cargo add demo@0.2.0 --features x`, then `cargo add new-one@0.1.0`.');
  assert.equal(replaceVersions(once, data), once);
  assert.deepEqual(versionProblems(once, data), ['agents.md: new-one is not in crates.json']);
});
