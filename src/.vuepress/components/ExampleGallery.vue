<script setup>
import { computed, ref } from 'vue'

const CATEGORIES = [
  { id: 'all', label: 'All Blueprints' },
  { id: 'rhythm', label: 'Rhythm & Looping' },
  { id: 'synths', label: 'Synths & Sound Design' },
  { id: 'theory', label: 'Sequencing & Theory' },
  { id: 'recording', label: 'Recording & Editing' },
  { id: 'mixing', label: 'Mixing & Arrangement' },
  { id: 'interactive', label: 'Interactive & Diagnostics' },
]

const APPS = [
  {
    slug: 'drum-machine',
    title: 'Drum machine',
    category: 'rhythm',
    tag: 'Start here',
    blurb: 'Eight drums, sixteen steps, swing, and six live-switchable styles in 4/4, 3/4, or 6/8.',
  },
  {
    slug: 'music-theory-explorer',
    title: 'Music theory explorer',
    category: 'theory',
    tag: 'Harmony',
    blurb: 'Hear any chord across twelve keys and five scales, see where it leads, and loop eight bars.',
  },
  {
    slug: 'adaptive-soundtrack',
    title: 'Adaptive soundtrack',
    category: 'interactive',
    tag: 'Game audio',
    blurb: 'Walk across a map as bar-synced musical bridges and proximity stems follow your movement.',
  },
  {
    slug: 'build-your-own-synth',
    title: 'Build your own synth',
    category: 'synths',
    tag: 'Synthesis',
    blurb: 'Four-wave oscillator, noise, resonant filter curve, ADSR envelope, LFO, and playable keys.',
  },
  {
    slug: 'looper',
    title: 'Looper',
    category: 'rhythm',
    tag: 'Live pads',
    blurb: 'Four rotating waveform discs above eight playable drum & instrument pads with live overdubs.',
  },
  {
    slug: 'patch-bay',
    title: 'Patch bay',
    category: 'synths',
    tag: 'Modular',
    blurb: 'Connect oscillators, filters, and echoes across a modular table with patch cables.',
  },
  {
    slug: 'sampler',
    title: 'Sampler',
    category: 'synths',
    tag: 'Sampling',
    blurb: 'Drop any sound onto the page, set seamless loop crossfades, and play it chromatically.',
  },
  {
    slug: 'piano-roll',
    title: 'Piano roll',
    category: 'theory',
    tag: 'Sequencer',
    blurb: 'Draw notes and velocities on a live grid and sculpt melodies while the loop plays.',
  },
  {
    slug: 'arranger',
    title: 'Arranger',
    category: 'mixing',
    tag: 'Timeline',
    blurb: 'Place, split, repeat, and crossfade multi-track clips on a sample-accurate timeline.',
  },
  {
    slug: 'pedalboard',
    title: 'Pedalboard',
    category: 'synths',
    tag: 'Guitar FX',
    blurb: 'Four chained stompboxes — Squeeze, Echo, Drive, and Tone — with live bypass switches.',
  },
  {
    slug: 'mixer',
    title: 'Mixer',
    category: 'mixing',
    tag: 'Console',
    blurb: 'Eight channel strips plus master bus with faders, meters, pan, mute/solo, and aux sends.',
  },
  {
    slug: 'clip-launcher',
    title: 'Clip launcher',
    category: 'rhythm',
    tag: 'Session grid',
    blurb: 'Twenty quantized loops across five tracks and five scenes that trigger cleanly on the bar.',
  },
  {
    slug: 'wave-editor',
    title: 'Wave editor',
    category: 'recording',
    tag: 'Sample edit',
    blurb: 'Cut, copy, paste, fade, normalize, and repair recordings down to the individual sample.',
  },
  {
    slug: 'media-player',
    title: 'Media player',
    category: 'mixing',
    tag: 'Gapless',
    blurb: 'Gapless WAV/AIFF playback with click-free seeking and touch-friendly A/B loop grips.',
  },
  {
    slug: 'slow-downer',
    title: 'Slow-downer',
    category: 'recording',
    tag: 'Practice',
    blurb: 'Slow down a solo to learn every phrase while keeping pitch steady — or transpose cleanly.',
  },
  {
    slug: 'play-it-in',
    title: 'Play it in',
    category: 'rhythm',
    tag: 'Quantize',
    blurb: 'Tap notes live over a four-bar beat and dial timing tightness continuously from 0 to 100%.',
  },
  {
    slug: 'best-take',
    title: 'Best take',
    category: 'recording',
    tag: 'Comping',
    blurb: 'Audition three recorded passes of a four-bar phrase and swipe together the strongest composite.',
  },
  {
    slug: 'demo-tape',
    title: 'Demo tape',
    category: 'recording',
    tag: '4-track',
    blurb: 'One-bar count-in recording over a four-bar groove with level, pan, and latency nudge.',
  },
  {
    slug: 'tracks-from-disk',
    title: 'Tracks from disk',
    category: 'recording',
    tag: 'Streaming',
    blurb: 'Stream up to 24 hour-long multitrack stems simultaneously with live read-ahead meters.',
  },
  {
    slug: 'tempo-track',
    title: 'Tempo track',
    category: 'theory',
    tag: 'Tempo map',
    blurb: 'Draw stepped or ramped tempo curves across eight bars and hear beats stretch smoothly.',
  },
  {
    slug: 'song-from-text',
    title: 'Song from text',
    category: 'theory',
    tag: 'Text score',
    blurb: 'Write a multi-scene tune in plain readable text notation, press Play, and hear it arranged.',
  },
  {
    slug: 'automation',
    title: 'Automation',
    category: 'mixing',
    tag: 'Envelopes',
    blurb: 'Four synchronized automation lanes sweeping level, filter cutoff, stereo pan, and echo.',
  },
  {
    slug: 'song-inspector',
    title: 'Song inspector',
    category: 'interactive',
    tag: '.sasplay',
    blurb: 'Drop in any .sasplay interactive song to inspect its scenes, transitions, tempo, and loudness.',
  },
  {
    slug: 'sound-check',
    title: 'Sound check',
    category: 'interactive',
    tag: 'Telemetry',
    blurb: 'Measure your phone or computer audio callback stability and glitch count with one button.',
  },
]

