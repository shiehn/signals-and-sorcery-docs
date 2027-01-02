// Each component's name comes with plain words: in the list for coding agents and, in two words, in menus and diagrams.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = path => readFileSync(new URL(`../src/.vuepress/${path}`, import.meta.url), 'utf8')
// The list is a module for VuePress; this package is not one, so Node reads its text as a module.
const { COMPONENTS } = await import(`data:text/javascript,${encodeURIComponent(read('components-data.js'))}`)

test('every component has plain words of its own', () => {
  assert.equal(COMPONENTS.length, 12)
  for (const { name, plain } of COMPONENTS) assert.match(plain ?? '', /^[A-Za-z][A-Za-z-]*( [A-Za-z-]+){1,2}$/, name)
  assert.equal(new Set(COMPONENTS.map(c => c.plain)).size, 12)
})

test('the list for coding agents says for each name what it is', () => {
  const names = read('public/llms.txt').split('## Plain names')[1].split('\n## ')[0]
  for (const { name } of COMPONENTS) assert.match(names, new RegExp(`^- ${name} = .+\\.`, 'm'), name)
})

test('no menu shows a name alone', () => {
  assert.doesNotMatch(read('config.js'), /text: c\.name\b/)
})
