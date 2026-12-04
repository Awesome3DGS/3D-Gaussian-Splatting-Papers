import { useEffect, useRef, useState } from 'react'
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

// "CVPR 2025" -> venue name + year so the year can sit one step quieter.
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

// Reveal on first scroll-into-view only (no re-trigger, no long global stagger).
function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  // Start visible when there is no observer (SSR, very old browsers).
  const [shown, setShown] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -40px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={shown ? 'animate-reveal' : 'reveal-idle'}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

export function PaperCard({ paper, query = '' }: { paper: Paper; query?: string }) {
  const tag = venueTag(paper.note)
  const hasZh = Boolean(abstractOf(paper)?.chinese)
  const shortAuthors = paper.authors.length
    ? `${paper.authors.slice(0, 2).join(', ')}${paper.authors.length > 2 ? ', et al.' : ''}`
    : null

  return (
    <Link to={`/paper/${encodeURIComponent(paper.id)}`} className="card card-interactive group flex h-full flex-col p-5">
      <div className="flex items-start gap-3">
        <span className="numeric mt-px w-7 shrink-0 pt-0.5 text-right font-mono text-[11px] leading-5 text-zinc-300 transition-colors duration-[var(--dur-feedback)] group-hover:text-accent/70">
          {paper.index || '·'}
        </span>
        <h3 className="title line-clamp-2 text-[14.5px] leading-snug text-zinc-900 transition-colors duration-[var(--dur-feedback)] group-hover:text-accent-strong">
          <Highlight text={paper.title} q={query} />
        </h3>
      </div>

      {shortAuthors && (
        <p className="mt-2 line-clamp-2 pl-10 text-[11.5px] leading-relaxed text-zinc-500">
          {shortAuthors}
          {paper.affiliations[0] && <span className="text-zinc-400"> · {paper.affiliations[0]}</span>}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-1.5 pl-10 pt-3">
        {tag && <VenueChip tag={tag} />}
        {paper.arxivId && (
          <Chip mono>
            <Highlight text={paper.arxivId} q={query} />
          </Chip>
        )}
        {hasZh && <Chip tone="green">中英摘要</Chip>}
        {paper.arxivId && (paper.codeUrl ? <Chip tone="ink">Code</Chip> : <Chip tone="outline">无代码</Chip>)}
      </div>
    </Link>
  )
}

export function PaperGrid({
  papers,
  query,
  eagerCount = 12,
}: {
  papers: Paper[]
  query?: string
  eagerCount?: number
}) {
  if (!papers.length)
    return (
      <div className="rounded-[16px] border border-dashed border-zinc-300/70 bg-white/50 px-6 py-16 text-center text-[13px] text-zinc-500">
        没有匹配的论文。
      </div>
    )
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
      {papers.map((p, i) => (
        <Reveal key={p.id} delay={i < eagerCount ? Math.min(i, 11) * 18 : 0}>
          <PaperCard paper={p} query={query} />
        </Reveal>
      ))}
    </div>
  )
}
