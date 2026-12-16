import { describe, expect, it } from 'vitest'
import {
  conversionEventName,
  homepageHrefKind,
  opensInNewTab,
} from '~/data/homepage'
import { homepageExperiencePreview } from '~/data/experience'
import { CONVERSION_EVENT, trackConversion } from '~/utils/track-conversion'
import { mapPortfolio, homepageExperienceKeys } from '~/utils/cms/map'
import { cmsPortfolioFixture } from '~/tests/fixtures/cms-portfolio'

const BASE = { baseUrl: 'https://cms.example.test' }

describe('homepage content model (CMS-mapped)', () => {
  const { homepage: published, experience } = mapPortfolio(
    cmsPortfolioFixture,
    BASE,
  )

  it('passes through person, role, and value proposition from CMS', () => {
    expect(published.person.name).toBe(cmsPortfolioFixture.site.person_name)
    expect(published.person.role).toBe(cmsPortfolioFixture.site.person_role)
    expect(published.valueProposition).toBe(
      cmsPortfolioFixture.homepageSettings.value_proposition,
    )
  })

  it('maps primary CTAs and profile links from buttons', () => {
    expect(published.primaryCtas).toEqual([
      { label: 'View flagship case', href: '#flagship-case' },
      { label: 'Discuss a project', href: '/contact' },
    ])
    expect(published.profileLinks).toEqual([
      { label: 'GitHub', href: 'https://github.com/example-org' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ada-example/' },
    ])
  })

  it('passes through hero focus and homepage chrome headings', () => {
    expect(published).not.toHaveProperty('capabilities')
    expect(published.proofHeading).toBe(cmsPortfolioFixture.homepageSettings.proof_heading)
    expect(published.featuredWorkHeading).toBe(
      cmsPortfolioFixture.homepageSettings.featured_work_heading,
    )
  })

  it('builds proof chips from ordered CMS claim keys including tenure', () => {
    expect(published.proof[0]).toEqual({
      value: '5+',
      label: 'years across digital products',
    })
    expect(published.proof.slice(1).map(item => `${item.value} ${item.label}`)).toEqual([
      '10K+ active users on platform tools',
    ])
  })

  it('does not publish a separate three-track intro', () => {
    expect(published).not.toHaveProperty('tracks')
    expect(published).not.toHaveProperty('tracksIntro')
    expect(published).not.toHaveProperty('workSections')
  })

  it('orders featured projects from homepage M2M slugs', () => {
    expect(published.featuredProjects.map(item => item.slug)).toEqual([
      'sample-flagship-case',
      'sample-secondary-case',
    ])
    for (const item of published.featuredProjects) {
      expect(item.shortDescription.length).toBeGreaterThan(0)
      expect(item.href.length).toBeGreaterThan(0)
      expect(item.stackTags.length).toBeGreaterThan(0)
    }
  })

  it('resolves case and evidence destinations', () => {
    const flagship = published.featuredProjects[0]
    expect(flagship.href).toBe('/projects/sample-flagship-case')
    expect(flagship.hrefLabel).toBe('View case')

    const secondary = published.featuredProjects[1]
    expect(secondary.href).toBe('/experience#acme-senior-engineer')
  })

  it('spotlights the CMS product with a guide screenshot', () => {
    expect(published.products.items).toHaveLength(1)
    const spotlight = published.products.items[0]
    expect(spotlight.slug).toBe('sample-converter')
    expect(spotlight.image.src).toContain('main-window')
    expect(spotlight.image.src).toMatch(/-600w\.webp/)
    expect(spotlight.image.width).toBe(600)
    expect(spotlight.cta.href).toBe('/products/sample-converter')
    expect(published.products.totalCount).toBe(1)
    expect(published.products.allProductsCta).toEqual({
      label: 'View all products',
      href: '/products',
    })
  })

  it('seeds primary nav from site_settings.menu', () => {
    expect(published.navItems).toEqual([
      { label: 'Work', href: '/' },
      { label: 'Experience', href: '/experience' },
      { label: 'Products', href: '/products' },
      { label: 'Contact', href: '/contact' },
      { label: 'GitHub', href: 'https://github.com/example-org' },
    ])
  })

  it('derives experience preview chips from CMS preview ids', () => {
    const previewKeys = homepageExperienceKeys(cmsPortfolioFixture.homepageSettings)
    const chips = homepageExperiencePreview(previewKeys, experience)
    expect(chips.map(chip => chip.id)).toEqual(previewKeys)
    expect(published.experiencePreview.items.map(i => i.organization)).toEqual([
      'Acme Corp',
    ])
  })

  it('keeps confidential client details and private fields out of published copy', () => {
    const blob = JSON.stringify(published)
    expect(blob).not.toMatch(/evidence_origin|evidence_note|confidentiality_notes|private_evidence/)
  })

  it('exposes ordered contact links from homepage contact_links', () => {
    expect(published.contact.links).toEqual([
      { label: 'Email', href: 'mailto:ada@example.test', title: 'ada@example.test' },
      { label: 'Telegram', href: 'https://t.me/ada-example', title: 't.me/ada-example' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ada-example/', title: 'linkedin.com/in/ada-example/' },
      { label: 'GitHub', href: 'https://github.com/example-org', title: 'github.com/example-org' },
    ])
  })
})

describe('homepage href helpers', () => {
  it('classifies native vs route hrefs', () => {
    expect(homepageHrefKind('https://github.com/example-org')).toBe('native')
    expect(homepageHrefKind('mailto:ada@example.test')).toBe('native')
    expect(homepageHrefKind('tel:+1-555-0100')).toBe('native')
    expect(homepageHrefKind('#contact')).toBe('native')
    expect(homepageHrefKind('/experience')).toBe('route')
    expect(homepageHrefKind('/experience#acme-senior-engineer')).toBe('route')
  })

  it('opens only http(s) links in a new tab', () => {
    expect(opensInNewTab('https://github.com')).toBe(true)
    expect(opensInNewTab('mailto:ada@example.test')).toBe(false)
    expect(opensInNewTab('/products')).toBe(false)
  })

  it('maps conversion events for projects, products, and contact', () => {
    expect(conversionEventName('mailto:ada@example.test')).toBe('contact')
    expect(conversionEventName('https://t.me/ada-example')).toBe('contact')
    expect(conversionEventName('/contact')).toBe('contact')
    expect(conversionEventName('#contact')).toBe('contact')
    expect(conversionEventName('https://github.com/example-org', { contact: true })).toBe('contact')
    expect(conversionEventName('https://github.com/x', { project: true })).toBe('project-open')
    expect(conversionEventName('/projects/acme', { caseStudy: true })).toBe('case-study-open')
    expect(conversionEventName('/products/sample-converter', { product: true })).toBe('product-open')
  })

  it('emits the conversion custom event without PII in detail', () => {
    const seen: Array<{ name: string, props?: Record<string, string> }> = []
    const handler = (event: Event) => {
      const detail = (event as CustomEvent).detail as { name: string, props?: Record<string, string> }
      seen.push(detail)
    }
    window.addEventListener(CONVERSION_EVENT, handler)
    trackConversion('contact')
    trackConversion('case-study-open', { slug: 'sample-flagship-case' })
    window.removeEventListener(CONVERSION_EVENT, handler)
    expect(seen).toEqual([
      { name: 'contact', props: undefined },
      { name: 'case-study-open', props: { slug: 'sample-flagship-case' } },
    ])
    expect(JSON.stringify(seen)).not.toMatch(/mailto:|@example\.test|ada@/i)
  })
})
