import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const pub = (name) => fileURLToPath(new URL(`../src/.vuepress/public/${name}`, import.meta.url));
const configSrc = readFileSync(fileURLToPath(new URL('../src/.vuepress/config.js', import.meta.url)), 'utf8');

test('site head links SVG, ICO, and Apple touch favicons', () => {
    assert.match(configSrc, /rel:\s*'icon',\s*href:\s*'\/favicon\.ico(\?v=\d+)?'/);
    assert.match(configSrc, /rel:\s*'icon',\s*href:\s*'\/favicon\.svg(\?v=\d+)?',\s*type:\s*'image\/svg\+xml'/);
    assert.match(configSrc, /rel:\s*'apple-touch-icon',\s*href:\s*'\/apple-touch-icon\.png(\?v=\d+)?'/);
});

test('favicon assets are self-contained and match the grey + parchment/jade S&S palette', () => {
    const svg = readFileSync(pub('favicon.svg'), 'utf8');
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.ok(!svg.replace('http://www.w3.org/2000/svg', '').includes('http'), 'SVG must not fetch external URLs');
    for (const token of ['#454f58', '#2e363e', '#789093', '#f3f4f1', '#6af2c5']) {
        assert.ok(svg.includes(token), `expected palette token ${token} in favicon.svg`);
    }

    const ico = readFileSync(pub('favicon.ico'));
    assert.equal(ico.readUInt16LE(0), 0);
    assert.equal(ico.readUInt16LE(2), 1);
    assert.ok(ico.readUInt16LE(4) >= 2, 'favicon.ico should bundle multiple icon sizes');

    const png = readFileSync(pub('apple-touch-icon.png'));
    assert.deepEqual([...png.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    assert.equal(png.readUInt32BE(16), 180);
    assert.equal(png.readUInt32BE(20), 180);
});
