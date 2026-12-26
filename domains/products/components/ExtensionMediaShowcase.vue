<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ProductMedia } from '../data/types'
import ConsoleRail from '~/components/console/ConsoleRail.vue'
import { consoleUi } from '~/utils/console-ui'
import MediaLightbox from '~/components/media/MediaLightbox.vue'

const props = withDefaults(defineProps<{
  before: ProductMedia
  after: ProductMedia
  heading: string
  intro?: string
  /** Prefer high for the in-viewport before screenshot (LCP). */
  priority?: boolean
}>(), {
  priority: false,
})

const SIZES = '(max-width: 1200px) calc(100vw - 2.5rem), 1136px'

const images = computed(() => [props.before, props.after])
const activeIndex = ref<number | null>(null)

/** Where the divider stands, in percent: "before" on its left, "after" on its right. */
const position = ref(50)
const frame = ref<HTMLElement | null>(null)
const dragging = ref(false)
/** Where a touch began, until it proves to be a sideways drag. */
let touchStart: { x: number, y: number } | null = null

function moveTo(event: MouseEvent) {
  const box = frame.value?.getBoundingClientRect()
  if (!box?.width) return
  position.value = Math.round(Math.min(100, Math.max(0, (event.clientX - box.left) / box.width * 100)))
}

function startDrag(event: PointerEvent) {
  if (event.button !== 0) return
  dragging.value = true
  frame.value?.setPointerCapture?.(event.pointerId)
  // A touch may turn out to be a page scroll, so it moves the divider only once it drags sideways.
  touchStart = event.pointerType === 'mouse' ? null : { x: event.clientX, y: event.clientY }
  if (!touchStart) moveTo(event)
}

function drag(event: PointerEvent) {
  if (!dragging.value) return
  if (touchStart) {
    const across = Math.abs(event.clientX - touchStart.x)
    if (across < 4 || across <= Math.abs(event.clientY - touchStart.y)) return
    touchStart = null
  }
  moveTo(event)
}
</script>

<template>
  <ConsoleRail
    label="Before / after"
    stacked
    aria-labelledby="extension-showcase-heading"
    :content-class="`${consoleUi.paneStacked} space-y-8`"
  >
    <div class="max-w-3xl space-y-3">
      <h2 id="extension-showcase-heading" :class="consoleUi.h2">
        {{ heading }}
      </h2>
      <p
        v-if="intro"
        class="md:text-lg"
        :class="consoleUi.body"
      >
        {{ intro }}
      </p>
    </div>
    <div class="space-y-3">
      <div
        ref="frame"
        class="relative aspect-[8/5] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-2xl border border-console-edge bg-card lg:aspect-[1136/600]"
        data-comparison
        @pointerdown="startDrag"
        @pointermove="drag"
        @pointerup="dragging = false"
        @pointercancel="dragging = false"
        @click="moveTo"
      >
        <img
          v-for="(image, index) in images"
          :key="image.src"
          :src="image.srcThumb || image.src"
          :srcset="image.srcset"
          :sizes="SIZES"
          :alt="image.alt"
          :width="image.width"
          :height="image.height"
          :loading="priority && index === 0 ? 'eager' : 'lazy'"
          :fetchpriority="priority && index === 0 ? 'high' : undefined"
          decoding="async"
          draggable="false"
          class="absolute inset-0 size-full object-cover object-top"
          :style="index === 1 ? { clipPath: `inset(0 0 0 ${position}%)` } : undefined"
        />
        <span
          class="console-label pointer-events-none absolute bottom-3 left-3 rounded-full border border-white/20 bg-black/75 px-2.5 py-0.5 !text-white transition-opacity sm:bottom-4 sm:left-4"
          :class="position < 15 ? 'opacity-0' : undefined"
          aria-hidden="true"
        >Before</span>
        <span
          class="console-label pointer-events-none absolute bottom-3 right-3 rounded-full border border-white/20 bg-black/75 px-2.5 py-0.5 !text-white transition-opacity sm:bottom-4 sm:right-4"
          :class="position > 85 ? 'opacity-0' : undefined"
          aria-hidden="true"
        >After</span>
        <input
          v-model.number="position"
          type="range"
          min="0"
          max="100"
          step="5"
          class="peer sr-only"
          aria-label="Divider between the before and after screenshots"
          :aria-valuetext="`${position}% before, ${100 - position}% after`"
          @click.stop
        />
        <span
          class="pointer-events-none absolute inset-y-0 -ml-px w-0.5 bg-console-mint"
          :style="{ left: `${position}%` }"
          aria-hidden="true"
        />
        <span
          class="pointer-events-none absolute top-1/2 -ml-[22px] -mt-[22px] flex size-11 items-center justify-center rounded-full bg-console-mint text-console-mint-ink peer-focus-visible:ring-2 peer-focus-visible:ring-white peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-black"
          :style="{ left: `${position}%` }"
          aria-hidden="true"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M7 5l-4 5 4 5M13 5l4 5-4 5" />
          </svg>
        </span>
      </div>
      <div class="flex flex-wrap gap-x-6 text-[15px] text-console-muted">
        <button
          v-for="(image, index) in images"
          :key="image.src"
          type="button"
          class="inline-flex min-h-11 cursor-zoom-in items-center gap-1.5 text-left hover:text-console-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          :aria-label="`${index === 0 ? 'Before' : 'After'}. View full size: ${image.caption || image.alt}`"
          @click="activeIndex = index"
        >
          <span><span class="font-medium text-foreground">{{ index === 0 ? 'Before.' : 'After.' }}</span>
            {{ image.caption || image.alt }}</span>
        </button>
      </div>
    </div>

    <slot />

    <MediaLightbox
      v-model:active-index="activeIndex"
      :images="images"
      @close="activeIndex = null"
    />
  </ConsoleRail>
</template>
