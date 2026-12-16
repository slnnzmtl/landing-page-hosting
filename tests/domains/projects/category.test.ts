import { describe, expect, it } from 'vitest'
import { projectSummaryCategory } from '~/domains/projects/data/types'

describe('projectSummaryCategory', () => {
  it('labels a founder\'s case study as a founder case study', () => {
    expect(projectSummaryCategory({ track: 'independent', hasCaseStudy: true, role: 'Founder and product engineer' }))
      .toBe('Founder case study')
  })

  it('keeps other case studies as client case studies', () => {
    expect(projectSummaryCategory({ track: 'independent', hasCaseStudy: true, role: 'Independent full-stack AI engineer' }))
      .toBe('Client case study')
    expect(projectSummaryCategory({ track: 'independent', hasCaseStudy: true }))
      .toBe('Client case study')
  })

  it('labels projects without a case study by track', () => {
    expect(projectSummaryCategory({ track: 'open_source', hasCaseStudy: false })).toBe('Open-source platform')
  })
})
