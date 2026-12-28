import { afterEach, describe, expect, it, vi } from 'vitest'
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
import CaseChallengesSection from '~/domains/cases/components/sections/CaseChallengesSection.vue'
import CaseEvaluationSection from '~/domains/cases/components/sections/CaseEvaluationSection.vue'
import CaseWalkthroughSection from '~/domains/cases/components/sections/CaseWalkthroughSection.vue'
import CaseHeroPreview from '~/domains/cases/components/CaseHeroPreview.vue'
import ConsoleBookingDemo from '~/components/console/ConsoleBookingDemo.vue'
import { caseBlocks } from '~/domains/cases/utils/case-blocks'
import {
  CONCIERA_DEMO_URL,
  CONCIERA_URL,
  caseArchitectures,
  caseChallenges,
  caseDemos,
  caseEvaluations,
  caseHeroes,
  caseHighlights,
  caseLiveLinks,
  caseWalkthroughs,
  conciera,
} from '~/data/console-homepage'
import { CONCIERA_STATUS } from '~/data/conciera-case'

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
        extras: caseHeroes.conciera,
        highlights: caseHighlights.conciera,
      },
      global: heroGlobal,
    })

    expect(wrapper.find('a[href="/contact"]').exists()).toBe(false)
    expect(wrapper.get('a[href="#architecture"]').text()).toBe('Explore the architecture')
    expect(wrapper.findAll('[data-test="case-figure"]').map(item => item.text())).toEqual(['4', '144', '13,170'])
    expect(wrapper.findAll('dl dt').map(item => item.text())).toEqual([
      'Channels built',
      'Conversation scenarios',
      'Automated test cases',
    ])
    expect(wrapper.text()).toContain('Including 2,227 safety-critical')
  })

  it('shows one status line and a preview in place of the Role and Stage row', () => {
    const withExtras = mount(CaseHero, {
      props: { caseStudy, homepage, extras: caseHeroes.conciera },
      global: heroGlobal,
    })
    expect(withExtras.get('[data-test="case-status"]').text()).toBe('Preparing for pilot clinics')
    expect(withExtras.find('[data-test="case-hero-preview"]').exists()).toBe(true)
    expect(withExtras.text()).not.toContain('Stage')

    const plain = mount(CaseHero, { props: { caseStudy, homepage }, global: heroGlobal })
    expect(plain.find('[data-test="case-status"]').exists()).toBe(false)
    expect(plain.find('[data-test="case-hero-preview"]').exists()).toBe(false)
  })
})

describe('hero booking preview', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  const shown = (wrapper: ReturnType<typeof mount>) =>
    wrapper.findAll('.max-w-\\[86\\%\\]').filter(bubble => bubble.classes().includes('opacity-100')).length

  it('renders the finished booking first, then loops from the start', async () => {
    vi.useFakeTimers()
    const wrapper = mount(CaseHeroPreview)
    expect(shown(wrapper)).toBe(4)
    expect(wrapper.text()).toContain('Saved once')

    await vi.advanceTimersByTimeAsync(6000)
    expect(shown(wrapper)).toBe(1)
    expect(wrapper.text()).toContain('Nothing saved')

    await vi.advanceTimersByTimeAsync(1800)
    expect(shown(wrapper)).toBe(2)
    expect(wrapper.text()).toContain('Awaiting a yes')
  })

  it('can be paused and resumed', async () => {
    vi.useFakeTimers()
    const wrapper = mount(CaseHeroPreview)
    await wrapper.vm.$nextTick()
    const button = wrapper.get('button')
    await button.trigger('click')
    expect(button.attributes('aria-pressed')).toBe('true')
    await vi.advanceTimersByTimeAsync(20000)
    expect(shown(wrapper)).toBe(4)

    await button.trigger('click')
    await vi.advanceTimersByTimeAsync(6000)
    expect(shown(wrapper)).toBe(1)
  })

  it('stays on the finished booking for visitors who prefer reduced motion', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const wrapper = mount(CaseHeroPreview)
    await vi.advanceTimersByTimeAsync(30000)
    expect(shown(wrapper)).toBe(4)
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('describes the scene in text for screen readers', () => {
    const wrapper = mount(CaseHeroPreview)
    expect(wrapper.get('.sr-only').text()).toContain('saved to the calendar once')
    expect(wrapper.get('[aria-hidden="true"]').text()).toContain('Yes, please.')
  })
})

