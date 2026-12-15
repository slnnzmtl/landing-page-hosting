<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  FRIDAY_TIMES,
  askFriday,
  bookedCount,
  confirmFriday,
  confirmThursday,
  diaryFor,
  initialBooking,
  messagesFor,
  pickTime,
  slotNote,
  type BookingState,
  type SlotKind,
} from '~/utils/booking-demo'

const state = ref<BookingState>({ ...initialBooking })

const messages = computed(() => messagesFor(state.value))
const diary = computed(() => diaryFor(state.value))
const count = computed(() => bookedCount(state.value))
const isDone = computed(() => state.value.step === 'friday' || state.value.step === 'thursday')

const slotClass: Record<SlotKind, string> = {
  open: 'border border-console-rule text-console-muted',
  requested: 'border border-dashed border-console-mint text-console-mint-pale',
  selected: 'border border-dashed border-console-mint text-console-mint-pale',
  booked: 'bg-console-mint text-console-mint-ink font-semibold',
}

const solid = 'min-h-11 rounded-[10px] bg-console-mint px-3.5 font-semibold text-console-mint-ink'
const ghost = 'min-h-11 rounded-[10px] border border-console-strong px-3.5 font-medium text-console-text'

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
      <div class="flex min-h-[356px] flex-col gap-3.5 p-[18px] sm:min-h-[470px]">
        <div class="font-geist-mono text-[11px] uppercase tracking-[0.06em] text-console-muted">
          Patient chat
        </div>
        <div aria-live="polite" class="flex flex-col gap-2">
          <div
            v-for="(message, index) in messages"
            :key="`${state.step}-${index}`"
            class="max-w-[86%] px-3 py-2"
            :class="message.from === 'patient'
              ? 'self-end rounded-[12px_12px_3px_12px] bg-console-bubble'
              : 'self-start rounded-[12px_12px_12px_3px] border border-console-rule text-[#dfe2e0]'"
          >
            {{ message.text }}
          </div>
        </div>
        <div class="flex flex-col gap-2 pt-0.5">
          <div v-if="state.step === 'ask'" class="flex flex-wrap gap-2">
            <button type="button" :class="solid" @click="state = askFriday()">
              Ask for Friday instead
            </button>
            <button type="button" :class="ghost" @click="state = confirmThursday(state)">
              Confirm Thursday
            </button>
          </div>
          <div v-else-if="state.step === 'pick'" class="flex flex-col gap-2.5">
            <div role="group" aria-label="Friday times" class="flex flex-wrap gap-2">
              <button
                v-for="time in FRIDAY_TIMES"
                :key="time"
                type="button"
                :aria-pressed="state.time === time"
                class="min-h-11 rounded-full px-3.5"
                :class="state.time === time
                  ? 'border border-console-mint bg-console-mint-deep font-semibold text-console-mint-pale'
                  : 'border border-console-strong text-console-text'"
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
              Select a time. Nothing is booked until you confirm.
            </p>
          </div>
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
        <div class="grid grid-cols-2 gap-3">
          <div v-for="day in diary" :key="day.name" class="flex flex-col gap-2">
            <div class="font-semibold">
              {{ day.name }}
            </div>
            <div
              v-for="item in day.slots"
              :key="item.time"
              class="min-h-10 rounded-lg px-2.5 py-2 text-[13px]"
              :class="slotClass[item.kind]"
            >
              <div>{{ item.time }}</div>
              <div class="text-xs">
                {{ slotNote[item.kind] }}
              </div>
            </div>
          </div>
        </div>
        <div class="mt-auto flex justify-between gap-3 border-t border-console-edge pt-3 text-[13px] text-console-soft">
          <span>Visits booked for Sample patient</span>
          <span class="font-geist-mono font-medium text-console-mint" aria-live="polite">{{ count }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
