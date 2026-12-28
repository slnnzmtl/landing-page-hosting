<script setup lang="ts">
import { computed, inject } from 'vue'
import { CONTACT_PATH, type CaseHighlight, type CaseLiveLink } from '~/data/console-homepage'
import AppBackLink from '~/components/AppBackLink.vue'
import type { CaseStudy } from '../data/types'
import type { HomepageContent } from '~/data/homepage'
import { consoleUi } from '~/utils/console-ui'
import CaseParagraphs from './CaseParagraphs.vue'
import CaseMedia from './CaseMedia.vue'
import CaseFacts from './CaseFacts.vue'
import { openCaseLightboxKey } from '../utils/lightbox'
import {
  caseLeadText,
  casePrimaryCta,
  caseSecondaryCta,
} from '../utils/case-ui'
import { useHomepageUi } from '~/composables/useHomepageUi'

const props = defineProps<{
  caseStudy: CaseStudy
  homepage: HomepageContent
  /** The live product. When set, it is the main button and Contact steps back. */
  liveLink?: CaseLiveLink
  /** An in-page link shown as the second button, in place of Contact. */
  secondaryLink?: { label: string, href: string }
  /** Figures shown under the hero. */
  highlights?: CaseHighlight[]
}>()

const openLightbox = inject(openCaseLightboxKey)
const { linkFocus, outboundAttrs } = useHomepageUi()

const backLabel = computed(() => props.homepage.featuredWorkHeading)

const contactNav = computed(() =>
  props.homepage.navItems.find(item => /contact/i.test(item.href) || /contact/i.test(item.label)),
)

const hasFacts = computed(() =>
  Boolean(props.caseStudy.role?.trim() || props.caseStudy.stageLabel),
)

function openHero() {
  if (!props.caseStudy.heroMedia || !openLightbox) return
  openLightbox([props.caseStudy.heroMedia], 0)
}
</script>

<template>
  <header class="box-border w-full space-y-6 px-5 pb-11 pt-7 md:px-8 md:pb-16 md:pt-12">
    <AppBackLink to="/#featured-projects">
      {{ backLabel }}
    </AppBackLink>

    <div class="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.8fr)] lg:items-center lg:gap-12">
      <div class="min-w-0 space-y-5">
        <div class="space-y-4">
          <p
            v-if="caseStudy.engagementLabel"
            :class="consoleUi.labelMint"
          >
            {{ caseStudy.engagementLabel }}
          </p>
          <h1 :class="consoleUi.h1">
            {{ caseStudy.name }}
          </h1>
        </div>

        <CaseParagraphs
          :paragraphs="caseStudy.caseLeadParagraphs"
          :class-name="caseLeadText"
        />

        <div class="flex flex-wrap items-center gap-3">
          <a
            v-if="liveLink"
            :href="liveLink.href"
            v-bind="outboundAttrs(liveLink.href)"
            :class="[casePrimaryCta, linkFocus, 'gap-2']"
          >
            {{ liveLink.label }}
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="flex-none"
            ><path d="M5 3h6v6M11 3 3.5 10.5" /></svg>
            <span class="sr-only">(opens in a new tab)</span>
          </a>
          <a
            v-if="secondaryLink"
            :href="secondaryLink.href"
            :class="[liveLink ? caseSecondaryCta : casePrimaryCta, linkFocus]"
          >
            {{ secondaryLink.label }}
          </a>
          <NuxtLink
            v-else-if="contactNav"
            :to="CONTACT_PATH"
            :class="[liveLink ? caseSecondaryCta : casePrimaryCta, linkFocus]"
          >
            {{ contactNav.label }}
          </NuxtLink>
        </div>
      </div>

      <CaseMedia
        v-if="caseStudy.heroMedia"
        :image="caseStudy.heroMedia"
        size="hero"
        priority
        class-name="w-full"
        @open="openHero"
      />
    </div>

    <dl
      v-if="highlights?.length"
      class="m-0 grid gap-x-8 gap-y-5 border-t border-console-line pt-6 sm:grid-cols-3"
    >
      <div
        v-for="item in highlights"
        :key="item.label"
        class="flex items-center gap-3.5"
      >
        <dd class="order-1 m-0 flex-none text-[40px] font-semibold leading-none tracking-[-0.04em] text-console-mint md:text-[44px]">
          {{ item.value }}
        </dd>
        <dt class="order-2 max-w-[18em] text-[15px] leading-snug text-console-soft">
          {{ item.label }}
        </dt>
      </div>
    </dl>

    <CaseFacts
      v-if="hasFacts"
      :case-study="caseStudy"
    />
  </header>
</template>
