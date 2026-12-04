// Data loading. JSON is generated at build time by scripts/build-data.mjs and
// imported statically so the site works as a plain static bundle.
import venuesJson from '../data/venues.json'
import archiveJson from '../data/archive.json'
import poolJson from '../data/pool.json'
import indexJson from '../data/index.json'
import changelogJson from '../data/changelog.json'
import filesJson from '../data/files.json'
import abstractsJson from '../data/abstracts.json'
import absIndexJson from '../data/abs-index.json'

export interface Paper {
  id: string
  index: number
  title: string
  authors: string[]
  affiliations: string[]
  note: string
  arxivId: string | null
  arxivUrl: string | null
  codeUrl: string | null
  source: string
  /** true for papers that exist only as an abs page (not listed in any document) */
  absOnly?: boolean
}

export interface Abstract {
  english: string
  chinese: string
}

// Stored separately so duplicated entries across documents stay small.
const abstracts = abstractsJson as Record<string, Abstract | null>

export interface Venue {
  year: number
  venue: string
  label: string
  title: string
  count: number
  declaredCount: number
  papers: Paper[]
}

export interface ArchiveFile {
  slug: string
  kind: 'archive' | 'survey'
  label: string
  title: string
  count: number
  declaredCount: number
  papers: Paper[]
}

export interface IndexGroup {
  kind: 'venue' | 'archive'
  year: number | null
  label?: string
  href?: string
  count?: number
  items?: { label: string; href: string; count: number }[]
}

export interface MdFile {
  slug: string
  title: string
  path: string
  kind: 'readme' | 'survey' | 'archive' | 'venue' | 'changelog'
}

export interface ChangelogEntry {
  date: string
  items: { type: 'add' | 'archive'; title?: string; text?: string }[]
}

export const venues = venuesJson as Venue[]
export const archiveFiles = archiveJson as ArchiveFile[]
export const pool = poolJson as { title: string; papers: Paper[] }
export interface SiteStats {
  venues: number
  pool: number
  survey: number
  archive: number
  abs: number
}
export const index = indexJson as { groups: IndexGroup[]; stats: SiteStats; generatedAt: string }
export const changelog = changelogJson as ChangelogEntry[]
export const mdFiles = filesJson as MdFile[]

export const surveys = archiveFiles.filter((a) => a.kind === 'survey')
export const archive = archiveFiles.filter((a) => a.kind === 'archive')

// Every paper across every document, de-duplicated by arXiv id.
function dedupe(list: Paper[]): Paper[] {
  const seen = new Map<string, Paper>()
  for (const p of list) {
    const k = p.arxivId ?? `${p.source}#${p.index}`
    if (!seen.has(k)) seen.set(k, p)
  }
  return [...seen.values()]
}

// A paper entry is stored once per document it appears in, so drop duplicated
// abstracts: the same arXiv id is rendered identically everywhere.
export const allPapers: Paper[] = dedupe([
  ...pool.papers,
  ...venues.flatMap((v) => v.papers),
  ...archiveFiles.flatMap((a) => a.papers),
])

export const papersById = new Map(allPapers.map((p) => [p.id, p]))

export function abstractOf(p: Paper): Abstract | null {
  return abstracts[p.arxivId ?? `${p.source}#${p.index}`] ?? null
}

// Every abs/*.md page, including papers that no document lists.
export const absIndex = absIndexJson as { id: string; t: string }[]

const knownIds = new Set(allPapers.map((p) => p.id))

// abs-only pages, exposed as minimal papers so search / detail pages can open them.
export function paperById(id: string): Paper | undefined {
  const direct = papersById.get(id)
  if (direct) return direct
  const hit = absIndex.find((a) => a.id === id)
  if (!hit) return undefined
  return {
    id: hit.id,
    index: 0,
    title: hit.t,
    authors: [],
    affiliations: [],
    note: '',
    arxivId: hit.id,
    arxivUrl: `https://arxiv.org/abs/${hit.id}`,
    codeUrl: null,
    source: 'abs',
    absOnly: true,
  }
}

/** abs entries that no venue / archive / pool document lists yet. */
export const absOnly = absIndex.filter((a) => !knownIds.has(a.id))

// Ordered venue docs for the sidebar: year desc, then README order.
export const venueIndex = index.groups.filter((g) => g.kind === 'venue') as (IndexGroup & {
  year: number
  items: { label: string; href: string; count: number }[]
})[]

export function venueSlug(year: number, venue: string) {
  return `${year}-${venue}`
}

export function findVenue(slug: string) {
  return venues.find((v) => venueSlug(v.year, v.venue) === slug)
}

export function findArchive(slug: string) {
  return archiveFiles.find((a) => (a.kind === 'survey' ? 'survey' : a.slug) === slug)
}

// "🏆 Accepted to CVPR 2024 Workshop on 3DMV" -> "CVPR 2024"
// "🏆 CVPR 2024 Best Student Paper" -> "CVPR 2024"
const VENUE_ALIASES = [
  'SIGGRAPH Asia',
  'ACM MM',
  'ACMMM',
  'CVPR',
  'ICCV',
  'ECCV',
  'SIGGRAPH',
  'ICLR',
  'ICML',
  'NeurIPS',
  'NIPS',
  'AAAI',
  'BMVC',
  'MICCAI',
  'CoRL',
  'IROS',
  'ICRA',
  '3DV',
  'WACV',
  'TPAMI',
  'TVCG',
  'ICIP',
  'ICME',
  'ICASSP',
  'Eurographics',
]
const venuePattern = new RegExp(`(${VENUE_ALIASES.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s*')).join('|')})\\s*(\\d{4}[A-Z]?)`, 'i')

export function venueTag(note: string): string | null {
  const m = note.match(venuePattern)
  if (!m) return null
  return `${m[1].toUpperCase().replace(/\s+/g, ' ')} ${m[2]}`
}

export const stats = {
  ...index.stats,
  unique: allPapers.length,
  absOnly: absOnly.length,
  changelogEntries: changelog.length,
  mdFiles: mdFiles.length,
}
