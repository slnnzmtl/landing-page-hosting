<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import ConsoleDiary from '~/components/console/ConsoleDiary.vue'
import {
  FRIDAY_TIMES,
  askFriday,
  bookedCount,
  confirm,
  confirmAgain,
  pickTime,
  scenarios,
  startBooking,
  viewOf,
  visitLabel,
  type BookingEventKind,
  type BookingScenario,
  type BookingState,
} from '~/utils/booking-demo'

const props = withDefaults(defineProps<{
  /** Show what the booking rules decide at each step, under the chat and the calendar. */
  showLog?: boolean
  /** Let the visitor choose how the booking ends, e.g. with a booking system that never answers. */
  showScenarios?: boolean
}>(), {
  showLog: false,
  showScenarios: false,
})

const state = ref<BookingState>(startBooking())

const view = computed(() => viewOf(state.value))
const count = computed(() => bookedCount(state.value))
const isDone = computed(() => view.value.phase !== 'choosing')
const scenario = computed(() => scenarios.find(item => item.id === state.value.scenario)!)

const attemptWords = ['', 'one', 'two', 'three', 'four', 'five']
const resultLine = computed(() => {
  const visit = visitLabel(state.value)
  if (view.value.phase === 'unknown') return `${visit} · result unknown, nothing confirmed`
  const line = `${visit} · one visit in the calendar`
  const attempts = view.value.repeats + 1
  return attempts > 1 ? `${line}, after ${attemptWords[attempts] ?? attempts} confirmation attempts` : line
})
const events = computed(() => props.showLog ? view.value.events : [])

/** Each kind keeps its own colour and always shows its name, so colour is never the only cue. */
const eventTag: Record<BookingEventKind, { label: string, class: string }> = {
  read: { label: 'read', class: 'border-[#3d5275] text-[#a9c1ec]' },
  pending: { label: 'pending', class: 'border-[#6b5a2b] text-[#ecc878]' },
  cancelled: { label: 'cancelled', class: 'border-[#70492f] text-[#eaa87c]' },
  write: { label: 'write', class: 'border-console-mint bg-console-mint-deep text-console-mint-pale' },
  ignored: { label: 'ignored', class: 'border-[#554a7c] text-[#c6b6f4]' },
  unknown: { label: 'unknown', class: 'border-[#7d3d33] text-[#ff9f8c]' },
}

const solid = 'min-h-11 rounded-[10px] bg-console-mint px-3.5 font-semibold text-console-mint-ink'
const ghost = 'min-h-11 rounded-[10px] border border-console-strong px-3.5 font-medium text-console-text hover:border-console-mint'

function prefersReducedMotion() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
}

