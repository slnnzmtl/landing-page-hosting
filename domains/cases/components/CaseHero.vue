<script setup lang="ts">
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
} from '../utils/case-ui'
import { useHomepageUi } from '~/composables/useHomepageUi'

const props = defineProps<{
  caseStudy: CaseStudy
  homepage: HomepageContent
}>()

const openLightbox = inject(openCaseLightboxKey)
const { linkFocus } = useHomepageUi()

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

function scrollToContact(event: MouseEvent) {
  event.preventDefault()
  const target = document.getElementById('contact')
  if (!target) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(null, '', '#contact')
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
            v-if="contactNav"
            href="#contact"
            :class="[casePrimaryCta, linkFocus]"
            @click="scrollToContact"
          >
            {{ contactNav.label }}
          </a>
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

    <CaseFacts
      v-if="hasFacts"
      :case-study="caseStudy"
    />
  </header>
</template>
