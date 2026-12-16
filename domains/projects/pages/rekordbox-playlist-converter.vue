<script setup lang="ts">
import { onMounted } from 'vue'
import { consoleUi } from '~/utils/console-ui'

const destination = '/products/rekordbox-playlist-converter'

useHead({
  title: 'Redirecting to Rekordbox Playlist Converter',
})

onMounted(() => {
  void navigateTo(destination)
})
</script>

<template>
  <div class="console relative z-10 flex min-h-[80vh] items-center justify-center px-5 py-16 text-center font-geist text-console-soft">
    <p class="m-0">
      Redirecting to
      <AppLink
        :href="destination"
        :class="consoleUi.link"
      >
        Rekordbox Playlist Converter
      </AppLink>
      …
    </p>
  </div>
</template>
