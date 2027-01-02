/**
 * VuePress 2 client config: download-links renderer + signup-funnel
 * telemetry for the marketing site.
 *
 * Three jobs:
 *
 * 1. The `<DownloadLinks/>` component (used by the homepage,
 *    getting-started, and guild pages): renders the platform download list
 *    from downloads.json. Releases are cut per-OS and may be staggered, so
 *    each platform entry carries its own version; the markdown must NEVER
 *    hardcode versioned artifact URLs (sas-app's
 *    verify-version-consistency.js enforces this). Supported platforms are
 *    Mac Apple Silicon + Windows x64; Intel mac is retired (old DMGs stay
 *    hosted for existing users but are no longer listed). A platform with
 *    no manifest entry yet renders "Coming soon".
 *
 * 2. `download_click` events on the download links (arch + version), fired
 *    into the shared GA4 property (G-B2QMDKHWHF, bootstrapped via the
 *    inline gtag snippet in config.js). The listener is delegated, so it
 *    catches the dynamically-rendered <DownloadLinks/> anchors too.
 *
 * 3. SPA `page_view` events on client-side route changes. The inline gtag
 *    snippet only reports the initial load; the old analytics plugin's router
 *    hook is replicated here.
 *
 * The previous funnel_id localStorage + `#funnel_id=` URL-fragment hop was
 * removed: a fragment on a .dmg link cannot survive download → install →
 * first launch, so the app mints its own funnel_id (sas-app
 * src/main/auth/funnel-id.ts) and no identifier needs to be stored on the
 * website at all.
 */
import { defineClientConfig } from '@vuepress/client';
import { defineComponent, h, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import PlatformMap from './components/PlatformMap.vue';
import SharedLibraries from './components/SharedLibraries.vue';
import LabDownloadsPortal from './components/LabDownloadsPortal.vue';
import ReleaseList from './components/ReleaseList.vue';
import { sourceUrl } from './source-link.js';
import ExampleGallery from './components/ExampleGallery.vue';
import HearComponents from './components/HearComponents.vue';
import crateList from './public/crates.json';
import {
  COMPONENTS, ROWS, byRepo, imageUrl, licenseUrl, pagePath, repoUrl,
} from './components-data.js';

const DOWNLOADS_JSON_URL = 'https://signalsandsorcery.com/downloads.json';

// One manifest fetch per page session, shared by every <DownloadLinks/>
// instance. A failed fetch clears the cache so a later mount can retry.
let manifestPromise = null;
function fetchManifest() {
  if (!manifestPromise) {
    manifestPromise = fetch(DOWNLOADS_JSON_URL).then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    });
    manifestPromise.catch(() => {
      manifestPromise = null;
    });
  }
  return manifestPromise;
}

const sourceLink = (entry) => (
  sourceUrl(entry) ? [' · ', h('a', { href: sourceUrl(entry), target: '_blank', rel: 'noopener noreferrer' }, 'Source of this version')] : []
);

const DownloadLinks = defineComponent({
  name: 'DownloadLinks',
  setup() {
    const state = ref('loading'); // 'loading' | 'ready' | 'error'
    const macArm = ref(null);
    const winX64 = ref(null);

    onMounted(async () => {
      try {
        const data = await fetchManifest();
        macArm.value = data.platforms?.mac?.arm64 || null;
        winX64.value = data.platforms?.windows?.x64 || null;
        state.value = 'ready';
      } catch (error) {
        console.error('Failed to load download links:', error);
        state.value = 'error';
      }
    });

    const item = (label, entry, blurb) => {
      if (entry && entry.url) {
        const version = entry.version ? ` (v${entry.version})` : '';
        return h('li', { style: 'margin: 10px 0;' }, [
          h('strong', [h('a', { href: entry.url }, label)]),
          `${version}: ${blurb}`,
          ...sourceLink(entry),
        ]);
      }
      return h('li', { style: 'margin: 10px 0;' }, [h('strong', label), ': coming soon']);
    };

    return () => {
      if (state.value === 'loading') {
        return h('p', 'Loading download links…');
      }
      if (state.value === 'error') {
        return h('p', [
          'Unable to load download links. Please visit ',
          h('a', { href: 'https://signalsandsorcery.com' }, 'signalsandsorcery.com'),
          '.',
        ]);
      }
      return h('ul', { style: 'list-style: none; padding: 0;' }, [
        item('Mac (Apple Silicon)', macArm.value, 'Download for Apple Silicon Macs'),
        item('Windows (64-bit)', winX64.value, 'Download for Windows 10/11'),
      ]);
    };
  },
});

