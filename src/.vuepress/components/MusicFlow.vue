<script setup>
import { computed, ref } from 'vue'
import { usePageFrontmatter } from '@vuepress/client'
import AutoLink from '@theme/AutoLink.vue'
import ecosystem from '../ecosystem.json'
import { GITHUB } from '../components-data.js'

const frontmatter = usePageFrontmatter()
const { lab, score, player } = ecosystem
const parts = Object.keys(score.parts)
const route = ref('')
const current = computed(() => route.value.at(-1) || parts[0])
const describe = order => Array.from(order, key => score.parts[key].name).join(' → ')
const art = '/images/components/'
const asset = '/images/interactive/'
const paths = computed(() => [
  { name: route.value ? 'Your path' : player.paths[0].name, order: route.value || player.paths[0].order },
  player.paths[1],
])

// A visual example of the authored routes. There is no audio or automatic timer.
function moveTo(key) {
  if (current.value === key) return
  route.value = ((route.value || parts[0]) + key).slice(-4)
}
</script>

<template>
  <header class="music-flow" id="interactive-music">
    <div class="flow-heading">
      <p class="map-kicker sas-home-kicker">✦ Interactive Music &amp; Open-Source Rust Audio</p>
      <h1 id="main-title">{{ frontmatter.heroText }}</h1>
      <p>{{ frontmatter.tagline }}</p>
    </div>

    <div class="score-frame">
      <div class="score-caption"><span>Target architecture</span></div>
      <div class="flow-stages">
        <section class="flow-stage author">
          <h2><RouterLink to="/app/">{{ lab.product }}</RouterLink></h2>
          <p class="stage-role">{{ lab.role }}</p>
          <div class="stage-art">
            <img :src="art + 'audio-ui-og.jpg'" width="1200" height="630" alt="" />
            <span class="flow-jack">Export</span>
          </div>
          <p class="flow-platforms">{{ lab.platforms.join('  ·  ') }}</p>
          <div class="stage-detail">
            <div class="piano-roll" aria-label="Three parts of the song">
              <span v-for="key in parts" :key="key" :style="{ color: score.parts[key].color }">
                {{ key }} · {{ score.parts[key].name }}
              </span>
              <div class="track-names"><span v-for="track in lab.tracks" :key="track">{{ track }}</span></div>
              <img :src="asset + 'notes.svg'" alt="" width="450" height="110" />
            </div>
          </div>
          <p class="stage-copy">Generate the parts of a song. Prepare a transition from each part to every other part.</p>
        </section>

        <section class="flow-stage format">
          <h2><a :href="GITHUB + '/runepact-contract'">{{ score.format }}</a></h2>
          <p class="stage-role">{{ score.role }}</p>
          <div class="stage-art">
            <div class="route-dial" role="group" aria-label="Trace a path through the song">
              <button
                v-for="key in parts" :key="key" type="button" :class="'note-' + key"
                :style="{ backgroundColor: score.parts[key].color }"
                :title="score.parts[key].name" :aria-label="key + ' · ' + score.parts[key].name"
                :aria-pressed="current === key" @click="moveTo(key)"
              >{{ key }}</button>
            </div>
            <span class="flow-jack">Load</span>
          </div>
          <div class="flow-platforms route-hint" aria-live="polite">
            <template v-if="route">
              <span>{{ describe(route) }}</span>
              <button type="button" @click="route = ''">Reset</button>
            </template>
            <template v-else>Choose B or C to trace a path from A.</template>
          </div>
          <div class="stage-detail">
            <img class="signal-traces" :src="asset + 'stems.svg'" alt="" width="420" height="145" />
          </div>
          <p class="stage-copy">One file carries the audio stems, musical timing and rules for changing parts.</p>
        </section>

        <section class="flow-stage listener">
          <h2><a href="https://signalsandsorceryapi.com/">{{ player.product }}</a></h2>
          <p class="stage-role">Interactive player</p>
          <div class="stage-art">
            <img :src="art + 'audio-media-og.jpg'" width="1200" height="630" alt="" />
          </div>
          <p class="flow-platforms">{{ player.platforms.join('  ·  ') }}</p>
          <div class="stage-detail">
            <div class="music-paths">
              <div v-for="path in paths" :key="path.name" class="music-path">
                <span>{{ path.name }}</span>
                <ol :aria-label="describe(path.order)">
                  <li v-for="(key, i) in path.order" :key="i" :style="{ backgroundColor: score.parts[key].color }">{{ key }}</li>
                </ol>
              </div>
            </div>
          </div>
          <p class="stage-copy">Choose the next part while the song plays, or let the player decide where to go.</p>
        </section>
      </div>
    </div>

    <div class="flow-release" id="signals-sorcery-lab">
      <div class="flow-release-copy">
        <p class="sas-release-kicker">✦ Live Today in Browser &amp; Desktop</p>
        <h2>What you can use today</h2>
        <p><a class="sas-link-brass" href="https://signalsandsorceryapi.com/lab/">Web Lab</a> runs directly in your browser with cloud projects, the Simulacrum synth, drums, audio-generated transitions, and playable <code>.sasplay</code> export &amp; publishing.
          <RouterLink class="sas-link-brass" to="/downloads/">Desktop Lab</RouterLink> runs natively on macOS, Windows, and Linux with the full workstation suite, including the timeline Arranger.
          <a href="https://signalsandsorceryapi.com/">Minstrel</a> plays published and local <code>.sasplay</code> songs interactively in your browser — jump between scenes, trigger Stay reprises, or let Wander vary the arrangement.</p>
        <p>Hear something now, with nothing to install: play an <RouterLink to="/examples/">example app</RouterLink>
          in your browser. In the <a href="/examples/adaptive-soundtrack/">adaptive soundtrack</a> you choose
          where the music goes next.</p>
        <p>Early audiovisual previews made with Lab are live at
          <a href="https://terminalcity.music/">Terminal City</a>; interactive <code>.sasplay</code> releases are planned.</p>
      </div>
      <div class="music-actions sas-release-actions">
        <AutoLink
          v-for="(action, idx) in frontmatter.actions"
          :key="action.text"
          :item="action"
          class="music-button"
          :class="[action.type, idx === 0 ? 'sas-btn-brass' : idx === 1 ? 'sas-btn-jade' : 'sas-btn-slate']"
        />
      </div>
    </div>
  </header>
</template>
