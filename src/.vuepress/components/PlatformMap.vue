<script setup>
import { computed, ref } from 'vue'
import { COMPONENTS, GITHUB, pagePath } from '../components-data.js'
import data from '../ecosystem.json'

const { lab, score, player, shared, dedicated, interface: ui } = data
const products = [lab, player]
const selected = ref(['', ''])
const { engine, session, graph, host, sdk, player: core, director } = dedicated
const contract = GITHUB + '/sas-interactive-contract'
const external = {
  [score.format]: contract,
  [player.product]: GITHUB + '/minstrel-audio-player',
  [player.director]: GITHUB + '/wayfinder-interactive-music',
}
const componentPage = name => pagePath(COMPONENTS.find(c => c.name === name))
const forLab = ([name, role, use]) => ({ name, role, uses: [use, null] })

// A string spans all platforms for that product. Arrays follow the platform
// order in the editable diagram source. Null means outside the target design.
const groups = [
  { title: 'Interactive format', rows: [
    { name: score.format, role: score.role, uses: [score.export, score.load] },
  ] },
  { title: 'Shared Rust libraries', rows: shared.map(({ name, role, map }) => ({
    name, role, uses: map.length === 2 ? map : [map.slice(0, lab.platforms.length), map.slice(lab.platforms.length)],
  })) },
  { title: 'Components by product', rows: [
    forLab([lab.engine, ...engine]), forLab(session), forLab(graph),
    forLab([host[0], host[1], [host[2][0], host[2][1], host[2][1], host[2][2]]]),
    forLab(sdk),
    { name: player.product, role: core[0], uses: [null, core[1]] },
    { name: player.director, role: director[0], uses: [null, director[1]] },
  ] },
  { title: 'Optional interface toolkit', rows: [
    { name: ui[0], role: ui[1], uses: [ui[2], [ui[3], null, null]] },
  ] },
]

const platforms = computed(() => products.map(({ platforms }, side) =>
  selected.value[side] ? [selected.value[side]] : platforms,
))
const adapter = (values, side, platform) => values[products[side].platforms.indexOf(platform)]
</script>

<template>
  <section class="platform-map" id="component-map" aria-labelledby="map-title">
    <div class="map-banner">
      <img src="/images/components/daw-engine-og.jpg" alt="" width="1200" height="630" />
      <div>
        <p class="map-kicker">Target architecture</p>
        <h1 id="map-title">Component map</h1>
        <p>How Lab and Minstrel use the same Rust libraries to create and play interactive music.</p>
      </div>
      <img src="/images/components/audio-platform-og.jpg" alt="" width="1200" height="630" />
    </div>
    <form class="platform-filters" @submit.prevent>
      <div>
        <strong>Compare platforms</strong>
        <p>Choose a target for each product, or see all targets.</p>
      </div>
      <label v-for="(product, side) in products" :key="product.product">
        <span>{{ product.product }}</span>
        <select v-model="selected[side]">
          <option value="">All platforms</option>
          <option v-for="target in product.platforms" :key="target" :value="target">{{ target }}</option>
        </select>
      </label>
    </form>
    <table class="map-matrix">
      <caption>Planned roles by platform. <RouterLink to="#all-components-at-a-glance">Check current support</RouterLink> in the component catalog.</caption>
      <thead>
        <tr>
          <th scope="col">Component</th>
          <th v-for="(product, side) in products" :key="product.product" scope="col">
            <span class="map-product">{{ product.product }}</span>
            <span class="map-ports"><span v-for="target in platforms[side]" :key="target">{{ target }}</span></span>
          </th>
        </tr>
      </thead>
      <tbody v-for="group in groups" :key="group.title">
        <tr class="map-group"><th scope="rowgroup" colspan="3"><span class="music-rule">{{ group.title }}</span></th></tr>
        <tr v-for="row in group.rows" :key="row.name" class="map-line">
          <th scope="row">
            <a v-if="external[row.name]" :href="external[row.name]">{{ row.name }}</a>
            <RouterLink v-else :to="componentPage(row.name)">{{ row.name }}</RouterLink>
            <span>{{ row.role }}</span>
          </th>
          <td v-for="(use, side) in row.uses" :key="side" :class="{ unused: use === null }">
            <span class="map-mobile-label">{{ products[side].product }}</span>
            <span v-if="Array.isArray(use)" class="map-ports">
              <span v-for="target in platforms[side]" :key="target">
                <span class="map-mobile-label">{{ target }}</span>
                {{ adapter(use, side, target) ?? '—' }}
              </span>
            </span>
            <span v-else>{{ use ?? '—' }}</span>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
