import { allPapers, absOnly, abstractOf, type Paper } from './data'

const absOnlyPaper = (a: { id: string; t: string }): Paper => ({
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
})

export interface Hit {
  paper: Paper
  score: number
}

const norm = (s: string) => s.toLowerCase().normalize('NFKC')

// Simple ranked substring search; the corpus is ~3k rows so this is instant.
export function searchPapers(query: string, source: Paper[] = allPapers, limit = 30): Hit[] {
  const q = norm(query.trim())
  if (q.length < 1) return []
  const terms = q.split(/\s+/).filter(Boolean)
  const hits: Hit[] = []
  const pool = source === allPapers ? [...allPapers, ...absOnly.map(absOnlyPaper)] : source
  for (const p of pool) {
    const title = norm(p.title)
    const authors = norm(p.authors.join(' '))
    const aff = norm(p.affiliations.join(' '))
    const id = p.arxivId ?? ''
    let score = 0
    let ok = true
    for (const t of terms) {
      let s = 0
      if (title.startsWith(t)) s += 60
      else if (title.includes(t)) s += 40
      if (id.includes(t)) s += 35
      if (authors.includes(t)) s += 15
      if (aff.includes(t)) s += 6
      if (p.note && norm(p.note).includes(t)) s += 4
      if (p.absOnly) {
        // abstracts are only scanned for abs-only pages (full corpus scan would be slow)
        const abs = abstractOf(p)
        if (abs && (norm(abs.chinese).includes(t) || norm(abs.english).includes(t))) s += 8
      }
      if (!s) {
        ok = false
        break
      }
      score += s
    }
    if (ok) hits.push({ paper: p, score })
  }
  return hits.sort((a, b) => b.score - a.score || (b.paper.arxivId ?? '').localeCompare(a.paper.arxivId ?? '')).slice(0, limit)
}
