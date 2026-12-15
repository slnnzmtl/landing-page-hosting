/**
 * State model for the Conciera booking sandbox on the homepage.
 * Fictional data only. Nothing is booked until the visitor confirms a time.
 */

export type BookingStep = 'ask' | 'pick' | 'friday' | 'thursday'

export interface BookingState {
  step: BookingStep
  time: string | null
}

export type SlotKind = 'open' | 'requested' | 'selected' | 'booked'

export interface ChatMessage {
  from: 'patient' | 'assistant'
  text: string
}

export interface DiaryDay {
  name: string
  slots: Array<{ time: string, kind: SlotKind }>
}

export const FRIDAY_TIMES = ['10:30 am', '2:00 pm', '4:15 pm'] as const

export const initialBooking: BookingState = { step: 'ask', time: null }

export function askFriday(): BookingState {
  return { step: 'pick', time: null }
}

export function pickTime(state: BookingState, time: string): BookingState {
  if (state.step !== 'pick') return state
  if (!FRIDAY_TIMES.includes(time as typeof FRIDAY_TIMES[number])) return state
  return { step: 'pick', time }
}

export function confirmFriday(state: BookingState): BookingState {
  if (state.step !== 'pick' || !state.time) return state
  return { step: 'friday', time: state.time }
}

export function confirmThursday(state: BookingState): BookingState {
  if (state.step !== 'ask') return state
  return { step: 'thursday', time: null }
}

export function messagesFor(state: BookingState): ChatMessage[] {
  const opening: ChatMessage[] = [
    { from: 'patient', text: 'Can I book a check-up Thursday at 3 pm?' },
    { from: 'assistant', text: 'Thursday 3:00 pm is free. Shall I book it?' },
  ]
  const change: ChatMessage[] = [
    { from: 'patient', text: 'Actually, could we do Friday instead?' },
    { from: 'assistant', text: 'Friday has three open times.' },
  ]
  switch (state.step) {
    case 'ask':
      return opening
    case 'pick':
      return [...opening, ...change]
    case 'friday':
      // The opening exchange drops off so the chat keeps a stable height.
      return [
        ...change,
        { from: 'patient', text: `${state.time} works.` },
        { from: 'assistant', text: `Confirmed: Friday, ${state.time}. Thursday 3:00 pm stays open.` },
      ]
    case 'thursday':
      return [
        ...opening,
        { from: 'patient', text: 'Yes, please.' },
        { from: 'assistant', text: 'Confirmed: Thursday, 3:00 pm.' },
      ]
  }
}

export function diaryFor(state: BookingState): DiaryDay[] {
  const thursday3: SlotKind
    = state.step === 'ask' ? 'requested' : state.step === 'thursday' ? 'booked' : 'open'
  const friday = (time: string): SlotKind => {
    if (state.time !== time) return 'open'
    if (state.step === 'friday') return 'booked'
    if (state.step === 'pick') return 'selected'
    return 'open'
  }
  return [
    { name: 'Thursday', slots: [{ time: '2:00 pm', kind: 'open' }, { time: '3:00 pm', kind: thursday3 }] },
    { name: 'Friday', slots: FRIDAY_TIMES.map(time => ({ time, kind: friday(time) })) },
  ]
}

export function bookedCount(state: BookingState): number {
  return diaryFor(state).reduce(
    (total, day) => total + day.slots.filter(slot => slot.kind === 'booked').length,
    0,
  )
}

export const slotNote: Record<SlotKind, string> = {
  open: 'Open',
  requested: 'Requested, not booked',
  selected: 'Selected, not booked',
  booked: 'Check-up · Sample patient',
}
