<script setup lang="ts">
import type { MediaImage } from './types'

/** One screenshot that opens full size; the parent owns the lightbox. */
defineProps<{
  image: MediaImage
  sizes: string
  /** Load eagerly when it is the LCP candidate. */
  priority?: boolean
}>()

defineEmits<{ open: [] }>()
</script>

<template>
  <button
    type="button"
    class="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-console-edge bg-card text-left transition hover:ring-2 hover:ring-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    :aria-label="`View full size: ${image.caption || image.alt}`"
    @click="$emit('open')"
  >
    <img
      :src="image.srcThumb || image.src"
      :srcset="image.srcset"
      :sizes="sizes"
      :alt="image.alt"
      :width="image.width"
      :height="image.height"
      :loading="priority ? 'eager' : 'lazy'"
      :fetchpriority="priority ? 'high' : undefined"
      decoding="async"
      class="h-auto w-full"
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
</template>