// ---------------------------------------------------------------------------
// The downloads page (/downloads/): one <StudioDownload platform="..."/> per
// platform, rendered at build time from downloads.json (config.js defines
// __SAS_DOWNLOAD_PLATFORMS__), so the HTML carries the links. A platform with
// no manifest entry renders "Coming soon".
// ---------------------------------------------------------------------------

const DOWNLOAD_PLATFORMS = typeof __SAS_DOWNLOAD_PLATFORMS__ === 'undefined' ? {} : __SAS_DOWNLOAD_PLATFORMS__;
const published = (entry) => (entry && typeof entry.url === 'string' && /^https:\/\//.test(entry.url) ? entry : null);
const versionText = (entry) => {
    const size = Number.isSafeInteger(entry.bytes) && entry.bytes > 0
        ? `${(entry.bytes / (1024 * 1024)).toFixed(1)} MiB`
        : entry.size;
    return [entry.version && `v${entry.version}`, size].filter(Boolean).join(', ');
};
const comingSoon = () => h('p', [h('strong', 'Coming soon.')]);
const installer = (entry, label, note) => h('li', { class: 'sas-download' }, [
  h('a', { href: entry.url }, label),
  versionText(entry) ? ` (${versionText(entry)})` : '',
  ...sourceLink(entry),
  h('br'),
  note,
]);

const StudioDownload = defineComponent({
  name: 'StudioDownload',
  props: { platform: { type: String, required: true } },
  setup(props) {
    return () => {
      if (props.platform === 'mac') {
        const mac = published(DOWNLOAD_PLATFORMS.mac?.arm64);
        if (!mac) return comingSoon();
        return h('ul', { class: 'sas-downloads' }, [
          installer(mac, 'Download Signals & Sorcery Lab for Mac (.dmg)', 'For Macs with Apple silicon (M1 or later).'),
        ]);
      }
      if (props.platform === 'linux') {
        const deb = published(DOWNLOAD_PLATFORMS.linux?.x64);
        const appImage = published(DOWNLOAD_PLATFORMS.linux?.x64AppImage);
        if (!deb && !appImage) return comingSoon();
        return h('ul', { class: 'sas-downloads' }, [
          deb && installer(deb, 'Debian package (.deb)', 'Recommended for Ubuntu and Debian: install it with your software installer or apt.'),
          appImage && installer(appImage, 'AppImage', 'For other distributions. It runs only with its security sandbox on; where the system refuses the sandbox it stops and points you to the .deb.'),
        ].filter(Boolean));
      }
      if (props.platform === 'windows') {
        const win = published(DOWNLOAD_PLATFORMS.windows?.x64);
        if (!win) return comingSoon();
        return h('ul', { class: 'sas-downloads' }, [
          installer(win, 'Windows (64-bit installer, .exe)', 'For 64-bit Windows 10 and 11.'),
        ]);
      }
      return comingSoon();
    };
  },
});

// ---------------------------------------------------------------------------
// The component pages: shared building blocks rendered at build time (SSR), so
// the HTML carries every link for crawlers and agents.
// ---------------------------------------------------------------------------

const link = (to, children, attrs = {}) => h(RouterLink, { to, ...attrs }, () => children);
const ext = (href, children) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, children);
const altText = (c) => `${c.name} ${c.repo.split('-').slice(1).join(' ')
  .replace(/\bdaw\b/, 'DAW').replace(/\bdsp\b/, 'DSP').replace(/\bui\b/, 'UI').replace(/\bsdk\b/, 'SDK')} illustration`;
const statusTone = (status) => {
  const s = String(status || '').toLowerCase();
  if (s.includes('ready to use')) return 'sas-status-ready';
  if (s.includes('ready to try')) return 'sas-status-try';
  return 'sas-status-preview';
};
const statusBadge = (c) => h('span', {
  class: `sas-status ${statusTone(c.status)}`,
}, c.status);

