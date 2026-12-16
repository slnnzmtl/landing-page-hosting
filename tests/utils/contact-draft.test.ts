import { describe, expect, it } from 'vitest'
import { contactDraft, contactNeeds, OTHER_NEED } from '~/utils/contact-draft'

const needs = contactNeeds([
  { title: 'Ship a SaaS feature', deliverable: 'One agreed change, a pull request.' },
])
const empty = { need: '', message: '' }

describe('contactNeeds', () => {
  it('turns each service into a need and includes part-time work and general inquiries', () => {
    expect(needs).toEqual([
      { id: 'service-0', title: 'Ship a SaaS feature', firstStep: 'We’d start with one agreed change, a pull request.' },
      expect.objectContaining({ id: 'part-time', title: 'Join my team part-time' }),
      OTHER_NEED,
    ])
  })
})

describe('contactDraft', () => {
  it('writes only a greeting and a plain subject when nothing is answered', () => {
    const draft = contactDraft(empty, needs, 'me@example.com')
    expect(draft.subject).toBe('Project inquiry')
    expect(draft.body).toBe('Hi Daniel,')
  })

  it('names the picked service in the subject, but not Something else', () => {
    expect(contactDraft({ ...empty, need: 'service-0' }, needs, 'me@example.com').subject)
      .toBe('Project inquiry: Ship a SaaS feature')
    expect(contactDraft({ ...empty, need: 'other' }, needs, 'me@example.com').subject)
      .toBe('Project inquiry')
  })

  it('puts the trimmed message under the greeting, and ignores a blank one', () => {
    expect(contactDraft({ ...empty, message: '  A booking app.\n\nSam ' }, needs, 'me@example.com').body)
      .toBe('Hi Daniel,\n\nA booking app.\n\nSam')
    expect(contactDraft({ ...empty, message: '  ' }, needs, 'me@example.com').body).toBe('Hi Daniel,')
  })

  it('encodes the subject and body for an email link, with CRLF line breaks', () => {
    const draft = contactDraft({ ...empty, message: 'Checkout & refunds' }, needs, 'me@example.com')
    expect(draft.mailto).toBe(
      'mailto:me@example.com?subject=Project%20inquiry&body=Hi%20Daniel%2C%0D%0A%0D%0ACheckout%20%26%20refunds',
    )
    expect(draft.text.startsWith('Subject: Project inquiry\n\nHi Daniel,')).toBe(true)
  })
})
