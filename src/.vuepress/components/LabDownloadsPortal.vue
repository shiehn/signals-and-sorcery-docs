<script setup>
import { ref } from 'vue'
import { sourceUrl } from '../source-link.js'

const rawPlatforms = typeof __SAS_DOWNLOAD_PLATFORMS__ === 'undefined' ? {} : __SAS_DOWNLOAD_PLATFORMS__

const published = (entry) =>
  entry && typeof entry.url === 'string' && /^https:\/\//.test(entry.url) ? entry : null

const formatSize = (entry) => {
  if (!entry) return ''
  if (Number.isSafeInteger(entry.bytes) && entry.bytes > 0) {
    const mib = entry.bytes / (1024 * 1024)
    return mib >= 1024 ? `${(mib / 1024).toFixed(2)} GiB` : `${mib.toFixed(1)} MiB`
  }
  return entry.size || ''
}

const releaseNotesPath = (entry, fallback) => {
  if (entry && typeof entry.releaseNotesUrl === 'string') {
    return entry.releaseNotesUrl.replace(/^https?:\/\/signalsandsorcery\.com/, '')
  }
  return fallback
}

const shortSha = (sha) =>
  typeof sha === 'string' && sha.length >= 16 ? `${sha.slice(0, 10)}…${sha.slice(-6)}` : sha || ''

const macArm = published(rawPlatforms.mac?.arm64)
const winX64 = published(rawPlatforms.windows?.x64)
const linuxDeb = published(rawPlatforms.linux?.x64)
const linuxAppImage = published(rawPlatforms.linux?.x64AppImage)

const copiedKey = ref('')
let copyTimer = null

const copySha = async (key, sha) => {
  if (!sha || typeof navigator === 'undefined' || !navigator.clipboard) return
  try {
    await navigator.clipboard.writeText(sha)
    copiedKey.value = key
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copiedKey.value = ''
    }, 2200)
  } catch {
    // Fallback: user can still expand and select the full hash below
  }
}
</script>

