import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import CaseClaims from '~/domains/cases/components/CaseClaims.vue'
import CaseHero from '~/domains/cases/components/CaseHero.vue'
import CaseMedia from '~/domains/cases/components/CaseMedia.vue'
import NarrativeSection from '~/domains/cases/components/sections/NarrativeSection.vue'
import CaseGallery from '~/domains/cases/components/sections/CaseGallery.vue'
import DecisionComparison from '~/domains/cases/components/sections/DecisionComparison.vue'
import WorkflowSection from '~/domains/cases/components/sections/WorkflowSection.vue'
import CaseDemoSection from '~/domains/cases/components/sections/CaseDemoSection.vue'
import type { CaseImage, CaseSection, CaseStudy } from '~/domains/cases/data/types'
import type { HomepageContent } from '~/data/homepage'
import { openCaseLightboxKey } from '~/domains/cases/utils/lightbox'
import CaseArchitectureSection from '~/domains/cases/components/sections/CaseArchitectureSection.vue'
import { caseBlocks } from '~/domains/cases/utils/case-blocks'
import {
  CONCIERA_DEMO_URL,
  CONCIERA_URL,
  caseArchitectures,
  caseDemos,
  caseHeroLinks,
  caseHighlights,
  caseLiveLinks,
  conciera,
} from '~/data/console-homepage'

const nuxtLinkStub = {
  props: ['to'],
  template: '<a :href="to"><slot /></a>',
}

const image: CaseImage = {
  src: '/images/case.png',
  srcThumb: '/images/case-600w.webp',
  srcset: '/images/case-640w.webp 640w, /images/case-960w.webp 960w',
  alt: 'Case screenshot',
  width: 1200,
  height: 800,
  presentation: 'screenshot',
  caption: 'Readable step caption',
}

function section(overrides: Partial<CaseSection> = {}): CaseSection {
  return {
    id: 'section',
    anchor: 'section',
    kind: 'narrative',
    heading: 'Section heading',
    bodyParagraphs: ['A paragraph.'],
    layout: 'text',
    items: [{ title: 'Item', summary: 'Item summary.' }],
    media: [],
    ...overrides,
  }
}

describe('case composition', () => {
  it('renders claims, resource tags, and repository links separately', () => {
    const wrapper = mount(CaseClaims, {
      props: {
        heading: 'Selected outcomes',
        claims: [
          { id: 'claim-1', publicWording: 'First verified claim.' },
          { id: 'claim-2', publicWording: 'Second verified claim.' },
        ],
        stackTags: ['Vue', 'Directus'],
        links: [
          { label: 'Inspect repository', href: 'https://github.com/example/case' },
          { label: 'Role details', href: 'https://example.com/role' },
        ],
      },
      global: { stubs: { NuxtLink: nuxtLinkStub } },
    })

    // Rail label, two claims and the Resources label.
    expect(wrapper.findAll('p')).toHaveLength(4)
    expect(wrapper.findAll('li')).toHaveLength(4)
    expect(wrapper.text()).toContain('First verified claim.')
    expect(wrapper.text()).toContain('Second verified claim.')
    expect(wrapper.text()).toContain('Inspect repository')
    expect(wrapper.text()).toContain('Role details')
    expect(wrapper.find('[aria-label="Case repository links"]').exists()).toBe(true)
    expect(wrapper.find('[aria-label="Case repository links"] a').classes()).toContain('px-6')
  })

  it('calls a block without claims Related, not Outcomes', () => {
    const wrapper = mount(CaseClaims, {
      props: {
        heading: 'Selected outcomes',
        claims: [],
        stackTags: ['Voice'],
        links: [{ label: 'Earlier case', href: '/projects/earlier' }],
      },
      global: { stubs: { NuxtLink: nuxtLinkStub } },
    })

    expect(wrapper.find('h2').text()).toBe('Related')
    expect(wrapper.text()).toContain('Resources')
    expect(wrapper.text()).not.toContain('Outcomes')
    expect(wrapper.text()).not.toContain('Selected outcomes')
    expect(wrapper.text()).toContain('Earlier case')
  })

  it('does not render an empty claims/resources section', () => {
    const wrapper = mount(CaseClaims, {
      props: { heading: 'Selected outcomes', claims: [], links: [], stackTags: [] },
    })
    expect(wrapper.find('section').exists()).toBe(false)
  })
})

