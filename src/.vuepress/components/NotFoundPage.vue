<script setup>
import Layout from '@vuepress/theme-default/layouts/Layout.vue'
import SiteFooter from './SiteFooter.vue'
</script>

<template>
  <Layout>
    <template #page>
      <main class="page sas-arcane-page">
        <div class="theme-default-content">
          <h1>Page not found</h1>
          <p>There is no page at this address.</p>
          <ul>
            <li><RouterLink to="/">Home</RouterLink></li>
            <li><RouterLink to="/downloads/">Download Lab</RouterLink></li>
            <li><RouterLink to="/components/">Components</RouterLink></li>
            <li><RouterLink to="/examples/">Example apps</RouterLink></li>
          </ul>
        </div>
        <SiteFooter />
      </main>
    </template>
  </Layout>
</template>
