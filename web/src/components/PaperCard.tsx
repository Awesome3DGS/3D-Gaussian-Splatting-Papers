import { memo } from 'react'
import { abstractOf, venueTag, type Paper } from '../lib/data'
import { Chip } from './Chips'

const Highlight = memo(function Highlight({ text, q }: { text: string; q: string }) {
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
})

const VenueChip = memo(function VenueChip({ tag }: { tag: string }) {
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
})

export const PaperCard = memo(function PaperCard({
  paper,
  query = '',
  onOpenAbstract,
}: {
  paper: Paper
  query?: string
  onOpenAbstract?: (paper: Paper) => void
}) {
  const tag = venueTag(paper.note)
  const abs = abstractOf(paper)
  const authors = paper.authors.length
    ? `${paper.authors.slice(0, 3).join(', ')}${paper.authors.length > 3 ? ', et al.' : ''}`
    : null

  // The whole card opens the abstract; links and the chip inside it keep their own action.
  const openAbstract = () => onOpenAbstract?.(paper)
  const onKey = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openAbstract()
    }
  }

  return (
    <article
      onClick={openAbstract}
      onKeyDown={onKey}
      role={onOpenAbstract ? 'button' : undefined}
      tabIndex={onOpenAbstract ? 0 : undefined}
      aria-label={onOpenAbstract ? `${paper.title} — 查看摘要` : undefined}
      aria-haspopup={onOpenAbstract ? 'dialog' : undefined}
      className={`card flex h-full flex-col p-4 ${
        onOpenAbstract
          ? 'cursor-pointer transition-colors duration-[var(--dur-feedback)] hover:border-accent/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
          : ''
      }`}
    >
      {/* Reserve two lines so one- and two-line titles share a height across a row. */}
      <h3 className="title line-clamp-2 min-h-[2.6em] text-[14.5px] leading-snug text-[var(--ink)]">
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
            onClick={(e) => e.stopPropagation()}
            className="pressable inline-flex rounded-[5px]"
            title="在 arXiv 打开（新窗口）"
          >
            <Chip mono>
              <Highlight text={paper.arxivId} q={query} />
            </Chip>
          </a>
        )}
        {paper.codeUrl && (
          <a
            href={paper.codeUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="pressable inline-flex rounded-[5px]"
            title="代码仓库（新窗口）"
          >
            <Chip tone="ink">Code</Chip>
          </a>
        )}
        {abs?.chinese && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              openAbstract()
            }}
            className="pressable inline-flex rounded-[5px]"
            title="阅读中文摘要"
          >
            <Chip tone="green">中文摘要</Chip>
          </button>
        )}
      </div>
    </article>
  )
})

export function PaperGrid({
  papers,
  query,
  onOpenAbstract,
  inert = false,
}: {
  papers: Paper[]
  query?: string
  onOpenAbstract?: (paper: Paper) => void
  inert?: boolean
}) {
  if (!papers.length)
    return (
      <div className="rounded-[16px] border border-dashed border-zinc-300/70 bg-[var(--surface)] px-6 py-16 text-center dark:border-zinc-700 dark:bg-[var(--surface)]/[0.03] text-[13px] text-zinc-500">
        没有匹配的论文。
      </div>
    )
  return (
    <div
      className="grid grid-cols-1 gap-3 lg:grid-cols-2 2xl:grid-cols-3"
      // `content-visibility` lets the browser skip the off-screen cards entirely.
      style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 400px' }}
      aria-hidden={inert}
    >
      {papers.map((p) => (
        <PaperCard key={p.id} paper={p} query={query} onOpenAbstract={onOpenAbstract} />
      ))}
    </div>
  )
}
