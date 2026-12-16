import type { Product, ProductImage, ProductTrustFact } from '../data/types'

/** Facts the product page already shows elsewhere, or that only make sense as links there. */
const CARD_HIDDEN_FACTS = new Set(['issues', 'scope'])
export const CARD_FACT_LIMIT = 3

/**
 * One screenshot for the products list: a hero shot, the "after" view of a
 * comparison, a gallery picture, the last walkthrough step (usually the most
 * finished screen), then the social image.
 */
export function productPreviewImage(product: Product): ProductImage | undefined {
  const media = 'media' in product ? product.media : []
  const guideImages = (product.guide?.steps ?? []).flatMap(step => (step.image ? [step.image] : []))
  return media.find(item => item.presentation === 'hero')
    ?? media.find(item => item.presentation === 'comparison_after')
    ?? media.find(item => item.presentation === 'gallery')
    ?? product.gallery?.[0]
    ?? guideImages.at(-1)
    ?? product.socialImage
}

/** The short line above the name: an extension's own kicker, else where an app runs. */
export function productKind(product: Product): string | undefined {
  if ('kicker' in product && product.kicker) return product.kicker
  return product.softwareApplication?.operatingSystem || undefined
}

/** A few trust facts for the card, in the order the product page lists them. */
export function productCardFacts(product: Product, limit = CARD_FACT_LIMIT): ProductTrustFact[] {
  return (product.launch?.trustFacts ?? [])
    .filter(fact => fact.value && !CARD_HIDDEN_FACTS.has(fact.label.trim().toLowerCase()))
    .slice(0, limit)
}
