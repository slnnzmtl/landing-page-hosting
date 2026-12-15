<script setup lang="ts">
const route = useRoute()

/** Prerendered as `/x` but often opened as `/x/`: one key for both, or the page fades out and in on load. */
const pageKey = computed(() => route.path.replace(/\/+$/, '') || '/')

const showSiteChrome = computed(() => {
  const path = route.path
  return !path.startsWith('/survey') && !path.startsWith('/service')
})

useHead({
  htmlAttrs: { class: computed(() => (showSiteChrome.value ? 'site-console' : '')) },
})
</script>

<template>
  <div
    class="relative grid min-h-screen w-full grid-cols-[minmax(0,1fr)] bg-black"
    :class="[
      showSiteChrome ? 'font-geist xl:grid-cols-[11rem_minmax(0,1fr)]' : '',
    ]"
  >
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
    >
      Skip to main content
    </a>
    <StarBackdrop
      v-if="showSiteChrome"
    />
    <AppSidebar v-if="showSiteChrome" />
    <main
      id="main-content"
      class="app row-start-1 min-w-0 mx-auto bg-transparent"
      :class="[
        showSiteChrome ? 'col-start-1 w-full pt-14 xl:col-start-2 xl:pt-0' : 'col-start-1 max-w-[1260px]',
      ]"
      tabindex="-1"
    >
      <NuxtPage :page-key="pageKey" />
    </main>
  </div>
</template>