/** Keep the newest message in view inside the chat log, without scrolling the page. */
const log = ref<HTMLElement | null>(null)
watch(() => view.value.messages.length, async () => {
  await nextTick()
  const el = log.value
  if (!el) return
  el.scrollTo({ top: el.scrollHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
})

/**
 * Mark the rows a step just added, and bring the newest one into view when it
 * is below the fold. The page moves only as far as needed, and not at all when
 * that would push the reply buttons off the top of the screen.
 */
const reply = ref<HTMLElement | null>(null)
const eventList = ref<HTMLElement | null>(null)
const freshFrom = ref<number | null>(null)
let freshTimer: ReturnType<typeof setTimeout> | undefined

watch(() => events.value.length, async (length, previous) => {
  clearTimeout(freshTimer)
  if (length <= previous) {
    freshFrom.value = null
    return
  }
  freshFrom.value = previous
  freshTimer = setTimeout(() => {
    freshFrom.value = null
  }, 2200)
  await nextTick()
  const row = eventList.value?.lastElementChild
  if (!row) return
  const overshoot = row.getBoundingClientRect().bottom - window.innerHeight
  if (overshoot <= 0) return
  const replyTop = reply.value?.getBoundingClientRect().top ?? 0
  if (replyTop - overshoot < 72) return
  row.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
})

onBeforeUnmount(() => clearTimeout(freshTimer))

function restart(next: BookingScenario = state.value.scenario) {
  state.value = startBooking(next)
}
</script>

<template>
  <div class="w-full overflow-hidden rounded-2xl border border-console-edge bg-console-panel text-left font-geist text-sm leading-[1.45] text-console-text">
    <div class="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-console-edge px-[18px] py-3 font-geist-mono text-xs text-console-muted">
      <span>conciera / booking sandbox</span>
      <span class="text-console-mint">Fictional demo data</span>
    </div>

    <div
      v-if="showScenarios"
      class="flex flex-col gap-2 border-b border-console-edge px-[18px] py-3.5"
    >
      <div
        role="group"
        aria-label="Scenario"
        class="flex flex-wrap gap-2"
      >
        <button
          v-for="item in scenarios"
          :key="item.id"
          type="button"
          :aria-pressed="state.scenario === item.id"
          class="min-h-11 rounded-full px-3.5"
          :class="state.scenario === item.id
            ? 'border border-console-mint bg-console-mint-deep font-semibold text-console-mint-pale'
            : 'border border-console-strong text-console-text hover:border-console-mint'"
          @click="restart(item.id)"
        >
          {{ item.label }}
        </button>
      </div>
      <p class="m-0 text-[13px] text-console-soft" aria-live="polite">
        {{ scenario.hint }}
      </p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2">
      <!-- Chat: a scrolling transcript above a fixed reply area, like a messaging app. -->
      <div
        class="flex min-w-0 flex-col"
        :class="showLog ? 'max-h-[560px] min-h-[330px]' : 'h-[400px] sm:h-[470px]'"
      >
        <div class="px-[18px] pt-[18px] font-geist-mono text-[11px] uppercase tracking-[0.06em] text-console-muted">
          Patient chat
        </div>
        <div
          ref="log"
          role="log"
          aria-label="Patient chat"
          class="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-[18px] py-3"
        >
          <div
            v-for="(message, index) in view.messages"
            :key="index"
            class="console-msg max-w-[86%] px-3 py-2"
            :class="message.from === 'patient'
              ? 'self-end rounded-[14px_14px_4px_14px] bg-console-bubble'
              : 'self-start rounded-[14px_14px_14px_4px] border border-console-rule text-[#dfe2e0]'"
          >
            <span class="sr-only">{{ message.from === 'patient' ? 'Patient: ' : 'Conciera: ' }}</span>{{ message.text }}
          </div>
        </div>

        <div ref="reply" class="flex flex-col gap-2 border-t border-console-edge bg-console-raised px-[18px] py-3.5">
          <div class="font-geist-mono text-[11px] uppercase tracking-[0.06em] text-console-muted">
            {{ view.phase === 'saved' ? 'Booking saved' : view.phase === 'unknown' ? 'Result unknown' : 'Reply as the patient' }}
          </div>
          <template v-if="isDone">
            <p class="m-0 text-[13px] text-console-soft">
              {{ resultLine }}
            </p>
            <div class="flex flex-wrap gap-2">
              <button
                v-if="!view.repeats"
                type="button"
                :class="solid"
                @click="state = confirmAgain(state)"
              >
                Tap confirm again
              </button>
              <button type="button" :class="ghost" @click="restart()">
                Start over
              </button>
            </div>
          </template>
          <div v-else-if="view.day === 'Thursday'" class="flex flex-wrap gap-2">
            <button type="button" :class="solid" @click="state = askFriday(state)">
              Ask for Friday instead
            </button>
            <button type="button" :class="ghost" @click="state = confirm(state)">
              Confirm Thursday
            </button>
          </div>
          <template v-else>
            <div role="group" aria-label="Friday times" class="flex flex-wrap gap-2">
              <button
                v-for="time in FRIDAY_TIMES"
                :key="time"
                type="button"
                :aria-pressed="view.time === time"
                class="min-h-11 rounded-full px-3.5"
                :class="view.time === time
                  ? 'border border-console-mint bg-console-mint-deep font-semibold text-console-mint-pale'
                  : 'border border-console-strong text-console-text hover:border-console-mint'"
                @click="state = pickTime(state, time)"
              >
                {{ time }}
              </button>
            </div>
            <button
              v-if="view.time"
              type="button"
              class="self-start"
              :class="solid"
              @click="state = confirm(state)"
            >
              Confirm Friday, {{ view.time }}
            </button>
            <p v-else class="m-0 flex min-h-11 items-center text-[13px] text-console-muted">
              Pick a time. Nothing is booked until you confirm.
            </p>
          </template>
        </div>
      </div>

      <div class="flex flex-col gap-3.5 border-t border-console-edge bg-console-raised p-[18px] sm:border-l sm:border-t-0">
        <div class="font-geist-mono text-[11px] uppercase tracking-[0.06em] text-console-muted">
          Appointment calendar
        </div>
        <ConsoleDiary :state="state" />
        <div class="mt-auto flex justify-between gap-3 border-t border-console-edge pt-3 text-[13px] text-console-soft">
          <span>Visits booked for Sample patient</span>
          <span class="font-geist-mono font-medium text-console-mint" aria-live="polite">{{ count }}</span>
        </div>
      </div>
    </div>

    <!-- What the booking rules decide at each step. Scripted, like the chat above. -->
    <div v-if="showLog" class="border-t border-console-edge px-[18px] py-3.5">
      <div class="flex flex-wrap justify-between gap-x-4 gap-y-1 font-geist-mono text-[11px] uppercase tracking-[0.06em] text-console-muted">
        <span>Under the hood · booking rules</span>
        <span>Scripted simulation</span>
      </div>
      <ol
        ref="eventList"
        role="log"
        aria-label="What the booking rules decided"
        class="m-0 mt-2.5 flex list-none flex-col p-0"
      >
        <li
          v-for="(event, index) in events"
          :key="index"
          class="console-msg -mx-2 grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2 gap-y-0.5 rounded-md border-t border-console-line px-2 py-2 transition-colors duration-700 first:border-t-0 sm:grid-cols-[1.5rem_minmax(0,0.8fr)_minmax(0,1.4fr)_5.5rem] sm:items-baseline sm:gap-x-3"
          :class="freshFrom !== null && index >= freshFrom ? 'bg-console-chip' : 'bg-transparent'"
        >
          <span class="font-geist-mono text-xs text-console-muted">{{ String(index + 1).padStart(2, '0') }}</span>
          <span class="font-medium">{{ event.trigger }}</span>
          <span class="col-start-2 text-[13px] text-console-soft sm:col-start-auto">{{ event.decision }}</span>
          <span
            class="col-start-2 justify-self-start rounded border px-1.5 py-px font-geist-mono text-[11px] sm:col-start-auto sm:justify-self-end"
            :class="eventTag[event.kind].class"
          >{{ eventTag[event.kind].label }}</span>
        </li>
      </ol>
    </div>
  </div>
</template>
