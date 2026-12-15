<script setup lang="ts">
import AppPageHeader from '~/components/AppPageHeader.vue'
import ConsolePage from '~/components/console/ConsolePage.vue'
import ConsoleRail from '~/components/console/ConsoleRail.vue'
import { consoleUi } from '~/utils/console-ui'
import { resolveSiteUrl } from '~/utils/seo'
import { productPath } from '../data/types'
import { productsIndexSeo } from '../utils/product-seo'

const portfolio = await requirePortfolio()
const products = portfolio.products
const home = portfolio.homepage
const pageCopy = home.pageCopy
const personName = home.person.name
const siteUrl = resolveSiteUrl(useRuntimeConfig().public.siteUrl as string)
usePageSeo(
  productsIndexSeo(siteUrl, products, {
    siteName: home.siteName,
    title: pageCopy.products_index.title,
    description: pageCopy.products_index.seo_description,
  }),
  home.siteName,
)
</script>

<template>
  <ConsolePage :contact="home.contact">
    <AppPageHeader
      :kicker="personName"
      :title="pageCopy.products_index.title"
      :description="pageCopy.products_index.description"
      :back="{ to: pageCopy.products_index.back_href, label: pageCopy.products_index.back_label }"
    />

    <ul class="m-0 list-none p-0">
      <li
        v-for="product in products"
        :key="product.slug"
      >
        <ConsoleRail
          as="article"
          :label="product.name"
          :content-class="`${consoleUi.pane} flex flex-col items-start gap-5`"
        >
          <template #rail>
            <span
              v-if="product.logo"
              class="flex size-16 items-center justify-center overflow-hidden rounded-xl border border-console-edge bg-console-panel md:size-[88px]"
            >
              <img
                :src="product.logo.srcThumb || product.logo.src"
                :alt="product.logo.alt"
                :width="product.logo.width"
                :height="product.logo.height"
                class="size-11 object-contain md:size-16"
                decoding="async"
              />
            </span>
          </template>
          <h2 :class="consoleUi.h2">
            {{ product.name }}
          </h2>
          <p :class="consoleUi.body" class="max-w-[60ch]">
            {{ product.shortDescription }}
          </p>
          <AppLink
            :href="productPath(product.slug)"
            :aria-label="`${pageCopy.products_index.item_cta}: ${product.name}`"
            :class="consoleUi.primaryBtn"
          >
            {{ pageCopy.products_index.item_cta }}
          </AppLink>
        </ConsoleRail>
      </li>
    </ul>
  </ConsolePage>
</template>
