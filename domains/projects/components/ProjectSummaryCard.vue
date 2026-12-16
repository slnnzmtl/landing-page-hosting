<script setup lang="ts">
import type { ProjectSummary } from '../data/types'
import { projectSummaryCategory } from '../data/types'
import { trackConversion } from '~/utils/track-conversion'
import ConsoleRail from '~/components/console/ConsoleRail.vue'
import { consoleUi } from '~/utils/console-ui'

defineProps<{
  project: ProjectSummary
}>()

function onProjectClick(project: ProjectSummary) {
  trackConversion(project.hasCaseStudy ? 'case-study-open' : 'project-open', { slug: project.slug })
}
</script>

<template>
  <ConsoleRail
    as="article"
    :label="projectSummaryCategory(project)"
    :content-class="`${consoleUi.pane} flex flex-col items-start gap-5`"
  >
    <h2 :class="consoleUi.h2">
      {{ project.name }}
    </h2>
    <p :class="consoleUi.body" class="max-w-[60ch]">
      {{ project.shortDescription }}
    </p>
    <ul
      v-if="project.stackTags.length"
      class="m-0 flex list-none flex-wrap gap-2 p-0"
      aria-label="Technologies"
    >
      <li
        v-for="tag in project.stackTags"
        :key="tag"
        :class="consoleUi.tag"
      >
        {{ tag }}
      </li>
    </ul>
    <AppLink
      :href="project.href"
      :aria-label="`${project.hrefLabel}: ${project.name}`"
      :class="project.hasCaseStudy ? consoleUi.primaryBtn : consoleUi.ghostBtn"
      @click="onProjectClick(project)"
    >
      {{ project.hrefLabel }}
    </AppLink>
  </ConsoleRail>
</template>
