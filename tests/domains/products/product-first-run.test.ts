import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ProductFirstRun from '~/domains/products/components/ProductFirstRun.vue'
import type { ProductFirstRunGuide } from '~/domains/products/data/types'
import { mapPortfolio } from '~/utils/cms/map'
import { cmsPortfolioFixture } from '~/tests/fixtures/cms-portfolio'

const guide = mapPortfolio(cmsPortfolioFixture, { baseUrl: 'https://cms.example.test' })
  .products.find(product => product.guide?.firstRun)!.guide!.firstRun!

const mountGuide = (overrides: Partial<ProductFirstRunGuide> = {}) => mount(ProductFirstRun, {
  props: { guide: { ...guide, ...overrides } },
  global: { stubs: { AppLink: { props: ['href'], template: '<a :href="href"><slot /></a>' } } },
})

describe('ProductFirstRun', () => {
  it('shows the steps in order, starting with the first macOS version', () => {
    const section = mountGuide()
    expect(section.find('section').attributes()).toMatchObject({ 'id': 'first-run', 'aria-labelledby': 'first-run-heading' })
    expect(section.find('#first-run-heading').text()).toBe(guide.title)
    expect(section.findAll('ol > li h3').map(heading => heading.text())).toEqual(guide.steps.map(step => step.title))
    expect(section.findAll('button').map(button => button.attributes('aria-pressed'))).toEqual(['true', 'false'])
    expect(section.text()).toContain('Click Open Anyway.')
    expect(section.text()).not.toContain('Hold Control')
  })

  it('switches the text and the drawings to the chosen macOS version', async () => {
    const section = mountGuide()
    expect(section.find('[role="img"][aria-label*="Choose Done"]').exists()).toBe(true)

    await section.findAll('button')[1].trigger('click')

    expect(section.findAll('button').map(button => button.attributes('aria-pressed'))).toEqual(['false', 'true'])
    expect(section.text()).toContain('Hold Control and click the app.')
    expect(section.text()).not.toContain('Click Open Anyway.')
    expect(section.find('[role="img"][aria-label*="Choose Cancel"]').exists()).toBe(true)
    // What does not depend on the version stays.
    expect(section.text()).toContain('macOS shows a warning.')
  })

  it('names the version only on a step whose text depends on it', () => {
    const [warning, allow, start] = mountGuide().findAll('ol > li')
    expect(allow.text()).toContain('macOS 15 or later')
    expect(warning.text()).not.toContain('macOS 15 or later')
    expect(start.text()).not.toContain('macOS 15 or later')
  })

  it('links to more help', () => {
    expect(mountGuide().find('a').attributes('href')).toBe('https://example.test/usage')
  })

  it('works as a plain list without versions, drawings or help', () => {
    const section = mountGuide({
      intro: undefined,
      warning: undefined,
      versions: undefined,
      versionHint: undefined,
      help: undefined,
      steps: [{ title: 'Open', body: 'Open it.' }, { title: 'Go', body: 'Go on.', picture: 'not-drawn' as never }],
    })
    expect(section.findAll('ol > li')).toHaveLength(2)
    expect(section.find('button').exists()).toBe(false)
    expect(section.find('[role="img"]').exists()).toBe(false)
    expect(section.find('[role="note"]').exists()).toBe(false)
    expect(section.find('a').exists()).toBe(false)
  })
})
