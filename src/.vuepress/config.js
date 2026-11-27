import {defineUserConfig} from 'vuepress'
import { fileURLToPath, URL } from 'node:url'

import { defaultTheme } from 'vuepress'
import {sitemapPlugin} from "vuepress-plugin-sitemap2";
import { COMPONENTS, ROWS } from './components-data.js';

// Standard GA4 (gtag) bootstrap for the shared property. Full cookie-based
// measurement is the default, with no consent-mode gate. This is the same
// behaviour the site had via @vuepress/plugin-google-analytics before the
// cookieless consent-default switch, which (unintentionally) suppressed nearly
// all reporting: with analytics_storage defaulted to 'denied' and never
// granted, GA4 only received anonymous cookieless pings, so standard reports
// and Realtime read as ~zero for a low-traffic site.
const GA4_ID = 'G-B2QMDKHWHF'
const GTAG_BOOTSTRAP = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA4_ID}');
`
export default {
    lang: 'en-US',
    title: 'Signals & Sorcery',
    description: 'Rust audio building blocks: a coherent set of high-performance, MIT-licensed components for audio apps, plugins, players and DAWs, on every major platform. Also home of the Signals & Sorcery desktop app.',
    // Client-side enhancement: signup-funnel telemetry on the download buttons.
    // See client.js for the implementation.
    clientConfigFile: fileURLToPath(new URL('./client.js', import.meta.url)),
    theme: defaultTheme({
        // logo: "/sas_sm_logo.png",
        // alt: "Signals & Sorcery",
        colorModeSwitch: false,
        colorMode: 'dark',
        navbar: [
            {
                text: 'Components',
                children: [
                    { text: 'All components', link: '/components/' },
                    ...ROWS.map((row) => ({
                        text: row,
                        children: COMPONENTS.filter((c) => c.row === row)
                            .map((c) => ({ text: c.name, link: `/components/${c.repo}/` })),
                    })),
                ],
            },
            {
                text: 'For Agents',
                link: '/#for-agents',
                activeMatch: '^/#for-agents$',
            },
            {
                text: 'Open Source',
                link: '/#true-open-source',
                activeMatch: '^/#true-open-source$',
            },
            {
                text: 'The App',
                children: [
                    {
                        text: 'The Signals & Sorcery app',
                        children: [
                            { text: 'App home and download', link: '/app/' },
                            { text: 'Overview', link: '/prologue/' },
                            { text: 'Getting Started', link: '/getting-started/' },
                            { text: 'Tutorials', link: '/tutorials/' },
                            { text: 'Release Notes', link: '/release-notes/6.0.0.html' },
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
                    { text: 'GitHub', link: 'https://github.com/shiehn?tab=repositories' },
                    { text: 'Privacy Policy', link: '/privacy-policy/' },
                    { text: 'Terms of Service', link: '/terms-of-service/' },
                ],
            },
        ],
        sidebar: {
            '/components/': [
                {
                    text: 'Components',
                    link: '/components/',
                    children: COMPONENTS.map((c) => `/components/${c.repo}/`),
                },
            ],
        },
    }),
    plugins: [
        sitemapPlugin({
            hostname: 'https://signalsandsorcery.com',
        }),
    ],
    head: [
        // The inline bootstrap defines dataLayer + runs gtag('config') before
        // the async gtag library loads and drains the queue.
        ['script', {}, GTAG_BOOTSTRAP],
        ['script', { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}` }],
        ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
        ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: true }],
        ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Baloo+2&family=Rye&display=swap' }],
        // SEO meta tags. The home page sets its own description and keywords.
        ['meta', { name: 'keywords', content: 'rust audio, audio building blocks, build a daw, daw engine, audio engine, plugin host, vst3 host, realtime audio, audio graph, musical time, mit license, open source audio, Signals & Sorcery, Signals & Sorcery app, generative audio workstation' }],
        ['meta', { property: 'og:title', content: 'Signals & Sorcery: Rust audio building blocks' }],
        ['meta', { property: 'og:description', content: 'A coherent set of high-performance, MIT-licensed building blocks for audio apps, plugins, players and DAWs, on every major platform.' }],
        ['meta', { property: 'og:type', content: 'website' }],
        ['meta', { property: 'og:url', content: 'https://signalsandsorcery.com' }],
        ['meta', { property: 'og:image', content: 'https://signalsandsorcery.com/sas_logo_two.png' }],
        ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
        ['meta', { name: 'twitter:title', content: 'Signals & Sorcery: Rust audio building blocks' }],
        ['meta', { name: 'twitter:description', content: 'A coherent set of high-performance, MIT-licensed building blocks for audio apps, plugins, players and DAWs, on every major platform.' }],
        ['link', { rel: 'alternate', type: 'text/plain', href: '/llms.txt', title: 'llms.txt' }],
    ],
}
