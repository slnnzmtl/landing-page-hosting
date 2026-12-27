import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import MediaGallery from '~/components/media/MediaGallery.vue'
import ProductHowItWorks from '~/domains/products/components/ProductHowItWorks.vue'
import ExtensionProductDetail from '~/domains/products/components/ExtensionProductDetail.vue'
import type { ExtensionProduct, ProductBenefit, ProductMedia } from '~/domains/products/data/types'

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

function mountDetail(items: ProductMedia[], benefits?: ProductBenefit[]) {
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
    benefits,
    links: [{ label: 'Source repository', href: 'https://example.test/source' }],
    launch: { lead: 'Lead.', supportingLine: 'Support.', ctas: [], trustFacts: [
      { label: 'License', value: 'MIT' },
      { label: 'Scope', value: 'One site' },
    ] },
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

  it('floats a second hero picture over the first', () => {
    const images = mountDetail([...comparison, media('hero', 'hero'), media('hero', 'overlay')]).findAll('header img')
    expect(images.map(img => img.attributes('src'))).toEqual(['/hero-640w.webp', '/overlay-640w.webp'])
    expect(images.map(img => img.attributes('fetchpriority'))).toEqual(['high', undefined])
  })

  it('puts the price, license and requirements under the title', () => {
    expect(mountDetail(comparison).findAll('header li').map(li => li.text())).toEqual(['Free', 'MIT', 'Chrome 121+'])
  })

  it('shows features as rows with points, as cards, or as plain text', () => {
    const [player, theme, spare] = ['player', 'theme', 'spare'].map(label => media('gallery', label))
    const wrapper = mountDetail([...comparison, player!, theme!, spare!], [
      { title: 'Player', description: 'Plays.', display: 'row', tag: 'New', image: player },
      { title: 'Timer', description: 'Stops.', display: 'point' },
      { title: 'Themes', description: 'Colors.', display: 'card', image: theme },
      { title: 'Plain', description: 'Text.' },
    ])
    const features = wrapper.find('[aria-labelledby="extension-benefits-heading"]')
    expect(features.findAll('h3').map(h => h.text())).toEqual(['Player', 'Plain'])
    expect(features.text()).toContain('New')
    expect(features.find('strong').text()).toBe('Timer.')
    const showcase = wrapper.find('[aria-labelledby="extension-showcase-heading"]')
    expect(showcase.findAll('h3').map(h => h.text())).toEqual(['Themes'])
    // Pictures a feature shows are not repeated in the gallery.
    expect(wrapper.findAll('#extension-gallery img').map(img => img.attributes('src'))).toEqual(['/spare-640w.webp'])
  })

  it('keeps a picture in the gallery when its feature does not show it, and a point without a row as text', () => {
    const timer = media('gallery', 'timer')
    const wrapper = mountDetail([...comparison, timer], [
      { title: 'Timer', description: 'Stops.', display: 'point', image: timer },
    ])
    expect(wrapper.find('[aria-labelledby="extension-benefits-heading"] h3').text()).toBe('Timer')
    expect(wrapper.findAll('#extension-gallery img')).toHaveLength(1)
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
  it('gives each guide on a page its own anchor, label and heading', () => {
    const guide = { title: 'Open it for the first time', steps: [{ title: 'Open', body: 'Open it.' }] }
    const first = mount(ProductHowItWorks, { props: { guide, label: 'First run', sectionId: 'first-run' } })
    expect(first.find('section').attributes()).toMatchObject({ 'id': 'first-run', 'aria-labelledby': 'first-run-heading' })
    expect(first.find('#first-run-heading').text()).toBe(guide.title)
    expect(first.text()).toContain('First run')
    expect(mount(ProductHowItWorks, { props: { guide } }).find('#project-how-heading').exists()).toBe(true)
  })

  it('uses the compact grid only when no step has a screenshot', () => {
    const step = { title: 'Open', body: 'Open it.' }
    const classes = (steps: Array<typeof step & { image?: ProductMedia }>) => mount(ProductHowItWorks, {
      props: { guide: { title: 'How to use', steps } },
    }).find('ol').classes()
    expect(classes([step])).toContain('sm:grid-cols-2')
    expect(classes([step])).not.toContain('lg:grid-cols-4')
    expect(mount(ProductHowItWorks, {
      props: { guide: { title: 'How to use', steps: [step] }, stacked: true },
    }).find('ol').classes()).toContain('lg:grid-cols-4')
    expect(classes([step, { ...step, image: media('gallery', 'guide') }])).not.toContain('sm:grid-cols-2')
  })
})
