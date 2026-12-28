import { describe, expect, it } from 'vitest'
import { EXPERIENCE_PATH, employers, employersHeading } from '~/data/console-homepage'

describe('homepage employer rows', () => {
  it('has a heading to show above the rows', () => {
    expect(employersHeading.trim()).not.toBe('')
  })

  it('links every row to its own role on the experience page', () => {
    for (const employer of employers) {
      expect(employer.href).toMatch(new RegExp(`^${EXPERIENCE_PATH}#[a-z0-9-]+$`))
    }
    expect(new Set(employers.map(employer => employer.href)).size).toBe(employers.length)
  })

  it('points at the role keys the experience timeline uses as anchors', () => {
    expect(employers.map(employer => employer.href.split('#')[1])).toEqual([
      'upwork-reputation-team',
      'subbly-senior-software-developer',
      'woki-lead-software-developer',
      'capgemini-software-developer',
    ])
  })
})
