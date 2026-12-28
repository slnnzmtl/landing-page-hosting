/**
 * State model for the Conciera booking sandbox on the homepage.
 * Fictional data only. Nothing is booked until the visitor confirms a time.
 */

export type BookingStep = 'ask' | 'pick' | 'friday' | 'thursday'

export interface BookingState {
  step: BookingStep
  time: string | null
  /** Times the visitor tapped confirm again after the visit was saved. */
  repeats: number
}

export type SlotKind = 'open' | 'requested' | 'selected' | 'booked'

export interface ChatMessage {
  from: 'patient' | 'assistant'
  text: string
}

/** What a step of the booking rules did. Only `write` changes the diary. */
export type BookingEventKind = 'read' | 'pending' | 'cancelled' | 'write' | 'ignored'

/** One line of the "under the hood" log: what happened, and what the booking rules decided. */
export interface BookingEvent {
  trigger: string
  decision: string
  kind: BookingEventKind
}

export interface DiaryDay {
  name: string
  slots: Array<{ time: string, kind: SlotKind }>
}

export const FRIDAY_TIMES = ['10:30 am', '2:00 pm', '4:15 pm'] as const

export const initialBooking: BookingState = { step: 'ask', time: null, repeats: 0 }

export function askFriday(): BookingState {
  return { step: 'pick', time: null, repeats: 0 }
}

export function pickTime(state: BookingState, time: string): BookingState {
  if (state.step !== 'pick') return state
  if (!FRIDAY_TIMES.includes(time as typeof FRIDAY_TIMES[number])) return state
  return { step: 'pick', time, repeats: 0 }
}

export function confirmFriday(state: BookingState): BookingState {
  if (state.step !== 'pick' || !state.time) return state
  return { step: 'friday', time: state.time, repeats: 0 }
}

export function confirmThursday(state: BookingState): BookingState {
  if (state.step !== 'ask') return state
  return { step: 'thursday', time: null, repeats: 0 }
}

export function isBooked(state: BookingState): boolean {
  return state.step === 'friday' || state.step === 'thursday'
}

/** A second tap on confirm after the visit is saved. It is counted and changes nothing else. */
export function confirmAgain(state: BookingState): BookingState {
  if (!isBooked(state)) return state
  return { ...state, repeats: state.repeats + 1 }
}

/** The visit as the patient hears it back, e.g. "Friday, 4:15 pm". */
export function bookedLabel(state: BookingState): string | null {
  if (state.step === 'friday') return `Friday, ${state.time}`
  if (state.step === 'thursday') return 'Thursday, 3:00 pm'
  return null
}

export function messagesFor(state: BookingState): ChatMessage[] {
  const opening: ChatMessage[] = [
    { from: 'patient', text: 'Can I book a check-up Thursday at 3 pm?' },
    { from: 'assistant', text: 'Thursday 3:00 pm is free. Shall I book it?' },
  ]
  const change: ChatMessage[] = [
    { from: 'patient', text: 'Actually, could we do Friday instead?' },
    { from: 'assistant', text: 'Sure. Friday has 10:30 am, 2:00 pm and 4:15 pm. Which works?' },
  ]
  // Picking a time is not a yes: the assistant reads the visit back and asks.
  const readBack: ChatMessage[] = state.time
    ? [
        { from: 'patient', text: `${state.time} works.` },
        { from: 'assistant', text: `That’s a check-up on Friday at ${state.time}. Shall I book it?` },
      ]
    : []
  const again: ChatMessage[] = state.repeats > 0
    ? [
        { from: 'patient', text: 'Yes, please. (confirm tapped again)' },
        { from: 'assistant', text: 'That visit is already booked. I haven’t added another.' },
      ]
    : []
  switch (state.step) {
    case 'ask':
      return opening
    case 'pick':
      return [...opening, ...change, ...readBack]
    case 'friday':
      return [
        ...opening,
        ...change,
        ...readBack,
        { from: 'patient', text: 'Yes, please.' },
        { from: 'assistant', text: `Confirmed: Friday, ${state.time}. Thursday 3:00 pm stays open.` },
        ...again,
      ]
    case 'thursday':
      return [
        ...opening,
        { from: 'patient', text: 'Yes, please.' },
        { from: 'assistant', text: 'Confirmed: Thursday, 3:00 pm.' },
        ...again,
      ]
  }
}

/**
 * The same conversation as the booking rules see it. Scripted, like the chat:
 * it shows the order of checks, not a trace from the real system.
 */
export function eventsFor(state: BookingState): BookingEvent[] {
  const events: BookingEvent[] = [
    { trigger: 'Patient asks for Thursday 3:00 pm', decision: 'Diary read. The time is free. Nothing is written.', kind: 'read' },
    { trigger: 'Assistant asks for a yes', decision: 'A confirmation is pending for Thursday 3:00 pm only.', kind: 'pending' },
  ]
  const saved = (visit: string): BookingEvent[] => [
    { trigger: 'Patient says yes', decision: `Diary read again. ${visit} is still free.`, kind: 'read' },
    { trigger: 'Visit saved', decision: `${visit} is written to the diary, once.`, kind: 'write' },
  ]
  if (state.step === 'pick' || state.step === 'friday') {
    events.push(
      { trigger: 'Patient changes to Friday', decision: 'The pending Thursday confirmation is cancelled.', kind: 'cancelled' },
      { trigger: 'Assistant offers Friday times', decision: 'Diary read again. Three times are free.', kind: 'read' },
    )
    if (state.time) {
      events.push({ trigger: `Patient picks ${state.time}`, decision: `A confirmation is pending for Friday ${state.time} only. Nothing is written.`, kind: 'pending' })
    }
  }
  if (state.step === 'friday') events.push(...saved(`Friday ${state.time}`))
  if (state.step === 'thursday') events.push(...saved('Thursday 3:00 pm'))
  if (state.repeats > 0) {
    events.push({
      trigger: state.repeats > 1 ? `Confirm tapped again (${state.repeats} times)` : 'Confirm tapped again',
      decision: 'Ignored. That confirmation was already used, so no second visit is saved.',
      kind: 'ignored',
    })
  }
  return events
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
