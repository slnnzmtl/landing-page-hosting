import { describe, expect, it } from 'vitest'
import {
  UNKNOWN_REPEAT_REPLY,
  UNKNOWN_RESULT_REPLY,
  askFriday,
  bookedCount,
  confirm,
  confirmAgain,
  diaryFor,
  eventsFor,
  initialBooking,
  isFinished,
  messagesFor,
  pickTime,
  scenarios,
  startBooking,
  viewOf,
  visitLabel,
  type BookingState,
} from '~/utils/booking-demo'

function slot(state: BookingState, day: string, time: string) {
  return diaryFor(state).find(d => d.name === day)!.slots.find(s => s.time === time)!.kind
}

const kinds = (state: BookingState) => eventsFor(state).map(event => event.kind)
const texts = (state: BookingState) => messagesFor(state).map(message => message.text)

describe('booking sandbox state', () => {
  it('starts with Thursday requested and nothing booked', () => {
    expect(slot(initialBooking, 'Thursday', '3:00 pm')).toBe('requested')
    expect(bookedCount(initialBooking)).toBe(0)
    expect(kinds(initialBooking)).toEqual(['read', 'pending'])
  })

  it('books nothing until a Friday time is explicitly confirmed', () => {
    const asked = askFriday()
    expect(bookedCount(asked)).toBe(0)
    // Friday was asked for, but no time was read back: there is nothing to say yes to.
    expect(confirm(asked)).toEqual(asked)

    const picked = pickTime(asked, '2:00 pm')
    expect(slot(picked, 'Friday', '2:00 pm')).toBe('selected')
    expect(bookedCount(picked)).toBe(0)

    const done = confirm(picked)
    expect(slot(done, 'Friday', '2:00 pm')).toBe('booked')
    expect(bookedCount(done)).toBe(1)
  })

  it('keeps Thursday open once Friday is confirmed', () => {
    const done = confirm(pickTime(askFriday(), '4:15 pm'))
    expect(slot(done, 'Thursday', '3:00 pm')).toBe('open')
    expect(texts(done).at(-1)).toBe('Confirmed: Friday, 4:15 pm. Thursday 3:00 pm stays open.')
    expect(visitLabel(done)).toBe('Friday, 4:15 pm')
  })

  it('books exactly one Thursday visit on the Thursday path', () => {
    const done = confirm(initialBooking)
    expect(slot(done, 'Thursday', '3:00 pm')).toBe('booked')
    expect(bookedCount(done)).toBe(1)
    expect(kinds(done)).toEqual(['read', 'pending', 'read', 'write'])
  })

  it('ignores times that are not offered and actions out of order', () => {
    expect(viewOf(pickTime(askFriday(), '9:00 pm')).time).toBeNull()
    expect(pickTime(initialBooking, '2:00 pm')).toEqual(initialBooking)
    expect(confirmAgain(initialBooking)).toEqual(initialBooking)

    const done = confirm(pickTime(askFriday(), '2:00 pm'))
    expect(askFriday(done)).toEqual(done)
    expect(pickTime(done, '4:15 pm')).toEqual(done)
    expect(confirm(done)).toEqual(done)
  })

  it('reads the visit back and waits for a yes before the transcript says confirmed', () => {
    const picked = pickTime(askFriday(), '4:15 pm')
    expect(texts(picked).at(-1)).toBe('That’s a check-up on Friday at 4:15 pm. Shall I book it?')
    expect(texts(picked).join(' ')).not.toContain('Confirmed')

    const after = texts(confirm(picked))
    const yes = after.indexOf('Yes, please.')
    expect(yes).toBeGreaterThan(after.indexOf('4:15 pm works.'))
    expect(after[yes + 1]).toBe('Confirmed: Friday, 4:15 pm. Thursday 3:00 pm stays open.')
  })
})

