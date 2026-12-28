<script setup lang="ts">
import CaseHero from '../components/CaseHero.vue'
import CaseClaims from '../components/CaseClaims.vue'
import ConsolePage from '~/components/console/ConsolePage.vue'
import MediaLightbox from '~/components/media/MediaLightbox.vue'
import CaseSectionRenderer from '../components/sections/CaseSectionRenderer.vue'
import CaseDemoSection from '../components/sections/CaseDemoSection.vue'
import CaseArchitectureSection from '../components/sections/CaseArchitectureSection.vue'
import { caseHeroLinks, caseHighlights, caseLiveLinks } from '~/data/console-homepage'
import { caseBlocks } from '../utils/case-blocks'
import { caseDetailSeo } from '../utils/case-seo'
import {
  openCaseLightboxKey,
  type OpenCaseLightbox,
} from '../utils/lightbox'
import type { CaseImage } from '../data/types'
import { resolveSiteUrl } from '~/utils/seo'

useHashScroll()

const route = useRoute()
const slug = String(route.params.slug || '')

const portfolio = await requirePortfolio()
const caseStudy = portfolio.cases.find(item => item.slug === slug)

if (!caseStudy) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Case not found',
  })
}

const blocks = caseBlocks(slug, caseStudy.sections)
const liveLink = caseLiveLinks[slug]
/** The live product leads the "Related" links, ahead of the ones from Directus. */
const relatedLinks = liveLink
  ? [{ label: liveLink.label, href: liveLink.href }, ...caseStudy.evidenceLinks]
  : caseStudy.evidenceLinks

const home = portfolio.homepage
const siteUrl = resolveSiteUrl(useRuntimeConfig().public.siteUrl as string)
usePageSeo(
  caseDetailSeo(siteUrl, caseStudy, {
    siteName: home.siteName,
    personName: home.person.name,
    featuredWorkHeading: home.featuredWorkHeading,
  }),
  home.siteName,
)

const lightboxImages = ref<CaseImage[]>([])
const lightboxIndex = ref<number | null>(null)

const openLightbox: OpenCaseLightbox = (images, index) => {
  lightboxImages.value = images
  lightboxIndex.value = index
}

function closeLightbox() {
  lightboxIndex.value = null
}

provide(openCaseLightboxKey, openLightbox)
</script>

<template>
  <ConsolePage as="article" :contact="home.contact">
    <CaseHero
      :case-study="caseStudy"
      :homepage="home"
      :live-link="liveLink"
      :secondary-link="caseHeroLinks[slug]"
      :highlights="caseHighlights[slug]"
    />

    <template
      v-for="block in blocks"
      :key="block.anchor"
    >
      <CaseDemoSection
        v-if="block.kind === 'demo'"
        :demo="block.demo"
        :live-link="liveLink"
      />
      <CaseArchitectureSection
        v-else-if="block.kind === 'architecture'"
        :architecture="block.architecture"
      />
      <CaseSectionRenderer
        v-else
        :section="block.section"
      />
    </template>

    <CaseClaims
      :heading="home.proofHeading"
      :claims="caseStudy.claims"
      :links="relatedLinks"
      :stack-tags="caseStudy.stackTags"
    />

    <MediaLightbox
      v-model:active-index="lightboxIndex"
      :images="lightboxImages"
      @close="closeLightbox"
    />
  </ConsolePage>
</template>
