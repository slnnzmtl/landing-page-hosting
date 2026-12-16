<script setup lang="ts">
import type { ProductLaunch } from '../data/types'
import { useMacosReleaseDownload } from '../composables/useMacosReleaseDownload'
import { useDownloadWarningDialog } from '../composables/useDownloadWarningDialog'
import { trackConversion } from '~/utils/track-conversion'
import MacosDownloadWarningDialog from './MacosDownloadWarningDialog.vue'
import { consoleUi } from '~/utils/console-ui'
import { useHomepageUi } from '~/composables/useHomepageUi'

const props = defineProps<{
  launch: ProductLaunch
  githubOwner: string
  githubRepo: string
  downloadWarningTitle: string
}>()

const { ctaHref } = useMacosReleaseDownload(props.githubOwner, props.githubRepo)

const primaryCta = computed(() => props.launch.ctas.find(cta => cta.kind === 'primary'))
const secondaryCtas = computed(() => props.launch.ctas.filter(cta => cta.kind === 'secondary'))
const warnOnPrimaryDownload = computed(() =>
  Boolean(props.launch.macosDownloadWarning && primaryCta.value?.macosDownload),
)

function trackRekordboxDownload() {
  if (primaryCta.value?.macosDownload) {
    trackConversion('product-open', {
      slug: 'rekordbox-playlist-converter',
      action: 'download',
    })
  }
}

const { isOpen, interceptClick, close, confirm } = useDownloadWarningDialog({
  onProceed: trackRekordboxDownload,
})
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
    <a
      v-if="primaryCta"
      :href="ctaHref(primaryCta)"
      target="_blank"
      rel="noopener noreferrer"
      :class="primaryClass"
      @click="interceptClick($event, ctaHref(primaryCta), warnOnPrimaryDownload)"
    >
      {{ primaryCta.label }}
    </a>
    <a
      v-for="cta in secondaryCtas"
      :key="cta.label"
      :href="ctaHref(cta)"
      target="_blank"
      rel="noopener noreferrer"
      :class="linkClass"
    >
      {{ cta.label }}
    </a>
    <MacosDownloadWarningDialog
      v-if="isOpen && launch.macosDownloadWarning"
      :message="launch.macosDownloadWarning"
      :title="downloadWarningTitle"
      @close="close"
      @confirm="confirm"
    />
  </div>
</template>
