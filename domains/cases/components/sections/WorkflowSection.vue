<script setup lang="ts">
import { computed, inject } from 'vue'
import { MessageSquare, Mic, PanelBottom, type LucideIcon } from 'lucide-vue-next'
import type { CaseImage, CaseSection, CaseSectionItem } from '../../data/types'
import CaseSectionFrame from './CaseSectionFrame.vue'
import CaseParagraphs from '../CaseParagraphs.vue'
import CaseMedia from '../CaseMedia.vue'
import { openCaseLightboxKey } from '../../utils/lightbox'
import { caseBodyText, caseCardText, caseReadingWidth } from '../../utils/case-ui'

const props = defineProps<{
  section: CaseSection
  media: CaseImage[]
}>()

const openLightbox = inject(openCaseLightboxKey)

function open(index: number) {
  if (!openLightbox || props.media.length === 0) return
  openLightbox(props.media, index)
}

function itemIcon(item: CaseSectionItem): LucideIcon | null {
  const key = (item.title || item.label || '').toLowerCase()
  if (key.includes('text')) return MessageSquare
  if (key.includes('voice')) return Mic
  if (key.includes('guided') || key.includes('control')) return PanelBottom
  return null
}

/** Four steps read better as two rows of two than as three and a leftover. */
const twoUp = computed(() => props.section.items.length === 4)

function itemKey(item: CaseSectionItem, index: number) {
  return item.title || item.label || index
}
</script>

<template>
  <CaseSectionFrame :section="section">
    <CaseParagraphs
      v-if="section.bodyParagraphs.length"
      :paragraphs="section.bodyParagraphs"
      :class-name="`${caseReadingWidth} space-y-3 ${caseBodyText}`"
    />

    <ol
      v-if="section.items.length"
      class="grid gap-7"
      :class="twoUp ? 'sm:grid-cols-2 sm:gap-x-3 sm:gap-y-8' : 'sm:grid-cols-3 sm:gap-3'"
    >
      <li
        v-for="(item, index) in section.items"
        :key="itemKey(item, index)"
        class="relative py-1 sm:border-l sm:border-console-rule sm:pl-3"
        :class="twoUp ? 'sm:odd:border-l-0 sm:odd:pl-0' : 'sm:first:border-l-0 sm:first:pl-0'"
      >
        <span
          class="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary"
          aria-hidden="true"
        >
          <component
            :is="itemIcon(item)!"
            v-if="itemIcon(item)"
            class="h-3.5 w-3.5"
          />
          <span
            v-else
            class="text-xs font-semibold"
          >{{ index + 1 }}</span>
        </span>
        <h3
          v-if="item.title || item.label"
          class="m-0 text-[17px] font-semibold leading-snug text-console-text"
        >
          {{ item.title || item.label }}
        </h3>
        <p
          v-if="item.summary || item.detail"
          :class="['mt-1', caseCardText]"
        >
          {{ item.summary || item.detail }}
        </p>
      </li>
    </ol>

    <div
      v-if="media.length"
      class="w-full space-y-5"
    >
      <CaseMedia
        v-for="(image, index) in media"
        :key="`${section.id}-media-${index}`"
        :image="image"
        size="wide"
        @open="open(index)"
      />
    </div>
  </CaseSectionFrame>
</template>
