<script setup lang="ts">
import AppBackLink from '~/components/AppBackLink.vue'
import { consoleUi } from '~/utils/console-ui'

defineProps<{
  kicker: string
  title: string
  description?: string
  credibilityLine?: string
  back?: {
    to: string
    label: string
  }
}>()
</script>

<template>
  <header class="box-border w-full space-y-4 px-5 pb-11 pt-7 md:space-y-6 md:px-8 md:pb-16 md:pt-12">
    <AppBackLink
      v-if="back"
      :to="back.to"
    >
      {{ back.label }}
    </AppBackLink>
    <div
      :class="$slots.media
        ? 'flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,1.4fr)_minmax(12rem,16rem)] lg:items-start lg:gap-x-14 lg:gap-y-6'
        : 'space-y-4 md:space-y-5'"
    >
      <div
        :class="$slots.media
          ? 'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 lg:contents'
          : undefined"
      >
        <div class="min-w-0 space-y-4">
          <p :class="consoleUi.labelMint">
            {{ kicker }}
          </p>
          <h1 :class="consoleUi.h1">
            {{ title }}
          </h1>
        </div>
        <div
          v-if="$slots.media"
          class="lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <slot name="media" />
        </div>
      </div>
      <div
        v-if="description || $slots.description || $slots.default"
        :class="$slots.media
          ? 'w-full space-y-6 lg:col-start-1'
          : 'space-y-6'"
      >
        <div
          v-if="description || $slots.description"
          class="w-full max-w-[38em] text-console-soft md:text-lg"
        >
          <slot name="description">
            <p class="m-0">
              {{ description }}
            </p>
          </slot>
        </div>
        <p v-if="credibilityLine" :class="consoleUi.small">
          {{ credibilityLine }}
        </p>
        <slot />
      </div>
    </div>
  </header>
</template>
