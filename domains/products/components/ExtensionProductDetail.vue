<script setup lang="ts">
import { computed } from 'vue'
import ConsolePage from '~/components/console/ConsolePage.vue'
import ConsoleRail from '~/components/console/ConsoleRail.vue'
import { consoleUi } from '~/utils/console-ui'
import MediaGallery from '~/components/media/MediaGallery.vue'
import ProductHowItWorks from './ProductHowItWorks.vue'
import StaticProductActions from './StaticProductActions.vue'
import ExtensionHero from './ExtensionHero.vue'
import ExtensionFeatureRows from './ExtensionFeatureRows.vue'
import ExtensionFeatureCards from './ExtensionFeatureCards.vue'
import ExtensionMediaShowcase from './ExtensionMediaShowcase.vue'
import type { HomepageContent } from '~/data/homepage'
import type { ExtensionProduct } from '../data/types'
import { groupFeatures } from '../utils/extension-features'

const props = defineProps<{
  project: ExtensionProduct
  contact: HomepageContent['contact']
  detail: {
    back_href: string
    back_label: string
    benefits_heading_default: string
  }
}>()

const before = computed(() => props.project.media.find(item => item.presentation === 'comparison_before'))
const after = computed(() => props.project.media.find(item => item.presentation === 'comparison_after'))
const hasHero = computed(() => props.project.media.some(item => item.presentation === 'hero'))
const features = computed(() => groupFeatures(props.project.benefits))
const overview = computed(() => (props.project.description || '')
  .split(/\n{2,}/)
  .map(paragraph => paragraph.trim())
  .filter(Boolean))
/** Pictures that no feature already shows. */
const gallery = computed(() => {
  const { rows, cards } = features.value
  const shown = new Set([...rows.map(row => row.feature), ...cards].map(feature => feature.image.src))
  return props.project.media.filter(item => item.presentation === 'gallery' && !shown.has(item.src))
})

/** Long facts take the whole row of the two-column list. */
function isLong(value: string): boolean {
  return value.length > 90
}

function money(project: ExtensionProduct): string {
  if (project.price.amount === 0) return 'Free'
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: project.price.currency,
  }).format(project.price.amount)
}
</script>

