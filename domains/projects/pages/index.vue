<script setup lang="ts">
import AppPageHeader from '~/components/AppPageHeader.vue'
import ConsolePage from '~/components/console/ConsolePage.vue'
import { resolveSiteUrl } from '~/utils/seo'
import { projectsIndexSeo } from '../utils/projects-seo'

const portfolio = await requirePortfolio()
const home = portfolio.homepage
const pageCopy = home.pageCopy.projects_index
const projects = portfolio.projects
const siteUrl = resolveSiteUrl(useRuntimeConfig().public.siteUrl as string)

usePageSeo(
  projectsIndexSeo(siteUrl, projects, {
    siteName: home.siteName,
    title: pageCopy.title,
    description: pageCopy.seo_description,
  }),
  home.siteName,
)
</script>

<template>
  <ConsolePage :contact="home.contact">
    <AppPageHeader
      :kicker="home.person.name"
      :title="pageCopy.title"
      :description="pageCopy.description"
      :back="{ to: pageCopy.back_href, label: pageCopy.back_label }"
    />

    <ul class="m-0 list-none p-0">
      <li
        v-for="project in projects"
        :key="project.slug"
      >
        <ProjectSummaryCard :project="project" />
      </li>
    </ul>
  </ConsolePage>
</template>