// Header image of a component page: blended into the site background.
const ComponentHero = defineComponent({
  name: 'ComponentHero',
  props: { repo: { type: String, required: true } },
  setup(props) {
    return () => {
      const c = byRepo(props.repo);
      return h('div', { class: 'sas-hero-art' }, [
        h('img', {
          src: imageUrl(c, 'md'),
          srcset: `${imageUrl(c, 'md')} 1200w, ${imageUrl(c, 'lg')} 1774w`,
          sizes: '(max-width: 960px) 100vw, 900px',
          width: 1200,
          height: 600,
          alt: altText(c),
        }),
      ]);
    };
  },
});

// Key facts of one component: repo, licence, status, layer, crate names.
const PUBLISHED = new Map(crateList.crates.map((c) => [c.name, c.version]));

const ComponentFacts = defineComponent({
  name: 'ComponentFacts',
  props: { repo: { type: String, required: true } },
  setup(props) {
    return () => {
      const c = byRepo(props.repo);
      const row = (k, v) => h('tr', [h('th', k), h('td', v)]);
      return h('table', { class: 'sas-facts' }, [h('tbody', [
        row('Repository', ext(repoUrl(c), repoUrl(c).replace('https://', ''))),
        row('License', [ext(licenseUrl(c), 'MIT'), ', free for commercial and closed-source use']),
        row('Status', statusBadge(c)),
        row('Layer', [c.row, ' (', link('/components/#how-they-stack', 'how the layers stack'), ')']),
        row('Crates or package family', h('code', c.crates)),
        ...(c.add ? [row('Add it to your project', [
          h('code', `cargo add ${c.add.join(' ')}`),
          ` (${c.add.map((name) => `${name} ${PUBLISHED.get(name)}`).join(', ')} on `, ext('https://crates.io', 'crates.io'), '). The repository can be ahead of it.',
        ])] : []),
      ])]);
    };
  },
});

const ComponentStatus = defineComponent({
  name: 'ComponentStatus',
  props: { repo: { type: String, required: true } },
  setup(props) {
    return () => {
      const c = byRepo(props.repo);
      return h('p', [c.statusDetail, ' ', ext(repoUrl(c) + (c.statusSource || '#readme'), c.statusSource ? 'Implementation source' : 'Repository README')]);
    };
  },
});

// The grid of all twelve components, each with its image and one-line role.
const ComponentGrid = defineComponent({
  name: 'ComponentGrid',
  setup() {
    return () => h('div', { class: 'sas-grid' }, COMPONENTS.map((c) => h('div', { class: 'sas-card' }, [
      h('div', { class: 'sas-card-layer' }, c.row),
      link(pagePath(c), [
        h('div', { class: 'sas-card-art' }, [
          h('img', {
            src: imageUrl(c, 'sm'),
            srcset: `${imageUrl(c, 'sm')} 600w, ${imageUrl(c, 'md')} 1200w`,
            sizes: '(max-width: 719px) 90vw, 300px',
            width: 600,
            height: 300,
            loading: 'lazy',
            alt: altText(c),
          }),
        ]),
        h('div', { class: 'sas-card-name' }, c.name),
      ], { class: 'sas-card-link' }),
      h('div', { class: 'sas-card-role' }, c.short),
      h('div', { class: 'sas-card-meta' }, [
        statusBadge(c),
        ext(repoUrl(c), c.repo),
      ]),
    ])));
  },
});

// The shared table of all twelve components; `current` is highlighted.
const ComponentTable = defineComponent({
  name: 'ComponentTable',
  props: { current: { type: String, default: '' } },
  setup(props) {
    return () => h('table', { class: 'sas-table' }, [
      h('thead', [h('tr', ['Component', 'Repository', 'Role', 'Status'].map((t) => h('th', t)))]),
      h('tbody', COMPONENTS.map((c) => h('tr', { class: c.repo === props.current ? 'sas-current' : '' }, [
        h('td', link(pagePath(c), c.name)),
        h('td', ext(repoUrl(c), c.repo)),
        h('td', c.role),
        h('td', statusBadge(c)),
      ]))),
    ]);
  },
});

