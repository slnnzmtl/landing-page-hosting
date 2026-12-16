import { describe, expect, it } from 'vitest'
import type { ApplicationProduct, ExtensionProduct, ProductImage } from '~/domains/products/data/types'
import { productCardFacts, productKind, productPreviewImage } from '~/domains/products/utils/product-card'

const img = (src: string): ProductImage => ({ src, alt: src, width: 100, height: 60 })

const app: ApplicationProduct = {
  slug: 'converter',
  name: 'Converter',
  shortDescription: 'Converts things.',
  detailTemplate: 'application',
  softwareApplication: { applicationCategory: 'MultimediaApplication', operatingSystem: 'macOS, Linux, Windows' },
  guide: { title: 'How to use', steps: [{ title: 'One', body: '' }, { title: 'Two', body: '', image: img('/two.webp') }, { title: 'Three', body: '', image: img('/three.webp') }] },
  socialImage: img('/social.webp'),
  launch: {
    lead: '',
    supportingLine: '',
    ctas: [],
    trustFacts: [
      { label: 'macOS', value: '11+' },
      { label: 'License', value: 'GPL' },
      { label: 'Issues', value: 'GitHub', href: 'https://github.com/x/y/issues' },
      { label: 'Privacy', value: 'Optional' },
      { label: 'Extra', value: 'Cut' },
    ],
  },
}

const extension: ExtensionProduct = {
  ...app,
  slug: 'ext',
  detailTemplate: 'extension',
  kicker: 'Chrome extension',
  price: { amount: 0, currency: 'USD' },
  softwareRequirements: '',
  mediaHeading: '',
  media: [
    { ...img('/before.png'), presentation: 'comparison_before' },
    { ...img('/gallery.png'), presentation: 'gallery' },
    { ...img('/after.png'), presentation: 'comparison_after' },
  ],
}

describe('product card helpers', () => {
  it('prefers the "after" comparison shot for extensions', () => {
    expect(productPreviewImage(extension)?.src).toBe('/after.png')
  })

  it('falls back to the last walkthrough screenshot, then the social image', () => {
    expect(productPreviewImage(app)?.src).toBe('/three.webp')
    expect(productPreviewImage({ ...app, guide: undefined })?.src).toBe('/social.webp')
  })

  it('uses the kicker for extensions and the platforms for apps', () => {
    expect(productKind(extension)).toBe('Chrome extension')
    expect(productKind(app)).toBe('macOS, Linux, Windows')
  })

  it('keeps three facts in order and skips link-only ones', () => {
    expect(productCardFacts(app).map(fact => fact.label)).toEqual(['macOS', 'License', 'Privacy'])
  })
})
