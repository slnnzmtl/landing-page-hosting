import {
  caseArchitectures,
  caseChallenges,
  caseDemos,
  caseEvaluations,
  caseWalkthroughs,
  type CaseArchitecture,
  type CaseBlockPlace,
  type CaseChallenges,
  type CaseDemo,
  type CaseEvaluation,
  type CaseWalkthrough,
} from '~/data/case-extras'
import type { CaseSection } from '../data/types'

/** One block of a case page under the hero, in reading order. */
export type CaseBlock
  = { kind: 'section', anchor: string, label: string, section: CaseSection }
    | { kind: 'demo', anchor: string, label: string, demo: CaseDemo }
    | { kind: 'walkthrough', anchor: string, label: string, walkthrough: CaseWalkthrough }
    | { kind: 'architecture', anchor: string, label: string, architecture: CaseArchitecture }
    | { kind: 'challenges', anchor: string, label: string, challenges: CaseChallenges }
    | { kind: 'evaluation', anchor: string, label: string, evaluation: CaseEvaluation }

type CodedBlock = Exclude<CaseBlock, { kind: 'section' }>

/** A case's coded blocks, in the order they read when several share one place. */
function codedBlocks(slug: string): Array<{ place: CaseBlockPlace, block: CodedBlock }> {
  const coded: Array<{ place: CaseBlockPlace, block: CodedBlock }> = []
  const demo = caseDemos[slug]
  if (demo) coded.push({ place: demo.place, block: { kind: 'demo', anchor: demo.anchor, label: demo.label, demo } })
  const walkthrough = caseWalkthroughs[slug]
  if (walkthrough?.shots.length) {
    coded.push({ place: walkthrough.place, block: { kind: 'walkthrough', anchor: walkthrough.anchor, label: walkthrough.label, walkthrough } })
  }
  const architecture = caseArchitectures[slug]
  if (architecture) {
    coded.push({ place: architecture.place, block: { kind: 'architecture', anchor: architecture.anchor, label: architecture.label, architecture } })
  }
  const challenges = caseChallenges[slug]
  if (challenges) {
    coded.push({ place: challenges.place, block: { kind: 'challenges', anchor: challenges.anchor, label: challenges.label, challenges } })
  }
  const evaluation = caseEvaluations[slug]
  if (evaluation) {
    coded.push({ place: evaluation.place, block: { kind: 'evaluation', anchor: evaluation.anchor, label: evaluation.label, evaluation } })
  }
  return coded
}

/**
 * The Directus sections of a case with its coded blocks (sandbox, walkthrough,
 * architecture, challenges, evaluation) placed among them. A coded block whose
 * target section is missing goes to the end, so renaming or unpublishing a
 * section never removes it from the page.
 */
export function caseBlocks(slug: string, sections: CaseSection[]): CaseBlock[] {
  const coded = codedBlocks(slug)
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
