import {
  caseArchitectures,
  caseDemos,
  type CaseArchitecture,
  type CaseBlockPlace,
  type CaseDemo,
} from '~/data/console-homepage'
import type { CaseSection } from '../data/types'

/** One block of a case page under the hero, in reading order. */
export type CaseBlock
  = { kind: 'section', anchor: string, label: string, section: CaseSection }
    | { kind: 'demo', anchor: string, label: string, demo: CaseDemo }
    | { kind: 'architecture', anchor: string, label: string, architecture: CaseArchitecture }

type CodedBlock = Exclude<CaseBlock, { kind: 'section' }>

/**
 * The Directus sections of a case with its coded blocks (sandbox, architecture)
 * placed among them. A coded block whose target section is missing goes to the
 * end, so renaming or unpublishing a section never removes it from the page.
 */
export function caseBlocks(slug: string, sections: CaseSection[]): CaseBlock[] {
  const coded: Array<{ place: CaseBlockPlace, block: CodedBlock }> = []
  const demo = caseDemos[slug]
  if (demo) coded.push({ place: demo.place, block: { kind: 'demo', anchor: demo.anchor, label: demo.label, demo } })
  const architecture = caseArchitectures[slug]
  if (architecture) {
    coded.push({
      place: architecture.place,
      block: { kind: 'architecture', anchor: architecture.anchor, label: architecture.label, architecture },
    })
  }

  const anchors = new Set(sections.map(section => section.anchor))
  const before = (anchor: string) =>
    coded.filter(item => item.place !== 'first' && item.place.before === anchor).map(item => item.block)

  return [
    ...coded.filter(item => item.place === 'first').map(item => item.block),
    ...sections.flatMap((section): CaseBlock[] => [
      ...before(section.anchor),
      { kind: 'section', anchor: section.anchor, label: section.eyebrow || section.heading, section },
    ]),
    ...coded.filter(item => item.place !== 'first' && !anchors.has(item.place.before)).map(item => item.block),
  ]
}
