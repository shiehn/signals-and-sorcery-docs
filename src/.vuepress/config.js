import {defineUserConfig} from 'vuepress'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import { defaultTheme } from 'vuepress'
import {sitemapPlugin} from "vuepress-plugin-sitemap2";
import { COMPONENTS, GITHUB, ROWS, repoUrl } from './components-data.js';
import { currentNotes, releaseNotes } from './release-list.js';

const SITE_URL = 'https://signalsandsorcery.com';

// Lab installers. sas-app's release script writes public/downloads.json and
// nothing else on this site, and its version check refuses a versioned
// installer URL in the markdown. So every download link is read from the
// manifest at build time: the home hero action with `download: <os>.<arch>`
// gets that entry's URL (else it keeps its own link, the downloads page), and
// <StudioDownload/> renders the downloads page. CI rebuilds on each release push.
const readDownloads = () => JSON.parse(readFileSync(new URL('./public/downloads.json', import.meta.url), 'utf8'));
const readDownloadPlatforms = () => readDownloads().platforms || {};
const manifestEntry = (platforms, key) => {
    const [os, arch] = String(key).split('.');
    const entry = platforms[os]?.[arch];
    return entry && typeof entry.url === 'string' && /^https:\/\//.test(entry.url) ? entry : null;
};
const SITE_NAME = 'Signals & Sorcery';