<template>
  <div class="sas-portal-downloads">
    <header class="flow-heading sas-portal-heading">
      <p class="map-kicker">✦ Signals &amp; Sorcery Workstation</p>
      <h1>Signals &amp; Sorcery Lab</h1>
      <p>
        Author interactive music, scenes with their own chords, and transitions — instantly in your browser
        or in the full desktop workstation.
      </p>
    </header>

    <!-- Featured Web Lab Hero Frame -->
    <section class="score-frame sas-weblab-hero" aria-labelledby="weblab-hero-title">
      <p class="score-caption"><span>Zero Install · Desktop &amp; Mobile Browser</span></p>
      <div class="sas-weblab-grid">
        <div class="sas-weblab-main">
          <div class="sas-weblab-title-row">
            <span class="sas-monogram-chip" aria-hidden="true">S<span>&amp;</span>S</span>
            <div>
              <span class="sas-pill sas-pill-brass">Instant Browser Edition</span>
              <h2 id="weblab-hero-title">Web Lab</h2>
            </div>
          </div>
          <p class="sas-weblab-lead">
            Sketch interactive scenes on desktop or mobile with zero downloads. Powered by Simulacrum,
            our own synth with 3,369 presets, sample-accurate drums, scene-to-scene transition generation, and direct
            <code>.sasplay</code> publishing to Minstrel.
          </p>
          <ul class="sas-feature-chips" aria-label="Web Lab capabilities">
            <li>✦ Simulacrum Synth, 3,369 Presets</li>
            <li>✦ Generative Chords &amp; Drums</li>
            <li>✦ Scene Transitions</li>
            <li>✦ Publish to Minstrel</li>
          </ul>
          <div class="music-actions sas-hero-actions">
            <a class="music-button primary sas-btn-brass" href="https://signalsandsorceryapi.com/lab/">
              Launch Web Lab →
            </a>
            <a class="music-button secondary" href="https://signalsandsorceryapi.com/">
              Open Minstrel Player
            </a>
          </div>
        </div>

        <aside class="sas-edition-compare" aria-label="Web Lab and Desktop Lab comparison">
          <h3>When to install Desktop Lab</h3>
          <ul>
            <li>
              <strong>13 Built-In Generator Panels</strong>
              <span>Adds Bass, Ensemble, Arpeggiator, Pads, Loops, Stems, Recorder &amp; Mix Assets</span>
            </li>
            <li>
              <strong>VST3 &amp; Audio Unit Hosting</strong>
              <span>Load your own instruments &amp; FX plug-ins with full timeline Arranger</span>
            </li>
            <li>
              <strong>Local Vault &amp; Agent MCP Bridge</strong>
              <span>Offline SQLite projects, stem splitting, and CLI / MCP coding-agent automation</span>
            </li>
          </ul>
        </aside>
      </div>
    </section>

    <!-- Desktop Workstation Section -->
    <div class="sas-section-divider">
      <h2 class="music-rule" id="desktop-lab">Desktop Lab Installers</h2>
      <p class="sas-section-sub">
        Pick the installer for your operating system. Each platform ships on its own release cadence.
        After installing, follow <RouterLink to="/getting-started/#_2-install-and-launch">Getting Started</RouterLink>
        and review the <RouterLink to="/system-requirements/">System Requirements</RouterLink>.
      </p>
    </div>

    <div class="sas-installer-grid">
      <!-- macOS Apple Silicon -->
      <article class="sas-installer-card" aria-labelledby="dl-mac-title">
        <div class="sas-installer-head">
          <div class="sas-os-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
              <rect x="3" y="4" width="18" height="12" rx="2" />
              <path d="M2 19h20M9 16v3M15 16v3" stroke-linecap="round" />
            </svg>
          </div>
          <div>
            <div class="sas-os-badges">
              <span class="sas-pill sas-pill-jade">Apple Silicon</span>
              <span v-if="macArm?.version" class="sas-pill">v{{ macArm.version }}</span>
            </div>
            <h3 id="dl-mac-title">macOS</h3>
          </div>
        </div>

        <p class="sas-installer-req">macOS 13 Ventura or newer · Apple silicon (M1, M2, M3, M4)</p>

        <div v-if="macArm" class="sas-installer-body">
          <a class="sas-download-btn" :href="macArm.url">
            <span>Download for Mac (<code>.dmg</code>)</span>
            <small>{{ formatSize(macArm) }}</small>
          </a>

          <div v-if="macArm.sha256" class="sas-checksum-box">
            <div class="sas-checksum-row">
              <span class="sas-checksum-label">SHA-256</span>
              <code :title="macArm.sha256">{{ shortSha(macArm.sha256) }}</code>
              <button
                type="button"
                class="sas-copy-btn"
                @click="copySha('mac', macArm.sha256)"
              >
                {{ copiedKey === 'mac' ? 'Copied ✓' : 'Copy' }}
              </button>
            </div>
            <details class="sas-checksum-details">
              <summary>Show full digest</summary>
              <code>{{ macArm.sha256 }}</code>
            </details>
          </div>

          <div class="sas-installer-links">
            <a :href="releaseNotesPath(macArm, '/release-notes/6.0.1.html')">
              What {{ macArm.version }} does &amp; release notes →
            </a>
            <a v-if="sourceUrl(macArm)" :href="sourceUrl(macArm)" target="_blank" rel="noopener noreferrer">Source of this version</a>
          </div>
        </div>
        <p v-else class="sas-coming-soon">Coming soon.</p>
      </article>

      <!-- Windows 10 / 11 -->
      <article class="sas-installer-card" aria-labelledby="dl-win-title">
        <div class="sas-installer-head">
          <div class="sas-os-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
              <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1" />
              <rect x="13" y="3.5" width="7.5" height="7.5" rx="1" />
              <rect x="3.5" y="13" width="7.5" height="7.5" rx="1" />
              <rect x="13" y="13" width="7.5" height="7.5" rx="1" />
            </svg>
          </div>
          <div>
            <div class="sas-os-badges">
              <span class="sas-pill sas-pill-brass">64-bit · Beta</span>
              <span v-if="winX64?.version" class="sas-pill">v{{ winX64.version }}</span>
            </div>
            <h3 id="dl-win-title">Windows</h3>
          </div>
        </div>

        <p class="sas-installer-req">Windows 10 or Windows 11 (64-bit x86_64)</p>

        <div v-if="winX64" class="sas-installer-body">
          <a class="sas-download-btn" :href="winX64.url">
            <span>Download Installer (<code>.exe</code>)</span>
            <small>{{ formatSize(winX64) }}</small>
          </a>

          <div v-if="winX64.sha256" class="sas-checksum-box">
            <div class="sas-checksum-row">
              <span class="sas-checksum-label">SHA-256</span>
              <code :title="winX64.sha256">{{ shortSha(winX64.sha256) }}</code>
              <button
                type="button"
                class="sas-copy-btn"
                @click="copySha('win', winX64.sha256)"
              >
                {{ copiedKey === 'win' ? 'Copied ✓' : 'Copy' }}
              </button>
            </div>
            <details class="sas-checksum-details">
              <summary>Show full digest</summary>
              <code>{{ winX64.sha256 }}</code>
            </details>
          </div>

          <p class="sas-platform-note">
            <strong>First-run note:</strong> The beta installer is currently unsigned — if Windows
            SmartScreen appears, choose <strong>More info → Run anyway</strong>. Stem splitting requires AVX2 + FMA.
          </p>

          <div class="sas-installer-links">
            <a :href="releaseNotesPath(winX64, '/release-notes/6.0.5.html')">
              What {{ winX64.version }} does &amp; release notes →
            </a>
            <a v-if="sourceUrl(winX64)" :href="sourceUrl(winX64)" target="_blank" rel="noopener noreferrer">Source of this version</a>
          </div>
        </div>
        <p v-else class="sas-coming-soon">Coming soon.</p>
      </article>

      <!-- Linux x86_64 -->
      <article class="sas-installer-card" aria-labelledby="dl-linux-title">
        <div class="sas-installer-head">
          <div class="sas-os-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
              <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Z" />
              <path d="m8 9 3 3-3 3M13 15h3" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </div>
          <div>
            <div class="sas-os-badges">
              <span class="sas-pill sas-pill-brass">x86_64 · Beta</span>
              <span v-if="(linuxDeb || linuxAppImage)?.version" class="sas-pill">
                v{{ (linuxDeb || linuxAppImage).version }}
              </span>
            </div>
            <h3 id="dl-linux-title">Linux</h3>
          </div>
        </div>

        <p class="sas-installer-req">Ubuntu 22.04+ / Debian (64-bit x86_64) or portable AppImage</p>

        <div v-if="linuxDeb || linuxAppImage" class="sas-installer-body">
          <template v-if="linuxDeb">
            <a class="sas-download-btn" :href="linuxDeb.url">
              <span>Debian / Ubuntu (<code>.deb</code>)</span>
              <small>{{ formatSize(linuxDeb) }}</small>
            </a>
            <div v-if="linuxDeb.sha256" class="sas-checksum-box">
              <div class="sas-checksum-row">
                <span class="sas-checksum-label">.deb SHA-256</span>
                <code :title="linuxDeb.sha256">{{ shortSha(linuxDeb.sha256) }}</code>
                <button
                  type="button"
                  class="sas-copy-btn"
                  @click="copySha('deb', linuxDeb.sha256)"
                >
                  {{ copiedKey === 'deb' ? 'Copied ✓' : 'Copy' }}
                </button>
              </div>
              <details class="sas-checksum-details">
                <summary>Show full digest</summary>
                <code>{{ linuxDeb.sha256 }}</code>
              </details>
            </div>
          </template>

          <template v-if="linuxAppImage">
            <a class="sas-download-btn sas-download-btn-alt" :href="linuxAppImage.url">
              <span>Portable <code>AppImage</code></span>
              <small>{{ formatSize(linuxAppImage) }}</small>
            </a>
            <div v-if="linuxAppImage.sha256" class="sas-checksum-box">
              <div class="sas-checksum-row">
                <span class="sas-checksum-label">AppImage SHA</span>
                <code :title="linuxAppImage.sha256">{{ shortSha(linuxAppImage.sha256) }}</code>
                <button
                  type="button"
                  class="sas-copy-btn"
                  @click="copySha('appimage', linuxAppImage.sha256)"
                >
                  {{ copiedKey === 'appimage' ? 'Copied ✓' : 'Copy' }}
                </button>
              </div>
              <details class="sas-checksum-details">
                <summary>Show full digest</summary>
                <code>{{ linuxAppImage.sha256 }}</code>
              </details>
            </div>
          </template>

          <p class="sas-platform-note">
            <strong>Sandbox note:</strong> Use the <code>.deb</code> on Ubuntu &amp; Debian. The AppImage runs
            only with its security sandbox enabled and directs you to the <code>.deb</code> if the host refuses it.
          </p>

          <div class="sas-installer-links">
            <a :href="releaseNotesPath(linuxDeb || linuxAppImage, '/release-notes/6.0.4.html')">
              What {{ (linuxDeb || linuxAppImage).version }} does &amp; release notes →
            </a>
            <a v-if="sourceUrl(linuxDeb)" :href="sourceUrl(linuxDeb)" target="_blank" rel="noopener noreferrer">Source of this .deb</a>
            <a v-if="sourceUrl(linuxAppImage)" :href="sourceUrl(linuxAppImage)" target="_blank" rel="noopener noreferrer">Source of this AppImage</a>
          </div>
        </div>
        <p v-else class="sas-coming-soon">Coming soon.</p>
      </article>
    </div>

    <!-- Source, Manifest & Verification Footer -->
    <footer class="sas-downloads-footer">
      <div>
        <h3>Source Code &amp; Release Manifest</h3>
        <p>
          The <a href="https://github.com/signalsandsorcery/studio" target="_blank" rel="noopener noreferrer">public Lab repository</a>
          carries the contributor setup and <code>GPL-3.0-only</code> source license. Every installer version and
          SHA-256 checksum on this page is built directly from the machine-readable
          <a href="/downloads.json">download manifest (<code>downloads.json</code>)</a>.
          <span class="sas-muted-inline">(The historical Intel Mac archive has no SHA-256 and is retired.)</span>
        </p>
      </div>
      <nav class="sas-footer-links" aria-label="Lab documentation links">
        <a href="https://signalsandsorceryapi.com/lab/">Launch Web Lab</a>
        <RouterLink to="/getting-started/">Getting Started</RouterLink>
        <RouterLink to="/system-requirements/">System Requirements</RouterLink>
        <RouterLink to="/app/">Lab Guide</RouterLink>
      </nav>
    </footer>
  </div>
</template>
