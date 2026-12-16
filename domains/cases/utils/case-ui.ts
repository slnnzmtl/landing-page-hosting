/** Shared layout/typography class tokens for case study pages. */
import { consoleUi } from '~/utils/console-ui'

/** Readable prose column (~65–72ch). */
export const caseReadingWidth = 'max-w-[70ch]'

/** Narrative / body copy. */
export const caseBodyText = 'm-0 text-pretty break-words text-console-soft'

export const caseLeadText = 'max-w-[38em] space-y-4 text-console-soft md:text-lg'

/** Card, legend, timeline, and evidence supporting copy. */
export const caseCardText = consoleUi.small

/** Image captions only. */
export const caseCaptionText = 'text-[15px] leading-6 text-console-muted'

export const caseEyebrow = consoleUi.label

export const caseCard = consoleUi.card

export const caseCardCompact = consoleUi.card

export const casePrimaryCta = consoleUi.primaryBtn

export const caseSecondaryCta = consoleUi.ghostBtn

export const caseStackTag = consoleUi.tag
