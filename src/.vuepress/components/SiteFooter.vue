<script setup>
import { GITHUB } from '../components-data.js'
</script>

<template>
  <footer class="sas-site-footer" role="contentinfo">
    <div class="sas-footer-divider" aria-hidden="true">
      <span>✦</span>
    </div>

    <div class="sas-footer-inner">
      <div class="sas-footer-brand">
        <div class="sas-footer-logo-row">
          <span class="sas-monogram-chip sas-footer-monogram" aria-hidden="true">S<span>&amp;</span>S</span>
          <div>
            <div class="sas-footer-title">Signals <span class="sas-brand-amp">&amp;</span> Sorcery</div>
            <div class="sas-footer-kicker">Interactive Music &amp; Rust Audio</div>
          </div>
        </div>
        <p class="sas-footer-summary">
          Author harmonic scenes and transitions in Lab, experience living multi-path songs in Minstrel,
          and build audio software from MIT-licensed Rust crates.
        </p>
        <div class="sas-footer-ctas">
          <a class="sas-footer-pill brass" href="https://signalsandsorceryapi.com/lab/">
            Launch Web Lab →
          </a>
          <a class="sas-footer-pill jade" href="https://signalsandsorceryapi.com/">
            Open Minstrel →
          </a>
        </div>
      </div>

      <nav class="sas-footer-col" aria-label="Applications">
        <h4>Applications</h4>
        <ul>
          <li><a href="https://signalsandsorceryapi.com/lab/">Web Lab (Browser)</a></li>
          <li><a href="https://signalsandsorceryapi.com/">Minstrel Player</a></li>
          <li><RouterLink to="/downloads/">Desktop Lab Downloads</RouterLink></li>
          <li><RouterLink to="/getting-started/">Getting Started</RouterLink></li>
          <li><RouterLink to="/system-requirements/">System Requirements</RouterLink></li>
        </ul>
      </nav>

      <nav class="sas-footer-col" aria-label="Rust Components & Blueprints">
        <h4>Rust &amp; Blueprints</h4>
        <ul>
          <li><RouterLink to="/components/">Platform Component Map</RouterLink></li>
          <li><RouterLink to="/components/#all-components-at-a-glance">All 12 Rust Crates</RouterLink></li>
          <li><RouterLink to="/examples/">24 Browser Example Apps</RouterLink></li>
          <li><RouterLink to="/build-audio-apps/">Build Audio Apps Guide</RouterLink></li>
          <li><a href="/llms.txt">Agent Crate Index (llms.txt)</a></li>
        </ul>
      </nav>

      <nav class="sas-footer-col" aria-label="Automation & Guild">
        <h4>Automation &amp; Guild</h4>
        <ul>
          <li><RouterLink to="/automation/">CLI &amp; MCP Agent Automation</RouterLink></li>
          <li><RouterLink to="/plugin-sdk/">Lab Plugin SDK</RouterLink></li>
          <li><RouterLink to="/app/">Lab Workstation Guide</RouterLink></li>
          <li><RouterLink to="/guild/">About Signals &amp; Sorcery</RouterLink></li>
          <li><a :href="GITHUB" target="_blank" rel="noopener noreferrer">GitHub Organization ↗</a></li>
        </ul>
      </nav>
    </div>

    <div class="sas-footer-legal">
      <span>Made by Steve Hiehn · Rust audio crates MIT-licensed · Desktop Lab GPL-3.0-only</span>
      <div class="sas-footer-legal-links">
        <RouterLink to="/open-source-notices/">Open-Source Notices</RouterLink>
        <RouterLink to="/privacy-policy/">Privacy Policy</RouterLink>
        <RouterLink to="/terms-of-service/">Terms of Service</RouterLink>
      </div>
    </div>
  </footer>
</template>