describe('case media and layouts', () => {
  it('keeps hero sizing independent from presentation and exposes generated sources', () => {
    const wrapper = mount(CaseMedia, {
      props: { image: { ...image, presentation: undefined }, size: 'hero' },
    })
    const img = wrapper.find('img')
    expect(wrapper.find('button').classes()).toContain('rounded-2xl')
    expect(wrapper.find('button').classes()).toContain('bg-card')
    expect(img.attributes('src')).toBe('/images/case-600w.webp')
    expect(img.attributes('srcset')).toContain('960w')
    expect(img.attributes('sizes')).toBe('(max-width: 1024px) 92vw, 40rem')
    expect(img.classes()).not.toContain('object-cover')

    const screenshot = mount(CaseMedia, {
      props: { image, size: 'screenshot' },
    })
    expect(screenshot.find('button').classes()).toContain('bg-transparent')
  })

  it('renders narrative text and split layouts differently', () => {
    const text = mount(NarrativeSection, { props: { section: section() } })
    const split = mount(NarrativeSection, {
      props: { section: section({ layout: 'split' }) },
    })
    expect(text.find('.max-w-\\[70ch\\]').exists()).toBe(true)
    expect(split.find('.lg\\:grid-cols-2').exists()).toBe(true)
  })

  it('renders gallery media equally in split mode without cropping', () => {
    const wrapper = mount(CaseGallery, {
      props: {
        section: section({ kind: 'gallery', layout: 'split', media: [image, image] }),
        media: [image, { ...image, src: '/images/case-2.png' }],
      },
    })
    expect(wrapper.find('.sm\\:grid-cols-2').exists()).toBe(true)
    expect(wrapper.findAll('img')).toHaveLength(2)
    expect(wrapper.findAll('.object-cover')).toHaveLength(0)
  })

  it('renders decisions/text as a vertical list instead of a comparison', () => {
    const wrapper = mount(DecisionComparison, {
      props: {
        section: section({
          kind: 'decisions',
          layout: 'text',
          items: [
            { title: 'Decision one', summary: 'Summary one.' },
            { title: 'Decision two', summary: 'Summary two.' },
          ],
        }),
      },
    })
    expect(wrapper.find('ol').exists()).toBe(true)
    expect(wrapper.find('ol').findAll('li')).toHaveLength(2)
    expect(wrapper.find('ol').classes()).toContain('max-w-[70ch]')
  })
})

describe('workflow steps', () => {
  function steps(count: number) {
    return mount(WorkflowSection, {
      props: {
        section: section({
          kind: 'workflow',
          layout: 'cards',
          items: Array.from({ length: count }, (_, index) => ({ title: `Step ${index + 1}`, summary: 'Summary.' })),
        }),
        media: [],
      },
      global: { provide: { [openCaseLightboxKey as symbol]: () => {} } },
    }).get('ol')
  }

  it('lays three steps out in one row of three', () => {
    expect(steps(3).classes()).toContain('sm:grid-cols-3')
  })

  it('lays four steps out as two rows of two, with no leftover step', () => {
    const list = steps(4)
    expect(list.classes()).toContain('sm:grid-cols-2')
    expect(list.classes()).not.toContain('sm:grid-cols-3')
    expect(list.findAll('li')).toHaveLength(4)
  })
})

