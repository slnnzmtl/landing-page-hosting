<script setup lang="ts">
import type { CaseSection } from '../../data/types'
import ConsoleRail from '~/components/console/ConsoleRail.vue'
import { consoleUi } from '~/utils/console-ui'
import { caseReadingWidth } from '../../utils/case-ui'

withDefaults(defineProps<{
  section: Pick<CaseSection, 'anchor' | 'eyebrow' | 'heading'>
  /** Constrain header to reading width (default) or full rail. */
  headerWide?: boolean
  /** Put the label above the heading and let the content use the full width. For interactive blocks. */
  wide?: boolean
}>(), {
  headerWide: false,
  wide: false,
})
</script>

<template>
  <ConsoleRail
    :section-id="section.anchor"
    :label="section.eyebrow || ''"
    :aria-labelledby="`${section.anchor}-heading`"
    :stacked="wide"
    :rail-class="section.eyebrow ? undefined : 'hidden md:block'"
    :content-class="`${wide ? consoleUi.paneStacked : consoleUi.pane} space-y-6 md:space-y-8`"
  >
    <h2
      :id="`${section.anchor}-heading`"
      :class="[consoleUi.h2, headerWide || wide ? 'w-full' : caseReadingWidth]"
    >
      {{ section.heading }}
    </h2>
    <slot />
  </ConsoleRail>
</template>
