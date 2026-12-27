import { CONTACT_PATH } from '../../data/console-homepage'
import type {
  ExperienceOutcome,
  ExperienceRole,
  OutcomeQualifier,
} from '../../data/experience'
import { homepageExperiencePreview } from '../../data/experience'
import type {
  ContactLink,
  HomepageContent,
  HomepageLink,
  PageCopy,
  ProductSpotlight,
  ProductSpotlightImage,
  ProofItem,
} from '../../data/homepage'
import type {
  Product,
  ProductBenefit,
  ProductImage,
  ProductLaunchCta,
  ProductMedia,
} from '../../domains/products/data/types'
import type { ProjectSummary } from '../../domains/projects/data/types'
import type { CaseStudy } from '../../domains/cases/data/types'
import { casePath } from '../../domains/cases/data/types'
import {
  assetUrl,
  publicPathForFile,
  publicPathForImageVariant,
  layoutWebpSources,
  type DirectusClientConfig,
} from './client'
import { mapCases } from './map-cases'
import type {
  CmsApprovedClaim,
  CmsButton,
  CmsExperienceEntry,
  CmsExperiencePageSettings,
  CmsFile,
  CmsHomepageSettings,
  CmsLink,
  CmsM2mButtonRow,
  CmsPortfolioRaw,
  CmsProduct,
  CmsProductsPageSettings,
  CmsProjectsPageSettings,
  CmsProject,
  CmsSiteSettings,
} from './types'

export interface PortfolioContent {
  homepage: HomepageContent
  experience: ExperienceRole[]
  projects: ProjectSummary[]
  products: Product[]
  cases: CaseStudy[]
  experiencePage: CmsExperiencePageSettings
  productSlugs: string[]
  caseSlugs: string[]
}

interface FileCatalog {
  byId: Map<string, CmsFile>
  byTitle: Map<string, CmsFile>
}

function buildFileCatalog(files: CmsFile[] = []): FileCatalog {
  const byId = new Map<string, CmsFile>()
  const byTitle = new Map<string, CmsFile>()
  for (const file of files) {
    byId.set(file.id, file)
    if (file.title) byTitle.set(file.title, file)
  }
  return { byId, byTitle }
}

const EMPTY_CATALOG = buildFileCatalog()

function resolveFileUrl(
  config: Pick<DirectusClientConfig, 'baseUrl'>,
  catalog: FileCatalog,
  fileId?: string | null,
): string | undefined {
  if (!fileId) return undefined
  const file = catalog.byId.get(fileId)
  return file ? publicPathForFile(file) : assetUrl(config, fileId)
}

function rewritePublicPath(
  catalog: FileCatalog,
  path?: string,
): string | undefined {
  if (!path) return undefined
  if (catalog.byTitle.size > 0 && !catalog.byTitle.has(path)) {
    throw new Error(`CMS file missing for public path: ${path}`)
  }
  return path
}

function thumbTitle(title: string, marker: string): string {
  return title.replace(/(\.[a-z0-9]+)$/i, `${marker}$1`)
}

function fileImage(
  config: Pick<DirectusClientConfig, 'baseUrl'>,
  catalog: FileCatalog,
  fileId: string | null | undefined,
  alt: string,
  size: { width: number, height: number },
  thumbMarker?: string,
): ProductImage | undefined {
  if (!fileId) return undefined
  const file = catalog.byId.get(fileId)
  const src = file ? publicPathForFile(file) : assetUrl(config, fileId)
  const thumbWidth = thumbMarker === '-256w' ? 256 : thumbMarker === '-600w' ? 600 : undefined
  const canUseThumb = Boolean(file && thumbWidth && file.width && file.width > thumbWidth)
  const thumb = canUseThumb && file?.title && thumbMarker
    ? catalog.byTitle.get(thumbTitle(file.title, thumbMarker))
    : undefined
  const srcThumb = thumb
    ? publicPathForFile(thumb)
    : canUseThumb && file?.type?.startsWith('image/')
      ? publicPathForImageVariant(src, thumbWidth!)
      : undefined
  const width = file?.width || size.width
  const height = file?.height || size.height
  return {
    src,
    srcThumb,
    alt,
    width,
    height,
  }
}

