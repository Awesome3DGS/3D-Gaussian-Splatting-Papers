import { abstractOf, venueTag, type Paper } from '../lib/data'
import { Chip } from './Chips'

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

function VenueChip({ tag }: { tag: string }) {
  const m = tag.match(/^(.*?)\s+(\d{4}.*)$/)
  return (
    <Chip tone="accent">
      {m ? (
        <>
          {m[1]} <span className="text-accent/60">{m[2]}</span>
        </>
      ) : (
        tag
      )}
    </Chip>
  )
}

export function PaperCard({ paper, query = '' }: { paper: Paper; query?: string }) {
  const tag = venueTag(paper.note)
  const abs = abstractOf(paper)
  const authors = paper.authors.length
    ? `${paper.authors.slice(0, 3).join(', ')}${paper.authors.length > 3 ? ', et al.' : ''}`
    : null

  return (
    <article className="card flex h-full flex-col p-4">
      <h3 className="title line-clamp-2 text-[14.5px] leading-snug text-zinc-900">
        <Highlight text={paper.title} q={query} />
      </h3>

      {authors && (
        <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-zinc-500">
          {authors}
          {paper.affiliations[0] && <span className="text-zinc-400"> · {paper.affiliations[0]}</span>}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
        {tag && <VenueChip tag={tag} />}
        {paper.arxivId && (
          <a
            href={paper.arxivUrl ?? `https://arxiv.org/abs/${paper.arxivId}`}
            target="_blank"
            rel="noreferrer"
            className="pressable inline-flex rounded-[5px]"
            title="在 arXiv 打开"
          >
            <Chip mono>
              <Highlight text={paper.arxivId} q={query} />
            </Chip>
          </a>
        )}
        {paper.codeUrl && (
          <a href={paper.codeUrl} target="_blank" rel="noreferrer" className="pressable inline-flex rounded-[5px]" title="代码仓库">
            <Chip tone="ink">Code</Chip>
          </a>
        )}
        {abs?.chinese && <Chip tone="green">中英摘要</Chip>}
      </div>

      {abs?.chinese && (
        <details className="group mt-2.5 border-t border-[var(--hairline)] pt-2">
          <summary className="pressable flex cursor-pointer list-none items-center gap-1 text-[11.5px] text-zinc-500 hover:text-zinc-800 [&::-webkit-details-marker]:hidden">
            <svg
              viewBox="0 0 12 12"
              className="size-2.5 shrink-0 transition-transform duration-[var(--dur-enter)] group-open:rotate-90"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden
            >
              <path d="m4.5 2.5 3.5 3.5-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            中文摘要
          </summary>
          <p className="mt-2 text-[12px] leading-[1.8] text-zinc-600">{abs.chinese}</p>
        </details>
      )}
    </article>
  )
}

export function PaperGrid({ papers, query }: { papers: Paper[]; query?: string }) {
  if (!papers.length)
    return (
      <div className="rounded-[16px] border border-dashed border-zinc-300/70 bg-white/50 px-6 py-16 text-center text-[13px] text-zinc-500">
        没有匹配的论文。
      </div>
    )
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 2xl:grid-cols-3">
      {papers.map((p) => (
        <PaperCard key={p.id} paper={p} query={query} />
      ))}
    </div>
  )
}
