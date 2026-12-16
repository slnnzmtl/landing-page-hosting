import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ConsoleReviews from '~/components/console/ConsoleReviews.vue'
import { reviewParts, reviews } from '~/data/reviews'

function setWide(wide: boolean) {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: wide })))
}

const names = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('h3 button')
const panel = (wrapper: ReturnType<typeof mount>, index: number) => wrapper.get(`#review-${reviews[index].id}`)
const hidden = (el: { attributes: (key: string) => string | undefined }) => (el.attributes('style') ?? '').includes('display: none')

describe('reviews data', () => {
  it('pulls each highlighted sentence word for word from its review', () => {
    for (const review of reviews.filter(r => r.pull)) {
      expect(review.paragraphs.some(p => p.includes(review.pull!))).toBe(true)
    }
  })

  it('splits a paragraph around the pulled sentence without losing text', () => {
    const parts = reviewParts('One. Two. Three.', 'Two.')
    expect(parts.map(p => p.text).join('')).toBe('One. Two. Three.')
    expect(parts.filter(p => p.pulled)).toEqual([{ text: 'Two.', pulled: true }])
    expect(reviewParts('One.', 'Two.')).toEqual([{ text: 'One.', pulled: false }])
  })
})

describe('ConsoleReviews', () => {
  beforeEach(() => setWide(true))

  it('starts with the first reviewer’s quote and the full text collapsed', () => {
    const wrapper = mount(ConsoleReviews)
    expect(hidden(panel(wrapper, 0))).toBe(false)
    expect(hidden(panel(wrapper, 1))).toBe(true)
    expect(hidden(wrapper.get(`#review-${reviews[0].id}-full`))).toBe(true)
  })

  it('opens the full review, and collapses it again when another name is chosen', async () => {
    const wrapper = mount(ConsoleReviews)
    const toggle = panel(wrapper, 0).get('button')
    await toggle.trigger('click')
    expect(toggle.text()).toBe('Show less')
    expect(hidden(wrapper.get(`#review-${reviews[0].id}-full`))).toBe(false)

    await names(wrapper)[1].trigger('click')
    expect(hidden(panel(wrapper, 0))).toBe(true)
    expect(hidden(panel(wrapper, 1))).toBe(false)
    expect(panel(wrapper, 1).get('button').text()).toBe('Read full review')
  })

  it('keeps one review open on wide screens but lets the accordion close', async () => {
    const wide = mount(ConsoleReviews)
    await names(wide)[0].trigger('click')
    expect(hidden(panel(wide, 0))).toBe(false)

    setWide(false)
    const narrow = mount(ConsoleReviews)
    await names(narrow)[0].trigger('click')
    expect(hidden(panel(narrow, 0))).toBe(true)
  })
})
