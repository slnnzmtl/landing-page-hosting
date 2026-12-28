/**
 * Coded blocks that a case page shows around its Directus sections: a hero
 * preview and figures, a sandbox, an architecture diagram, engineering
 * challenges, an evaluation table and a product walkthrough.
 *
 * Static on purpose, like the homepage copy: each claim was checked against the
 * product's code, so it lives in the repo. Records are keyed by case slug.
 */
import type { CaseImage } from '~/domains/cases/data/types'
import {
  concieraArchitecture,
  concieraChallenges,
  concieraDemo,
  concieraEvaluation,
  concieraHero,
  concieraHighlights,
  concieraLiveLink,
  concieraWalkthrough,
} from './conciera-case'

/**
 * Where a coded block sits among a case page's Directus sections: `first` is
 * right under the hero, otherwise before the section with this anchor. A block
 * whose anchor is missing goes to the end, so it never drops off the page.
 */
export type CaseBlockPlace = 'first' | { before: string }

/** What every coded block needs to be placed and listed in the sidebar. */
interface CaseBlockBase {
  anchor: string
  place: CaseBlockPlace
  /** Short name, used as the section label and in the sidebar. */
  label: string
  heading: string
  intro: string
}

/** Live sandbox shown inside a Directus case page. */
export interface CaseDemo extends CaseBlockBase {
  caption: string
}

/** The live product behind a Directus case page: the hero button, the note under the sandbox and a "Related" link. */
export interface CaseLiveLink {
  label: string
  href: string
  /** Shown under the sandbox, before the link. */
  demoNote: string
  /** Link text that ends the note. */
  demoLinkLabel: string
}

/** A figure under a case hero: the number, what it counts, and one supporting detail. */
export interface CaseHighlight {
  value: string
  label: string
  detail?: string
}

/** What a case hero shows besides its Directus copy. */
export interface CaseHeroExtras {
  /** One line on where the product stands. Shown in place of the Role and Stage row. */
  status?: string
  /** Show the looping booking preview beside the text. */
  preview?: boolean
  /** An in-page link shown as the second button, in place of Contact. */
  link?: { label: string, href: string }
}

/** One box of a case's architecture diagram. */
export interface ArchitecturePart {
  id: string
  title: string
  /** Short line shown inside the box. */
  note: string
  /** What the part is responsible for. */
  role: string
  /** How it is built. Mechanisms only, each one present in the product's code. */
  how: string[]
  /** What goes wrong at this part, and what happens then. */
  failures: string[]
}

export interface ArchitectureLayer {
  id: string
  label: string
  /** What passes from this layer to the next one, shown on the connector. */
  handsOver?: string
  parts: ArchitecturePart[]
}

/** A diagram of how a product is put together, shown inside a Directus case page. */
export interface CaseArchitecture extends CaseBlockBase {
  /** The one-line idea behind the diagram, set apart from the intro. */
  statement?: string
  /** The part open when the page loads. */
  initial: string
  layers: ArchitectureLayer[]
  /** What the product is built from, in general terms. */
  stack: string[]
  caption: string
}

/** One engineering problem, told as problem, decision, trade-off and check. */
export interface CaseChallenge {
  title: string
  /** One line shown while the item is closed. */
  summary: string
  problem: string
  decision: string
  tradeoff: string
  verification: string
}

export interface CaseChallenges extends CaseBlockBase {
  items: CaseChallenge[]
}

export interface EvaluationRow {
  label: string
  value: string
  checks: string
}

/** A test layer and the named subsets inside it. Subsets are counted in the layer's total. */
export interface EvaluationLayer extends EvaluationRow {
  subsets: EvaluationRow[]
}

export interface CaseEvaluation extends CaseBlockBase {
  /** When the figures were recorded. */
  asOf: string
  layers: EvaluationLayer[]
  /** One scenario from the conversation set, in plain words. */
  example: {
    summary: string
    setup: string
    patientLine: string
    expected: string
    forbidden: string[]
    release: string
  }
  /** What the figures do not show. */
  limits: string[]
}

export interface CaseWalkthrough extends CaseBlockBase {
  shots: Array<{ title: string, body: string, image: CaseImage }>
}

export const caseDemos: Record<string, CaseDemo> = { conciera: concieraDemo }
export const caseLiveLinks: Record<string, CaseLiveLink> = { conciera: concieraLiveLink }
export const caseHighlights: Record<string, CaseHighlight[]> = { conciera: concieraHighlights }
export const caseHeroes: Record<string, CaseHeroExtras> = { conciera: concieraHero }
export const caseArchitectures: Record<string, CaseArchitecture> = { conciera: concieraArchitecture }
export const caseChallenges: Record<string, CaseChallenges> = { conciera: concieraChallenges }
export const caseEvaluations: Record<string, CaseEvaluation> = { conciera: concieraEvaluation }
export const caseWalkthroughs: Record<string, CaseWalkthrough> = { conciera: concieraWalkthrough }
