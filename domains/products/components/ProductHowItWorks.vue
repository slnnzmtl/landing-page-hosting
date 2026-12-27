<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ProductGuide, ProductImage } from '../data/types'
import ConsoleRail from '~/components/console/ConsoleRail.vue'
import { consoleUi } from '~/utils/console-ui'
import MediaLightbox from '~/components/media/MediaLightbox.vue'

const props = withDefaults(defineProps<{
  guide: ProductGuide
  label?: string
  /** Anchor of the section; a page with two guides needs one for each. */
  sectionId?: string
  /** Full width under its label, with short steps in one row. */
  stacked?: boolean
}>(), {
  label: 'Setup',
  sectionId: 'project-how',
})

const walkthroughImages = computed(() => (
  props.guide.steps
    .map(step => step.image)
    .filter((image): image is ProductImage => Boolean(image))
))

/** Steps without screenshots are short, so they fit a compact two-column grid. */
const compact = computed(() => walkthroughImages.value.length === 0)

const activeIndex = ref<number | null>(null)

function imageIndex(image: ProductImage) {
  return walkthroughImages.value.findIndex(item => item.src === image.src)
}

function open(image: ProductImage) {
  const index = imageIndex(image)
  if (index >= 0) activeIndex.value = index
}

function close() {
  activeIndex.value = null
}
</script>

<template>
  <ConsoleRail
    :section-id="sectionId"
    :label="label"
    :aria-labelledby="`${sectionId}-heading`"
    :stacked="stacked"
    :content-class="stacked ? `${consoleUi.paneStacked} space-y-8` : `${consoleUi.pane} space-y-6`"
  >
    <h2
      :id="`${sectionId}-heading`"
      :class="stacked ? consoleUi.h2 : consoleUi.h2Small"
    >
      {{ guide.title }}
    </h2>
    <p
      v-if="guide.warning"
      class="w-full max-w-3xl m-0 border-l-2 border-amber-400 pl-4 text-[15px] leading-relaxed text-console-text"
      role="note"
    >
      {{ guide.warning }}
    </p>
    <ol
      class="m-0 list-none p-0"
      :class="[
        compact ? 'grid gap-y-7 sm:grid-cols-2' : 'space-y-10',
        compact ? (stacked ? 'gap-x-7 lg:grid-cols-4' : 'gap-x-10') : '',
      ]"
    >
      <li
        v-for="(step, index) in guide.steps"
        :key="step.title"
        :class="compact ? 'border-t border-console-line pt-5' : 'space-y-4'"
      >
        <div class="w-full max-w-3xl">
          <p class="console-label m-0 !text-console-mint">
            Step {{ index + 1 }}
          </p>
          <h3 class="m-0 mt-2 text-lg font-semibold leading-snug text-console-text">
            {{ step.title }}
          </h3>
          <p class="m-0 mt-2 text-console-soft">
            {{ step.body }}
          </p>
        </div>
        <figure v-if="step.image">
          <button
            type="button"
            class="block w-full overflow-hidden rounded-xl border border-console-edge bg-console-panel text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            :aria-label="`View full size: ${step.image.alt}`"
            @click="open(step.image)"
          >
            <img
              :src="step.image.srcThumb || step.image.src"
              :srcset="step.image.srcset"
              sizes="(max-width: 1152px) calc(100vw - 3rem), 1056px"
              :alt="step.image.alt"
              :width="step.image.width"
              :height="step.image.height"
              loading="lazy"
              decoding="async"
              class="h-auto w-full max-w-full"
              :style="{ aspectRatio: `${step.image.width} / ${step.image.height}` }"
            />
          </button>
        </figure>
      </li>
    </ol>

    <MediaLightbox
      v-model:active-index="activeIndex"
      :images="walkthroughImages"
      @close="close"
    />
  </ConsoleRail>
</template>