// The example apps: each is one finished HTML file in public/examples/<name>/index.html, kept exactly as it was built.
// To renew one, replace the file. What a shared link shows (address, title, picture) is added to the built site here.
const EXAMPLE_APPS = {
    'drum-machine': { picture: 'drum-machine.jpg', alt: 'The drum machine playing a hip hop beat: eight drums in rows, sixteen steps, and a light on the step that sounds' },
    'music-theory-explorer': { picture: 'music-theory-explorer.jpg', alt: 'The music theory explorer: the seven chords of C major, and G leading home to C' },
    'media-player': { picture: 'media-player.jpg', alt: 'The media player: the wave of a file with a stretch marked to repeat, and a list of three files' },
    'wave-editor': { picture: 'wave-editor.jpg', alt: 'The wave editor: a guitar take with a noise marked to be deleted' },
    'adaptive-soundtrack': { picture: 'adaptive-soundtrack.jpg', alt: 'The adaptive soundtrack: a map with a camp, a forest, a ravine and a keep, and a wolf coming near' },
    'build-your-own-synth': { picture: 'build-your-own-synth.jpg', alt: 'The synth: knobs for oscillator, filter, envelope, LFO and voices, the wave and the filter curve, and piano keys' },
    'looper': { picture: 'looper.jpg', alt: 'The looper: four discs, each with a recorded layer as a wave around it and a hand that goes round, above eight pads' },
    'slow-downer': { picture: 'slow-downer.jpg', alt: 'The slow-downer: the wave of a guitar solo with one bar marked, a large knob for the speed and a smaller one for the pitch' },
    'patch-bay': { picture: 'patch-bay.jpg', alt: 'The patch bay: oscillators, a filter and an echo on a dark table, joined by coloured cables from socket to socket' },
    'sampler': { picture: 'sampler.jpg', alt: 'The sampler: the wave of a reed with a green stretch that repeats, the join drawn large, sliders for fades and tuning, and piano keys' },
    'piano-roll': { picture: 'piano-roll.jpg', alt: 'The piano roll: notes on a grid with piano keys at the side, a line where it plays, and a bar for the strength of each note' },
    'play-it-in': { picture: 'play-it-in.jpg', alt: 'Play it in: four bars with the notes that were played as bars over a beat, a slider that tightens them at 60 percent, and a keyboard drawn below with one key down' },
    'best-take': { picture: 'best-take.jpg', alt: 'Best take: three recordings of the same four bars under each other as waves, with the chosen stretch of each in its colour, and above them the best of all three' },
    'tracks-from-disk': { picture: 'tracks-from-disk.jpg', alt: 'Tracks from disk: 24 long tracks as a grid of small boxes, each with a bar that shows how much of it is read ahead, and above them a slider at 42:14 of an hour' },
    'tempo-track': { picture: 'tempo-track.jpg', alt: 'Tempo track: a line for the tempo drawn over eight bars, with the wave of a drum loop below it' },
    'song-from-text': { picture: 'song-from-text.jpg', alt: 'Song from text: a tune written as a few lines of text, with buttons for its scenes above it and a list of what you can write at the side' },
    'demo-tape': { picture: 'demo-tape.jpg', alt: 'The demo tape: three takes as waves over a beat of four bars, the first one chosen, with sliders for its level, pan and timing' },
    'arranger': { picture: 'arranger.jpg', alt: 'The arranger: coloured clips with their waves on five tracks, a line where it plays, and fades where two clips meet' },
    'pedalboard': { picture: 'pedalboard.jpg', alt: 'The pedalboard: four guitar pedals in a row, Squeeze, Echo, Drive and Tone, each with its sliders and a switch' },
    'mixer': { picture: 'mixer.jpg', alt: 'The mixer: eight strips and a master, each with a fader, a meter, pan, mute, solo, an effect and two sends' },
    'automation': { picture: 'automation.jpg', alt: 'Automation: four lanes with a curve each, for level, filter, pan and echo, and a playhead over them' },
    'clip-launcher': { picture: 'clip-launcher.jpg', alt: 'The clip launcher: twenty loops in a grid of five tracks and five scenes, three playing and two waiting for the next bar' },
    'song-inspector': { picture: 'song-inspector.jpg', alt: 'The song inspector: a whole song with its five scenes, their length, tempo and loudness' },
    'sound-check': { picture: 'sound-check.jpg', alt: 'The sound check counting down, with a quiet tone and no late call so far' },
};
const exampleHeads = () => ({
    name: 'example-heads',
    onGenerated: (app) => {
        for (const [name, { picture, alt }] of Object.entries(EXAMPLE_APPS)) {
            const file = app.dir.dest(`examples/${name}/index.html`);
            const html = readFileSync(file, 'utf8');
            const title = html.match(/<title>([^<]+)<\/title>/)?.[0];
            const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
            if (!title || !description) throw new Error(`examples/${name}/index.html needs a title and a description`);
            const url = `${SITE_URL}/examples/${name}/`;
            const og = {
                site_name: 'Signals &amp; Sorcery', type: 'website', url, title: title.replace(/<[^>]+>/g, ''), description,
                image: url + picture, 'image:width': 1200, 'image:height': 630, 'image:alt': alt,
            };
            writeFileSync(file, html.replace(title, () => [
                title,
                `<link rel="canonical" href="${url}">`,
                ...Object.entries(og).map(([key, value]) => `<meta property="og:${key}" content="${value}">`),
                '<meta name="twitter:card" content="summary_large_image">',
            ].join('\n')));
        }
    },
});
const SITE_DESCRIPTION = 'Signals & Sorcery is a platform for creating, sharing, and playing interactive music. Explore Lab, the .sasplay format, Minstrel and the open-source Rust audio libraries they share.';
// The home <title> keeps the primary phrase first and the brand last.
const SITE_TITLE_FULL = (page) => (page.title ? `${page.title} | ${SITE_NAME}` : `${SITE_NAME}: interactive music and Rust audio components`);
const componentKind = (c) => c.repo.split('-').slice(1).join(' ')
    .replace(/\bdaw\b/, 'DAW').replace(/\bdsp\b/, 'DSP').replace(/\bui\b/, 'UI').replace(/\bsdk\b/, 'SDK');
