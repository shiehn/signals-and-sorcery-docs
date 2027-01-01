import assert from 'node:assert/strict';
import test from 'node:test';
import { anchors, links, nameProblems, publicNames, rustPaths, useTree } from './public-docs.mjs';

const source = `
//! Not a name: pub fn commented()
pub mod dynamics;
pub struct Limiter { gain: f32 }
pub enum Shape {
    Triangle,
    Pulse(f32),
}
impl Limiter { pub const fn new() -> Self { todo!() } }
pub use inner::{deep::Hidden as Shown, Other};
macro_rules! voices { () => {} }
`;
const crates = new Map([['cantrips', { label: 'cantrips 1.0.0', names: publicNames(source) }], ['orrery_time', { label: 'orrery-time 1.0.0', names: new Set(['Tempo']) }]]);

test('a use tree gives every path in it', () => {
  assert.deepEqual(useTree('a::{b, c::{d as e, f}, self}'), [['a', 'b'], ['a', 'c', 'd'], ['a', 'c', 'f'], ['a', 'self']]);
});

test('our names are found in use lines, in code and in the text, and nobody else\'s', () => {
  const text = 'Take `cantrips::Limiter`.\n```rust\nuse std::sync::Arc;\nuse orrery_time::{\n    Tempo,\n    Meter as M,\n};\nlet s = cantrips::Shape::Triangle;\n// cantrips::gone\n```\n';
  assert.deepEqual(rustPaths(text, crates).map((p) => p.join('::')).sort(), ['cantrips::Limiter', 'cantrips::Shape::Triangle', 'orrery_time::Meter', 'orrery_time::Tempo']);
});

test('public names: items, methods, variants, macros and what is passed on', () => {
  const names = publicNames(source);
  for (const name of ['dynamics', 'Limiter', 'new', 'Shape', 'Triangle', 'Pulse', 'Shown', 'Other', 'voices']) assert.ok(names.has(name), name);
  assert.ok(!names.has('commented'));
});

test('a name that no crate of ours has is a problem, with the crate and version', () => {
  assert.deepEqual(nameProblems('`cantrips::Limiter::new`, `cantrips::Limitter`', crates), ['cantrips::Limitter: no public "Limitter" in cantrips 1.0.0']);
});

test('links: each address once, none from code, none of a placeholder', () => {
  const text = '[https://a.dev/x](https://a.dev/x), see https://b.dev/y. [`code`](../c/README.md#part)\n`https://in.code`\n```sh\ncurl https://in.block\n```\n<a href="/d/">d</a> [top](#top) http://localhost:1/ https://example.com/z';
  assert.deepEqual(links(text).sort(), ['../c/README.md#part', '/d/', 'https://a.dev/x', 'https://b.dev/y']);
});

test('a crate may pass on what another crate of ours has', () => {
  const both = new Map([...crates, ['whole', { label: 'whole 1.0.0', names: new Set(['dynamics']), from: ['cantrips', 'whole', 'std'] }]]);
  assert.deepEqual(nameProblems('`whole::dynamics::Limiter` `whole::Tempo`', both), ['whole::Tempo: no public "Tempo" in whole 1.0.0']);
});

test('places in a page: headings as VuePress names them, a second one of the same name, and ids; none from code', () => {
  const text = '# Is it *free*?\n## 6.0.1 [Notes](/x/)\n## Same\n## Same\n<a id="own"></a>\n```sh\n# a comment\n```\n';
  assert.deepEqual([...anchors(text)].sort(), ['_6-0-1-notes', 'is-it-free', 'own', 'same', 'same-1']);
});