function productMediaImage(
  catalog: FileCatalog,
  file: CmsFile,
  alt: string,
  caption: string | null | undefined,
): ProductImage {
  const src = publicPathForFile(file)
  const width = file.width || 1280
  const height = file.height || 800
  const variants = layoutWebpSources(src, width)
  return {
    src,
    srcThumb: variants.srcThumb,
    srcset: variants.srcset,
    alt,
    width,
    height,
    caption: caption || undefined,
  }
}

function rewriteGuideImage(
  catalog: FileCatalog,
  image: NonNullable<NonNullable<CmsProduct['guide']>['steps'][number]['image']>,
): ProductImage {
  const src = rewritePublicPath(catalog, image.src) || image.src
  const variants = layoutWebpSources(src, image.width)
  return {
    src,
    srcThumb: rewritePublicPath(catalog, image.srcThumb) || image.srcThumb || variants.srcThumb,
    srcset: variants.srcset,
    alt: image.alt,
    width: image.width,
    height: image.height,
    caption: image.caption,
  }
}

function orderByKeys<T>(
  items: T[],
  keys: string[],
  getKey: (item: T) => string,
): T[] {
  const byKey = new Map(items.map(item => [getKey(item), item]))
  return keys
    .map(key => byKey.get(key))
    .filter((item): item is T => item != null)
}

function contributionTexts(
  contributions: CmsExperienceEntry['contributions'],
): string[] {
  if (!Array.isArray(contributions)) return []
  return contributions.map((item) => {
    if (typeof item === 'string') return item
    return item.text
  }).filter(Boolean)
}

function isPublishedButton(button: CmsButton | null | undefined): button is CmsButton {
  return Boolean(button && button.status === 'published' && button.label && button.href)
}

// Directus still contains links to the former in-page contact section.
function buttonHref(href: string): string {
  return href === '#contact' || href === '/#contact' ? CONTACT_PATH : href
}

function mapButtonLink(button: CmsButton): HomepageLink {
  return { label: button.label, href: buttonHref(button.href) }
}

function mapButtonRows(rows: CmsM2mButtonRow[] | null | undefined): HomepageLink[] {
  return (rows || [])
    .map(row => row.buttons_id)
    .filter(isPublishedButton)
    .map(mapButtonLink)
}

function mapLaunchCtas(rows: CmsM2mButtonRow[] | null | undefined): ProductLaunchCta[] {
  return (rows || [])
    .map(row => row.buttons_id)
    .filter(isPublishedButton)
    .map((button) => {
      const kind: ProductLaunchCta['kind'] = button.type === 'primary' ? 'primary' : 'secondary'
      return {
        label: button.label,
        href: buttonHref(button.href),
        kind,
        ...(button.href_source === 'github_macos_release'
          ? { macosDownload: true }
          : {}),
      }
    })
}

function indexClaimsByRef(claims: CmsApprovedClaim[]): Map<string, CmsApprovedClaim> {
  const byRef = new Map<string, CmsApprovedClaim>()
  for (const claim of claims) {
    if (claim.key) byRef.set(claim.key, claim)
    byRef.set(claim.id, claim)
  }
  return byRef
}

function claimWording(
  claimsByRef: Map<string, CmsApprovedClaim>,
  claimId: string,
): string {
  const claim = claimsByRef.get(claimId)
  if (!claim) throw new Error(`Missing published claim for id/key: ${claimId}`)
  return claim.public_wording
}

function splitProofWording(wording: string): ProofItem {
  const sep = ' — '
  const idx = wording.indexOf(sep)
  if (idx === -1) {
    return { value: wording, label: wording }
  }
  return {
    value: wording.slice(0, idx).trim(),
    label: wording.slice(idx + sep.length).trim(),
  }
}