// The layer diagram. Dependencies point down, never up.
const LayerStack = defineComponent({
  name: 'LayerStack',
  props: { current: { type: String, default: '' } },
  setup(props) {
    return () => h('div', { class: 'sas-stack' }, ROWS.map((row) => h('div', { class: 'sas-stack-row' }, [
      h('div', { class: 'sas-stack-label' }, row),
      h('div', { class: 'sas-stack-items' }, COMPONENTS.filter((c) => c.row === row).map((c) => link(
        pagePath(c),
        [c.name, ' ', h('small', { class: 'sas-stack-plain' }, c.plain)],
        { class: ['sas-stack-item', c.repo === props.current ? 'sas-current' : ''] },
      ))),
    ])));
  },
});

const DOWNLOAD_HREF_PATTERN = /storage\.googleapis\.com\/docs-assets\/signals-and-sorcery[-_]/;

function findDownloadAnchor(target) {
  // Walk up to 3 ancestors looking for an <a> with a matching href. Three is
  // enough for the markdown-rendered button structure (a > strong > text).
  let el = target;
  for (let i = 0; i < 4 && el; i += 1) {
    if (el.tagName === 'A' && el.href && DOWNLOAD_HREF_PATTERN.test(el.href)) {
      return el;
    }
    el = el.parentElement;
  }
  return null;
}

function extractPlatformInfo(href) {
  const lower = href.toLowerCase();
  // Mac installers ship as .dmg, Windows as .exe (electron-builder NSIS).
  // Fall back to substring hints so a future .msi/.zip still classifies.
  let os = 'unknown';
  if (lower.endsWith('.dmg') || lower.includes('mac')) {
    os = 'mac';
  } else if (lower.endsWith('.exe') || lower.endsWith('.msi') || lower.includes('win')) {
    os = 'windows';
  } else if (lower.endsWith('.deb') || lower.endsWith('.appimage')) {
    os = 'linux';
  }
  const arch = lower.includes('arm64') ? 'arm64' : 'x64';
  // signals-and-sorcery-6_0_1-arm64.dmg, signals-and-sorcery_6.0.4_amd64.deb, signals-and-sorcery-6.0.4-x86_64.AppImage
  const versionMatch = /signals-and-sorcery[-_](\d+[._]\d+[._]\d+)/.exec(href);
  const appVersion = versionMatch ? versionMatch[1].replace(/_/g, '.') : 'unknown';
  return { os, arch, appVersion };
}

function handleDownloadInteraction(event) {
  const anchor = findDownloadAnchor(event.target);
  if (!anchor) return;

  // gtag is installed by the inline snippet in config.js; undefined in
  // dev/SSR contexts, in which case we silently no-op.
  if (typeof window.gtag === 'function') {
    const { os, arch, appVersion } = extractPlatformInfo(anchor.href);
    // `os` = which BUILD was grabbed (mac/windows); GA4's auto-collected
    // operatingSystem dimension separately records what OS the visitor was
    // ON, so cross-platform downloads are visible too.
    window.gtag('event', 'download_click', {
      os,
      arch,
      app_version: appVersion,
    });
  }
}

export default defineClientConfig({
  enhance({ app, router }) {
    app.component('DownloadLinks', DownloadLinks);
    app.component('StudioDownload', StudioDownload);
    app.component('LabDownloadsPortal', LabDownloadsPortal);
    app.component('ReleaseList', ReleaseList);
    app.component('ExampleGallery', ExampleGallery);
    app.component('HearComponents', HearComponents);
    app.component('PlatformMap', PlatformMap);
    app.component('SharedLibraries', SharedLibraries);
    app.component('ComponentHero', ComponentHero);
    app.component('ComponentFacts', ComponentFacts);
    app.component('ComponentGrid', ComponentGrid);
    app.component('ComponentStatus', ComponentStatus);
    app.component('ComponentTable', ComponentTable);
    app.component('LayerStack', LayerStack);

    if (typeof window === 'undefined') return;

    // Use a single delegated mousedown listener so it picks up future download
    // buttons added on later releases without re-binding.
    window.addEventListener('mousedown', handleDownloadInteraction, { capture: true });

    // SPA page_views. The initial load is reported by gtag('config') in the
    // head snippet; from.matched is empty exactly (and only) for that first
    // navigation, so skipping it avoids a double count.
    router.afterEach((to, from) => {
      if (typeof window.gtag !== 'function') return;
      if (from.matched.length === 0) return;
      window.gtag('event', 'page_view', {
        page_path: to.fullPath,
        page_location: window.location.origin + to.fullPath,
        page_title: document.title,
      });
    });
  },
});
