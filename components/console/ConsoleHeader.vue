<script setup lang="ts">
import { consoleHero } from '~/data/console-homepage'
</script>

<template>
  <!-- Navigation lives in the site sidebar; this bar only carries the name. -->
  <header class="flex items-center border-b border-console-line px-5 py-2 md:px-8 md:py-3">
    <a href="/" class="inline-flex min-h-11 items-center gap-2.5 text-[15px] font-semibold text-console-text no-underline md:gap-3 md:text-base">
      <img
        src="/brand/daniel-kazansky-96.png"
        alt=""
        width="32"
        height="32"
        class="size-8 flex-none rounded-full object-cover"
      />
      {{ consoleHero.name }}
    </a>
  </header>
</template>
