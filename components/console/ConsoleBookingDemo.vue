<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import ConsoleDiary from '~/components/console/ConsoleDiary.vue'
import {
  FRIDAY_TIMES,
  askFriday,
  bookedCount,
  confirmFriday,
  confirmThursday,
  initialBooking,
  messagesFor,
  pickTime,
  type BookingState,
} from '~/utils/booking-demo'

const state = ref<BookingState>({ ...initialBooking })

const messages = computed(() => messagesFor(state.value))
const count = computed(() => bookedCount(state.value))
const isDone = computed(() => state.value.step === 'friday' || state.value.step === 'thursday')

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
          <button
            v-if="isDone"
            type="button"
            class="self-start"
            :class="ghost"
            @click="reset"
          >
            Reset demo
          </button>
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
  </div>
</template>
