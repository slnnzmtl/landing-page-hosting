<script setup lang="ts">
import type { ExperienceRole } from '~/data/experience'
import {
  engagementTypeLabel,
  formatExperienceMonth,
  outcomeQualifierLabel,
  workModeLabel,
} from '~/data/experience'
import ConsoleRail from '~/components/console/ConsoleRail.vue'
import { consoleUi } from '~/utils/console-ui'
import { useHomepageUi } from '~/composables/useHomepageUi'

const props = defineProps<{
  role: ExperienceRole
}>()

const { linkFocus, outboundAttrs } = useHomepageUi()

const startDateTime = computed(() => `${props.role.start}-01`)
const endDateTime = computed(() =>
  props.role.end ? `${props.role.end}-01` : undefined,
)

const metaLine = computed(() => {
  const parts = [engagementTypeLabel(props.role.engagementType)]
  const mode = workModeLabel(props.role.workMode)
  if (!props.role.location.toLowerCase().includes(mode.toLowerCase())) {
    parts.push(mode)
  }
  parts.push(props.role.location)
  return parts.join(' · ')
})
</script>

<template>
  <ConsoleRail
    as="article"
    label="Dates"
    :content-class="`${consoleUi.pane} flex flex-col gap-6`"
  >
    <template #rail>
      <p :class="consoleUi.label">
        <time :datetime="startDateTime">{{ formatExperienceMonth(role.start) }}</time>
        –
        <time
          v-if="role.end && endDateTime"
          :datetime="endDateTime"
          class="md:block"
        >{{ formatExperienceMonth(role.end) }}</time>
        <span v-else class="text-console-mint md:block">Present</span>
      </p>
    </template>

    <header class="flex items-start gap-4">
      <img
        v-if="role.icon"
        :src="role.icon"
        alt=""
        width="40"
        height="40"
        class="mt-0.5 size-9 flex-none rounded-lg bg-white object-cover"
        loading="lazy"
      />
      <div class="min-w-0">
        <h2 :class="consoleUi.h2Small">
          {{ role.title }}
        </h2>
        <p class="m-0 mt-1.5 text-[17px] font-medium">
          {{ role.organization }}
        </p>
        <p class="console-label m-0 mt-1.5">
          {{ metaLine }}
        </p>
      </div>
    </header>

    <p :class="consoleUi.body" class="max-w-[65ch]">
      {{ role.scope }}
    </p>

    <div
      v-if="role.contributions.length || role.outcomes.length"
      class="grid gap-x-12 gap-y-6 lg:grid-cols-2"
    >
      <div v-if="role.contributions.length">
        <h3 :class="consoleUi.label">
          Contributions
        </h3>
        <ul class="m-0 mt-3 list-none space-y-2.5 p-0">
          <li
            v-for="(item, index) in role.contributions"
            :key="`${role.id}-c-${index}`"
            class="border-l border-console-rule pl-4"
            :class="consoleUi.small"
          >
            {{ item }}
          </li>
        </ul>
      </div>

      <div v-if="role.outcomes.length">
        <h3 :class="consoleUi.label">
          Outcomes
        </h3>
        <ul class="m-0 mt-3 list-none space-y-2.5 p-0">
          <li
            v-for="(outcome, index) in role.outcomes"
            :key="`${role.id}-o-${index}`"
            class="border-l border-console-mint/50 pl-4"
            :class="consoleUi.small"
          >
            <span class="font-medium text-console-text">
              {{ outcomeQualifierLabel(outcome.qualifier) }}:
            </span>
            {{ outcome.text }}
          </li>
        </ul>
      </div>
    </div>

    <ul
      v-if="role.technologies.length"
      class="m-0 flex list-none flex-wrap gap-2 p-0"
      aria-label="Technologies"
    >
      <li
        v-for="technology in role.technologies"
        :key="technology"
        :class="consoleUi.tag"
      >
        {{ technology }}
      </li>
    </ul>

    <ul
      v-if="role.links?.length"
      class="m-0 flex list-none flex-wrap gap-x-6 gap-y-1 p-0"
    >
      <li
        v-for="link in role.links"
        :key="link.href"
      >
        <a
          :href="link.href"
          v-bind="outboundAttrs(link.href)"
          :class="[consoleUi.link, linkFocus, 'inline-flex min-h-11 items-center text-[15px]']"
        >
          {{ link.label }}
        </a>
      </li>
    </ul>
  </ConsoleRail>
</template>
