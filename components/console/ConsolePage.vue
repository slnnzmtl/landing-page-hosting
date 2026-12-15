<script setup lang="ts">
/** Shared frame for every inner page: column borders, contact block and footer. */
import type { HomepageContent } from '~/data/homepage'
import HomeContact from '~/components/home/HomeContact.vue'
import ConsoleFooter from './ConsoleFooter.vue'

withDefaults(defineProps<{
  contact?: HomepageContent['contact']
  as?: 'div' | 'article'
}>(), {
  contact: undefined,
  as: 'div',
})
</script>

<template>
  <component
    :is="as"
    class="console relative z-10 w-full font-geist text-base leading-[1.55] text-console-text antialiased"
  >
    <div class="mx-auto flex min-h-screen max-w-[1200px] flex-col md:border-x md:border-console-line">
      <slot />
      <HomeContact v-if="contact" :contact="contact" />
      <ConsoleFooter class="mt-auto" />
    </div>
  </component>
</template>
