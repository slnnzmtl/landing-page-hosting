<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { diaryFor, slotNote, type BookingState, type SlotKind } from '~/utils/booking-demo'

/** The appointment calendar columns shown inside the booking demo. */
const props = defineProps<{ state: BookingState }>()

const diary = computed(() => diaryFor(props.state))

const slotClass: Record<SlotKind, string> = {
  open: 'border border-console-rule text-console-muted',
  requested: 'border border-dashed border-console-mint text-console-mint-pale',
  selected: 'border border-dashed border-console-mint text-console-mint-pale',
  booked: 'border border-console-mint bg-console-mint text-console-mint-ink font-semibold',
  unknown: 'border border-dashed border-[#b5594a] text-[#ff9f8c]',
}

/** Briefly outline the slots that just changed, so the visitor sees the calendar react. */
const changed = ref(new Set<string>())
let clearTimer: ReturnType<typeof setTimeout> | undefined

function kinds(days: ReturnType<typeof diaryFor>) {
  return new Map(days.flatMap(day => day.slots.map(slot => [`${day.name} ${slot.time}`, slot.kind] as const)))
}

watch(diary, (next, previous) => {
  if (!previous) return
  const before = kinds(previous)
  const updated = [...kinds(next)].filter(([key, kind]) => before.get(key) !== kind).map(([key]) => key)
  if (!updated.length) return
  changed.value = new Set(updated)
  clearTimeout(clearTimer)
  clearTimer = setTimeout(() => {
    changed.value = new Set()
  }, 1400)
})

onBeforeUnmount(() => clearTimeout(clearTimer))
</script>

<template>
  <div class="grid grid-cols-2 gap-3">
    <div v-for="day in diary" :key="day.name" class="flex flex-col gap-2">
      <div class="font-semibold">
        {{ day.name }}
      </div>
      <div
        v-for="item in day.slots"
        :key="item.time"
        class="min-h-10 rounded-lg px-2.5 py-2 text-[13px] outline outline-2 outline-offset-2 transition-[outline-color,background-color,color] duration-300"
        :class="[slotClass[item.kind], changed.has(`${day.name} ${item.time}`) ? 'outline-console-mint' : 'outline-transparent']"
      >
        <div>{{ item.time }}</div>
        <div class="text-xs">
          {{ slotNote[item.kind] }}
        </div>
      </div>
    </div>
  </div>
</template>
