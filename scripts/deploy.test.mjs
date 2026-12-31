import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const file = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');

test('a deploy takes pages offline that the source no longer has, and brings the domain along', () => {
    assert.match(file('.github/workflows/deploy.yml'), /^\s+keep_files: false$/m);
    assert.equal(file('src/.vuepress/public/CNAME').trim(), 'signalsandsorcery.com');
});