function isEmailHref(href: string): boolean {
  if (/^mailto:/i.test(href)) return true
  const at = href.indexOf('@')
  return at > 0 && !href.includes('/') && !href.includes(' ') && at === href.lastIndexOf('@')
}

function mapContactLinks(links: CmsLink[] | null | undefined): ContactLink[] {
  if (!links?.length) {
    throw new Error('homepage_settings.contact_links is required')
  }
  return links.map((link, index) => {
    const label = link.label?.trim()
    const hrefRaw = link.href?.trim()
    const title = link.title?.trim()
    if (!label || !hrefRaw || !title) {
      throw new Error(
        `homepage_settings.contact_links[${index}] requires label, href, and title`,
      )
    }
    const href = isEmailHref(hrefRaw) && !/^mailto:/i.test(hrefRaw)
      ? `mailto:${hrefRaw}`
      : hrefRaw
    return { label, href, title }
  })
}

function mapExperienceRoles(
  entries: CmsExperienceEntry[],
  claims: CmsApprovedClaim[],
  config: Pick<DirectusClientConfig, 'baseUrl'>,
  catalog: FileCatalog = EMPTY_CATALOG,
): ExperienceRole[] {
  const claimsByRef = indexClaimsByRef(claims)

  return entries.map((entry) => {
    const outcomes: ExperienceOutcome[] = (entry.outcomes || []).map((o) => {
      const qualifier = o.qualifier as OutcomeQualifier
      return {
        text: claimWording(claimsByRef, o.claim_id),
        qualifier,
      }
    })

    return {
      id: entry.key,
      organization: entry.organization,
      title: entry.title,
      engagementType: entry.engagement_type,
      location: entry.location,
      workMode: entry.work_mode,
      start: entry.start,
      end: entry.end ?? null,
      scope: entry.scope,
      contributions: contributionTexts(entry.contributions),
      outcomes,
      technologies: entry.technologies || [],
      links: entry.links ?? undefined,
      icon: resolveFileUrl(config, catalog, entry.icon),
      iconAlt: entry.icon_alt ?? undefined,
      homepageSummary: entry.homepage_summary ?? undefined,
    }
  })
}

