import {
  directusGet,
  publicPathForFile,
  publicPathForImageVariant,
  resolveDirectusConfig,
  type DirectusClientConfig,
} from './client'
import {
  BUILD_CLAIM_FIELDS,
  EXPERIENCE_FIELDS,
  EXPERIENCE_PAGE_FIELDS,
  FILE_FIELDS,
  HOMEPAGE_SETTINGS_FIELDS,
  PRODUCT_FIELDS,
  PROJECTS_PAGE_FIELDS,
  PRODUCTS_PAGE_FIELDS,
  PROJECT_FIELDS,
  SITE_FIELDS,
} from './fields'
import {
  homepageProofKeys,
  mapPortfolio,
  type PortfolioContent,
} from './map'
import type {
  CmsApprovedClaim,
  CmsExperienceEntry,
  CmsExperiencePageSettings,
  CmsHomepageSettings,
  CmsPortfolioRaw,
  CmsProduct,
  CmsProductsPageSettings,
  CmsProjectsPageSettings,
  CmsProject,
  CmsSiteSettings,
  CmsFile,
} from './types'

let portfolioPromise: Promise<PortfolioContent> | null = null

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function csv(values: string[]): string {
  return values.map(encodeURIComponent).join(',')
}

/** Outcomes/proof may store a stable `key` or a UUID `id`. Never put keys on uuid `id`. */
export function approvedClaimsQuery(refs: string[]): string | null {
  const unique = [...new Set(refs.filter(Boolean))]
  if (!unique.length) return null
  const ids = unique.filter(ref => UUID_RE.test(ref))
  const keys = unique.filter(ref => !UUID_RE.test(ref))
  const clauses: string[] = ['filter[status][_eq]=published']
  if (keys.length && ids.length) {
    clauses.push(`filter[_or][0][key][_in]=${csv(keys)}`)
    clauses.push(`filter[_or][1][id][_in]=${csv(ids)}`)
  }
  else if (keys.length) {
    clauses.push(`filter[key][_in]=${csv(keys)}`)
  }
  else {
    clauses.push(`filter[id][_in]=${csv(ids)}`)
  }
  return `/items/approved_claims?${clauses.join('&')}&fields=${BUILD_CLAIM_FIELDS}&limit=-1`
}

async function fetchPortfolioRaw(
  config: DirectusClientConfig,
): Promise<CmsPortfolioRaw> {
  const [
    site,
    homepageSettings,
    experiencePage,
    productsPage,
    projectsPage,
    experience,
    projects,
    products,
    files,
  ] = await Promise.all([
    directusGet<CmsSiteSettings>(
      config,
      `/items/site_settings?fields=${SITE_FIELDS}`,
    ),
    directusGet<CmsHomepageSettings>(
      config,
      `/items/homepage_settings?fields=${HOMEPAGE_SETTINGS_FIELDS}`,
    ),
    directusGet<CmsExperiencePageSettings>(
      config,
      `/items/experience_page_settings?fields=${EXPERIENCE_PAGE_FIELDS}`,
    ),
    directusGet<CmsProductsPageSettings>(
      config,
      `/items/products_page_settings?fields=${PRODUCTS_PAGE_FIELDS}`,
    ),
    directusGet<CmsProjectsPageSettings>(
      config,
      `/items/projects_page_settings?fields=${PROJECTS_PAGE_FIELDS}`,
    ),
    directusGet<CmsExperienceEntry[]>(
      config,
      `/items/experience_entries`
      + `?filter[status][_eq]=published`
      + `&fields=${EXPERIENCE_FIELDS}`
      + `&sort=sort`
      + `&limit=-1`,
    ),
    directusGet<CmsProject[]>(
      config,
      `/items/projects`
      + `?filter[status][_eq]=published`
      + `&fields=${PROJECT_FIELDS}`
      + `&sort=sort`
      + `&limit=-1`,
    ),
    directusGet<CmsProduct[]>(
      config,
      `/items/products`
      + `?filter[status][_eq]=published`
      + `&fields=${PRODUCT_FIELDS}`
      + `&sort=sort`
      + `&limit=-1`,
    ),
    directusGet<CmsFile[]>(
      config,
      `/files?fields=${FILE_FIELDS}&limit=-1`,
    ),
  ])

  const outcomeClaimKeys = experience.flatMap(entry =>
    (entry.outcomes || []).map(o => o.claim_id).filter(Boolean),
  )
  const claimsPath = approvedClaimsQuery([
    ...outcomeClaimKeys,
    ...homepageProofKeys(homepageSettings),
  ])
  const claims = claimsPath
    ? await directusGet<CmsApprovedClaim[]>(config, claimsPath)
    : []

  await materializeCmsFiles(config, files)

  return {
    site,
    homepageSettings,
    experiencePage,
    productsPage,
    projectsPage,
    experience,
    projects,
    products,
    claims,
    files,
  }
}

