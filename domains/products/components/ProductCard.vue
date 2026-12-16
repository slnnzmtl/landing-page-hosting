<script setup lang="ts">
import type { Product } from '../data/types'
import { productPath } from '../data/types'
import { productCardFacts, productKind, productPreviewImage } from '../utils/product-card'
import { useMacosReleaseDownload } from '../composables/useMacosReleaseDownload'
import { useDownloadWarningDialog } from '../composables/useDownloadWarningDialog'
import MacosDownloadWarningDialog from './MacosDownloadWarningDialog.vue'
import { trackConversion } from '~/utils/track-conversion'
import { consoleUi } from '~/utils/console-ui'

const props = defineProps<{
  product: Product
  detailsLabel: string
  downloadWarningTitle: string
  /** The first card's screenshot is the largest thing on a phone screen: load it straight away. */
  priority?: boolean
}>()

const preview = computed(() => productPreviewImage(props.product))
const kind = computed(() => productKind(props.product))
const facts = computed(() => productCardFacts(props.product))
const primaryCta = computed(() => props.product.launch?.ctas.find(cta => cta.kind === 'primary'))
const warning = computed(() => props.product.launch?.macosDownloadWarning)

/** Only products with releases on GitHub ask it for the version and the macOS file. */
const github = props.product.github
const release = github ? useMacosReleaseDownload(github.owner, github.repo) : undefined
const latest = computed(() => release?.result.value.latest)
const ctaHref = (cta: { href: string, macosDownload?: boolean }) => release?.ctaHref(cta) ?? cta.href

const { isOpen, interceptClick, close, confirm } = useDownloadWarningDialog({
  onProceed: () => trackConversion('product-open', { slug: props.product.slug, action: 'download' }),
})

function onPrimary(event: MouseEvent) {
  const cta = primaryCta.value
  if (!cta) return
  interceptClick(event, ctaHref(cta), Boolean(warning.value && cta.macosDownload))
}

const button = 'min-h-12 w-full rounded-xl px-5 text-[15px] sm:w-auto md:min-h-12'
</script>

<template>
  <article class="grid overflow-hidden rounded-[18px] border border-console-line bg-console-panel md:rounded-[20px] lg:grid-cols-2">
    <div
      v-if="preview"
      class="bg-[#101212] px-4 pt-4 lg:order-2 lg:flex lg:items-center lg:p-9"
    >
      <img
        :src="preview.srcThumb || preview.src"
        :srcset="preview.srcset"
        sizes="(min-width: 1024px) 520px, 100vw"
        :alt="preview.alt"
        :width="preview.width"
        :height="preview.height"
        :loading="priority ? 'eager' : 'lazy'"
        :fetchpriority="priority ? 'high' : undefined"
        decoding="async"
        class="block h-[180px] w-full rounded-t-lg object-cover object-left-top shadow-[0_0_0_1px_#2c2f2f] sm:h-[260px] lg:h-auto lg:rounded-[10px] lg:object-contain"
      />
    </div>

    <div class="flex min-w-0 flex-col gap-4 p-5 md:gap-6 md:p-9 lg:order-1">
      <div class="flex items-center gap-3">
        <span
          v-if="product.logo"
          class="flex size-10 flex-none items-center justify-center overflow-hidden rounded-[10px] border border-console-edge bg-console-bg md:size-12 md:rounded-xl"
        >
          <img
            :src="product.logo.srcThumb || product.logo.src"
            alt=""
            :width="product.logo.width"
            :height="product.logo.height"
            class="size-7 object-contain md:size-8"
            decoding="async"
          />
        </span>
        <p v-if="kind" :class="consoleUi.labelMint">
          {{ kind }}
        </p>
      </div>

      <div class="flex flex-col gap-3">
        <h2 class="m-0 text-[26px] font-semibold leading-[1.12] tracking-[-0.02em] md:text-[34px] md:leading-[1.1] md:tracking-[-0.025em]">
          {{ product.name }}
        </h2>
        <p :class="consoleUi.body" class="max-w-[60ch] md:text-[17px]">
          {{ product.shortDescription }}
        </p>
      </div>

      <dl
        v-if="latest || facts.length"
        class="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 border-t border-console-line pt-4 font-geist-mono text-xs md:gap-y-2.5 md:pt-5 md:text-[13px]"
      >
        <template v-if="latest">
          <dt class="text-console-muted">
            Latest
          </dt>
          <dd class="m-0">
            {{ latest.tagName }}<template v-if="latest.publishedAt">
              · {{ latest.publishedLabel }}
            </template>
          </dd>
        </template>
        <template v-for="fact in facts" :key="fact.label">
          <dt class="text-console-muted">
            {{ fact.label }}
          </dt>
          <dd class="m-0">
            {{ fact.value }}
          </dd>
        </template>
      </dl>

      <div class="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:gap-3 lg:mt-auto">
        <a
          v-if="primaryCta"
          :href="ctaHref(primaryCta)"
          target="_blank"
          rel="noopener noreferrer"
          :class="[consoleUi.primaryBtn, button]"
          @click="onPrimary"
        >
          {{ primaryCta.label }}
        </a>
        <NuxtLink
          :to="productPath(product.slug)"
          :aria-label="`${detailsLabel}: ${product.name}`"
          :class="[primaryCta ? consoleUi.ghostBtn : consoleUi.primaryBtn, button, 'gap-2']"
        >
          {{ detailsLabel }}
          <svg
            aria-hidden="true"
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M4.5 2.5 8 6 4.5 9.5" />
          </svg>
        </NuxtLink>
      </div>
    </div>

    <MacosDownloadWarningDialog
      v-if="isOpen && warning"
      :message="warning"
      :title="downloadWarningTitle"
      @close="close"
      @confirm="confirm"
    />
  </article>
</template>
