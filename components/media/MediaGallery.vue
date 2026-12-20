<script setup lang="ts">
import { computed, ref } from 'vue'
import type { MediaImage } from './types'
import MediaLightbox from './MediaLightbox.vue'

const props = withDefaults(defineProps<{
  images: MediaImage[]
  /** Desktop grid columns. Cases use 2; products keep 2/3; a lone hero image uses 1, cropped to a banner. */
  columns?: 'one' | 'two' | 'three'
  /** Let the first image span the row when a two-column grid has an odd count. */
  fillOddRow?: boolean
  /** Load the first image eagerly when it is the LCP candidate. */
  priority?: boolean
}>(), {
  columns: 'three',
  fillOddRow: false,
  priority: false,
})

const FULL_ROW_SIZES = '(max-width: 1200px) calc(100vw - 3rem), 1136px'

const sizes = computed(() => {
  if (props.columns === 'one') return FULL_ROW_SIZES
  return props.columns === 'two'
    ? '(max-width: 640px) calc(100vw - 3rem), 50vw'
    : '(max-width: 640px) calc(100vw - 3rem), (max-width: 1024px) 50vw, 33vw'
})

function spansRow(index: number) {
  return props.fillOddRow
    && props.columns === 'two'
    && index === 0
    && props.images.length % 2 === 1
}

const activeIndex = ref<number | null>(null)

function open(index: number) {
  activeIndex.value = index
}

function close() {
  activeIndex.value = null
}
</script>

<template>
  <div class="space-y-4">
    <ul
      :class="[
        'grid gap-5',
        columns === 'one' ? '' : 'sm:grid-cols-2',
        columns === 'three' ? 'lg:grid-cols-3' : '',
      ]"
    >
      <li
        v-for="(image, index) in images"
        :key="image.src"
        :class="spansRow(index) ? 'sm:col-span-2' : undefined"
      >
        <figure class="space-y-2">
          <button
            type="button"
            class="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-console-edge bg-card text-left transition hover:ring-2 hover:ring-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            :aria-label="`View full size: ${image.caption || image.alt}`"
            @click="open(index)"
          >
            <img
              :src="image.srcThumb || image.src"
              :srcset="image.srcset"
              :sizes="spansRow(index) ? FULL_ROW_SIZES : sizes"
              :alt="image.alt"
              :width="image.width"
              :height="image.height"
              :loading="priority && index === 0 ? 'eager' : 'lazy'"
              :fetchpriority="priority && index === 0 ? 'high' : undefined"
              decoding="async"
              class="w-full max-w-full"
              :class="columns === 'one' ? 'aspect-[8/5] object-cover sm:aspect-[9/4]' : 'h-auto'"
              :style="columns === 'one' ? undefined : { aspectRatio: `${image.width} / ${image.height}` }"
            />
            <span
              class="pointer-events-none absolute inset-0 flex items-end justify-end bg-gradient-to-t from-black/50 via-transparent to-transparent p-3 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"
              aria-hidden="true"
            >
              <span class="rounded-full bg-black/70 px-3 py-1 text-xs font-medium text-white">
                View
              </span>
            </span>
          </button>
          <figcaption class="text-[15px] text-console-muted">
            {{ image.caption || image.alt }}
          </figcaption>
        </figure>
      </li>
    </ul>

    <MediaLightbox
      v-model:active-index="activeIndex"
      :images="images"
      @close="close"
    />
  </div>
</template>
