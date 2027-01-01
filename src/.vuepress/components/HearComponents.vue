<script setup>
// The first thing on the Grimoire page: four example apps that play in the browser.
const APPS = [
  { slug: 'drum-machine', title: 'Drum machine', tag: 'Timing', blurb: 'Change between 4/4, 3/4 and 6/8 while it plays.', uses: 'Orrery · Procession · Cantrips' },
  { slug: 'clip-launcher', title: 'Clip launcher', tag: 'Launching', blurb: 'Twenty loops that start and stop on the bar.', uses: 'Orrery · Cantrips · Scriptorium' },
  { slug: 'wave-editor', title: 'Wave editor', tag: 'Audio files', blurb: 'Cut, fade and repair a recording, and undo it.', uses: 'Cantrips · Scriptorium · Runecraft' },
  { slug: 'adaptive-soundtrack', title: 'Adaptive soundtrack', tag: 'Interactive', blurb: 'Walk across a map, and the music follows in time.', uses: 'Wayfinder · Leyline · Cantrips' },
]
</script>

<template>
  <section class="sas-hear" aria-labelledby="hear-the-components">
    <h2 id="hear-the-components">Hear the components</h2>
    <p>
      Four small apps, built from the same open-source libraries. They play in your browser, with nothing to install.
      The engine itself is a developer preview: on its own it plays only a test tone so far.
    </p>
    <div class="sas-blueprint-grid">
      <article v-for="app in APPS" :key="app.slug" class="sas-blueprint-card">
        <a class="sas-blueprint-thumb" :href="`/examples/${app.slug}/`" tabindex="-1" aria-hidden="true">
          <img :src="`/examples/${app.slug}/${app.slug}.jpg`" width="600" height="315" alt="" />
          <span class="sas-blueprint-tag">{{ app.tag }}</span>
        </a>
        <div class="sas-blueprint-body">
          <h3><a :href="`/examples/${app.slug}/`">{{ app.title }}</a></h3>
          <p>{{ app.blurb }}</p>
          <p class="sas-hear-uses">{{ app.uses }}</p>
          <div class="sas-blueprint-actions">
            <a class="sas-play-link" :href="`/examples/${app.slug}/`" :aria-label="`Play the ${app.title.toLowerCase()} in your browser`">▶ Play</a>
            <a class="sas-recipe-link" :href="`/examples/${app.slug}/tutorial/`" :aria-label="`How the ${app.title.toLowerCase()} is made`">How it's made</a>
          </div>
        </div>
      </article>
    </div>
    <p class="sas-hear-more"><a href="/examples/">All 24 example apps</a></p>
  </section>
</template>
