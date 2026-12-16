<script setup lang="ts">
import ConsoleBookingDemo from '~/components/console/ConsoleBookingDemo.vue'
import type { CaseDemo } from '~/data/console-homepage'
import CaseSectionFrame from './CaseSectionFrame.vue'
import { caseBodyText, caseReadingWidth } from '../../utils/case-ui'

defineProps<{
  demo: CaseDemo
}>()
</script>

<template>
  <CaseSectionFrame :section="{ anchor: demo.anchor, eyebrow: demo.label, heading: demo.heading }">
    <p :class="[caseReadingWidth, caseBodyText]">
      {{ demo.intro }}
    </p>
    <figure class="m-0 flex max-w-[720px] flex-col gap-3">
      <ConsoleBookingDemo />
      <figcaption class="console-label">
        {{ demo.caption }}
      </figcaption>
    </figure>
  </CaseSectionFrame>
</template>