describe('booking sandbox on the case page', () => {
  // The test DOM has no scrolling. The sandbox only uses it to keep the newest row in view.
  Element.prototype.scrollTo = () => {}
  Element.prototype.scrollIntoView = () => {}

  const tap = async (wrapper: ReturnType<typeof mount>, label: string) => {
    await wrapper.findAll('button').find(button => button.text() === label)!.trigger('click')
  }
  const tags = (wrapper: ReturnType<typeof mount>) =>
    wrapper.findAll('ol[role="log"] li').map(row => row.findAll('span').at(-1)!.text())

  it('keeps the first choice in the log when the time is changed', async () => {
    const wrapper = mount(ConsoleBookingDemo, { props: { showLog: true, showScenarios: true } })
    await tap(wrapper, 'Ask for Friday instead')
    await tap(wrapper, '4:15 pm')
    await tap(wrapper, '10:30 am')

    expect(tags(wrapper)).toEqual(['read', 'pending', 'cancelled', 'read', 'pending', 'cancelled', 'pending'])
    expect(wrapper.text()).toContain('4:15 pm works.')
    expect(wrapper.text()).toContain('Actually, 10:30 am is better.')

    await tap(wrapper, 'Confirm Friday, 10:30 am')
    await tap(wrapper, 'Tap confirm again')
    expect(tags(wrapper).slice(-3)).toEqual(['read', 'write', 'ignored'])
    expect(wrapper.text()).toContain('Friday, 10:30 am · one visit in the calendar, after two confirmation attempts')
  })

  it('ends without a booking when the booking system times out', async () => {
    const wrapper = mount(ConsoleBookingDemo, { props: { showLog: true, showScenarios: true } })
    await tap(wrapper, 'Booking system times out')
    expect(wrapper.get('button[aria-pressed="true"]').text()).toBe('Booking system times out')
    await tap(wrapper, 'Confirm Thursday')

    expect(tags(wrapper)).toEqual(['read', 'pending', 'read', 'unknown'])
    expect(wrapper.text()).toContain('Result unknown')
    expect(wrapper.text()).toContain('Unknown, not confirmed')
    expect(wrapper.text()).toContain('I could not determine whether the change was completed.')
    expect(wrapper.text()).not.toContain('Confirmed:')
  })

  it('starts a scenario from the beginning when another one is picked', async () => {
    const wrapper = mount(ConsoleBookingDemo, { props: { showLog: true, showScenarios: true } })
    await tap(wrapper, 'Confirm Thursday')
    await tap(wrapper, 'Confirm twice')
    expect(tags(wrapper)).toEqual(['read', 'pending'])
  })

  it('shows neither the scenarios nor the log on the homepage', () => {
    const wrapper = mount(ConsoleBookingDemo)
    expect(wrapper.find('ol[role="log"]').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Booking system times out')
    expect(wrapper.text()).toContain('Appointment calendar')
  })
})

describe('case page blocks', () => {
  const sections = ['problem', 'scope-and-limitations'].map(anchor =>
    section({ id: anchor, anchor, eyebrow: `Eyebrow ${anchor}` }),
  )

  it('orders the page: sandbox, origin, walkthrough, architecture, challenges, testing, status', () => {
    expect(caseBlocks('conciera', sections).map(block => block.anchor)).toEqual([
      'demo',
      'problem',
      'walkthrough',
      'architecture',
      'challenges',
      'evaluation',
      'scope-and-limitations',
    ])
  })

  it('keeps the coded blocks on the page when their Directus section is gone', () => {
    const blocks = caseBlocks('conciera', sections.filter(item => item.anchor !== 'scope-and-limitations'))
    expect(blocks.map(block => block.anchor)).toEqual(['demo', 'problem', 'walkthrough', 'architecture', 'challenges', 'evaluation'])
  })

  it('leaves a case without coded blocks as its sections, labelled for the menu', () => {
    const blocks = caseBlocks('some-other-case', sections)
    expect(blocks.map(block => block.kind)).toEqual(['section', 'section'])
    expect(blocks[0]?.label).toBe('Eyebrow problem')
  })

  it('has the anchor the hero button points at', () => {
    expect(caseHeroes.conciera?.link?.href).toBe(`#${caseArchitectures.conciera?.anchor}`)
  })

  it('gives every coded block its own anchor and a menu label', () => {
    const coded = caseBlocks('conciera', sections).filter(block => block.kind !== 'section')
    expect(new Set(coded.map(block => block.anchor)).size).toBe(coded.length)
    expect(coded.every(block => block.label.length > 0)).toBe(true)
  })
})

const railStub = { ConsoleRail: { template: '<section><slot /></section>' } }

describe('architecture diagram', () => {
  const architecture = caseArchitectures.conciera!

  function diagram() {
    return mount(CaseArchitectureSection, {
      props: { architecture },
      global: { stubs: railStub },
    })
  }

  const onPath = (wrapper: ReturnType<typeof diagram>) =>
    wrapper.findAll('[data-test="architecture-connector"]').map(item => item.attributes('data-on-path'))

  it('opens on the booking rules with responsibility, mechanism and failure cases', () => {
    const wrapper = diagram()
    const detail = wrapper.get('#architecture-detail')
    expect(detail.get('h3').text()).toBe('Confirmation and checks')
    expect(detail.text()).toContain('Responsibility')
    expect(detail.text()).toContain('How it works')
    expect(detail.text()).toContain('Failure cases')
    expect(detail.text()).toContain('expires ten minutes after it was shown')
    expect(wrapper.findAll('button[aria-pressed="true"]')).toHaveLength(1)
    expect(wrapper.text()).toContain('The model talks. Rules write.')
  })

  it('shows another part when it is picked and lights the path down to it', async () => {
    const wrapper = diagram()
    expect(onPath(wrapper)).toEqual(['true', 'true', 'false'])

    const model = wrapper.findAll('button').find(button => button.text().includes('Language model'))!
    await model.trigger('click')

    expect(model.attributes('aria-pressed')).toBe('true')
    expect(wrapper.get('#architecture-detail').text()).toContain('It cannot save one.')
    expect(onPath(wrapper)).toEqual(['true', 'false', 'false'])
  })

  it('gives every part a unique id, a role, a mechanism and a failure case', () => {
    const parts = architecture.layers.flatMap(layer => layer.parts)
    expect(new Set(parts.map(part => part.id)).size).toBe(parts.length)
    expect(parts.map(part => part.id)).toContain(architecture.initial)
    for (const part of parts) {
      expect(part.role.length).toBeGreaterThan(20)
      expect(part.how.length).toBeGreaterThan(0)
      expect(part.failures.length).toBeGreaterThan(0)
    }
  })

  it('lists what the product is built with', () => {
    expect(diagram().text()).toContain('Graph-based conversation engine')
  })
})

describe('conciera case copy', () => {
  const everything = JSON.stringify([
    caseArchitectures.conciera,
    caseChallenges.conciera,
    caseEvaluations.conciera,
    caseDemos.conciera,
    caseHighlights.conciera,
    caseWalkthroughs.conciera,
  ])

  it('names no vendor, product or market', () => {
    for (const name of ['LangGraph', 'LangChain', 'Gemini', 'Google', 'LiveKit', 'ElevenLabs', 'Meta', 'SQLite', 'Zod', 'Telegram', 'Singapore', 'SGD', 'Botox']) {
      expect(everything).not.toContain(name)
    }
  })

  it('uses one stage line and the agreed wording', () => {
    expect(CONCIERA_STATUS).toBe('Preparing for pilot clinics')
    expect(everything).not.toMatch(/hard safety|hard-safety|clinic diary|offered in pilots/i)
  })
})

describe('engineering challenges', () => {
  const challenges = caseChallenges.conciera!

  it('tells each challenge as problem, decision, trade-off and check, with the first one open', () => {
    const wrapper = mount(CaseChallengesSection, { props: { challenges }, global: { stubs: railStub } })
    const items = wrapper.findAll('details')
    expect(items).toHaveLength(3)
    expect(items.map(item => item.attributes('open') !== undefined)).toEqual([true, false, false])
    expect(items[0]!.findAll('dt').map(item => item.text())).toEqual(['Problem', 'Decision', 'Trade-off', 'How it’s checked'])
    expect(items[1]!.get('summary').text()).toContain('Handling uncertain booking outcomes')
  })
})

describe('evaluation table', () => {
  const evaluation = caseEvaluations.conciera!

  it('lists each layer with its subsets marked as part of it', () => {
    const wrapper = mount(CaseEvaluationSection, { props: { evaluation }, global: { stubs: railStub } })
    const text = wrapper.text()
    for (const figure of ['13,170', '2,227', '144', '50', '34']) expect(text).toContain(figure)
    expect(text).toContain('of which safety-critical')
    expect(text).toContain('of which release-blocking')
    expect(text).toContain('Recorded December 2026')
  })

  it('shows one scenario with what is expected and what must not happen, and no pass rate', () => {
    const wrapper = mount(CaseEvaluationSection, { props: { evaluation }, global: { stubs: railStub } })
    const example = wrapper.get('details')
    expect(example.text()).toContain('no, make it Tuesday')
    expect(example.text()).toContain('Must not happen')
    expect(example.findAll('li')).toHaveLength(3)
    expect(wrapper.text()).not.toMatch(/\d+\s?%|\d+ of \d+/)
  })

  it('agrees with the figures under the hero', () => {
    const hero = caseHighlights.conciera!.map(item => item.value)
    expect(hero).toContain(evaluation.layers[0]!.value)
    expect(hero).toContain(evaluation.layers[1]!.value)
  })
})

describe('product walkthrough', () => {
  const walkthrough = caseWalkthroughs.conciera!

  it('shows each screenshot with alt text and opens it in the lightbox', async () => {
    const opened: Array<[CaseImage[], number]> = []
    const wrapper = mount(CaseWalkthroughSection, {
      props: { walkthrough },
      global: {
        stubs: railStub,
        provide: { [openCaseLightboxKey as symbol]: (images: CaseImage[], index: number) => opened.push([images, index]) },
      },
    })

    const images = wrapper.findAll('img')
    expect(images).toHaveLength(walkthrough.shots.length)
    expect(images.every(item => (item.attributes('alt') ?? '').length > 30)).toBe(true)

    await wrapper.findAll('figure button')[1]!.trigger('click')
    expect(opened).toHaveLength(1)
    expect(opened[0]![1]).toBe(1)
    expect(opened[0]![0]).toHaveLength(walkthrough.shots.length)
  })
})
