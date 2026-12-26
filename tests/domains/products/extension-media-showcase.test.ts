import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ExtensionMediaShowcase from '~/domains/products/components/ExtensionMediaShowcase.vue'
import type { ProductMedia } from '~/domains/products/data/types'

function media(presentation: ProductMedia['presentation'], label: string): ProductMedia {
  return {
    src: `/${label}.png`,
    srcThumb: `/${label}-640w.webp`,
    srcset: `/${label}-640w.webp 640w, /${label}-960w.webp 960w`,
    alt: `${label} screenshot`,
    width: 1280,
    height: 800,
    caption: `${label} caption`,
    presentation,
  }
}

function mountShowcase(priority = false) {
  return mount(ExtensionMediaShowcase, {
    props: {
      before: media('comparison_before', 'before'),
      after: media('comparison_after', 'after'),
      heading: 'See the difference',
      priority,
    },
    attachTo: document.body,
    global: { stubs: { teleport: false } },
  })
}

describe('ExtensionMediaShowcase', () => {
  it('renders thumbs with layout srcset and eager-loads the LCP preview', () => {
    const wrapper = mountShowcase(true)
    const images = wrapper.findAll('img')
    expect(images).toHaveLength(2)
    expect(images[0]?.attributes('src')).toBe('/before-640w.webp')
    expect(images[0]?.attributes('srcset')).toContain('640w')
    expect(images[0]?.attributes('srcset')).not.toContain('.png')
    expect(images[0]?.attributes('sizes')).toBe('(max-width: 1200px) calc(100vw - 2.5rem), 1136px')
    expect(images[0]?.attributes('loading')).toBe('eager')
    expect(images[0]?.attributes('fetchpriority')).toBe('high')
    expect(images[1]?.attributes('src')).toBe('/after-640w.webp')
    expect(images[1]?.attributes('loading')).toBe('lazy')
    expect(images[1]?.attributes('fetchpriority')).toBeUndefined()
    wrapper.unmount()
  })

  it('lazy-loads both screenshots when they are not the LCP', () => {
    const wrapper = mountShowcase()
    const images = wrapper.findAll('img')
    expect(images[0]?.attributes('loading')).toBe('lazy')
    expect(images[0]?.attributes('fetchpriority')).toBeUndefined()
    expect(images[1]?.attributes('loading')).toBe('lazy')
    wrapper.unmount()
  })

  it('moves the divider by pointer and by keyboard, inside the frame', async () => {
    const wrapper = mountShowcase()
    const frame = wrapper.find('[data-comparison]')
    frame.element.getBoundingClientRect = () => ({ left: 100, width: 200 }) as DOMRect
    const clip = () => (wrapper.findAll('img')[1]!.element as HTMLElement).style.clipPath
    expect(clip()).toBe('inset(0 0 0 50%)')

    const pointer = (type: string, clientX: number, pointerType = 'mouse', clientY = 0) => {
      frame.element.dispatchEvent(new PointerEvent(type, { clientX, clientY, pointerType, button: 0, pointerId: 1, bubbles: true }))
      return wrapper.vm.$nextTick()
    }
    await pointer('pointermove', 150)
    expect(clip()).toBe('inset(0 0 0 50%)')
    await pointer('pointerdown', 150)
    expect(clip()).toBe('inset(0 0 0 25%)')
    await pointer('pointermove', 900)
    expect(clip()).toBe('inset(0 0 0 100%)')
    await pointer('pointerup', 900)
    await pointer('pointermove', 120)
    expect(clip()).toBe('inset(0 0 0 100%)')

    // A finger that goes on to scroll the page leaves the divider alone.
    await pointer('pointerdown', 120, 'touch')
    await pointer('pointermove', 122, 'touch', 30)
    await pointer('pointercancel', 122, 'touch', 30)
    expect(clip()).toBe('inset(0 0 0 100%)')
    await pointer('pointerdown', 120, 'touch')
    await pointer('pointermove', 160, 'touch', 5)
    expect(clip()).toBe('inset(0 0 0 30%)')
    await pointer('pointerup', 160, 'touch', 5)

    await wrapper.find('input[type="range"]').setValue('40')
    expect(clip()).toBe('inset(0 0 0 40%)')
    expect(wrapper.find('input').attributes('aria-valuetext')).toBe('40% before, 60% after')
    wrapper.unmount()
  })

  it('loads the original file only after the lightbox opens', async () => {
    const wrapper = mountShowcase()
    expect(wrapper.find('img[src="/before.png"]').exists()).toBe(false)

    await wrapper.find('button[aria-label*="View full size: before caption"]').trigger('click')

    expect(document.body.querySelector('img[src="/before.png"]')).not.toBeNull()
    wrapper.unmount()
  })
})
