<script setup>
import { useRouteLocale, useSiteLocaleData } from '@vuepress/client'
import { useThemeLocaleData } from '@vuepress/theme-default/client'
import { computed } from 'vue'

const routeLocale = useRouteLocale()
const siteLocale = useSiteLocaleData()
const themeLocale = useThemeLocaleData()

const brandLink = computed(() => themeLocale.value.home || routeLocale.value || '/')
const brandTitle = computed(() => siteLocale.value.title || 'Signals & Sorcery')
</script>

<template>
  <RouterLink :to="brandLink" class="sas-navbar-brand" :aria-label="brandTitle">
    <svg
      class="sas-brand-crest"
      width="24"
      height="24"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="13.5" stroke="#8AEBBD" stroke-opacity="0.72" stroke-width="1.25" />
      <circle cx="16" cy="16" r="9.5" stroke="#364B59" stroke-width="1" />
      <polygon
        points="16,5.2 26.8,16 16,26.8 5.2,16"
        stroke="#E0A958"
        stroke-opacity="0.9"
        stroke-width="1.2"
        fill="rgba(224, 169, 88, 0.06)"
      />
      <path
        d="M16 9.3 C16.55 14.3 17.7 15.45 22.7 16 C17.7 16.55 16.55 17.7 16 22.7 C15.45 17.7 14.3 16.55 9.3 16 C14.3 15.45 15.45 14.3 16 9.3 Z"
        fill="#8AEBBD"
      />
      <circle cx="16" cy="2.4" r="1.25" fill="#E0A958" />
      <circle cx="29.6" cy="16" r="1.15" fill="#8AEBBD" />
      <circle cx="16" cy="29.6" r="1.25" fill="#E0A958" />
      <circle cx="2.4" cy="16" r="1.15" fill="#8AEBBD" />
    </svg>
    <span class="site-name sas-brand-wordmark">
      Signals <span class="sas-brand-amp">&amp;</span> Sorcery
    </span>
  </RouterLink>
</template>