<template>
  <ConsolePage as="article" :contact="contact">
    <ExtensionHero
      :project="project"
      :back="{ to: detail.back_href, label: detail.back_label }"
      :price="money(project)"
    />

    <ConsoleRail
      v-if="features.rows.length || features.plain.length"
      aria-labelledby="extension-benefits-heading"
      :content-class="`${consoleUi.paneStacked} space-y-8 md:space-y-10`"
      label="Features"
      stacked
    >
      <h2 id="extension-benefits-heading" :class="consoleUi.h2">
        {{ detail.benefits_heading_default }}
      </h2>
      <ExtensionFeatureRows
        v-if="features.rows.length"
        :rows="features.rows"
      />
      <ul
        v-if="features.plain.length"
        class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <li
          v-for="benefit in features.plain"
          :key="benefit.title"
          :class="consoleUi.card"
        >
          <h3 :class="consoleUi.h3">
            {{ benefit.title }}
          </h3>
          <p class="m-0 mt-2 text-[15px] leading-relaxed text-console-soft">
            {{ benefit.description }}
          </p>
        </li>
      </ul>
    </ConsoleRail>

    <ConsoleRail
      v-if="gallery.length"
      section-id="extension-gallery"
      aria-labelledby="extension-gallery-heading"
      :content-class="`${consoleUi.paneStacked} space-y-6`"
      stacked
      label="Gallery"
    >
      <h2 id="extension-gallery-heading" :class="consoleUi.h2">
        Screenshots
      </h2>
      <MediaGallery
        :images="gallery"
        columns="two"
        fill-odd-row
      />
    </ConsoleRail>

    <ExtensionMediaShowcase
      v-if="before && after"
      :before="before"
      :after="after"
      :heading="project.mediaHeading"
      :intro="project.mediaIntro"
      :priority="!hasHero"
    >
      <ExtensionFeatureCards
        v-if="features.cards.length"
        :cards="features.cards"
      />
    </ExtensionMediaShowcase>

    <ProductHowItWorks
      v-if="project.guide"
      :guide="project.guide"
      stacked
    />

    <ConsoleRail
      v-if="overview.length"
      aria-labelledby="extension-overview-heading"
      :content-class="`${consoleUi.paneStacked} space-y-4`"
      stacked
      label="Overview"
    >
      <h2 id="extension-overview-heading" :class="consoleUi.h2">
        What is {{ project.name }}?
      </h2>
      <p
        v-for="paragraph in overview"
        :key="paragraph"
        class="max-w-[38em]"
        :class="consoleUi.body"
      >
        {{ paragraph }}
      </p>
    </ConsoleRail>

    <ConsoleRail
      aria-labelledby="extension-info-heading"
      :content-class="`${consoleUi.paneStacked} space-y-6`"
      stacked
      label="Details"
    >
      <h2 id="extension-info-heading" :class="consoleUi.h2">
        Product information
      </h2>
      <dl class="m-0 grid gap-x-14 text-[15px] md:grid-cols-2">
        <div
          v-for="fact in project.launch?.trustFacts || []"
          :key="fact.label"
          class="grid gap-x-6 gap-y-0.5 border-t border-console-line py-3 sm:grid-cols-[128px_1fr]"
          :class="isLong(fact.value) ? 'md:col-span-2' : undefined"
        >
          <dt class="console-label leading-6">
            {{ fact.label }}
          </dt>
          <dd class="m-0">
            <a
              v-if="fact.href"
              :href="fact.href"
              target="_blank"
              rel="noopener noreferrer"
              :class="consoleUi.link"
            >
              {{ fact.value }}
            </a>
            <template v-else>
              {{ fact.value }}
            </template>
          </dd>
        </div>
      </dl>
      <ul
        v-if="project.links?.length"
        class="m-0 flex list-none flex-wrap gap-x-6 gap-y-1 p-0 text-[15px]"
      >
        <li
          v-for="link in project.links"
          :key="link.href"
        >
          <a
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-11 items-center"
            :class="consoleUi.link"
          >
            {{ link.label }}
          </a>
        </li>
      </ul>
    </ConsoleRail>

    <section
      v-if="project.launch"
      aria-labelledby="extension-final-cta-heading"
      class="px-5 pt-11 md:px-8 md:pt-14"
    >
      <div class="flex flex-col gap-5 rounded-[20px] border border-console-edge bg-console-panel bg-[radial-gradient(520px_260px_at_0%_0%,rgb(125_211_192/0.16),transparent)] p-6 md:flex-row md:items-center md:gap-7 md:px-10 md:py-9">
        <img
          v-if="project.logo"
          :src="project.logo.srcThumb || project.logo.src"
          alt=""
          width="64"
          height="64"
          loading="lazy"
          decoding="async"
          class="size-16 shrink-0 rounded-2xl"
        />
        <div class="min-w-0 flex-1 space-y-2">
          <h2 id="extension-final-cta-heading" :class="consoleUi.h2Small">
            Install {{ project.name }}
          </h2>
          <p :class="consoleUi.body">
            {{ money(project) }} on the Chrome Web Store.<template v-if="project.softwareRequirements">
              Works in {{ project.softwareRequirements }}.
            </template>
          </p>
        </div>
        <div class="shrink-0">
          <StaticProductActions
            :launch="project.launch"
            primary-only
          />
        </div>
      </div>
    </section>

    <p
      v-if="project.launch?.trademark"
      class="m-0 px-5 py-6 text-[13px] leading-relaxed text-console-muted md:px-8"
    >
      {{ project.launch.trademark }}
    </p>
  </ConsolePage>
</template>
