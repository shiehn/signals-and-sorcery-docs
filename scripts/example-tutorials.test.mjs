import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formula, linksOut, outsideCode, page, problem, tablesFit } from './example-tutorials.mjs';

const source = { repository: 'https://example.com/r', commit: 'abc123' };
const app = { page: 'demo', name: 'demo', folder: 'next/01-demo' };
const tutorial = '# Build a demo\n\nSee [`src/a.rs`](src/a.rs) and [root](../../README.md#run).\n\n```rust\nlet x = y[0](z); // [a](b)\n```\n';
const readme = '# Demo\n\n## The formula\n\nOne + [two](src/two.rs).\n\n### Own\n\nMine.\n\n## Run it\n\nNo.\n';
const made = page(app, { page: 'other', name: 'other' }, source, { tutorial, readme });

test('links within the repository lead to the file at the commit', () => {
  assert.match(made, /\]\(https:\/\/example\.com\/r\/blob\/abc123\/next\/01-demo\/src\/a\.rs\)/);
  assert.match(made, /\]\(https:\/\/example\.com\/r\/blob\/abc123\/README\.md#run\)/);
  assert.equal(linksOut('[a](../02-x/)', source, 'next/01-demo'), '[a](https://example.com/r/tree/abc123/next/02-x)');
  assert.equal(linksOut('[a](https://b.c/d) [e](#f)', source, 'x'), '[a](https://b.c/d) [e](#f)');
  assert.throws(() => linksOut('[a](../../../x)', source, 'next/01-demo'), /leaves the repository/);
});

test('code stays as it is', () => {
  assert.ok(made.includes('let x = y[0](z); // [a](b)'));
  assert.equal(outsideCode('a `a` a', (text) => text.replaceAll('a', 'b')), 'b `a` b');
});

test('the formula is taken whole, and nothing after it', () => {
  assert.equal(formula(readme, 'x'), 'One + [two](src/two.rs).\n\n### Own\n\nMine.');
  assert.throws(() => formula('# Demo\n', 'x'), /no section/);
  assert.ok(!made.includes('Run it'));
});

test('a table scrolls by itself', () => {
  assert.equal(tablesFit('a\n\n| b |\n| --- |\n| c |\n\nd'), 'a\n\n<div style="position: relative; overflow-x: auto">\n\n| b |\n| --- |\n| c |\n\n</div>\n\nd');
});

test('the page leads to the app and to the next tutorial', () => {
  assert.ok(made.includes('href="/examples/demo/">Play it'));
  assert.ok(made.includes('href="/examples/other/tutorial/"'));
});

test('a page that somebody edited, or of another commit, is found', () => {
  assert.equal(problem(made, source), undefined);
  assert.equal(problem(made.replace('Mine.', 'Yours.'), source), 'was edited by hand');
  assert.match(problem(made, { commit: 'def456' }), /is of abc123/);
  assert.match(problem('# Hello\n', source), /has no line/);
});
