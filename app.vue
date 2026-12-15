<script setup lang="ts">
const route = useRoute()

const showSiteChrome = computed(() => {
  const path = route.path
  return !path.startsWith('/survey') && !path.startsWith('/service')
})

const isHome = computed(() => route.path === '/')
</script>

<template>
  <div
    class="relative grid min-h-screen w-full grid-cols-[minmax(0,1fr)] bg-black"
    :class="[
      showSiteChrome ? 'xl:grid-cols-[10rem_minmax(0,1fr)]' : '',
      isHome ? 'font-geist' : '',
    ]"
  >
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
    >
      Skip to main content
    </a>
    <StarBackdrop
      v-if="showSiteChrome"
    />
    <!-- The homepage header already holds the phone and tablet menu. -->
    <AppSidebar v-if="showSiteChrome" :rail-only="isHome" />
    <main
      id="main-content"
      class="app row-start-1 min-w-0 mx-auto bg-transparent"
      :class="[
        showSiteChrome ? 'col-start-1 xl:col-start-2' : 'col-start-1',
        isHome ? 'w-full' : 'max-w-[1260px]',
      ]"
      tabindex="-1"
    >
      <NuxtPage :page-key="route.path" />
    </main>
  </div>
</template>
