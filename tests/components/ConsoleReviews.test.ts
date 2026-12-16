import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import ConsoleReviews from '~/components/console/ConsoleReviews.vue'
import { reviewParts, reviews } from '~/data/reviews'

function setWide(wide: boolean) {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: wide, addEventListener: vi.fn(), removeEventListener: vi.fn() })))
}

const names = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('h3 button')
const panel = (wrapper: ReturnType<typeof mount>, index: number) => wrapper.get(`#review-${reviews[index].id}`)
const hidden = (el: { attributes: (key: string) => string | undefined }) => (el.attributes('style') ?? '').includes('display: none')
const closed = (el: { attributes: (key: string) => string | undefined }) => el.attributes('inert') !== undefined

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

  it('starts with the first reviewer’s quote and the full text collapsed', async () => {
    const wrapper = mount(ConsoleReviews)
    await nextTick()
    expect(closed(panel(wrapper, 0))).toBe(false)
    expect(closed(panel(wrapper, 1))).toBe(true)
    expect(hidden(wrapper.get(`#review-${reviews[0].id}-full`))).toBe(true)
  })

  it('on wide screens shows one review at a time and resets the full text', async () => {
    const wrapper = mount(ConsoleReviews)
    await nextTick()
    const toggle = panel(wrapper, 0).get('button')
    await toggle.trigger('click')
    expect(toggle.text()).toBe('Show less')
    expect(hidden(wrapper.get(`#review-${reviews[0].id}-full`))).toBe(false)

    await names(wrapper)[1].trigger('click')
    expect(closed(panel(wrapper, 0))).toBe(true)
    expect(closed(panel(wrapper, 1))).toBe(false)
    await names(wrapper)[0].trigger('click')
    expect(panel(wrapper, 0).get('button').text()).toBe('Read full review')
  })

  it('on narrow screens opens panels independently, so nothing above collapses', async () => {
    setWide(false)
    const wrapper = mount(ConsoleReviews)
    await nextTick()
    await names(wrapper)[2].trigger('click')
    expect(closed(panel(wrapper, 0))).toBe(false)
    expect(closed(panel(wrapper, 2))).toBe(false)
    expect(names(wrapper)[2].attributes('aria-expanded')).toBe('true')

    await names(wrapper)[0].trigger('click')
    expect(closed(panel(wrapper, 0))).toBe(true)
    expect(closed(panel(wrapper, 2))).toBe(false)
  })
})
