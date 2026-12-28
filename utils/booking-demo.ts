/**
 * State model for the Conciera booking sandbox.
 * Fictional data only. Nothing is booked until the visitor confirms a visit.
 *
 * The state is the list of things the visitor did. The chat, the decision log
 * and the calendar are all read from that list, so an earlier choice stays
 * visible after it is changed.
 */

export const FRIDAY_TIMES = ['10:30 am', '2:00 pm', '4:15 pm'] as const
export type FridayTime = typeof FRIDAY_TIMES[number]

/** How the scripted booking ends. `timeout`: the clinic's booking system never answers the write. */
export type BookingScenario = 'change' | 'twice' | 'timeout'

export type BookingAction
  = { type: 'askFriday' }
    | { type: 'pick', time: FridayTime }
    | { type: 'confirm' }
    | { type: 'confirmAgain' }

export interface BookingState {
  scenario: BookingScenario
  actions: BookingAction[]
}

export type SlotKind = 'open' | 'requested' | 'selected' | 'booked' | 'unknown'

export interface ChatMessage {
  from: 'patient' | 'assistant'
  text: string
}

/** What a step of the booking rules did. Only `write` changes the calendar. */
export type BookingEventKind = 'read' | 'pending' | 'cancelled' | 'write' | 'ignored' | 'unknown'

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

/** Where the conversation stands: choosing, or finished with a saved or an unknown result. */
export type BookingPhase = 'choosing' | 'saved' | 'unknown'

/** Everything the sandbox shows, read from the list of actions. */
export interface BookingView {
  phase: BookingPhase
  day: 'Thursday' | 'Friday'
  /** The Friday time currently read back to the patient, if any. */
  time: FridayTime | null
  /** The visit a confirmation is open for, e.g. "Friday 4:15 pm". None once the conversation is finished. */
  pending: string | null
  /** Confirm taps after the conversation finished. */
  repeats: number
  messages: ChatMessage[]
  events: BookingEvent[]
}

export const THURSDAY_VISIT = 'Thursday 3:00 pm'

/** What the patient is told when the booking system does not answer. Conciera's own wording. */
export const UNKNOWN_RESULT_REPLY = 'I could not determine whether the change was completed. Please check with the clinic before trying again.'
export const UNKNOWN_REPEAT_REPLY = 'The status of the booking is unknown. Please do not repeat the request; contact the clinic to find out.'

export const scenarios: Array<{ id: BookingScenario, label: string, hint: string }> = [
  { id: 'change', label: 'Change my mind', hint: 'Ask for Friday, pick a time, then pick a different one before you confirm.' },
  { id: 'twice', label: 'Confirm twice', hint: 'Confirm a visit, then tap confirm again.' },
  { id: 'timeout', label: 'Booking system times out', hint: 'Confirm a visit. This time the clinic’s booking system never answers.' },
]

export function startBooking(scenario: BookingScenario = 'change'): BookingState {
  return { scenario, actions: [] }
}

export const initialBooking: BookingState = startBooking()

function isFridayTime(time: string): time is FridayTime {
  return FRIDAY_TIMES.includes(time as FridayTime)
}

