<script setup lang="ts">
import AppPageHeader from '~/components/AppPageHeader.vue'
import ConsolePage from '~/components/console/ConsolePage.vue'
import { resolveSiteUrl } from '~/utils/seo'
import ProductCard from '../components/ProductCard.vue'
import { productsIndexSeo } from '../utils/product-seo'

/** Each card opens its product page; the main button acts straight away (download, install). */
const DETAILS_LABEL = 'Details and setup'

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

    <ul class="m-0 flex list-none flex-col gap-6 px-5 pb-16 md:gap-8 md:px-8 md:pb-24">
      <li
        v-for="(product, index) in products"
        :key="product.slug"
      >
        <ProductCard
          :product="product"
          :details-label="DETAILS_LABEL"
          :download-warning-title="pageCopy.product_detail.download_warning_title"
          :priority="index === 0"
        />
      </li>
    </ul>
  </ConsolePage>
</template>
