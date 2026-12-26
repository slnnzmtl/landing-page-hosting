<script setup lang="ts">
import { computed, ref } from 'vue'
import MediaLightbox from '~/components/media/MediaLightbox.vue'
import ZoomImage from '~/components/media/ZoomImage.vue'
import { consoleUi } from '~/utils/console-ui'
import type { IllustratedBenefit } from '../utils/extension-features'

const props = defineProps<{ cards: IllustratedBenefit[] }>()

const images = computed(() => props.cards.map(card => card.image))
const activeIndex = ref<number | null>(null)
</script>

<template>
  <div>
    <ul class="m-0 grid list-none gap-6 p-0 md:grid-cols-2">
      <li
        v-for="(card, index) in cards"
        :key="card.title"
        class="space-y-5"
        :class="consoleUi.card"
      >
        <ZoomImage
          :image="card.image"
          sizes="(max-width: 768px) calc(100vw - 5rem), 520px"
          @open="activeIndex = index"
        />
        <div class="px-1 pb-1">
          <h3 :class="consoleUi.h3">
            {{ card.title }}
          </h3>
          <p class="m-0 mt-2 text-[15px] leading-relaxed text-console-soft">
            {{ card.description }}
          </p>
        </div>
      </li>
    </ul>
    <MediaLightbox
      v-model:active-index="activeIndex"
      :images="images"
      @close="activeIndex = null"
    />
  </div>
</template>
