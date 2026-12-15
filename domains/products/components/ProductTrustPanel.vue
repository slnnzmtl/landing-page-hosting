<script setup lang="ts">
import type { ProductTrustFact } from '../data/types'
import ConsoleRail from '~/components/console/ConsoleRail.vue'
import { consoleUi } from '~/utils/console-ui'
import { useMacosReleaseDownload } from '../composables/useMacosReleaseDownload'

const props = defineProps<{
  trustFacts: ProductTrustFact[]
  githubOwner: string
  githubRepo: string
  heading: string
}>()

const { versionLabel, releaseDateLabel } = useMacosReleaseDownload(props.githubOwner, props.githubRepo)

const facts = computed(() => [
  { label: 'Version', value: versionLabel.value },
  { label: 'Released', value: releaseDateLabel.value },
  ...props.trustFacts,
])
</script>

<template>
  <ConsoleRail
    label="Details"
    aria-labelledby="project-trust-heading"
    :content-class="`${consoleUi.pane} space-y-6`"
  >
    <h2
      id="project-trust-heading"
      :class="consoleUi.h2Small"
    >
      {{ heading }}
    </h2>
    <dl class="m-0 max-w-3xl text-[15px]">
      <div
        v-for="fact in facts"
        :key="fact.label"
        class="grid gap-x-6 gap-y-0.5 border-t border-console-line py-3 sm:grid-cols-[160px_1fr]"
      >
        <dt class="console-label leading-6">
          {{ fact.label }}
        </dt>
        <dd class="m-0">
          <a
            v-if="fact.href"
            :href="fact.href"
            target="_blank"
            rel="noopener noreferrer"
            :class="consoleUi.link"
          >
            {{ fact.value }}
          </a>
          <template v-else>
            {{ fact.value }}
          </template>
        </dd>
      </div>
    </dl>
  </ConsoleRail>
</template>