const jsonLd = (data) => ['script', { type: 'application/ld+json' }, JSON.stringify(data)];
const statusText = (c) => `Status: ${c.status.toLowerCase()}. ${c.statusDetail}`;
const componentSource = (c) => ({
    '@type': 'SoftwareSourceCode',
    name: c.name,
    description: `${c.tagline} ${statusText(c)}`,
    url: `${SITE_URL}/components/${c.repo}/`,
    codeRepository: repoUrl(c),
    programmingLanguage: c.repo === 'glyphwork-audio-ui' ? 'TypeScript' : 'Rust',
    license: 'https://opensource.org/licenses/MIT',
    isPartOf: { '@id': `${SITE_URL}/#toolkit` },
});
const homeJsonLd = () => ({
    '@context': 'https://schema.org',
    '@graph': [
        {
            '@type': 'Organization',
            '@id': `${SITE_URL}/#organization`,
            name: SITE_NAME,
            url: `${SITE_URL}/`,
            logo: `${SITE_URL}/sas_logo_two.png`,
            sameAs: [GITHUB],
        },
        {
            '@type': 'WebSite',
            '@id': `${SITE_URL}/#website`,
            name: SITE_NAME,
            url: `${SITE_URL}/`,
            description: SITE_DESCRIPTION,
            inLanguage: 'en-US',
            publisher: { '@id': `${SITE_URL}/#organization` },
        },
        {
            '@type': 'SoftwareSourceCode',
            '@id': `${SITE_URL}/#toolkit`,
            name: 'Signals & Sorcery audio components',
            description: 'A coherent set of high-performance, MIT-licensed Rust building blocks for audio apps, plugins, players and DAWs. Source code for all twelve components is available on GitHub. The libraries, partial implementations and prototypes are at different stages.',
            url: `${SITE_URL}/`,
            codeRepository: GITHUB,
            programmingLanguage: 'Rust',
            license: 'https://opensource.org/licenses/MIT',
            author: { '@id': `${SITE_URL}/#organization` },
            hasPart: COMPONENTS.map(componentSource),
        },
    ],
});
const componentJsonLd = (c, url, description) => ({
    '@context': 'https://schema.org',
    ...componentSource(c),
    description: `${description} ${statusText(c)}`,
    author: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` },
});

// Cookie-based GA4 (gtag.js) removed per audit SAS-005 (no unconsented tracking cookies).
export default {
    lang: 'en-US',
    title: 'Signals & Sorcery',
    description: SITE_DESCRIPTION,
    // Client-side enhancement: signup-funnel telemetry on the download buttons.
    // See client.js for the implementation.
    // Replace the default hero, navbar brand, page footer, and home footer with bespoke engraved components.
    alias: {
        '@theme/HomeHero.vue': fileURLToPath(new URL('./components/MusicFlow.vue', import.meta.url)),
        '@theme/NavbarBrand.vue': fileURLToPath(new URL('./components/ArcaneNavbarBrand.vue', import.meta.url)),
        '@theme/HomeFooter.vue': fileURLToPath(new URL('./components/SiteFooter.vue', import.meta.url)),
        '@theme/Page.vue': fileURLToPath(new URL('./components/ArcanePage.vue', import.meta.url)),
    },
    clientConfigFile: fileURLToPath(new URL('./client.js', import.meta.url)),
    define: () => ({ __SAS_DOWNLOAD_PLATFORMS__: readDownloadPlatforms(), __SAS_RELEASE_NOTES__: releaseNotes(readDownloads()) }),
    theme: defaultTheme({
        // logo: "/sas_sm_logo.png",
        // alt: "Signals & Sorcery",
        colorModeSwitch: false,
        colorMode: 'dark',
        contributors: false,
        lastUpdated: false,
        navbar: [
            { text: 'Web Lab', link: 'https://signalsandsorceryapi.com/lab/' },
            { text: 'Minstrel Player', link: 'https://signalsandsorceryapi.com/' },
            { text: 'Interactive music', link: '/#interactive-music', activeMatch: '^/$' },
            {
                text: 'Components',
                children: [
                    { text: 'Platform map', link: '/components/' },
                    { text: 'Component catalog', link: '/components/#all-components-at-a-glance' },
                    ...ROWS.map((row) => ({
                        text: row,
                        children: COMPONENTS.filter((c) => c.row === row)
                            .map((c) => ({ text: `${c.name}: ${c.plain}`, link: `/components/${c.repo}/` })),
                    })),
                ],
            },
            {
                text: 'Developers',
                children: [
                    { text: 'Build audio apps', link: '/build-audio-apps/' },
                    { text: 'Example apps', link: '/examples/' },
                    { text: 'Shared Rust components', link: '/#the-components' },
                    { text: 'Interactive file format', link: GITHUB + '/runepact-contract' },
                    { text: 'Pictures and video in a song', link: '/contract/visuals/' },
                    { text: 'Minstrel player', link: GITHUB + '/minstrel-audio-player' },
                    { text: 'For coding agents', link: '/#for-agents' },
                    { text: 'Open source', link: '/#true-open-source' },
                ],
            },
            {
                text: 'Lab',
                children: [
                    {
                        text: 'Signals & Sorcery Lab',
                        children: [
                            { text: 'Launch Web Lab', link: 'https://signalsandsorceryapi.com/lab/' },
                            { text: 'Lab overview', link: '/app/' },
                            { text: 'Desktop Downloads', link: '/downloads/' },
                            { text: 'Overview', link: '/prologue/' },
                            { text: 'Getting Started', link: '/getting-started/' },
                            { text: 'System requirements', link: '/system-requirements/' },
                            { text: 'Tutorials', link: '/tutorials/' },
                            { text: 'Lab developer guide', link: '/runes-cli/' },
                            ...currentNotes(readDownloads()),
                            { text: 'All release notes', link: '/release-notes/' },
                        ],
                    },
                    {
                        text: 'Features',
                        children: [
                            { text: 'Core Features', link: '/api-server/' },
                            { text: 'Arrange Mode', link: '/arrange/' },
                            { text: 'Custom Sounds', link: '/custom-sounds/' },
                            { text: 'Ableton Integration', link: '/ableton/' },
                        ],
                    },
                    {
                        text: 'Developers',
                        children: [
                            { text: 'Automation & Agents', link: '/automation/' },
                            { text: 'Plugin SDK', link: '/plugin-sdk/' },
                            { text: 'Arrangement Export Format', link: '/contract/arrangement-export/' },
                        ],
                    },
                ],
            },
            {
                text: 'About',
                children: [
                    { text: 'About Signals & Sorcery', link: '/guild/' },
                    { text: 'Listening in Minstrel', link: '/minstrel/' },
                    { text: 'GitHub', link: GITHUB },
                    { text: 'Privacy Policy', link: '/privacy-policy/' },
                    { text: 'Terms of Service', link: '/terms-of-service/' },
                    { text: 'Open-Source Notices', link: '/open-source-notices/' },
                ],
            },
        ],
        sidebar: {
            '/components/': [
                {
                    text: 'Components',
                    link: '/components/',
                    children: COMPONENTS.map((c) => ({ text: `${c.name}: ${c.plain}`, link: `/components/${c.repo}/` })),
                },
            ],
            '/automation/': [
                {
                    text: 'Automation & Agents',
                    link: '/automation/',
                    children: [
                        { text: 'Overview', link: '/automation/' },
                        { text: 'For agents', link: '/automation/for-agents.html' },
                        { text: 'Plan-as-artifact loop', link: '/automation/plan-loop.html' },
                        { text: 'CLI reference', link: '/automation/cli-reference.html' },
                        { text: 'Status & async jobs', link: '/automation/status-and-jobs.html' },
                        { text: 'Capability tools', link: '/automation/capability-tools.html' },
                        { text: 'Worked examples', link: '/automation/examples.html' },
                    ],
                },
            ],
            '/plugin-sdk/': [
                {
                    text: 'Plugin SDK',
                    link: '/plugin-sdk/',
                    children: [
                        { text: 'Overview', link: '/plugin-sdk/' },
                        { text: 'Getting Started', link: '/plugin-sdk/getting-started.html' },
                        { text: 'Install a Plugin', link: '/plugin-sdk/install-a-plugin.html' },
                        { text: 'API Reference', link: '/plugin-sdk/api-reference.html' },
                        { text: 'Tutorial: Euclidean Rhythm', link: '/plugin-sdk/tutorial.html' },
                    ],
                },
            ],
        },
    }),
    // Per-page SEO: canonical URL, Open Graph, Twitter card, and JSON-LD
    // (WebSite + Organization + SoftwareSourceCode on the home page,
    // SoftwareSourceCode on each component page).
    extendsPage: (page) => {
        if (!page.path) return;
        const fm = page.frontmatter;
        if (Array.isArray(fm.actions) && fm.actions.some((a) => a.download)) {
            const platforms = readDownloadPlatforms();
            fm.actions = fm.actions.map(({ download, ...action }) => {
                const entry = download && manifestEntry(platforms, download);
                return entry ? { ...action, link: entry.url } : action;
            });
        }
        const url = SITE_URL + page.path;
        const title = page.path === '/' || !page.title ? SITE_TITLE_FULL(page) : `${page.title} | ${SITE_NAME}`;
        const description = fm.description || SITE_DESCRIPTION;
        const repo = (page.path.match(/^\/components\/([a-z-]+)\/$/) || [])[1];
        const component = repo && COMPONENTS.find((c) => c.repo === repo);
        const example = page.path === '/examples/';
        const image = component
            ? `${SITE_URL}/images/components/${component.image}-og.jpg`
            : example ? `${SITE_URL}/examples/drum-machine/drum-machine.jpg`
            : `${SITE_URL}/images/components/og-home.jpg`;
        const imageAlt = component
            ? `${component.name} ${componentKind(component)} illustration`
            : example ? 'A drum machine playing a beat: eight drums by sixteen steps'
            : 'Signals & Sorcery Rust audio building blocks illustration';
        const head = [
            ['link', { rel: 'canonical', href: url }],
            ['meta', { property: 'og:site_name', content: SITE_NAME }],
            ['meta', { property: 'og:type', content: component ? 'article' : 'website' }],
            ['meta', { property: 'og:url', content: url }],
            ['meta', { property: 'og:title', content: title }],
            ['meta', { property: 'og:description', content: description }],
            ['meta', { property: 'og:image', content: image }],
            ['meta', { property: 'og:image:width', content: '1200' }],
            ['meta', { property: 'og:image:height', content: '630' }],
            ['meta', { property: 'og:image:alt', content: imageAlt }],
            ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
            ['meta', { name: 'twitter:title', content: title }],
            ['meta', { name: 'twitter:description', content: description }],
            ['meta', { name: 'twitter:image', content: image }],
            ['meta', { name: 'twitter:image:alt', content: imageAlt }],
        ];
        if (page.path === '/') head.push(jsonLd(homeJsonLd()));
        if (component) head.push(jsonLd(componentJsonLd(component, url, description)));
        fm.head = [...(fm.head || []), ...head];
    },
    plugins: [
        sitemapPlugin({
            hostname: 'https://signalsandsorcery.com',
            extraUrls: Object.keys(EXAMPLE_APPS).map((name) => `/examples/${name}/`),
        }),
        exampleHeads(),
    ],
    head: [
        ['link', { rel: 'icon', href: '/favicon.ico?v=2', sizes: '32x32' }],
        ['link', { rel: 'icon', href: '/favicon.svg?v=2', type: 'image/svg+xml' }],
        ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png?v=2' }],
        ['link', { rel: 'preload', href: '/fonts/Rye-Regular.ttf', as: 'font', type: 'font/ttf', crossorigin: 'anonymous' }],
        ['link', { rel: 'preload', href: '/fonts/JetBrainsMono-Regular.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' }],
        // SEO: site-wide tags. Per-page canonical, Open Graph, Twitter card and
        // JSON-LD are added in extendsPage below.
        ['meta', { name: 'theme-color', content: '#0e141b' }],
        ['link', { rel: 'alternate', type: 'text/plain', href: '/llms.txt', title: 'llms.txt' }],
    ],
}
