<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { consoleUi } from '~/utils/console-ui'

defineProps<{
  message: string
  title: string
}>()

const emit = defineEmits<{
  close: []
  confirm: []
}>()

const confirmButton = ref<HTMLButtonElement | null>(null)

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  requestAnimationFrame(() => confirmButton.value?.focus())
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <!-- Teleported: the page column is its own stacking layer, below the menu bar. -->
  <Teleport to="body">
    <div
      class="console fixed inset-0 z-[100] font-geist flex items-center justify-center bg-console-bg/90 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="macos-download-warning-title"
      @click.self="emit('close')"
    >
      <div class="w-full max-w-md rounded-xl border border-console-rule bg-console-raised p-6">
        <h2
          id="macos-download-warning-title"
          class="text-lg font-semibold"
        >
          {{ title }}
        </h2>
        <p class="mt-3 text-[15px] text-console-soft">
          {{ message }}
        </p>
        <div class="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            :class="consoleUi.ghostBtn"
            @click="emit('close')"
          >
            Cancel
          </button>
          <button
            ref="confirmButton"
            type="button"
            :class="consoleUi.primaryBtn"
            @click="emit('confirm')"
          >
            Download
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
