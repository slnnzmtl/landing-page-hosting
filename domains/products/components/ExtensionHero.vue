<script setup lang="ts">
import { computed, ref } from 'vue'
import AppBackLink from '~/components/AppBackLink.vue'
import MediaLightbox from '~/components/media/MediaLightbox.vue'
import ZoomImage from '~/components/media/ZoomImage.vue'
import { consoleUi } from '~/utils/console-ui'
import StaticProductActions from './StaticProductActions.vue'
import type { ExtensionProduct } from '../data/types'

const props = defineProps<{
  project: ExtensionProduct
  back: { to: string, label: string }
  price: string
}>()

const heroes = computed(() => props.project.media.filter(item => item.presentation === 'hero'))
const main = computed(() => heroes.value[0])
/** A second hero picture floats over the corner of the first. */
const overlay = computed(() => heroes.value[1])

const KEY_FACTS = ['License', 'Privacy']
const facts = computed(() => [
  props.price,
  ...(props.project.launch?.trustFacts || [])
    .filter(fact => KEY_FACTS.includes(fact.label))
    .map(fact => fact.value),
  props.project.softwareRequirements,
].filter(Boolean))

const activeIndex = ref<number | null>(null)
</script>

<template>
  <header class="box-border w-full space-y-4 px-5 pb-11 pt-7 md:space-y-6 md:px-8 md:pb-14 md:pt-12">
    <AppBackLink :to="back.to">
      {{ back.label }}
    </AppBackLink>
    <div
      class="grid gap-9 lg:items-center lg:gap-14"
      :class="main ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]' : undefined"
    >
      <div class="min-w-0 space-y-5">
        <p class="flex items-center gap-2.5" :class="consoleUi.labelMint">
          <img
            v-if="project.logo"
            :src="project.logo.srcThumb || project.logo.src"
            alt=""
            width="22"
            height="22"
            decoding="async"
            class="size-[22px] rounded-md"
          />
          {{ project.kicker }}
        </p>
        <h1 :class="consoleUi.h1">
          {{ project.name }}
        </h1>
        <p class="m-0 max-w-[38em] text-console-text md:text-lg">
          {{ project.launch?.lead || project.shortDescription }}
        </p>
        <StaticProductActions
          v-if="project.launch"
          :launch="project.launch"
        />
        <ul class="m-0 flex list-none flex-wrap gap-x-6 gap-y-1.5 p-0">
          <li
            v-for="fact in facts"
            :key="fact"
            class="console-label flex gap-2"
          >
            <span class="mt-[7px] size-[5px] shrink-0 rounded-full bg-console-mint" aria-hidden="true" />
            {{ fact }}
          </li>
        </ul>
      </div>
      <div
        v-if="main"
        class="relative"
        :class="overlay ? 'pb-9 lg:pb-11 lg:pl-9' : undefined"
      >
        <ZoomImage
          :image="main"
          sizes="(max-width: 1024px) calc(100vw - 2.5rem), 560px"
          priority
          @open="activeIndex = 0"
        />
        <img
          v-if="overlay"
          :src="overlay.srcThumb || overlay.src"
          :srcset="overlay.srcset"
          sizes="(max-width: 1024px) 70vw, 380px"
          :alt="overlay.alt"
          :width="overlay.width"
          :height="overlay.height"
          decoding="async"
          class="pointer-events-none absolute bottom-0 left-0 h-auto w-[72%] max-w-[380px] rounded-[10px] shadow-[0_0_0_1px_rgb(255_255_255/0.16),0_24px_60px_rgb(0_0_0/0.8)]"
        />
      </div>
    </div>
    <MediaLightbox
      v-if="main"
      v-model:active-index="activeIndex"
      :images="[main]"
      @close="activeIndex = null"
    />
  </header>
</template>
