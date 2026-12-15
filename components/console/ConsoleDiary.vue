<script setup lang="ts">
import { computed } from 'vue'
import { diaryFor, slotNote, type BookingState, type SlotKind } from '~/utils/booking-demo'

/** The clinic diary columns, shared by the interactive demo and the before/after stills. */
const props = defineProps<{ state: BookingState }>()

const diary = computed(() => diaryFor(props.state))

const slotClass: Record<SlotKind, string> = {
  open: 'border border-console-rule text-console-muted',
  requested: 'border border-dashed border-console-mint text-console-mint-pale',
  selected: 'border border-dashed border-console-mint text-console-mint-pale',
  booked: 'bg-console-mint text-console-mint-ink font-semibold',
}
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
</template>
