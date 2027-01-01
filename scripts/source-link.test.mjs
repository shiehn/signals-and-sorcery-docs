import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const file = (path) => new URL(`../src/.vuepress/${path}`, import.meta.url);
const text = readFileSync(file('source-link.js'), 'utf8');
const { sourceUrl } = await import(`data:text/javascript,${encodeURIComponent(text)}`);

test('a tag of the public repository is shown, and nothing else', () => {
  for (const url of ['https://github.com/signalsandsorcery/studio/tree/v6.1.0-mac', 'https://github.com/signalsandsorcery/lab/tree/v6.1.0-windows', 'https://github.com/signalsandsorcery/studio/tree/v6.1.0']) {
    assert.equal(sourceUrl({ sourceUrl: url }), url);
  }
  for (const url of [undefined, null, 7, '', 'https://github.com/signalsandsorcery/studio/tree/main', 'https://github.com/somebody/studio/tree/v6.1.0', 'https://github.com/signalsandsorcery/studio/tree/v6.1.0/../../x', 'javascript:alert(1)']) {
    assert.equal(sourceUrl({ sourceUrl: url }), null, String(url));
  }
  assert.equal(sourceUrl(null), null);
});

// The release's own check looks for the link on /downloads/ and stops without it, when the installers are public already.
test('the downloads page links the source of every installer that it offers', () => {
  const page = readFileSync(file('components/LabDownloadsPortal.vue'), 'utf8');
  const offered = [...page.matchAll(/:href="(\w+)\.url"/g)].map(([, name]) => name).sort();
  const linked = [...page.matchAll(/<a v-if="sourceUrl\((\w+)\)" :href="sourceUrl\(\1\)"/g)].map(([, name]) => name).sort();
  assert.deepEqual(offered, ['linuxAppImage', 'linuxDeb', 'macArm', 'winX64']);
  assert.deepEqual(linked, offered);
});
