<script setup lang="ts">
import { computed, ref } from 'vue'
import MediaLightbox from '~/components/media/MediaLightbox.vue'
import ZoomImage from '~/components/media/ZoomImage.vue'
import type { FeatureRow } from '../utils/extension-features'

const props = defineProps<{ rows: FeatureRow[] }>()

const images = computed(() => props.rows.map(row => row.feature.image))
const activeIndex = ref<number | null>(null)
</script>

<template>
  <div class="space-y-14 lg:space-y-[72px]">
    <div
      v-for="({ feature, points }, index) in rows"
      :key="feature.title"
      class="grid gap-6 lg:items-center lg:gap-16"
      :class="index % 2 ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.27fr)]' : 'lg:grid-cols-[minmax(0,1.27fr)_minmax(0,1fr)]'"
    >
      <ZoomImage
        :image="feature.image"
        sizes="(max-width: 1024px) calc(100vw - 2.5rem), 600px"
        :class="index % 2 ? 'lg:order-last' : undefined"
        @open="activeIndex = index"
      />
      <div class="min-w-0 space-y-3.5">
        <p
          v-if="feature.tag"
          class="console-label m-0 inline-flex rounded-full border border-console-mint/45 px-2.5 py-0.5 !text-console-mint"
        >
          {{ feature.tag }}
        </p>
        <h3 class="m-0 text-[22px] font-semibold leading-[1.15] tracking-[-0.02em] text-console-text md:text-[26px]">
          {{ feature.title }}
        </h3>
        <p class="m-0 text-console-soft md:text-[17px] md:leading-[27px]">
          {{ feature.description }}
        </p>
        <ul
          v-if="points.length"
          class="m-0 list-none space-y-2.5 p-0 pt-1.5 text-[15px] leading-relaxed text-console-soft"
        >
          <li
            v-for="point in points"
            :key="point.title"
            class="flex gap-2.5"
          >
            <span class="mt-3 h-px w-3.5 shrink-0 bg-console-mint" aria-hidden="true" />
            <span><strong class="font-medium text-console-text">{{ point.title }}.</strong> {{ point.description }}</span>
          </li>
        </ul>
      </div>
    </div>
    <MediaLightbox
      v-model:active-index="activeIndex"
      :images="images"
      @close="activeIndex = null"
    />
  </div>
</template>
