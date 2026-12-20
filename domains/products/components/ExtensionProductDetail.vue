<script setup lang="ts">
import { computed } from 'vue'
import AppPageHeader from '~/components/AppPageHeader.vue'
import ConsolePage from '~/components/console/ConsolePage.vue'
import ConsoleRail from '~/components/console/ConsoleRail.vue'
import { consoleUi } from '~/utils/console-ui'
import MediaGallery from '~/components/media/MediaGallery.vue'
import ProductHowItWorks from './ProductHowItWorks.vue'
import StaticProductActions from './StaticProductActions.vue'
import ExtensionMediaShowcase from './ExtensionMediaShowcase.vue'
import type { HomepageContent } from '~/data/homepage'
import type { ExtensionProduct } from '../data/types'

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
const hero = computed(() => props.project.media.filter(item => item.presentation === 'hero').slice(0, 1))
const overview = computed(() => (props.project.description || '')
  .split(/\n{2,}/)
  .map(paragraph => paragraph.trim())
  .filter(Boolean))
const gallery = computed(() => props.project.media.filter(item => item.presentation === 'gallery'))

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
    <AppPageHeader
      :kicker="project.kicker"
      :title="project.name"
      :back="{ to: detail.back_href, label: detail.back_label }"
    >
      <template #media>
        <div class="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-console-edge bg-console-panel p-2 sm:size-24 sm:p-2.5 lg:size-auto lg:w-full lg:p-8">
          <img
            v-if="project.logo"
            :src="project.logo.srcThumb || project.logo.src"
            :alt="project.logo.alt"
            :width="project.logo.width"
            :height="project.logo.height"
            decoding="async"
            class="h-auto w-full max-w-[14rem]"
          />
        </div>
      </template>
      <template #description>
        <div class="space-y-3">
          <p class="m-0 text-console-text">
            {{ project.launch?.lead || project.shortDescription }}
          </p>
          <p class="m-0 text-base">
            {{ project.launch?.supportingLine || project.description }}
          </p>
          <dl class="flex flex-wrap gap-x-5 gap-y-2 text-[15px] text-console-muted">
            <div>
              <dt class="sr-only">
                Price
              </dt>
              <dd class="font-medium text-foreground">
                {{ money(project) }}
              </dd>
            </div>
            <div v-if="project.softwareRequirements">
              <dt class="sr-only">
                Requirements
              </dt>
              <dd>
                {{ project.softwareRequirements }}
              </dd>
            </div>
          </dl>
        </div>
      </template>
      <StaticProductActions
        v-if="project.launch"
        :launch="project.launch"
      />
    </AppPageHeader>

    <div
      v-if="hero.length"
      class="px-5 pb-6 md:px-8 md:pb-8"
    >
      <MediaGallery
        :images="hero"
        columns="one"
        priority
      />
    </div>

    <ConsoleRail
      v-if="overview.length"
      aria-labelledby="extension-overview-heading"
      :content-class="`${consoleUi.pane} space-y-4`"
      label="Overview"
    >
      <h2 id="extension-overview-heading" :class="consoleUi.h2Small">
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
      v-if="project.benefits?.length"
      aria-labelledby="extension-benefits-heading"
      :content-class="`${consoleUi.pane} space-y-6`"
      label="Features"
    >
      <h2 id="extension-benefits-heading" :class="consoleUi.h2Small">
        {{ detail.benefits_heading_default }}
      </h2>
      <ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <li
          v-for="benefit in project.benefits"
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
      :content-class="`${consoleUi.pane} space-y-6`"
      label="Gallery"
    >
      <h2 id="extension-gallery-heading" :class="consoleUi.h2Small">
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
      :priority="!hero.length"
    />

    <ProductHowItWorks
      v-if="project.guide"
      :guide="project.guide"
    />

    <ConsoleRail
      aria-labelledby="extension-info-heading"
      :content-class="`${consoleUi.pane} space-y-6`"
      label="Details"
    >
      <h2 id="extension-info-heading" :class="consoleUi.h2Small">
        Product information
      </h2>
      <dl class="m-0 max-w-3xl text-[15px]">
        <div
          v-for="fact in project.launch?.trustFacts || []"
          :key="fact.label"
          class="grid gap-x-6 gap-y-0.5 border-t border-console-line py-3 sm:grid-cols-[160px_1fr]"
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

    <ConsoleRail
      v-if="project.launch"
      aria-labelledby="extension-final-cta-heading"
      :content-class="`${consoleUi.pane} space-y-6`"
      label="Install"
    >
      <h2 id="extension-final-cta-heading" :class="consoleUi.h2Small">
        Install {{ project.name }}
      </h2>
      <p :class="consoleUi.body">
        {{ money(project) }} on the Chrome Web Store.<template v-if="project.softwareRequirements">
          Works in {{ project.softwareRequirements }}.
        </template>
      </p>
      <StaticProductActions :launch="project.launch" />
    </ConsoleRail>

    <p
      v-if="project.launch?.trademark"
      class="m-0 px-5 py-6 text-[13px] leading-relaxed text-console-muted md:px-8"
    >
      {{ project.launch.trademark }}
    </p>
  </ConsolePage>
</template>
