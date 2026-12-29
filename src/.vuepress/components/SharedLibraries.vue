<script setup>
import { COMPONENTS, GITHUB, pagePath } from '../components-data.js'
import { lab, player, shared } from '../ecosystem.json'
const componentPage = name => pagePath(COMPONENTS.find(c => c.name === name))
</script>

<template>
  <section class="music-shared" id="components" aria-labelledby="shared-title">
    <h2 class="music-rule" id="shared-title">Shared Rust components</h2>
    <div class="music-engines">
      <div class="sas-engine-lab">
        <span class="sas-engine-kicker brass">✦ Lab Workstation Engine</span>
        <h3><RouterLink :to="componentPage(lab.engine)">{{ lab.engine }}</RouterLink></h3>
        <p>Lab’s DAW engine manages the project, routes audio and renders stems.</p>
      </div>
      <div class="sas-engine-minstrel">
        <span class="sas-engine-kicker jade">✦ Minstrel Transition Director</span>
        <h3><a :href="GITHUB + '/wayfinder-interactive-music'">{{ player.director }}</a></h3>
        <p>Minstrel uses Wayfinder to time the change between parts with a bridge or crossfade.</p>
      </div>
    </div>
    <table class="music-roles">
      <thead><tr><th scope="col">In Lab</th><th scope="col">Library</th><th scope="col">In Minstrel</th></tr></thead>
      <tbody>
        <tr v-for="row in shared" :key="row.name">
          <td data-label="Lab">{{ row.lab }}</td>
          <th scope="row"><RouterLink :to="componentPage(row.name)">{{ row.name }}</RouterLink></th>
          <td data-label="Minstrel">{{ row.player }}</td>
        </tr>
      </tbody>
    </table>
    <div class="music-actions">
      <RouterLink class="music-button primary" to="/components/#component-map">Explore the platform map</RouterLink>
      <RouterLink class="music-button secondary" to="/build-audio-apps/">Build an audio app</RouterLink>
    </div>
  </section>
</template>