describe('booking sandbox history', () => {
  const changed = pickTime(pickTime(askFriday(), '4:15 pm'), '10:30 am')

  it('keeps the first choice in the chat when the time is changed', () => {
    const chat = texts(changed)
    expect(chat).toContain('4:15 pm works.')
    expect(chat).toContain('That’s a check-up on Friday at 4:15 pm. Shall I book it?')
    expect(chat.at(-2)).toBe('Actually, 10:30 am is better.')
    expect(chat.at(-1)).toBe('No problem. That’s a check-up on Friday at 10:30 am. Shall I book it?')
  })

  it('logs the earlier confirmation as cancelled and a new one as pending', () => {
    expect(kinds(changed)).toEqual(['read', 'pending', 'cancelled', 'read', 'pending', 'cancelled', 'pending'])
    const cancelled = eventsFor(changed).at(-2)!
    expect(cancelled.trigger).toBe('Patient changes to 10:30 am')
    expect(cancelled.decision).toContain('Friday 4:15 pm confirmation is cancelled')
    expect(viewOf(changed).pending).toBe('Friday 10:30 am')
  })

  it('books the last choice only', () => {
    const done = confirm(changed)
    expect(slot(done, 'Friday', '10:30 am')).toBe('booked')
    expect(slot(done, 'Friday', '4:15 pm')).toBe('open')
    expect(bookedCount(done)).toBe(1)
    expect(kinds(done).filter(kind => kind === 'write')).toHaveLength(1)
    // The calendar is read again right before the only write.
    expect(kinds(done).slice(-2)).toEqual(['read', 'write'])
  })

  it('does not record picking the same time twice', () => {
    const picked = pickTime(askFriday(), '2:00 pm')
    expect(pickTime(picked, '2:00 pm')).toEqual(picked)
  })

  it('never changes the state it was given', () => {
    const asked = askFriday()
    pickTime(asked, '2:00 pm')
    expect(asked.actions).toEqual([{ type: 'askFriday' }])
    expect(initialBooking.actions).toEqual([])
  })
})

describe('booking sandbox endings', () => {
  it('saves one visit however many times confirm is tapped', () => {
    const done = confirm(pickTime(askFriday(startBooking('twice')), '2:00 pm'))
    const twice = confirmAgain(confirmAgain(done))
    expect(bookedCount(twice)).toBe(1)
    expect(viewOf(twice).repeats).toBe(2)
    expect(kinds(twice).filter(kind => kind === 'write')).toHaveLength(1)
    expect(kinds(twice).slice(-2)).toEqual(['ignored', 'ignored'])
    expect(texts(twice).at(-1)).toBe('That visit is already booked. I haven’t added another.')
  })

  it('writes nothing and says so when the booking system does not answer', () => {
    const lost = confirm(pickTime(askFriday(startBooking('timeout')), '4:15 pm'))
    expect(isFinished(lost)).toBe(true)
    expect(viewOf(lost).phase).toBe('unknown')
    expect(bookedCount(lost)).toBe(0)
    expect(slot(lost, 'Friday', '4:15 pm')).toBe('unknown')
    expect(kinds(lost)).not.toContain('write')
    expect(kinds(lost).at(-1)).toBe('unknown')
    expect(texts(lost).at(-1)).toBe(UNKNOWN_RESULT_REPLY)
    expect(texts(lost).join(' ')).not.toContain('Confirmed')
  })

  it('does not send the booking again after an unknown result', () => {
    const lost = confirm(startBooking('timeout'))
    const again = confirmAgain(lost)
    expect(slot(again, 'Thursday', '3:00 pm')).toBe('unknown')
    expect(kinds(again).filter(kind => kind === 'unknown')).toHaveLength(1)
    expect(kinds(again)).not.toContain('write')
    expect(texts(again).at(-1)).toBe(UNKNOWN_REPEAT_REPLY)
    // Nothing else can be changed in that conversation.
    expect(askFriday(again)).toEqual(again)
  })

  it('offers the three scenarios, each with a hint', () => {
    expect(scenarios.map(item => item.id)).toEqual(['change', 'twice', 'timeout'])
    expect(scenarios.every(item => item.label && item.hint)).toBe(true)
    expect(startBooking('timeout')).toEqual({ scenario: 'timeout', actions: [] })
  })
})
