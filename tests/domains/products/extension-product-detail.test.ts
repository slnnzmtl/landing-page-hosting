import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import MediaGallery from '~/components/media/MediaGallery.vue'
import ProductHowItWorks from '~/domains/products/components/ProductHowItWorks.vue'
import ExtensionProductDetail from '~/domains/products/components/ExtensionProductDetail.vue'
import type { ExtensionProduct, ProductMedia } from '~/domains/products/data/types'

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

const comparison = [media('comparison_before', 'before'), media('comparison_after', 'after')]

function mountDetail(items: ProductMedia[]) {
  const project: ExtensionProduct = {
    slug: 'example',
    name: 'Example',
    shortDescription: 'An example.',
    description: 'Example is an extension.\n\nIt is free.',
    detailTemplate: 'extension',
    kicker: 'Chrome extension',
    price: { amount: 0, currency: 'USD' },
    softwareRequirements: 'Chrome 121+',
    mediaHeading: 'See the difference',
    media: items,
    links: [{ label: 'Source repository', href: 'https://example.test/source' }],
    launch: { lead: 'Lead.', supportingLine: 'Support.', ctas: [], trustFacts: [] },
  }
  return mount(ExtensionProductDetail, {
    props: {
      project,
      contact: {} as never,
      detail: { back_href: '/products', back_label: 'Back', benefits_heading_default: 'Features' },
    },
    global: {
      stubs: {
        ConsolePage: { template: '<div><slot /></div>' },
        AppBackLink: true,
        StaticProductActions: true,
      },
    },
  })
}

describe('ExtensionProductDetail', () => {
  it('leads with the hero image and loads only that one eagerly', () => {
    const images = mountDetail([...comparison, media('gallery', 'shot'), media('hero', 'hero')]).findAll('img')
    expect(images.map(img => img.attributes('src'))).toEqual([
      '/hero-640w.webp',
      '/shot-640w.webp',
      '/before-640w.webp',
      '/after-640w.webp',
    ])
    expect(images.map(img => img.attributes('loading'))).toEqual(['eager', 'lazy', 'lazy', 'lazy'])
  })

  it('falls back to the comparison as the eager image without a hero', () => {
    const images = mountDetail(comparison).findAll('img')
    expect(images.map(img => img.attributes('loading'))).toEqual(['eager', 'lazy'])
  })

  it('shows requirements and product links', () => {
    const wrapper = mountDetail(comparison)
    expect(wrapper.find('#extension-overview-heading').text()).toBe('What is Example?')
    expect(wrapper.findAll('#extension-overview-heading ~ p').map(p => p.text())).toEqual(['Example is an extension.', 'It is free.'])
    expect(wrapper.text()).toContain('Free on the Chrome Web Store. Works in Chrome 121+.')
    expect(wrapper.find('a[href="https://example.test/source"]').text()).toBe('Source repository')
  })
})

describe('MediaGallery odd rows', () => {
  it('widens only the first image of an odd two-column grid', () => {
    const images = ['a', 'b', 'c'].map(label => media('gallery', label))
    const spans = (count: number) => mount(MediaGallery, {
      props: { images: images.slice(0, count), columns: 'two', fillOddRow: true },
    }).findAll('li').map(li => li.classes('sm:col-span-2'))
    expect(spans(3)).toEqual([true, false, false])
    expect(spans(2)).toEqual([false, false])
  })
})

describe('ProductHowItWorks layout', () => {
  it('uses the compact grid only when no step has a screenshot', () => {
    const step = { title: 'Open', body: 'Open it.' }
    const classes = (steps: Array<typeof step & { image?: ProductMedia }>) => mount(ProductHowItWorks, {
      props: { guide: { title: 'How to use', steps } },
    }).find('ol').classes()
    expect(classes([step])).toContain('sm:grid-cols-2')
    expect(classes([step, { ...step, image: media('gallery', 'guide') }])).not.toContain('sm:grid-cols-2')
  })
})
