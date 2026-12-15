<script setup lang="ts">
import { ref } from 'vue'
import { CONTACT_MAILTO, consoleHero, consoleNav } from '~/data/console-homepage'
import { trackHomepageHref } from '~/composables/useHomepageConversion'

const menu = ref<HTMLDetailsElement | null>(null)

function closeMenu() {
  if (menu.value) menu.value.open = false
}
</script>

<template>
  <header class="relative flex items-center justify-between gap-x-6 gap-y-2 border-b border-console-line px-5 py-2 md:flex-wrap md:px-8 md:py-3">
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

    <nav aria-label="Primary" class="hidden flex-wrap items-center gap-x-[26px] text-sm md:flex">
      <AppLink
        v-for="item in consoleNav"
        :key="item.href"
        :href="item.href"
        class="inline-flex min-h-11 items-center text-console-soft no-underline hover:text-console-mint"
        :class="item.href.startsWith('#') ? '' : 'xl:hidden'"
      >
        {{ item.label }}
      </AppLink>
      <a
        href="#contact"
        class="inline-flex min-h-10 items-center rounded-[10px] border border-console-strong px-4 font-medium text-console-text no-underline hover:border-console-mint hover:text-console-mint"
      >Contact</a>
    </nav>

    <div class="flex items-center gap-2 md:hidden">
      <a
        :href="CONTACT_MAILTO"
        class="inline-flex min-h-11 items-center rounded-[10px] bg-console-mint px-3.5 text-sm font-semibold text-console-mint-ink no-underline"
        @click="trackHomepageHref(CONTACT_MAILTO)"
      >Contact</a>
      <details ref="menu">
        <summary
          aria-label="Menu"
          class="flex size-11 items-center justify-center rounded-[10px] border border-console-strong text-console-text"
        >
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          ><path d="M2 6h14M2 12h14" /></svg>
        </summary>
        <nav
          aria-label="Primary"
          class="absolute inset-x-0 top-full z-20 grid grid-cols-2 gap-x-5 border-b border-console-edge bg-console-panel px-5 pb-2"
        >
          <AppLink
            v-for="item in [...consoleNav.slice(0, 4), { label: 'Contact', href: '#contact' }, ...consoleNav.slice(4)]"
            :key="item.label"
            :href="item.href"
            class="flex min-h-12 items-center border-t border-console-line text-base text-console-text no-underline"
            @click="closeMenu"
          >
            {{ item.label }}
          </AppLink>
        </nav>
      </details>
    </div>
  </header>
</template>