export function viewOf(state: BookingState): BookingView {
  const view: BookingView = {
    phase: 'choosing',
    day: 'Thursday',
    time: null,
    pending: THURSDAY_VISIT,
    repeats: 0,
    messages: [
      { from: 'patient', text: 'Can I book a check-up Thursday at 3 pm?' },
      { from: 'assistant', text: 'Thursday 3:00 pm is free. Shall I book it?' },
    ],
    events: [
      { trigger: 'Patient asks for Thursday 3:00 pm', decision: 'Calendar read. The time is free. Nothing is written.', kind: 'read' },
      { trigger: 'Assistant asks for a yes', decision: `Confirmation created for ${THURSDAY_VISIT} only.`, kind: 'pending' },
    ],
  }

  for (const action of state.actions) {
    if (action.type === 'askFriday') {
      view.day = 'Friday'
      view.pending = null
      view.messages.push(
        { from: 'patient', text: 'Actually, could we do Friday instead?' },
        { from: 'assistant', text: 'Sure. Friday has 10:30 am, 2:00 pm and 4:15 pm. Which works?' },
      )
      view.events.push(
        { trigger: 'Patient changes to Friday', decision: 'The Thursday confirmation is cancelled.', kind: 'cancelled' },
        { trigger: 'Assistant offers Friday times', decision: 'Calendar read again. Three times are free.', kind: 'read' },
      )
    }
    else if (action.type === 'pick') {
      const earlier = view.pending
      const visit = `Friday ${action.time}`
      view.messages.push(
        { from: 'patient', text: earlier ? `Actually, ${action.time} is better.` : `${action.time} works.` },
        {
          from: 'assistant',
          text: earlier
            ? `No problem. That’s a check-up on Friday at ${action.time}. Shall I book it?`
            : `That’s a check-up on Friday at ${action.time}. Shall I book it?`,
        },
      )
      if (earlier) {
        view.events.push(
          { trigger: `Patient changes to ${action.time}`, decision: `The ${earlier} confirmation is cancelled. A yes to it no longer counts.`, kind: 'cancelled' },
          { trigger: 'New visit read back', decision: `Confirmation created for ${visit} only. Nothing is written.`, kind: 'pending' },
        )
      }
      else {
        view.events.push({ trigger: `Patient picks ${action.time}`, decision: `Confirmation created for ${visit} only. Nothing is written.`, kind: 'pending' })
      }
      view.time = action.time
      view.pending = visit
    }
    else if (action.type === 'confirm') {
      const visit = view.pending!
      view.messages.push({ from: 'patient', text: 'Yes, please.' })
      view.events.push({ trigger: 'Patient says yes', decision: `Calendar read again. ${visit} is still free.`, kind: 'read' })
      if (state.scenario === 'timeout') {
        view.phase = 'unknown'
        view.messages.push({ from: 'assistant', text: UNKNOWN_RESULT_REPLY })
        view.events.push({
          trigger: 'Booking system does not answer',
          decision: 'No answer within the deadline. The result is recorded as unknown. The write is not retried, and further changes in this conversation are blocked.',
          kind: 'unknown',
        })
      }
      else {
        view.phase = 'saved'
        view.messages.push({
          from: 'assistant',
          text: view.day === 'Friday'
            ? `Confirmed: Friday, ${view.time}. Thursday 3:00 pm stays open.`
            : 'Confirmed: Thursday, 3:00 pm.',
        })
        view.events.push({ trigger: 'Visit saved', decision: `${visit} is written to the calendar, once.`, kind: 'write' })
      }
    }
    else {
      view.repeats += 1
      view.messages.push(
        { from: 'patient', text: 'Yes, please. (confirm tapped again)' },
        {
          from: 'assistant',
          text: view.phase === 'saved' ? 'That visit is already booked. I haven’t added another.' : UNKNOWN_REPEAT_REPLY,
        },
      )
      view.events.push({
        trigger: 'Confirm tapped again',
        decision: view.phase === 'saved'
          ? 'Ignored. That confirmation was already used, so no second visit is saved.'
          : 'Ignored. The earlier result is still unknown, so nothing is sent a second time.',
        kind: 'ignored',
      })
    }
  }
  // A finished conversation has no open confirmation left to answer.
  if (view.phase !== 'choosing') view.pending = null
  return view
}

function withAction(state: BookingState, action: BookingAction): BookingState {
  return { scenario: state.scenario, actions: [...state.actions, action] }
}

export function askFriday(state: BookingState = initialBooking): BookingState {
  const view = viewOf(state)
  if (view.phase !== 'choosing' || view.day !== 'Thursday') return state
  return withAction(state, { type: 'askFriday' })
}

export function pickTime(state: BookingState, time: string): BookingState {
  const view = viewOf(state)
  if (view.phase !== 'choosing' || view.day !== 'Friday') return state
  if (!isFridayTime(time) || view.time === time) return state
  return withAction(state, { type: 'pick', time })
}

/** A yes to the open confirmation. Without one, nothing happens. */
export function confirm(state: BookingState): BookingState {
  const view = viewOf(state)
  if (view.phase !== 'choosing' || !view.pending) return state
  return withAction(state, { type: 'confirm' })
}

/** A second tap on confirm after the conversation finished. It is recorded and changes nothing else. */
export function confirmAgain(state: BookingState): BookingState {
  if (viewOf(state).phase === 'choosing') return state
  return withAction(state, { type: 'confirmAgain' })
}

export function isFinished(state: BookingState): boolean {
  return viewOf(state).phase !== 'choosing'
}

/** The visit the conversation ended on, e.g. "Friday, 4:15 pm". */
export function visitLabel(state: BookingState): string | null {
  const view = viewOf(state)
  if (view.phase === 'choosing') return null
  return view.day === 'Friday' ? `Friday, ${view.time}` : 'Thursday, 3:00 pm'
}

export function messagesFor(state: BookingState): ChatMessage[] {
  return viewOf(state).messages
}

/**
 * The same conversation as the booking rules see it. Scripted, like the chat:
 * it shows the order of checks, not a trace from the real system.
 */
export function eventsFor(state: BookingState): BookingEvent[] {
  return viewOf(state).events
}

export function diaryFor(state: BookingState): DiaryDay[] {
  const view = viewOf(state)
  const ended: SlotKind | null = view.phase === 'saved' ? 'booked' : view.phase === 'unknown' ? 'unknown' : null
  const thursday3: SlotKind = view.day !== 'Thursday' ? 'open' : ended ?? 'requested'
  const friday = (time: string): SlotKind => {
    if (view.day !== 'Friday' || view.time !== time) return 'open'
    return ended ?? 'selected'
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
  unknown: 'Unknown, not confirmed',
}
