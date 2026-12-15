<script setup lang="ts">
import type { ProductLaunch } from '../data/types'
import { consoleUi } from '~/utils/console-ui'
import { useHomepageUi } from '~/composables/useHomepageUi'

const props = defineProps<{
  launch: ProductLaunch
}>()

const primaryCta = computed(() => props.launch.ctas.find(cta => cta.kind === 'primary'))
const secondaryCtas = computed(() => props.launch.ctas.filter(cta => cta.kind === 'secondary'))
const { interactiveTransition } = useHomepageUi()

const primaryClass = [
  consoleUi.primaryBtn,
  'w-full sm:w-auto',
  interactiveTransition,
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
].join(' ')

const linkClass = [
  consoleUi.link,
  'inline-flex min-h-11 items-center',
  interactiveTransition,
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
].join(' ')
</script>

<template>
  <div class="flex w-full flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-start sm:gap-x-5 sm:gap-y-3">
    <AppLink
      v-if="primaryCta"
      :href="primaryCta.href"
      :class="primaryClass"
    >
      {{ primaryCta.label }}
    </AppLink>
    <AppLink
      v-for="cta in secondaryCtas"
      :key="cta.label"
      :href="cta.href"
      :class="linkClass"
    >
      {{ cta.label }}
    </AppLink>
  </div>
</template>
