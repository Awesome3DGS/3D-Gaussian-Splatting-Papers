import { Link } from 'react-router-dom'
import { abstractOf, venueTag, type Paper } from '../lib/data'
import { Chip } from './ui'

function Highlight({ text, q }: { text: string; q: string }) {
  const terms = q.trim() ? q.trim().toLowerCase().split(/\s+/).filter(Boolean) : []
  for (const term of terms) {
    const idx = text.toLowerCase().indexOf(term)
    if (idx >= 0) {
      return (
        <>
          {text.slice(0, idx)}
          <mark className="rounded-[3px] bg-accent/15 px-[2px] text-inherit">{text.slice(idx, idx + term.length)}</mark>
          {text.slice(idx + term.length)}
        </>
      )
    }
  }
  return <>{text}</>
}

export function PaperCard({ paper, query = '' }: { paper: Paper; query?: string }) {
  const tag = venueTag(paper.note)
  const hasZh = Boolean(abstractOf(paper)?.chinese)
  const shortAuthors = paper.authors.length
    ? `${paper.authors.slice(0, 3).join(', ')}${paper.authors.length > 3 ? ', et al.' : ''}`
    : null

  return (
    <Link
      to={`/paper/${encodeURIComponent(paper.id)}`}
      className="card card-interactive group flex h-full flex-col p-4"
    >
      <div className="flex items-start gap-2.5">
        <span className="numeric mt-[3px] w-6 shrink-0 text-right font-mono text-[10.5px] leading-5 text-zinc-300 transition-colors duration-200 group-hover:text-accent/60">
          {paper.index || '·'}
        </span>
        <h3 className="title line-clamp-3 text-[14.5px] text-zinc-900 transition-colors duration-200 group-hover:text-accent-strong">
          <Highlight text={paper.title} q={query} />
        </h3>
      </div>

      {shortAuthors && (
        <p className="mt-2.5 line-clamp-2 pl-[34px] text-[11.5px] leading-relaxed text-zinc-500">
          {shortAuthors}
          {paper.affiliations[0] && <span className="text-zinc-400"> · {paper.affiliations[0]}</span>}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-1.5 pl-[34px] pt-3">
        {paper.arxivId && (
          <Chip mono>
            <Highlight text={paper.arxivId} q={query} />
          </Chip>
        )}
        {tag && <Chip tone="accent">{tag}</Chip>}
        {hasZh && <Chip tone="green">中英摘要</Chip>}
        {paper.codeUrl && <Chip tone="ink">Code</Chip>}
      </div>
    </Link>
  )
}

export function PaperGrid({ papers, query }: { papers: Paper[]; query?: string }) {
  if (!papers.length)
    return (
      <div className="rounded-[18px] border border-dashed border-zinc-300/70 bg-white/50 px-6 py-16 text-center text-[13px] text-zinc-500">
        没有匹配的论文。
      </div>
    )
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
      {papers.map((p, i) => (
        <div key={p.id} className="animate-rise" style={{ animationDelay: `${Math.min(i, 14) * 20}ms` }}>
          <PaperCard paper={p} query={query} />
        </div>
      ))}
    </div>
  )
}
