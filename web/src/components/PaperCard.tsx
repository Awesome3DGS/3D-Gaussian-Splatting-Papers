import { Link } from 'react-router-dom'
import { abstractOf, venueTag, type Paper } from '../lib/data'

function Highlight({ text, q }: { text: string; q: string }) {
  const query = q.trim()
  if (!query) return <>{text}</>
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-amber-100 px-0.5 text-inherit">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  )
}

export function PaperCard({ paper, query = '', compact = false }: { paper: Paper; query?: string; compact?: boolean }) {
  const tag = venueTag(paper.note)
  const hasZh = Boolean(abstractOf(paper)?.chinese)
  return (
    <Link
      to={`/paper/${encodeURIComponent(paper.id)}`}
      className="group block rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300 hover:shadow-sm"
    >
      <div className="flex items-start gap-2">
        <span className="mt-0.5 shrink-0 font-mono text-[11px] text-zinc-400">#{paper.index}</span>
        <h3 className="text-[15px] font-semibold leading-snug text-zinc-900 group-hover:text-indigo-700">
          <Highlight text={paper.title} q={query} />
        </h3>
      </div>
      {!compact && (
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-500">
          {paper.authors.slice(0, 6).join(', ')}
          {paper.authors.length > 6 ? ' et al.' : ''}
          {paper.affiliations.length > 0 && <span className="text-zinc-400"> · {paper.affiliations[0]}</span>}
        </p>
      )}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
        {paper.arxivId && (
          <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-zinc-600">
            arXiv:{<Highlight text={paper.arxivId} q={query} />}
          </span>
        )}
        {tag && <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-indigo-700">{tag}</span>}
        {hasZh && <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-emerald-700">中英摘要</span>}
        {paper.codeUrl && <span className="rounded-md bg-zinc-900 px-1.5 py-0.5 text-white">Code</span>}
      </div>
    </Link>
  )
}

export function PaperGrid({ papers, query }: { papers: Paper[]; query?: string }) {
  if (!papers.length)
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500">
        没有匹配的论文。
      </div>
    )
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">
      {papers.map((p) => (
        <PaperCard key={p.id} paper={p} query={query} />
      ))}
    </div>
  )
}
