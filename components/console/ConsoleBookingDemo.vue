<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import ConsoleDiary from '~/components/console/ConsoleDiary.vue'
import {
  FRIDAY_TIMES,
  askFriday,
  bookedCount,
  bookedLabel,
  confirmAgain,
  confirmFriday,
  confirmThursday,
  eventsFor,
  initialBooking,
  isBooked,
  messagesFor,
  pickTime,
  type BookingEventKind,
  type BookingState,
} from '~/utils/booking-demo'

const props = withDefaults(defineProps<{
  /** Show what the booking rules decide at each step, under the chat and the diary. */
  showLog?: boolean
}>(), {
  showLog: false,
})

const state = ref<BookingState>({ ...initialBooking })

const messages = computed(() => messagesFor(state.value))
const count = computed(() => bookedCount(state.value))
const isDone = computed(() => isBooked(state.value))
const resultLine = computed(() => {
  const line = `${bookedLabel(state.value)} · one visit in the diary`
  return state.value.repeats ? `${line}, after ${state.value.repeats + 1} confirms` : line
})
const events = computed(() => props.showLog ? eventsFor(state.value) : [])

const eventTag: Record<BookingEventKind, { label: string, class: string }> = {
  read: { label: 'read', class: 'border-console-rule text-console-muted' },
  pending: { label: 'pending', class: 'border-console-strong text-console-soft' },
  cancelled: { label: 'cancelled', class: 'border-console-strong text-console-soft' },
  write: { label: 'write', class: 'border-console-mint bg-console-mint-deep text-console-mint-pale' },
  ignored: { label: 'ignored', class: 'border-console-strong text-console-soft' },
}

const solid = 'min-h-11 rounded-[10px] bg-console-mint px-3.5 font-semibold text-console-mint-ink'
const ghost = 'min-h-11 rounded-[10px] border border-console-strong px-3.5 font-medium text-console-text hover:border-console-mint'

/** Keep the newest message in view inside the chat log, without scrolling the page. */
const log = ref<HTMLElement | null>(null)
watch(() => messages.value.length, async () => {
  await nextTick()
  const el = log.value
  if (!el) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollTo({ top: el.scrollHeight, behavior: reduced ? 'auto' : 'smooth' })
})

function reset() {
  state.value = { ...initialBooking }
}
</script>

<template>
  <div class="w-full overflow-hidden rounded-2xl border border-console-edge bg-console-panel text-left font-geist text-sm leading-[1.45] text-console-text">
    <div class="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-console-edge px-[18px] py-3 font-geist-mono text-xs text-console-muted">
      <span>conciera / booking sandbox</span>
      <span class="text-console-mint">Fictional demo data</span>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2">
      <!-- Chat: a scrolling transcript above a fixed reply area, like a messaging app. -->
      <div class="flex h-[400px] min-w-0 flex-col sm:h-[470px]">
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
            v-for="(message, index) in messages"
            :key="index"
            class="console-msg max-w-[86%] px-3 py-2"
            :class="message.from === 'patient'
              ? 'self-end rounded-[14px_14px_4px_14px] bg-console-bubble'
              : 'self-start rounded-[14px_14px_14px_4px] border border-console-rule text-[#dfe2e0]'"
          >
            <span class="sr-only">{{ message.from === 'patient' ? 'Patient: ' : 'Conciera: ' }}</span>{{ message.text }}
          </div>
        </div>

        <div class="flex flex-col gap-2 border-t border-console-edge bg-console-raised px-[18px] py-3.5">
          <div class="font-geist-mono text-[11px] uppercase tracking-[0.06em] text-console-muted">
            {{ isDone ? 'Booking saved' : 'Reply as the patient' }}
          </div>
          <div v-if="state.step === 'ask'" class="flex flex-wrap gap-2">
            <button type="button" :class="solid" @click="state = askFriday()">
              Ask for Friday instead
            </button>
            <button type="button" :class="ghost" @click="state = confirmThursday(state)">
              Confirm Thursday
            </button>
          </div>
          <template v-else-if="state.step === 'pick'">
            <div role="group" aria-label="Friday times" class="flex flex-wrap gap-2">
              <button
                v-for="time in FRIDAY_TIMES"
                :key="time"
                type="button"
                :aria-pressed="state.time === time"
                class="min-h-11 rounded-full px-3.5"
                :class="state.time === time
                  ? 'border border-console-mint bg-console-mint-deep font-semibold text-console-mint-pale'
                  : 'border border-console-strong text-console-text hover:border-console-mint'"
                @click="state = pickTime(state, time)"
              >
                {{ time }}
              </button>
            </div>
            <button
              v-if="state.time"
              type="button"
              class="self-start"
              :class="solid"
              @click="state = confirmFriday(state)"
            >
              Confirm Friday, {{ state.time }}
            </button>
            <p v-else class="m-0 flex min-h-11 items-center text-[13px] text-console-muted">
              Pick a time. Nothing is booked until you confirm.
            </p>
          </template>
          <template v-if="isDone">
            <p class="m-0 text-[13px] text-console-soft">
              {{ resultLine }}
            </p>
            <div class="flex flex-wrap gap-2">
              <button
                v-if="!state.repeats"
                type="button"
                :class="solid"
                @click="state = confirmAgain(state)"
              >
                Tap confirm again
              </button>
              <button type="button" :class="ghost" @click="reset">
                Try another path
              </button>
            </div>
          </template>
        </div>
      </div>

      <div class="flex flex-col gap-3.5 border-t border-console-edge bg-console-raised p-[18px] sm:border-l sm:border-t-0">
        <div class="font-geist-mono text-[11px] uppercase tracking-[0.06em] text-console-muted">
          Clinic diary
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
        role="log"
        aria-label="What the booking rules decided"
        class="m-0 mt-2.5 flex list-none flex-col p-0"
      >
        <li
          v-for="(event, index) in events"
          :key="index"
          class="console-msg grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2 gap-y-0.5 border-t border-console-line py-2 first:border-t-0 sm:grid-cols-[1.5rem_minmax(0,0.8fr)_minmax(0,1.4fr)_auto] sm:items-baseline sm:gap-x-3"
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
