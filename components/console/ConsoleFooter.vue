<script setup lang="ts">
import { EXPERIENCE_PATH, GITHUB_URL, LINKEDIN_URL, consoleHero } from '~/data/console-homepage'
import { consoleUi } from '~/utils/console-ui'

const route = useRoute()
const onExperience = computed(() => route.path.startsWith(EXPERIENCE_PATH))
const link = [consoleUi.link, 'inline-flex min-h-11 items-center']
</script>

<template>
  <footer class="flex flex-wrap justify-between gap-x-6 gap-y-2 px-5 py-[18px] md:border-t md:border-console-line md:px-8 md:pb-[26px]">
    <span class="console-label hidden md:inline">{{ consoleHero.name }} · {{ consoleHero.kicker }}</span>
    <span class="flex flex-wrap gap-x-6 gap-y-2 text-[15px] md:text-sm">
      <AppLink v-if="!onExperience" :href="EXPERIENCE_PATH" :class="link">Full employment history</AppLink>
      <a
        :href="GITHUB_URL"
        target="_blank"
        rel="noopener noreferrer"
        :class="link"
      >GitHub</a>
      <a
        :href="LINKEDIN_URL"
        target="_blank"
        rel="noopener noreferrer"
        :class="link"
      >LinkedIn</a>
    </span>
  </footer>
</template>
