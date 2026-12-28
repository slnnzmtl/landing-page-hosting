<script setup lang="ts">
import ConsoleBookingDemo from '~/components/console/ConsoleBookingDemo.vue'
import type { CaseDemo, CaseLiveLink } from '~/data/console-homepage'
import CaseSectionFrame from './CaseSectionFrame.vue'
import { caseBodyText, caseReadingWidth } from '../../utils/case-ui'
import { consoleUi } from '~/utils/console-ui'
import { useHomepageUi } from '~/composables/useHomepageUi'

defineProps<{
  demo: CaseDemo
  /** The live product, linked under the sandbox. */
  liveLink?: CaseLiveLink
}>()

const { linkFocus, outboundAttrs } = useHomepageUi()
</script>

<template>
  <CaseSectionFrame
    :section="{ anchor: demo.anchor, eyebrow: demo.label, heading: demo.heading }"
    wide
  >
    <p :class="[caseReadingWidth, caseBodyText]">
      {{ demo.intro }}
    </p>
    <figure class="m-0 flex max-w-[1000px] flex-col gap-3">
      <ConsoleBookingDemo show-log show-scenarios />
      <figcaption class="console-label">
        {{ demo.caption }}
      </figcaption>
    </figure>
    <p
      v-if="liveLink"
      :class="[caseReadingWidth, caseBodyText]"
    >
      {{ liveLink.demoNote }}
      <a
        :href="liveLink.href"
        v-bind="outboundAttrs(liveLink.href)"
        :class="[consoleUi.link, linkFocus]"
      >{{ liveLink.demoLinkLabel }}<span class="sr-only"> (opens in a new tab)</span></a>.
    </p>
  </CaseSectionFrame>
</template>
