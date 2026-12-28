<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * A short scripted booking that loops beside the hero text: the patient asks,
 * the visit is read back, the patient says yes, the calendar slot fills.
 *
 * The server renders the last frame, so the page is complete without scripts
 * and for visitors who prefer reduced motion. Every bubble keeps its place in
 * the layout while hidden, so the loop never moves the page.
 */
const messages = [
  { from: 'patient', text: 'Can I book a check-up Friday at 4:15?' },
  { from: 'assistant', text: 'Friday 4:15 pm is free. Shall I book it?' },
  { from: 'patient', text: 'Yes, please.' },
  { from: 'assistant', text: 'Confirmed: Friday, 4:15 pm.' },
] as const

/** How long each frame stays, in milliseconds. One loop takes 12 seconds. */
const frames = [
  { shown: 1, slot: 'open', status: 'Nothing saved', hold: 1800 },
  { shown: 2, slot: 'pending', status: 'Waiting for a yes', hold: 2600 },
  { shown: 3, slot: 'pending', status: 'Checking the calendar again', hold: 1600 },
  { shown: 4, slot: 'booked', status: 'Saved once', hold: 6000 },
] as const

const last = frames.length - 1
const step = ref(last)
const paused = ref(false)
/** False until mounted, and for visitors who prefer reduced motion: nothing moves, so no pause button. */
const animated = ref(false)
const frame = computed(() => frames[step.value]!)

const slotNote = { open: 'Open', pending: 'Awaiting a yes', booked: 'Check-up · Sample patient' } as const
const slotClass = {
  open: 'border-console-rule text-console-muted',
  pending: 'border-dashed border-console-mint text-console-mint-pale',
  booked: 'border-console-mint bg-console-mint font-semibold text-console-mint-ink',
} as const

let timer: ReturnType<typeof setTimeout> | undefined
let observer: IntersectionObserver | undefined
let visible = true

function schedule() {
  clearTimeout(timer)
  if (paused.value || !visible || !animated.value) return
  timer = setTimeout(() => {
    step.value = step.value === last ? 0 : step.value + 1
    schedule()
  }, frame.value.hold)
}

function toggle() {
  paused.value = !paused.value
  schedule()
}

const root = ref<HTMLElement | null>(null)

onMounted(() => {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  animated.value = true
  // Stop the loop while the preview is off screen.
  if (typeof IntersectionObserver !== 'undefined' && root.value) {
    observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      schedule()
    })
    observer.observe(root.value)
  }
  schedule()
})

onBeforeUnmount(() => {
  clearTimeout(timer)
  observer?.disconnect()
})
</script>

<template>
  <div
    ref="root"
    data-test="case-hero-preview"
    class="w-full overflow-hidden rounded-2xl border border-console-edge bg-console-panel text-left font-geist text-sm leading-[1.45] text-console-text"
  >
    <div class="flex min-h-11 items-center justify-between gap-4 border-b border-console-edge px-[18px] font-geist-mono text-xs text-console-muted">
      <span>conciera / booking preview</span>
      <button
        v-if="animated"
        type="button"
        class="-mr-2 min-h-11 rounded-md px-2 text-console-soft hover:text-console-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-console-mint"
        :aria-pressed="paused"
        aria-label="Pause the preview"
        @click="toggle"
      >
        {{ paused ? 'Play' : 'Pause' }}
      </button>
      <span v-else class="text-console-mint">Scripted</span>
    </div>

    <p class="sr-only">
      Preview of a booking: a patient asks for a check-up on Friday at 4:15 pm, Conciera reads the visit back and asks for a yes, the patient agrees, and the visit is saved to the calendar once.
    </p>

    <div aria-hidden="true">
      <div class="flex flex-col gap-2 px-[18px] py-4">
        <div
          v-for="(message, index) in messages"
          :key="index"
          class="max-w-[86%] px-3 py-2 transition-[opacity,transform] duration-500"
          :class="[
            message.from === 'patient'
              ? 'self-end rounded-[14px_14px_4px_14px] bg-console-bubble'
              : 'self-start rounded-[14px_14px_14px_4px] border border-console-rule text-[#dfe2e0]',
            index < frame.shown ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0',
          ]"
        >
          {{ message.text }}
        </div>
      </div>

      <div class="flex flex-col gap-3 border-t border-console-edge bg-console-raised px-[18px] py-4">
        <div class="flex items-center justify-between gap-3 font-geist-mono text-[11px] uppercase tracking-[0.06em] text-console-muted">
          <span>Appointment calendar</span>
          <span>Friday</span>
        </div>
        <div
          class="flex min-h-[52px] items-center justify-between gap-3 rounded-lg border px-3 py-2 text-[13px] transition-colors duration-500"
          :class="slotClass[frame.slot]"
        >
          <span>4:15 pm</span>
          <span class="text-xs">{{ slotNote[frame.slot] }}</span>
        </div>
        <div class="flex items-center justify-between gap-3 border-t border-console-edge pt-3 text-[13px] text-console-soft">
          <span>Booking status</span>
          <span
            class="font-geist-mono text-xs transition-colors duration-500"
            :class="frame.slot === 'booked' ? 'text-console-mint' : 'text-console-soft'"
          >{{ frame.status }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
