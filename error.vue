<script setup lang="ts">
import type { NuxtError } from '#app'
import { consoleUi } from '~/utils/console-ui'

const props = defineProps<{ error: NuxtError }>()

const is404 = computed(() => props.error.statusCode === 404)
const title = computed(() => is404.value ? 'Page not found' : 'Something went wrong')

useHead({
  htmlAttrs: { class: 'site-console' },
  title: () => `${title.value} | Kazansky.dev`,
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})

const handleError = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="console relative min-h-screen bg-black font-geist text-base leading-[1.55] text-console-text antialiased">
    <StarBackdrop />
    <main class="relative z-10 mx-auto flex min-h-screen max-w-[1200px] flex-col items-start justify-center gap-5 px-5 py-16 md:border-x md:border-console-line md:px-8">
      <p :class="consoleUi.labelMint">
        Error {{ props.error.statusCode || 500 }}
      </p>
      <h1 :class="consoleUi.h1">
        {{ title }}
      </h1>
      <p :class="consoleUi.body" class="md:text-lg">
        {{ is404 ? 'That page is not in this site.' : 'An unexpected error occurred.' }}
      </p>
      <div class="flex w-full flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
        <AppLink href="/" :class="consoleUi.primaryBtn">
          Homepage
        </AppLink>
        <AppLink href="/products" :class="consoleUi.ghostBtn">
          Selected products
        </AppLink>
        <button
          type="button"
          class="min-h-11 px-3"
          :class="consoleUi.link"
          @click="handleError"
        >
          Try again
        </button>
      </div>
    </main>
  </div>
</template>
