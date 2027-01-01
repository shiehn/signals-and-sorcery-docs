import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const file = (path) => new URL(`../src/${path}`, import.meta.url);
const load = (path) => import(`data:text/javascript,${encodeURIComponent(readFileSync(file(path), 'utf8'))}`);
const { releaseNotes, currentNotes } = await load('.vuepress/release-list.js');
const manifest = JSON.parse(readFileSync(file('.vuepress/public/downloads.json'), 'utf8'));

test('every page of release notes is in the list, and every entry of the list has its page', () => {
    const listed = releaseNotes(manifest).map(({ link }) => link.replace('/release-notes/', '').replace('.html', '.md')).sort();
    const pages = readdirSync(file('release-notes/')).filter((name) => name !== 'README.md').sort();
    assert.deepEqual(listed, pages);
    assert.ok(existsSync(file('release-notes/README.md')));
});

test('the menu has the newest notes of each system', () => {
    const notes = (version, ...systems) => ({ version, date: '2026-12-04T05:23:36Z', downloads: Object.fromEntries(systems.map((os) => [os, {}])), releaseNotesUrl: `https://signalsandsorcery.com/release-notes/${version}.html` });
    const made = { versions: [notes('7.1.0', 'windows'), notes('7.0.0', 'mac', 'windows'), { version: '5.1.0', date: '', downloads: { linux: {} } }] };
    assert.deepEqual(currentNotes(made), [
        { text: '7.0.0 release notes (macOS)', link: '/release-notes/7.0.0.html' },
        { text: '7.1.0 release notes (Windows)', link: '/release-notes/7.1.0.html' },
    ]);
    assert.deepEqual(currentNotes(manifest).length, 3);
});

test('only notes of this site are linked, and a list that is missing is empty', () => {
    for (const releaseNotesUrl of [undefined, 'https://example.com/release-notes/1.html', 'javascript:alert(1)']) {
        assert.deepEqual(releaseNotes({ versions: [{ version: '1', downloads: {}, releaseNotesUrl }] }), []);
    }
    assert.deepEqual(releaseNotes(undefined), []);
});
