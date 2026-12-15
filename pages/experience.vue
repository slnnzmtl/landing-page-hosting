<script setup lang="ts">
import ConsolePage from '~/components/console/ConsolePage.vue'
import { experiencePageSeo, resolveSiteUrl } from '~/utils/seo'

useHashScroll()

const portfolio = await requirePortfolio()
const roles = portfolio.experience
const home = portfolio.homepage
const experiencePage = portfolio.experiencePage
const siteUrl = resolveSiteUrl(useRuntimeConfig().public.siteUrl as string)
usePageSeo(
  experiencePageSeo(
    siteUrl,
    {
      name: home.person.name,
      role: home.person.role,
      sameAs: home.profileLinks.map(link => link.href),
    },
    {
      siteName: home.siteName,
      title: `${experiencePage.title} | ${home.person.name}`,
      description: experiencePage.seo_description,
    },
  ),
  home.siteName,
)
</script>

<template>
  <ConsolePage :contact="home.contact">
    <AppPageHeader
      :kicker="home.person.name"
      :title="experiencePage.title"
      :description="experiencePage.page_intro"
      :back="{ to: experiencePage.back_href, label: experiencePage.back_label }"
    />

    <ExperienceTimeline :roles="roles" />
  </ConsolePage>
</template>
