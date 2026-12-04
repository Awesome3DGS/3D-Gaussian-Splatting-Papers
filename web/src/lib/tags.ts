import { abstractOf, archive, pool, surveys, venues, venueTag, type Paper } from './data'

/** A tag is a saved filter over the single paper list. Nothing is pre-cut. */
export interface Tag {
  id: string
  label: string
  count: number
  /** extra context shown when the tag is selected */
  note?: string
}

export const poolTag: Tag = { id: 'pool', label: '条目池', count: pool.papers.length, note: 'README 底部尚未归档的最新收录' }
export const allTag: Tag = { id: 'all', label: '全部论文', count: 0 }

export const yearTags: Tag[] = [...new Set(venues.map((v) => v.year))]
  .sort((a, b) => b - a)
  .map((year) => ({
    id: `year-${year}`,
    label: String(year),
    count: venues.filter((v) => v.year === year).reduce((s, v) => s + v.count, 0),
  }))

// Ordered by how much the tag is used in the data, so the common venues come first.
export const venueTags: Tag[] = (() => {
  const seen = new Map<string, number>()
  for (const v of venues) {
    for (const p of v.papers) {
      const t = venueTag(p.note)
      if (t) seen.set(t, (seen.get(t) ?? 0) + 1)
    }
  }
  const main = new Map<string, number>()
  for (const [t, n] of seen) {
    const name = t.replace(/\s+\d{4}.*$/, '')
    main.set(name, (main.get(name) ?? 0) + n)
  }
  return [...main.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, n]) => ({ id: `venue-${name.toLowerCase()}`, label: name, count: n }))
})()

export const archiveTags: Tag[] = [
  ...surveys.map((s) => ({ id: 'archive-survey', label: 'Survey Papers', count: s.count, note: s.title })),
  ...archive.map((a) => ({ id: `archive-${a.slug}`, label: a.label, count: a.count, note: a.title })),
]

export function matchesTag(paper: Paper, tagId: string): boolean {
  if (tagId === 'all') return true
  if (tagId === 'pool') return paper.source === 'README.md'
  if (tagId.startsWith('year-')) {
    const year = tagId.slice(5)
    return (
      paper.source.startsWith(`${year}/`) ||
      (paper.source === 'README.md' && Boolean(paper.arxivId?.startsWith(year.slice(2))))
    )
  }
  if (tagId.startsWith('venue-')) {
    const name = tagId.slice(6)
    const t = venueTag(paper.note)?.toLowerCase() ?? ''
    return t === name || t.startsWith(`${name} `) || t.replace(/\s+/g, ' ') === name
  }
  if (tagId.startsWith('archive-')) {
    const slug = tagId.slice(8)
    return paper.source === 'Survey.md' ? slug === 'survey' : paper.source === `archive/${slug}.md`
  }
  return true
}

/** Papers for the selected tags, newest arXiv id first (the archive default). */
export function papersForTag(tagId: string): Paper[] {
  if (tagId === 'all') {
    // Every venue document, plus the current pool that is not filed yet.
    const list: Paper[] = [...pool.papers, ...venues.flatMap((v) => v.papers)]
    return dedupe(list)
  }
  if (tagId === 'pool') return pool.papers
  if (tagId.startsWith('year-')) {
    const year = tagId.slice(5)
    return dedupe(venues.filter((v) => v.year === Number(year)).flatMap((v) => v.papers))
  }
  if (tagId.startsWith('venue-')) {
    return dedupe(venues.flatMap((v) => v.papers).filter((p) => matchesTag(p, tagId)))
  }
  if (tagId.startsWith('archive-')) {
    const slug = tagId.slice(8)
    const doc =
      slug === 'survey' ? surveys[0] : archive.find((a) => a.slug === slug)
    return doc?.papers ?? []
  }
  return []
}

function dedupe(list: Paper[]): Paper[] {
  const seen = new Set<string>()
  const out: Paper[] = []
  for (const p of list) {
    if (seen.has(p.id)) continue
    seen.add(p.id)
    out.push(p)
  }
  return out
}

export function hasAbstract(p: Paper) {
  return Boolean(abstractOf(p)?.chinese)
}