const activeCategory = ref('all')
const query = ref('')

const countFor = (catId) =>
  catId === 'all' ? APPS.length : APPS.filter((a) => a.category === catId).length

const filteredApps = computed(() => {
  const q = query.value.trim().toLowerCase()
  return APPS.filter((app) => {
    const catOk = activeCategory.value === 'all' || app.category === activeCategory.value
    if (!catOk) return false
    if (!q) return true
    return (
      app.title.toLowerCase().includes(q) ||
      app.blurb.toLowerCase().includes(q) ||
      app.tag.toLowerCase().includes(q)
    )
  })
})
</script>

<template>
  <section class="sas-examples-portal" aria-labelledby="examples-portal-title">
    <header class="flow-heading sas-portal-heading">
      <p class="map-kicker">✦ 24 Browser-Playable Rust + WebAssembly Blueprints</p>
      <h1 id="examples-portal-title">Example audio apps</h1>
      <p>
        Complete single-file music apps built from the open-source Signals &amp; Sorcery Rust crates —
        nothing to install and no account required. New here? Start with the
        <a href="/examples/drum-machine/">drum machine</a>.
      </p>
    </header>

    <div class="score-frame sas-blueprint-frame">
      <p class="score-caption"><span>Click &amp; Play in Your Browser · Read the Formula Below</span></p>

      <div class="sas-blueprint-controls">
        <div class="sas-category-pills" role="tablist" aria-label="Filter example apps by category">
          <button
            v-for="cat in CATEGORIES"
            :key="cat.id"
            type="button"
            role="tab"
            :aria-selected="activeCategory === cat.id"
            class="sas-cat-pill"
            :class="{ active: activeCategory === cat.id }"
            @click="activeCategory = cat.id"
          >
            <span>{{ cat.label }}</span>
            <small>{{ countFor(cat.id) }}</small>
          </button>
        </div>

        <div class="sas-search-wrap">
          <input
            v-model="query"
            type="search"
            class="sas-blueprint-search"
            placeholder="Search 24 blueprints…"
            aria-label="Search example audio apps"
          />
        </div>
      </div>

      <div v-if="filteredApps.length" class="sas-blueprint-grid">
        <article
          v-for="(app, index) in filteredApps"
          :key="app.slug"
          class="sas-blueprint-card"
        >
          <a class="sas-blueprint-thumb" :href="`/examples/${app.slug}/`">
            <img
              :src="`/examples/${app.slug}/${app.slug}.jpg`"
              width="600"
              height="315"
              :loading="index < 6 ? 'eager' : 'lazy'"
              :alt="`${app.title} preview`"
            />
            <span class="sas-blueprint-tag">{{ app.tag }}</span>
          </a>
          <div class="sas-blueprint-body">
            <h3>
              <a :href="`/examples/${app.slug}/`">{{ app.title }}</a>
            </h3>
            <p>{{ app.blurb }}</p>
            <div class="sas-blueprint-actions">
              <a class="sas-play-link" :href="`/examples/${app.slug}/`">▶ Play in Browser</a>
              <a class="sas-recipe-link" :href="`#${app.slug}`">How it's made ↓</a>
            </div>
          </div>
        </article>
      </div>
      <p v-else class="sas-blueprint-empty">
        No blueprints matched “{{ query }}”.
        <button type="button" class="sas-reset-link" @click="query = ''; activeCategory = 'all'">
          Show all 24 blueprints
        </button>
      </p>
    </div>
  </section>
</template>
