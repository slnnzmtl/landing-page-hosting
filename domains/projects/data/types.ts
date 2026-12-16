export type ProjectTrack = 'enterprise' | 'independent' | 'open_source'

export interface ProjectSummary {
  slug: string
  name: string
  shortDescription: string
  role?: string
  track?: ProjectTrack | string
  stackTags: string[]
  href: string
  hrefLabel: string
  hasCaseStudy: boolean
}

/** A case study is a client's unless the CMS role says Daniel founded the product. */
export function projectSummaryCategory(project: Pick<ProjectSummary, 'track' | 'hasCaseStudy' | 'role'>): string {
  if (project.hasCaseStudy) return /\bfounder\b/i.test(project.role || '') ? 'Founder case study' : 'Client case study'
  if (project.track === 'open_source') return 'Open-source platform'
  if (project.track === 'enterprise') return 'Enterprise project'
  return 'Independent project'
}

export function isExternalProjectHref(href: string): boolean {
  return /^https?:\/\//i.test(href)
}