describe('case live product link', () => {
  const caseStudy = {
    slug: 'conciera',
    name: 'Conciera',
    caseLeadParagraphs: ['Lead paragraph.'],
    stackTags: [],
    evidenceLinks: [],
    sections: [],
    claims: [],
    seo: { title: 'Conciera', description: 'Description.' },
  } satisfies CaseStudy

  const homepage = {
    featuredWorkHeading: 'Featured projects',
    navItems: [{ label: 'Contact', href: '/contact' }],
  } as HomepageContent

  const heroGlobal = {
    stubs: {
      NuxtLink: nuxtLinkStub,
      AppBackLink: { template: '<a><slot /></a>' },
      CaseFacts: true,
      CaseMedia: true,
    },
    provide: { [openCaseLightboxKey as symbol]: () => {} },
  }

  it('makes the live product the main hero button and keeps Contact beside it', () => {
    const wrapper = mount(CaseHero, {
      props: { caseStudy, homepage, liveLink: caseLiveLinks.conciera },
      global: heroGlobal,
    })

    const live = wrapper.get(`a[href="${CONCIERA_DEMO_URL}"]`)
    expect(live.text()).toContain('Try the live demo')
    expect(live.text()).toContain('(opens in a new tab)')
    expect(live.attributes('target')).toBe('_blank')
    expect(live.attributes('rel')).toBe('noopener noreferrer')
    expect(live.classes()).toContain('bg-console-mint')

    const contact = wrapper.get('a[href="/contact"]')
    expect(contact.text()).toBe('Contact')
    expect(contact.classes()).not.toContain('bg-console-mint')
  })

  it('leaves Contact as the main button on a case without a live product', () => {
    const wrapper = mount(CaseHero, {
      props: { caseStudy, homepage },
      global: heroGlobal,
    })

    expect(wrapper.find('a[target="_blank"]').exists()).toBe(false)
    expect(wrapper.get('a[href="/contact"]').classes()).toContain('bg-console-mint')
  })

  it('points from the scripted sandbox to the live demo', () => {
    const wrapper = mount(CaseDemoSection, {
      props: { demo: caseDemos.conciera!, liveLink: caseLiveLinks.conciera },
      global: { stubs: { ConsoleBookingDemo: true, ConsoleRail: { template: '<section><slot /></section>' } } },
    })

    const live = wrapper.get(`a[href="${CONCIERA_DEMO_URL}"]`)
    expect(live.text()).toContain('modestlogic.com')
    expect(live.attributes('target')).toBe('_blank')
    expect(wrapper.text()).toContain('This sandbox is scripted.')
  })

  it('sends the homepage to the product site and the case page straight to its demo', () => {
    expect(CONCIERA_URL).toBe('https://modestlogic.com')
    expect(conciera.live.href).toBe(CONCIERA_URL)
    expect(caseLiveLinks.conciera?.href).toBe('https://modestlogic.com/#demo')
  })

  it('swaps Contact for an in-page link and shows the figures under the hero', () => {
    const wrapper = mount(CaseHero, {
      props: {
        caseStudy,
        homepage,
        liveLink: caseLiveLinks.conciera,
        secondaryLink: caseHeroLinks.conciera,
        highlights: caseHighlights.conciera,
      },
      global: heroGlobal,
    })

    expect(wrapper.find('a[href="/contact"]').exists()).toBe(false)
    expect(wrapper.get('a[href="#architecture"]').text()).toBe('See the architecture')
    expect(wrapper.findAll('dl dd').map(item => item.text())).toEqual(['4', '144', '13,170'])
  })
})

describe('case page blocks', () => {
  const sections = ['problem', 'design-decisions', 'testing'].map(anchor =>
    section({ id: anchor, anchor, eyebrow: `Eyebrow ${anchor}` }),
  )

  it('puts the sandbox under the hero and the architecture before the decisions', () => {
    expect(caseBlocks('conciera', sections).map(block => block.anchor)).toEqual([
      'demo',
      'problem',
      'architecture',
      'design-decisions',
      'testing',
    ])
  })

  it('keeps a coded block on the page when its Directus section is gone', () => {
    const blocks = caseBlocks('conciera', sections.filter(item => item.anchor !== 'design-decisions'))
    expect(blocks.map(block => block.anchor)).toEqual(['demo', 'problem', 'testing', 'architecture'])
  })

  it('leaves a case without coded blocks as its sections, labelled for the menu', () => {
    const blocks = caseBlocks('some-other-case', sections)
    expect(blocks.map(block => block.kind)).toEqual(['section', 'section', 'section'])
    expect(blocks[0]?.label).toBe('Eyebrow problem')
  })

  it('has the anchor the hero button points at', () => {
    expect(caseHeroLinks.conciera?.href).toBe(`#${caseArchitectures.conciera?.anchor}`)
  })
})

describe('architecture diagram', () => {
  const architecture = caseArchitectures.conciera!

  function diagram() {
    return mount(CaseArchitectureSection, {
      props: { architecture },
      global: { stubs: { ConsoleRail: { template: '<section><slot /></section>' } } },
    })
  }

  it('opens on the booking rules and names what they withstand', () => {
    const wrapper = diagram()
    const detail = wrapper.get('#architecture-detail')
    expect(detail.get('h3').text()).toBe('Confirmation and checks')
    expect(detail.text()).toContain('A second tap on Confirm')
    expect(wrapper.findAll('button[aria-pressed="true"]')).toHaveLength(1)
  })

  it('shows another part when it is picked', async () => {
    const wrapper = diagram()
    const model = wrapper.findAll('button').find(button => button.text().includes('Language model'))!
    await model.trigger('click')

    expect(model.attributes('aria-pressed')).toBe('true')
    expect(wrapper.get('#architecture-detail').text()).toContain('It has no tool that creates, changes or cancels an appointment.')
  })

  it('gives every part a unique id, a role and something it withstands', () => {
    const parts = architecture.layers.flatMap(layer => layer.parts)
    expect(new Set(parts.map(part => part.id)).size).toBe(parts.length)
    expect(parts.map(part => part.id)).toContain(architecture.initial)
    for (const part of parts) {
      expect(part.role.length).toBeGreaterThan(20)
      expect(part.guards.length).toBeGreaterThan(0)
    }
  })
})
