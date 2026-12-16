<script setup lang="ts">
import type { CaseSection } from '../../data/types'
import ConsoleRail from '~/components/console/ConsoleRail.vue'
import { consoleUi } from '~/utils/console-ui'
import { caseReadingWidth } from '../../utils/case-ui'

withDefaults(defineProps<{
  section: Pick<CaseSection, 'anchor' | 'eyebrow' | 'heading'>
  /** Constrain header to reading width (default) or full rail. */
  headerWide?: boolean
}>(), {
  headerWide: false,
})
</script>

<template>
  <ConsoleRail
    :section-id="section.anchor"
    :label="section.eyebrow || ''"
    :aria-labelledby="`${section.anchor}-heading`"
    :rail-class="section.eyebrow ? undefined : 'hidden md:block'"
    :content-class="`${consoleUi.pane} space-y-6 md:space-y-8`"
  >
    <h2
      :id="`${section.anchor}-heading`"
      :class="[consoleUi.h2, headerWide ? 'w-full' : caseReadingWidth]"
    >
      {{ section.heading }}
    </h2>
    <slot />
  </ConsoleRail>
</template>