/** Committed files in public/ — never overwrite from Directus titles. */
const COMMITTED_PUBLIC_FILES = new Set(['u.js', 'apple-touch-icon.png'])

/**
 * Write Directus files into `public/` so Vite/Nuxt serve them in dev and generate.
 * Extra `nitro.publicAssets` dirs are not served by the Vite dev server.
 */
async function materializeCmsFiles(
  config: DirectusClientConfig,
  files: CmsFile[],
): Promise<void> {
  const fs = process.getBuiltinModule('node:fs') as typeof import('node:fs')
  const fsp = process.getBuiltinModule('node:fs/promises') as typeof import('node:fs/promises')
  const path = process.getBuiltinModule('node:path') as typeof import('node:path')
  const root = path.join(process.cwd(), 'public')

  async function materialize(file: CmsFile, pub: string, query = ''): Promise<void> {
    if (COMMITTED_PUBLIC_FILES.has(path.basename(pub))) return
    const dest = path.join(root, pub.replace(/^\//, ''))
    if (fs.existsSync(dest)) return
    await fsp.mkdir(path.dirname(dest), { recursive: true })
    const res = await fetch(config.baseUrl + '/assets/' + file.id + query, {
      headers: { Authorization: 'Bearer ' + config.token },
    })
    if (!res.ok) {
      const body = await res.text()
      throw new Error(`Directus ${res.status} /assets/${file.id} (${pub}): ${body}`)
    }
    await fsp.writeFile(dest, Buffer.from(await res.arrayBuffer()))
  }

  for (const file of files) {
    const pub = publicPathForFile(file)
    await materialize(file, pub)
    const isImage = file.type?.startsWith('image/')
      || /\.(?:avif|gif|jpe?g|png|webp)$/i.test(file.filename_download)
    if (!isImage || !file.width || /-\d+w\.[a-z0-9]+$/i.test(pub)) continue
    const widths = [256, 600, 640, 960, 1280].filter(width => width <= file.width!)
    await Promise.all(widths.map(width => materialize(
      file,
      publicPathForImageVariant(pub, width),
      '?width=' + width + '&format=webp',
    )))
  }
}

export async function loadPortfolio(
  config?: DirectusClientConfig,
): Promise<PortfolioContent> {
  if (!portfolioPromise) {
    portfolioPromise = (async () => {
      const resolved = config || resolveDirectusConfig()
      const raw = await fetchPortfolioRaw(resolved)
      return mapPortfolio(raw, resolved)
    })()
  }
  return portfolioPromise
}

/** Clear memoization (tests / verify script). */
export function resetPortfolioCache(): void {
  portfolioPromise = null
}

export async function fetchProductSlugs(
  config?: DirectusClientConfig,
): Promise<string[]> {
  const resolved = config || resolveDirectusConfig()
  const products = await directusGet<Array<{ slug: string }>>(
    resolved,
    `/items/products`
    + `?filter[status][_eq]=published`
    + `&fields=slug`
    + `&sort=sort`
    + `&limit=-1`,
  )
  return products.map(p => p.slug)
}

export async function fetchCaseSlugs(
  config?: DirectusClientConfig,
): Promise<string[]> {
  const resolved = config || resolveDirectusConfig()
  const projects = await directusGet<Array<{ slug: string }>>(
    resolved,
    `/items/projects`
    + `?filter[status][_eq]=published`
    + `&filter[case_enabled][_eq]=true`
    + `&fields=slug`
    + `&sort=sort`
    + `&limit=-1`,
  )
  return projects.map(p => p.slug)
}
