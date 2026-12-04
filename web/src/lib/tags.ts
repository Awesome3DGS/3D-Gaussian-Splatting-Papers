import { abstractOf, absIndex, archive as archiveDocs, allPapers, surveys, venues, venueTag, type Paper } from './data'

/**
 * Tags are saved filters over the one paper list. Selecting several tags inside
 * a group widens the result (OR); selecting tags across groups narrows it (AND).
 * "CVPR" + "2025" therefore means CVPR papers from the 2025 documents.
 */
export type TagGroup = 'year' | 'venue' | 'archive'

export interface Tag {
  id: string
  label: string
  count: number
  group: TagGroup
  note?: string
}

export const yearTags: Tag[] = [...new Set(venues.map((v) => v.year))]
  .sort((a, b) => b - a)
  .map((year) => ({
    id: `year-${year}`,
    label: String(year),
    count: venues.filter((v) => v.year === year).reduce((s, v) => s + v.count, 0),
    group: 'year' as const,
  }))

// Ordered by how often the tag appears in the data, so common venues come first.
export const venueTags: Tag[] = (() => {
  const seen = new Map<string, number>()
  for (const v of venues) {
    for (const p of v.papers) {
      const t = venueTag(p.note)
      if (!t) continue
      const name = t.replace(/\s+\d{4}.*$/, '')
      seen.set(name, (seen.get(name) ?? 0) + 1)
    }
  }
  return [...seen.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, n]) => ({ id: `venue-${name.toLowerCase()}`, label: name, count: n, group: 'venue' as const }))
})()

export const archiveTags: Tag[] = [
  ...surveys.map((s) => ({
    id: 'archive-survey',
    label: 'Survey Papers',
    count: s.count,
    group: 'archive' as const,
    note: s.title,
  })),
  ...archiveDocs.map((a) => ({
    id: `archive-${a.slug}`,
    label: a.label,
    count: a.count,
    group: 'archive' as const,
    note: a.title,
  })),
]

export const allTags: Tag[] = [...yearTags, ...venueTags, ...archiveTags]
const tagById = new Map(allTags.map((t) => [t.id, t]))

export function tagOf(id: string): Tag | undefined {
  return tagById.get(id)
}

const byLower = (s: string) => s.toLowerCase()

/** Year of a paper: its venue document, its archive snapshot, or its arXiv id. */
function paperYear(paper: Paper): string | null {
  const doc = paper.source.match(/^(\d{4})\//) ?? paper.source.match(/^archive\/(\d{4})\d{2}\.md$/)
  if (doc) return doc[1]
  return paper.arxivId ? `20${paper.arxivId.slice(0, 2)}` : null
}

function matches(paper: Paper, tagId: string): boolean {
  if (tagId.startsWith('year-')) {
    // Archive snapshots are "before YYYY/MM/DD"; a snapshot belongs to that year too,
    // so "2025" + a 2025/04/01 archive can intersect instead of always being empty.
    return paperYear(paper) === tagId.slice(5)
  }
  if (tagId.startsWith('venue-')) {
    const name = tagId.slice(6)
    const t = venueTag(paper.note)
    if (t) return byLower(t.replace(/\s+\d{4}.*$/, '')) === name
    // Papers filed under a venue document without a note still belong to that venue.
    const doc = paper.source.match(/^\d{4}\/(.+)\.md$/)
    return doc ? byLower(doc[1].replace(/^accepted$/, '')) === name : false
  }
  if (tagId.startsWith('archive-')) {
    const slug = tagId.slice(8)
    if (slug === 'survey') return paper.source === 'Survey.md'
    const doc = archiveDocs.find((a) => a.slug === slug)
    // Snapshot documents overlap with each other; membership is by arXiv id, not by file.
    return doc ? doc.papers.some((p) => p.id === paper.id) : false
  }
  return true
}

/** Every selected group must have at least one tag the paper satisfies. */
export function matchesSelection(paper: Paper, active: string[]): boolean {
  if (!active.length) return true
  const groups = new Set(active.map((id) => tagOf(id)?.group))
  for (const group of groups) {
    const ids = active.filter((id) => tagOf(id)?.group === group)
    if (!ids.some((id) => matches(paper, id))) return false
  }
  return true
}

// Everything the repository knows: venue documents, the pool, archive snapshots
// and abstracts that no document lists. De-duplicated by arXiv id.
const universe: Paper[] = (() => {
  const known = new Set(allPapers.map((p) => p.id))
  const extras: Paper[] = absIndex
    .filter((a) => !known.has(a.id))
    .map((a) => ({
      id: a.id,
      index: 0,
      title: a.t,
      authors: [],
      affiliations: [],
      note: '',
      arxivId: a.id,
      arxivUrl: `https://arxiv.org/abs/${a.id}`,
      codeUrl: null,
      source: 'abs',
      absOnly: true,
    }))
  return [...allPapers, ...extras]
})()

/** The list as shown by default: no tag selected means no filter at all. */
export function papersForSelection(selected: string[]): Paper[] {
  return selected.length ? universe.filter((p) => matchesSelection(p, selected)) : universe
}

/** How many papers a tag would yield if it were toggled on top of the selection. */
export function countFor(tagId: string, selected: string[]): number {
  const group = tagOf(tagId)?.group
  const kept = selected.filter((id) => tagOf(id)?.group !== group)
  if (selected.includes(tagId)) return papersForSelection(kept).length
  return papersForSelection([...kept, tagId]).length
}

export function hasAbstract(p: Paper) {
  return Boolean(abstractOf(p)?.chinese)
}
