import type { ProductBenefit, ProductMedia } from '../data/types'

export type IllustratedBenefit = ProductBenefit & { image: ProductMedia }

export interface FeatureRow {
  feature: IllustratedBenefit
  /** Smaller features listed under the row they follow in the CMS. */
  points: ProductBenefit[]
}

export interface FeatureGroups {
  rows: FeatureRow[]
  cards: IllustratedBenefit[]
  /** Features with no display setting, no picture, or no row to belong to. */
  plain: ProductBenefit[]
}

function isIllustrated(benefit: ProductBenefit): benefit is IllustratedBenefit {
  return Boolean(benefit.image)
}

export function groupFeatures(benefits: ProductBenefit[] = []): FeatureGroups {
  const groups: FeatureGroups = { rows: [], cards: [], plain: [] }
  for (const benefit of benefits) {
    const row = groups.rows.at(-1)
    if (benefit.display === 'row' && isIllustrated(benefit)) {
      groups.rows.push({ feature: benefit, points: [] })
    }
    else if (benefit.display === 'card' && isIllustrated(benefit)) {
      groups.cards.push(benefit)
    }
    else if (benefit.display === 'point' && row) {
      row.points.push(benefit)
    }
    else {
      groups.plain.push(benefit)
    }
  }
  return groups
}
