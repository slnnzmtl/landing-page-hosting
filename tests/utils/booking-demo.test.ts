import { describe, expect, it } from 'vitest'
import {
  askFriday,
  bookedCount,
  bookedLabel,
  confirmAgain,
  confirmFriday,
  confirmThursday,
  diaryFor,
  eventsFor,
  initialBooking,
  messagesFor,
  pickTime,
} from '~/utils/booking-demo'

function slot(state: Parameters<typeof diaryFor>[0], day: string, time: string) {
  return diaryFor(state).find(d => d.name === day)!.slots.find(s => s.time === time)!.kind
}

describe('booking sandbox state', () => {
  it('starts with Thursday requested and nothing booked', () => {
    expect(slot(initialBooking, 'Thursday', '3:00 pm')).toBe('requested')
    expect(bookedCount(initialBooking)).toBe(0)
  })

  it('books nothing until a Friday time is explicitly confirmed', () => {
    const asked = askFriday()
    expect(bookedCount(asked)).toBe(0)
    expect(confirmFriday(asked)).toEqual(asked)

    const picked = pickTime(asked, '2:00 pm')
    expect(slot(picked, 'Friday', '2:00 pm')).toBe('selected')
    expect(bookedCount(picked)).toBe(0)

    const done = confirmFriday(picked)
    expect(slot(done, 'Friday', '2:00 pm')).toBe('booked')
    expect(bookedCount(done)).toBe(1)
  })

  it('keeps Thursday open once Friday is confirmed', () => {
    const done = confirmFriday(pickTime(askFriday(), '4:15 pm'))
    expect(slot(done, 'Thursday', '3:00 pm')).toBe('open')
    expect(messagesFor(done).at(-1)?.text).toBe('Confirmed: Friday, 4:15 pm. Thursday 3:00 pm stays open.')
  })

  it('keeps the whole conversation, starting with the Thursday request', () => {
    const done = confirmFriday(pickTime(askFriday(), '2:00 pm'))
    const texts = messagesFor(done).map(message => message.text)
    expect(texts[0]).toBe('Can I book a check-up Thursday at 3 pm?')
    expect(texts).toContain('Actually, could we do Friday instead?')
    expect(texts).toContain('2:00 pm works.')
  })

  it('books exactly one Thursday visit on the Thursday path', () => {
    const done = confirmThursday(initialBooking)
    expect(slot(done, 'Thursday', '3:00 pm')).toBe('booked')
    expect(bookedCount(done)).toBe(1)
  })

  it('ignores times that are not offered and actions out of order', () => {
    expect(pickTime(askFriday(), '9:00 pm').time).toBeNull()
    expect(pickTime(initialBooking, '2:00 pm')).toEqual(initialBooking)
    expect(confirmThursday(askFriday()).step).toBe('pick')
  })

  it('reads the visit back and waits for a yes before the transcript says confirmed', () => {
    const picked = pickTime(askFriday(), '4:15 pm')
    const before = messagesFor(picked).map(message => message.text)
    expect(before.at(-1)).toBe('That’s a check-up on Friday at 4:15 pm. Shall I book it?')
    expect(before.join(' ')).not.toContain('Confirmed')

    const after = messagesFor(confirmFriday(picked)).map(message => message.text)
    const yes = after.indexOf('Yes, please.')
    expect(yes).toBeGreaterThan(after.indexOf('4:15 pm works.'))
    expect(after[yes + 1]).toBe('Confirmed: Friday, 4:15 pm. Thursday 3:00 pm stays open.')
  })

  it('saves one visit however many times confirm is tapped', () => {
    const done = confirmFriday(pickTime(askFriday(), '2:00 pm'))
    const twice = confirmAgain(confirmAgain(done))
    expect(bookedCount(twice)).toBe(1)
    expect(bookedLabel(twice)).toBe('Friday, 2:00 pm')
    expect(eventsFor(twice).filter(event => event.kind === 'write')).toHaveLength(1)
    expect(eventsFor(twice).at(-1)?.kind).toBe('ignored')
    // Nothing is booked yet, so there is nothing to repeat.
    expect(confirmAgain(initialBooking)).toEqual(initialBooking)
  })

  it('logs a cancelled Thursday confirmation when the patient changes the day', () => {
    expect(eventsFor(initialBooking).map(event => event.kind)).toEqual(['read', 'pending'])
    expect(eventsFor(askFriday()).map(event => event.kind)).toEqual(['read', 'pending', 'cancelled', 'read'])

    const kinds = eventsFor(confirmFriday(pickTime(askFriday(), '10:30 am'))).map(event => event.kind)
    expect(kinds).toEqual(['read', 'pending', 'cancelled', 'read', 'pending', 'read', 'write'])
    // The diary is read again right before the only write.
    expect(kinds.at(-2)).toBe('read')
  })

  it('writes once on the Thursday path too', () => {
    const kinds = eventsFor(confirmThursday(initialBooking)).map(event => event.kind)
    expect(kinds).toEqual(['read', 'pending', 'read', 'write'])
  })
})