function publicEvidenceLink(project: CmsProject, fallbackLabel: string): { href: string, label: string } | null {
  const link = project.evidence_links?.find((candidate) => {
    const href = candidate.href?.trim()
    return Boolean(href && (/^https?:\/\//i.test(href) || href.startsWith('/')))
  })
  if (!link?.href?.trim()) return null
  return { href: link.href.trim(), label: link.label?.trim() || fallbackLabel }
}

function projectDestination(project: CmsProject, fallbackLabel: string): { href: string, hrefLabel: string } {
  if (project.case_enabled) {
    return { href: casePath(project.slug), hrefLabel: 'View case' }
  }
  const link = publicEvidenceLink(project, fallbackLabel)
  if (!link) {
    throw new Error(`Published project "${project.slug}" requires a public destination`)
  }
  return { href: link.href, hrefLabel: link.label }
}

export function mapProjectSummaries(
  projects: CmsProject[],
  fallbackLabel = 'View project',
): ProjectSummary[] {
  return [...projects]
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .map((project) => {
      if (!project.name?.trim() || !project.short_description?.trim()) {
        throw new Error(`Published project "${project.slug}" requires name and short_description`)
      }
      const destination = projectDestination(project, fallbackLabel)
      return {
        slug: project.slug,
        name: project.name,
        shortDescription: project.short_description,
        role: project.role?.trim() || undefined,
        track: project.track || undefined,
        stackTags: project.stack_tags || [],
        hasCaseStudy: Boolean(project.case_enabled),
        ...destination,
      }
    })
}

function mapFeaturedProjects(
  featuredProjectSlugs: string[],
  projects: ProjectSummary[],
): ProjectSummary[] {
  const ordered = orderByKeys(projects, featuredProjectSlugs, project => project.slug)
  if (ordered.length !== featuredProjectSlugs.length) {
    throw new Error('homepage_settings.featured_projects contains an unpublished or missing project')
  }
  return ordered
}

const HOMEPAGE_PRODUCT_LIMIT = 3

function homepageProductCandidates(
  productSpotlightSlugs: string[],
  products: CmsProduct[],
): CmsProduct[] {
  const bySlug = new Map(products.map(product => [product.slug, product]))
  const prioritized = productSpotlightSlugs
    .map(slug => bySlug.get(slug))
    .filter((product): product is CmsProduct => Boolean(product))
  const prioritizedSlugs = new Set(prioritized.map(product => product.slug))
  const remaining = [...products]
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .filter(product => !prioritizedSlugs.has(product.slug))
  return [...prioritized, ...remaining].slice(0, HOMEPAGE_PRODUCT_LIMIT)
}

function imageForProductSpotlight(
  product: CmsProduct,
  config: Pick<DirectusClientConfig, 'baseUrl'>,
  catalog: FileCatalog,
): ProductSpotlightImage {
  const guideImage = product.guide?.steps?.find(step => step.image)?.image
  if (guideImage) {
    const rewritten = rewriteGuideImage(catalog, guideImage)
    const thumb = rewritten.srcThumb
    return {
      src: thumb || rewritten.src,
      srcThumb: thumb,
      alt: rewritten.alt,
      width: thumb ? 600 : rewritten.width,
      height: thumb
        ? Math.max(1, Math.round(rewritten.height * (600 / rewritten.width)))
        : rewritten.height,
    }
  }

  const media = product.media?.find(item => item.presentation === 'comparison_after')
    || product.media?.find(item => item.presentation === 'hero')
    || product.media?.find(item => item.presentation === 'gallery')
  if (media) {
    if (!media.alt?.trim()) {
      throw new Error(`Product spotlight "${product.slug}" requires image alt text`)
    }
    const image = productMediaImage(
      catalog,
      productMediaFile(media, catalog),
      media.alt,
      media.caption,
    )
    return {
      src: image.src,
      srcThumb: image.srcThumb,
      alt: image.alt,
      width: image.width,
      height: image.height,
    }
  }

  const logo = fileImage(
    config,
    catalog,
    product.logo,
    `${product.name} logo`,
    { width: 512, height: 512 },
    '-256w',
  )
  if (logo) {
    return {
      src: logo.src,
      srcThumb: logo.srcThumb,
      alt: logo.alt,
      width: logo.width,
      height: logo.height,
    }
  }

  throw new Error(`Product spotlight "${product.slug}" requires a usable image`)
}

function mapDetailTemplate(product: CmsProduct): string {
  const library = {
    application: 'Application',
    extension: 'Chrome extension',
  }

  return library[product.detail_template as keyof typeof library] || product.detail_template || ''
}

function mapProductSpotlights(
  productSpotlightSlugs: string[],
  products: CmsProduct[],
  config: Pick<DirectusClientConfig, 'baseUrl'>,
  catalog: FileCatalog = EMPTY_CATALOG,
  spotlightCtaLabel: string,
): ProductSpotlight[] {
  return homepageProductCandidates(productSpotlightSlugs, products).map((product) => {
    return {
      slug: product.slug,
      title: product.name,
      lead: product.launch_lead || product.short_description,
      supportingLine: product.launch_supporting_line || '',
      image: imageForProductSpotlight(product, config, catalog),
      cta: {
        label: spotlightCtaLabel,
        href: `/products/${product.slug}`,
      },
      tags: (product.stack_tags || []).slice(0, 5),
      detail_template: mapDetailTemplate(product),
    }
  })
}

export function homepageFeaturedSlugs(home: CmsHomepageSettings): string[] {
  return (home.featured_projects || [])
    .map(row => row.projects_id?.slug)
    .filter((slug): slug is string => Boolean(slug))
}

export function homepageExperienceKeys(home: CmsHomepageSettings): string[] {
  return (home.experience_preview || [])
    .map(row => row.experience_entries_id?.key)
    .filter((key): key is string => Boolean(key))
}

export function homepageSpotlightSlugs(home: CmsHomepageSettings): string[] {
  return (home.product_spotlights || [])
    .map(row => row.products_id?.slug)
    .filter((slug): slug is string => Boolean(slug))
}

/** Proof claim keys or UUIDs from M2M (key preferred when set). */
export function homepageProofKeys(home: CmsHomepageSettings): string[] {
  return (home.proof_claims || [])
    .map(row => row.approved_claims_id?.key || row.approved_claims_id?.id)
    .filter((key): key is string => Boolean(key))
}

function mapPageCopy(
  projectsPage: CmsProjectsPageSettings,
  productsPage: CmsProductsPageSettings,
  spotlightCta: string,
): PageCopy {
  return {
    projects_index: {
      title: projectsPage.title,
      description: projectsPage.description,
      seo_description: projectsPage.seo_description,
      back_label: projectsPage.back_label,
      back_href: projectsPage.back_href,
      item_cta: projectsPage.item_cta,
    },
    products_index: {
      title: productsPage.title,
      description: productsPage.description,
      seo_description: productsPage.seo_description,
      back_label: productsPage.back_label,
      back_href: productsPage.back_href,
      item_cta: productsPage.item_cta,
      spotlight_cta: spotlightCta,
    },
    product_detail: {
      kicker: productsPage.kicker,
      back_label: productsPage.detail_back_label,
      back_href: productsPage.detail_back_href,
      benefits_heading_with_stack: productsPage.benefits_heading_with_stack,
      benefits_heading_default: productsPage.benefits_heading_default,
      trust_heading: productsPage.trust_heading,
      download_warning_title: productsPage.download_warning_title,
    },
  }
}

function mapHomepageContent(
  site: CmsSiteSettings,
  homepageSettings: CmsHomepageSettings,
  projectsPage: CmsProjectsPageSettings,
  productsPage: CmsProductsPageSettings,
  projects: ProjectSummary[],
  products: CmsProduct[],
  experience: ExperienceRole[],
  claims: CmsApprovedClaim[],
  catalog: FileCatalog = EMPTY_CATALOG,
  config: Pick<DirectusClientConfig, 'baseUrl'> = { baseUrl: '' },
): HomepageContent {
  if (!site.site_name) {
    throw new Error('site_settings.site_name is required')
  }
  if (!homepageSettings.value_proposition?.trim()) {
    throw new Error('homepage_settings.value_proposition is required')
  }
  if (!homepageSettings.contact_heading?.trim()) {
    throw new Error('homepage_settings.contact_heading is required')
  }
  if (!homepageSettings.contact_summary?.trim()) {
    throw new Error('homepage_settings.contact_summary is required')
  }
  if (!homepageSettings.spotlight_cta?.trim()) {
    throw new Error('homepage_settings.spotlight_cta is required')
  }
  if (!isPublishedButton(homepageSettings.experience_preview_cta)) {
    throw new Error('homepage_settings.experience_preview_cta is required')
  }
  if (!isPublishedButton(homepageSettings.featured_projects_cta)) {
    throw new Error('homepage_settings.featured_projects_cta is required')
  }

  const featuredProjectSlugs = homepageFeaturedSlugs(homepageSettings)
  const experiencePreviewIds = homepageExperienceKeys(homepageSettings)
  const productSpotlightSlugs = homepageSpotlightSlugs(homepageSettings)
  const proofClaimKeys = homepageProofKeys(homepageSettings)

  if (!featuredProjectSlugs.length) {
    throw new Error('homepage_settings.featured_projects is required')
  }
  if (!experiencePreviewIds.length) {
    throw new Error('homepage_settings.experience_preview is required')
  }
  if (!proofClaimKeys.length) {
    throw new Error('homepage_settings.proof_claims is required')
  }
  if (!homepageSettings.proof_heading?.trim()) {
    throw new Error('homepage_settings.proof_heading is required')
  }
  if (!homepageSettings.featured_work_heading?.trim()) {
    throw new Error('homepage_settings.featured_work_heading is required')
  }

  const pageCopy = mapPageCopy(projectsPage, productsPage, homepageSettings.spotlight_cta)
  const claimsByRef = indexClaimsByRef(claims)

  const proof: ProofItem[] = proofClaimKeys.map((id) => {
    const claim = claimsByRef.get(id)
    if (!claim) throw new Error(`Missing proof claim: ${id}`)
    return splitProofWording(claim.public_wording)
  })

  const previewItems = homepageExperiencePreview(
    experiencePreviewIds,
    experience,
  )

  if (!site.menu?.length) {
    throw new Error('site_settings.menu is required')
  }
  const navItems = site.menu.map(item => ({
    label: item.label,
    href: buttonHref(item.href),
  }))

  const primaryCtas = mapButtonRows(homepageSettings.primary_ctas)
  const profileLinks = mapButtonRows(homepageSettings.profile_links)
  if (!primaryCtas.length) {
    throw new Error('homepage_settings.primary_ctas is required')
  }

  const contactLinks = mapContactLinks(homepageSettings.contact_links)
  const ogImage = fileImage(
    config,
    catalog,
    site.og_image,
    site.site_name,
    { width: 1200, height: 630 },
  )

  return {
    person: {
      name: site.person_name,
      role: site.person_role,
    },
    valueProposition: homepageSettings.value_proposition,
    credibilityLine: homepageSettings.credibility_line ?? '',
    primaryCtas,
    profileLinks,
    proofHeading: homepageSettings.proof_heading,
    proof,
    featuredWorkHeading: homepageSettings.featured_work_heading,
    featuredWorkIntro: homepageSettings.featured_work_intro,
    featuredProjects: mapFeaturedProjects(featuredProjectSlugs, projects),
    projectsCta: mapButtonLink(homepageSettings.featured_projects_cta),
    experiencePreview: {
      heading: homepageSettings.experience_preview_heading,
      items: previewItems,
      cta: mapButtonLink(homepageSettings.experience_preview_cta),
    },
    products: {
      heading: homepageSettings.products_heading,
      description: homepageSettings.products_description,
      items: mapProductSpotlights(
        productSpotlightSlugs,
        products,
        config,
        catalog,
        pageCopy.products_index.spotlight_cta,
      ),
      totalCount: products.length,
      allProductsCta: {
        label: 'View all products',
        href: '/products',
      },
    },
    navItems,
    contact: {
      heading: homepageSettings.contact_heading,
      summary: homepageSettings.contact_summary,
      links: contactLinks,
    },
    siteName: site.site_name,
    seoTitle: site.seo_title ?? undefined,
    seoDescription: site.seo_description ?? undefined,
    ogImage: ogImage
      ? {
          src: ogImage.src,
          alt: ogImage.alt,
          width: ogImage.width,
          height: ogImage.height,
        }
      : undefined,
    pageCopy,
  }
}

function productMediaFile(
  media: NonNullable<CmsProduct['media']>[number],
  catalog: FileCatalog,
): CmsFile {
  const file = typeof media.file === 'string'
    ? catalog.byId.get(media.file)
    : media.file
  if (!file) {
    throw new Error(`Product media ${media.id} is missing its file metadata`)
  }
  if (!file.width || !file.height) {
    throw new Error(`Product media ${media.id} is missing image dimensions`)
  }
  return file
}

const FULL_WEBP_WIDTH = 1280

function mapProductMedia(
  product: CmsProduct,
  catalog: FileCatalog,
): Map<string, ProductMedia> {
  const media = [...(product.media || [])]
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
  if (!media.length) {
    throw new Error(`Extension product "${product.slug}" requires product media`)
  }
  const presentations = media.map(item => item.presentation)
  for (const role of ['comparison_before', 'comparison_after'] as const) {
    if (presentations.filter(item => item === role).length !== 1) {
      throw new Error(`Extension product "${product.slug}" requires exactly one ${role} image`)
    }
  }
  return new Map(media.map((item) => {
    if (!item.alt?.trim()) {
      throw new Error(`Product media ${item.id} requires alt text`)
    }
    const image = productMediaImage(
      catalog,
      productMediaFile(item, catalog),
      item.alt,
      item.caption,
    )
    // The hero and the comparison are shown large, so they also get a WebP at the original 1280px.
    const srcset = item.presentation !== 'gallery' && image.width === FULL_WEBP_WIDTH && image.srcset
      ? `${image.srcset}, ${publicPathForImageVariant(image.src, FULL_WEBP_WIDTH)} ${FULL_WEBP_WIDTH}w`
      : image.srcset
    return [String(item.id), { ...image, srcset, presentation: item.presentation }]
  }))
}

function mapExtensionBenefits(
  product: CmsProduct,
  mediaById: Map<string, ProductMedia>,
): ProductBenefit[] | undefined {
  return product.benefits?.map(({ title, description, display, tag, media }) => {
    const image = media == null || media === '' ? undefined : mediaById.get(String(media))
    if (!image && (media || display === 'row' || display === 'card')) {
      throw new Error(`Feature "${title}" of "${product.slug}" needs one of the product's media ids, got "${media ?? ''}"`)
    }
    return {
      title,
      description,
      display: display || undefined,
      tag: tag || undefined,
      image,
    }
  })
}

function productPrice(product: CmsProduct): { amount: number, currency: string } {
  const amount = typeof product.price_amount === 'string'
    ? Number(product.price_amount)
    : product.price_amount
  const currency = product.price_currency?.trim().toUpperCase()
  if (amount == null || !Number.isFinite(amount) || amount < 0) {
    throw new Error(`Extension product "${product.slug}" requires a valid price`)
  }
  if (!currency || !/^[A-Z]{3}$/.test(currency)) {
    throw new Error(`Extension product "${product.slug}" requires a valid ISO currency`)
  }
  return { amount, currency }
}

function mapCmsProduct(
  product: CmsProduct,
  config: Pick<DirectusClientConfig, 'baseUrl'>,
  catalog: FileCatalog = EMPTY_CATALOG,
): Product {
  const detailTemplate = product.detail_template || 'application'
  if (detailTemplate !== 'application' && detailTemplate !== 'extension') {
    throw new Error(`Product "${product.slug}" has an unknown detail template`)
  }
  const logo = fileImage(
    config,
    catalog,
    product.logo,
    `${product.name} logo`,
    { width: 512, height: 512 },
    '-256w',
  )
  const guide = product.guide
    ? {
        title: product.guide.title,
        warning: product.guide.warning,
        steps: product.guide.steps.map(step => ({
          title: step.title,
          body: step.body,
          image: step.image
            ? rewriteGuideImage(catalog, step.image)
            : undefined,
        })),
        firstRun: product.guide.firstRun && {
          title: product.guide.firstRun.title,
          intro: product.guide.firstRun.intro,
          warning: product.guide.firstRun.warning,
          versions: product.guide.firstRun.versions,
          versionHint: product.guide.firstRun.version_hint,
          steps: product.guide.firstRun.steps,
          help: product.guide.firstRun.help,
        },
      }
    : undefined
  const launchCtas = mapLaunchCtas(product.launch_ctas)
  const hasLaunch = Boolean(
    product.launch_lead
    || product.launch_supporting_line
    || launchCtas.length
    || product.macos_download_warning
    || product.trust_facts?.length
    || product.trademark,
  )
  const github = product.github_owner && product.github_repo
    ? { owner: product.github_owner, repo: product.github_repo }
    : undefined
  const base = {
    slug: product.slug,
    name: product.name,
    shortDescription: product.short_description,
    description: product.description ?? undefined,
    logo: logo || undefined,
    benefits: product.benefits?.map(({ title, description }) => ({ title, description })),
    guide,
    links: product.evidence_links ?? undefined,
    launch: hasLaunch
      ? {
          lead: product.launch_lead || product.short_description,
          supportingLine: product.launch_supporting_line || '',
          ctas: launchCtas,
          macosDownloadWarning: product.macos_download_warning ?? undefined,
          trustFacts: product.trust_facts || [],
          trademark: product.trademark ?? undefined,
        }
      : undefined,
    github,
    seo: product.seo_title || product.seo_description || product.seo_title_suffix
      ? {
          title: product.seo_title || product.name,
          description: product.seo_description || product.short_description,
          titleSuffix: product.seo_title_suffix ?? undefined,
        }
      : undefined,
    stackTags: product.stack_tags ?? undefined,
  }

  if (detailTemplate === 'extension') {
    if (!product.kicker?.trim() || !product.media_heading?.trim()) {
      throw new Error(`Extension product "${product.slug}" is missing required presentation fields`)
    }
    const price = productPrice(product)
    const mediaById = mapProductMedia(product, catalog)
    const media = [...mediaById.values()]
    const installUrl = launchCtas.find(cta => cta.kind === 'primary')?.href
    return {
      ...base,
      benefits: mapExtensionBenefits(product, mediaById),
      detailTemplate: 'extension',
      kicker: product.kicker,
      price,
      softwareRequirements: product.software_requirements ?? '',
      mediaHeading: product.media_heading,
      mediaIntro: product.media_intro ?? undefined,
      media,
      socialImage: fileImage(
        config,
        catalog,
        product.social_image,
        `${product.name} social image`,
        { width: 1200, height: 630 },
      ) || media.find(item => item.presentation === 'comparison_after') || logo,
      softwareApplication: {
        applicationCategory: 'BrowserApplication',
        operatingSystem: product.software_requirements,
        license: product.license_url ?? undefined,
        priceAmount: price.amount,
        priceCurrency: price.currency,
        installUrl,
        softwareRequirements: product.software_requirements,
      },
    }
  }

  const socialImage = fileImage(
    config,
    catalog,
    product.social_image,
    `${product.name} social image`,
    { width: 1200, height: 630 },
  )
  const softwareApplication
    = product.application_category
      && product.operating_system
      && product.license_url
      ? {
          applicationCategory: product.application_category,
          operatingSystem: product.operating_system,
          license: product.license_url,
        }
      : undefined
  return {
    ...base,
    detailTemplate: 'application',
    socialImage,
    softwareApplication,
  }
}

function mapCmsProducts(
  products: CmsProduct[],
  config: Pick<DirectusClientConfig, 'baseUrl'>,
  catalog: FileCatalog = EMPTY_CATALOG,
): Product[] {
  return [...products]
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .map(product => mapCmsProduct(product, config, catalog))
}

function requirePublished(status: string | undefined, collection: string): void {
  if (status !== 'published') {
    throw new Error(`${collection} not published`)
  }
}

export function mapPortfolio(
  raw: CmsPortfolioRaw,
  config: Pick<DirectusClientConfig, 'baseUrl'>,
): PortfolioContent {
  requirePublished(raw.site.status, 'site_settings')
  requirePublished(raw.homepageSettings.status, 'homepage_settings')
  requirePublished(raw.experiencePage.status, 'experience_page_settings')
  requirePublished(raw.projectsPage.status, 'projects_page_settings')
  requirePublished(raw.productsPage.status, 'products_page_settings')
  const catalog = buildFileCatalog(raw.files)
  const experience = mapExperienceRoles(raw.experience, raw.claims, config, catalog)
  const projects = mapProjectSummaries(raw.projects, raw.projectsPage.item_cta)
  const homepage = mapHomepageContent(
    raw.site,
    raw.homepageSettings,
    raw.projectsPage,
    raw.productsPage,
    projects,
    raw.products,
    experience,
    raw.claims,
    catalog,
    config,
  )
  const products = mapCmsProducts(raw.products, config, catalog)
  const cases = mapCases(raw.projects, config, catalog)

  return {
    homepage,
    experience,
    projects,
    products,
    cases,
    experiencePage: raw.experiencePage,
    productSlugs: products.map(p => p.slug),
    caseSlugs: cases.map(c => c.slug),
  }
}
