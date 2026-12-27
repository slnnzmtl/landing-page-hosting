<script setup lang="ts">
import AppPageHeader from '~/components/AppPageHeader.vue'
import ConsolePage from '~/components/console/ConsolePage.vue'
import ConsoleRail from '~/components/console/ConsoleRail.vue'
import { consoleUi } from '~/utils/console-ui'
import MediaGallery from '~/components/media/MediaGallery.vue'
import GithubReleases from '../components/GithubReleases.vue'
import ProductLaunchActions from '../components/ProductLaunchActions.vue'
import ProductTrustPanel from '../components/ProductTrustPanel.vue'
import ProductFirstRun from '../components/ProductFirstRun.vue'
import ProductHowItWorks from '../components/ProductHowItWorks.vue'
import ExtensionProductDetail from '../components/ExtensionProductDetail.vue'
import { resolveSiteUrl } from '~/utils/seo'
import { productDetailSeo } from '../utils/product-seo'

const route = useRoute()
const slug = String(route.params.slug || '')

const portfolio = await requirePortfolio()
const project = portfolio.products.find(p => p.slug === slug)

if (!project) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Product not found',
  })
}

const home = portfolio.homepage
const pageCopy = home.pageCopy
const detail = pageCopy.product_detail
const siteUrl = resolveSiteUrl(useRuntimeConfig().public.siteUrl as string)
usePageSeo(
  productDetailSeo(siteUrl, project, {
    siteName: home.siteName,
    personName: home.person.name,
    productsLabel: pageCopy.products_index.title,
  }),
  home.siteName,
)

const descriptionParagraphs = computed(() => {
  const text = project.description || project.shortDescription
  return text.split(/\n{2,}/).map(paragraph => paragraph.trim()).filter(Boolean)
})

const benefitsHeading = computed(() => (
  project.stackTags?.length
    ? detail.benefits_heading_with_stack
    : detail.benefits_heading_default
))
</script>

<template>
  <ExtensionProductDetail
    v-if="project.detailTemplate === 'extension'"
    :project="project"
    :detail="detail"
    :contact="home.contact"
  />
  <ConsolePage
    v-else
    as="article"
    :contact="home.contact"
  >
    <AppPageHeader
      :kicker="detail.kicker"
      :title="project.name"
      :back="{ to: detail.back_href, label: detail.back_label }"
    >
      <template #media>
        <div
          id="project-hero-media"
          class="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-console-edge bg-console-panel p-2 sm:size-24 sm:p-2.5 lg:size-auto lg:w-full lg:p-8"
        >
          <img
            v-if="project.logo"
            :src="project.logo.srcThumb || project.logo.src"
            :alt="project.logo.alt"
            :width="project.logo.width"
            :height="project.logo.height"
            decoding="async"
            class="h-auto w-full max-w-[14rem]"
          />
          <p
            v-else
            class="text-center text-sm font-medium text-console-text"
          >
            {{ project.name }}
          </p>
        </div>
      </template>
      <template #description>
        <div
          v-if="project.launch"
          class="space-y-3"
        >
          <p class="m-0 text-console-text">
            {{ project.launch.lead }}
          </p>
          <p class="m-0 text-base">
            {{ project.launch.supportingLine }}
          </p>
        </div>
        <div
          v-else
          class="space-y-4"
        >
          <p
            v-for="(paragraph, index) in descriptionParagraphs"
            :key="index"
          >
            {{ paragraph }}
          </p>
        </div>
      </template>
      <ProductLaunchActions
        v-if="project.launch && project.github"
        :launch="project.launch"
        :github-owner="project.github.owner"
        :github-repo="project.github.repo"
        :download-warning-title="detail.download_warning_title"
      />
      <div
        v-else-if="project.links?.length"
        class="flex flex-wrap gap-3"
      >
        <AppLink
          v-for="link in project.links"
          :key="link.href"
          :href="link.href"
          :class="consoleUi.ghostBtn"
        >
          {{ link.label }}
        </AppLink>
      </div>
    </AppPageHeader>

    <ProductFirstRun
      v-if="project.guide?.firstRun"
      :guide="project.guide.firstRun"
    />

    <ProductHowItWorks
      v-if="project.guide"
      :guide="project.guide"
    />

    <ConsoleRail
      v-if="project.benefits?.length"
      label="Features"
      aria-labelledby="project-benefits-heading"
      :content-class="`${consoleUi.pane} space-y-6`"
    >
      <h2 id="project-benefits-heading" :class="consoleUi.h2Small">
        {{ benefitsHeading }}
      </h2>
      <ul
        v-if="project.stackTags?.length"
        class="m-0 grid list-none gap-x-10 gap-y-5 p-0 md:grid-cols-2"
      >
        <li
          v-for="benefit in project.benefits"
          :key="benefit.title"
          class="border-l border-console-rule pl-4"
        >
          <h3 class="m-0 text-base font-medium leading-snug text-console-text">
            {{ benefit.title }}
          </h3>
          <p v-if="benefit.description" :class="consoleUi.small" class="!mt-1">
            {{ benefit.description }}
          </p>
        </li>
      </ul>
      <ul
        v-else
        class="grid gap-5 sm:grid-cols-2"
      >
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
      v-if="project.gallery?.length"
      section-id="project-gallery"
      label="Gallery"
      aria-labelledby="project-gallery-heading"
      :content-class="`${consoleUi.pane} space-y-6`"
    >
      <h2 id="project-gallery-heading" :class="consoleUi.h2Small">
        Product gallery
      </h2>
      <MediaGallery
        :images="project.gallery"
        columns="three"
      />
    </ConsoleRail>

    <ConsoleRail
      v-if="project.github"
      section-id="project-releases"
      label="Releases"
      aria-labelledby="project-releases-heading"
      :content-class="`${consoleUi.pane} space-y-5`"
    >
      <h2 id="project-releases-heading" :class="consoleUi.h2Small">
        Downloads
      </h2>
      <p :class="consoleUi.small" class="max-w-[65ch]">
        Current macOS builds are published on GitHub Releases. This list loads in the browser and is not required to read the rest of the page.
      </p>
      <GithubReleases
        :owner="project.github.owner"
        :repo="project.github.repo"
        :macos-download-warning="project.launch?.macosDownloadWarning"
        :download-warning-title="detail.download_warning_title"
      />
    </ConsoleRail>

    <ProductTrustPanel
      v-if="project.launch && project.github"
      :trust-facts="project.launch.trustFacts"
      :github-owner="project.github.owner"
      :github-repo="project.github.repo"
      :heading="detail.trust_heading"
    />

    <p
      v-if="project.launch?.trademark"
      class="m-0 px-5 py-6 text-[13px] leading-relaxed text-console-muted md:px-8"
    >
      {{ project.launch.trademark }}
    </p>
  </ConsolePage>
</template>
