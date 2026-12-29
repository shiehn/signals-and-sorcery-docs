<script setup>
import PageMeta from '@theme/PageMeta.vue'
import PageNav from '@theme/PageNav.vue'
import SiteFooter from './SiteFooter.vue'
</script>

<template>
  <main class="page sas-arcane-page">
    <slot name="top" />

    <div class="theme-default-content">
      <slot name="content-top" />

      <Content />

      <slot name="content-bottom" />
    </div>

    <PageMeta />

    <PageNav />

    <slot name="bottom" />

    <SiteFooter />
  </main>
</template>
