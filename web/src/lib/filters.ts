import { abstractOf, venueTag, type Paper } from './data'

export type SortKey = 'list' | 'new' | 'old' | 'title' | 'venue'

export interface FilterOptions {
  q: string
  sort: SortKey
  onlyCode: boolean
  onlyZh: boolean
}

// Version suffixes ("2405.12345v2") are ignored so one paper sorts by base id.
const arxivKey = (p: Paper) => (p.arxivId ?? '').replace(/v\d+$/, '')

export function applyFilters(papers: Paper[], opts: FilterOptions): Paper[] {
  const terms = opts.q
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 0)

  let out = papers
  if (opts.onlyCode) out = out.filter((p) => Boolean(p.codeUrl))
  if (opts.onlyZh) out = out.filter((p) => Boolean(abstractOf(p)?.chinese))

  if (terms.length) {
    out = out.filter((p) => {
      const hay = `${p.title} ${p.authors.join(' ')} ${p.affiliations.join(' ')} ${p.arxivId ?? ''} ${p.note}`.toLowerCase()
      return terms.every((t) => hay.includes(t))
    })
  }

  switch (opts.sort) {
    case 'new':
      return [...out].sort((a, b) => arxivKey(b).localeCompare(arxivKey(a)))
    case 'old':
      return [...out].sort((a, b) => arxivKey(a).localeCompare(arxivKey(b)))
    case 'title':
      return [...out].sort((a, b) => a.title.localeCompare(b.title))
    case 'venue':
      return [...out].sort((a, b) => (venueTag(a.note) ?? 'zzz').localeCompare(venueTag(b.note) ?? 'zzz'))
    default:
      return out
  }
}
