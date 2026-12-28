<script setup lang="ts">
import { computed, inject } from 'vue'
import type { CaseWalkthrough } from '~/data/case-extras'
import CaseSectionFrame from './CaseSectionFrame.vue'
import CaseMedia from '../CaseMedia.vue'
import { caseBodyText, caseReadingWidth } from '../../utils/case-ui'
import { consoleUi } from '~/utils/console-ui'
import { openCaseLightboxKey } from '../../utils/lightbox'

/** Real screenshots of the product, each with a line on what it shows. They open in the page's lightbox. */
const props = defineProps<{
  walkthrough: CaseWalkthrough
}>()

const openLightbox = inject(openCaseLightboxKey)
const images = computed(() => props.walkthrough.shots.map(shot => shot.image))
</script>

<template>
  <CaseSectionFrame
    :section="{ anchor: walkthrough.anchor, eyebrow: walkthrough.label, heading: walkthrough.heading }"
    wide
  >
    <p :class="[caseReadingWidth, caseBodyText]">
      {{ walkthrough.intro }}
    </p>
    <ol class="m-0 grid max-w-[1000px] list-none gap-8 p-0 md:grid-cols-2 md:items-start">
      <li
        v-for="(shot, index) in walkthrough.shots"
        :key="shot.title"
        class="flex flex-col gap-3"
      >
        <CaseMedia
          :image="shot.image"
          class-name="w-full"
          @open="openLightbox?.(images, index)"
        />
        <div class="flex gap-3">
          <span class="pt-0.5 font-geist-mono text-xs text-console-mint">{{ String(index + 1).padStart(2, '0') }}</span>
          <div class="flex flex-col gap-1">
            <h3 :class="consoleUi.h3">
              {{ shot.title }}
            </h3>
            <p :class="consoleUi.small">
              {{ shot.body }}
            </p>
          </div>
        </div>
      </li>
    </ol>
  </CaseSectionFrame>
</template>
