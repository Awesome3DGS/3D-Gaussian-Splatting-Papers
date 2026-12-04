import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { absIndex, archive, pool, surveys, venueIndex } from '../lib/data'
import { arxivYear } from '../lib/arxiv'
import { ArchiveIcon, BookIcon, ChevronIcon, CopyIcon, SearchIcon } from './icons'

const YEAR_COUNT = (g: (typeof venueIndex)[number]) => g.items.reduce((s, i) => s + i.count, 0)

function venueHref(href: string) {
  return `/venue/${href.replace(/\.md$/, '').replace('/', '-')}`
}

/** One row in the index tree. Level drives indent; `selected` is the only accent. */
function Row({
  to,
  label,
  count,
  selected,
  level = 1,
  icon,
  onNavigate,
  trailing,
}: {
  to: string
  label: React.ReactNode
  count?: number
  selected?: boolean
  level?: 0 | 1 | 2
  icon?: React.ReactNode
  onNavigate?: () => void
  trailing?: React.ReactNode
}) {
  const indent = ['pl-2', 'pl-[30px]', 'pl-10'][level]
  return (
    <Link
      to={to}
      onClick={onNavigate}
      aria-current={selected ? 'page' : undefined}
      className={`group relative flex h-7 items-center gap-2 rounded-md pr-2 text-[13px] transition-colors duration-[var(--dur-feedback)] ${indent} ${
        selected ? 'bg-accent/[0.09] font-medium text-zinc-900' : 'text-zinc-600 hover:bg-zinc-500/[0.07] hover:text-zinc-900'
      }`}
    >
      {icon && (
        <span className={`grid w-4 shrink-0 place-items-center ${selected ? 'text-accent-strong' : 'text-zinc-400'}`}>
          {icon}
        </span>
      )}
      <span className={`min-w-0 flex-1 truncate ${level === 0 ? 'text-[12px] text-zinc-500' : ''}`}>{label}</span>
      {trailing}
      {count !== undefined && (
        <span
          className={`numeric w-[4ch] shrink-0 text-right font-mono text-[10.5px] tabular-nums ${
            selected ? 'text-accent-strong' : 'text-zinc-400'
          }`}
        >
          {count}
        </span>
      )}
    </Link>
  )
}

export function Sidebar({ activeHref, onNavigate }: { activeHref?: string; onNavigate?: () => void }) {
  const [q, setQ] = useState('')
  const term = q.trim().toLowerCase()
  const [expanded, setExpanded] = useState<Record<number, boolean>>(() => {
    const activeYear = venueIndex.find((g) => g.items.some((it) => it.href === activeHref))?.year
    const newest = Math.max(...venueIndex.map((g) => g.year))
    return { [activeYear ?? newest]: true }
  })

  const activeYear = useMemo(
    () => venueIndex.find((g) => g.items.some((it) => it.href === activeHref))?.year,
    [activeHref],
  )

  const years = useMemo(
    () =>
      venueIndex.map((g) => ({
        ...g,
        count: YEAR_COUNT(g),
        visible: term ? g.items.filter((i) => i.label.toLowerCase().includes(term)) : g.items,
      })),
    [term],
  )
  const archiveHits = term
    ? archive.filter((a) => a.label.toLowerCase().includes(term) || a.title.toLowerCase().includes(term))
    : archive
  const surveyHits = surveys
  const total = venueIndex.reduce((s, g) => s + YEAR_COUNT(g), 0)

  return (
    <nav aria-label="论文索引" className="flex h-full flex-col">
      <div className="relative mb-2">
        <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-zinc-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="在索引中查找"
          aria-label="在索引中查找会议或归档"
          className="h-8 w-full rounded-lg border border-transparent bg-zinc-500/6 pl-8 pr-2 text-[12px] text-zinc-700 outline-none transition-colors duration-[var(--dur-feedback)] placeholder:text-zinc-400 hover:bg-zinc-500/8 focus:border-zinc-500/20 focus:bg-white"
        />
      </div>

      {/* Top-level destinations, same level as the archive section below. */}
      <div className="space-y-px">
        <Row to="/pool" label="条目池" count={pool.papers.length} icon={<PoolIcon />} onNavigate={onNavigate} />
        <Row to="/papers" label="摘要库" count={absIndex.length} icon={<LibraryIcon />} onNavigate={onNavigate} />
      </div>

      <div className="my-3 h-px bg-[var(--hairline)]" />

      <div className="mb-1 flex h-6 items-center justify-between px-2">
        <span className="eyebrow">会议期刊</span>
        <span className="numeric font-mono text-[10px] text-zinc-400 pr-2">{total}</span>
      </div>

      <div className="min-h-0 flex-1 space-y-px overflow-y-auto pr-0.5 max-lg:flex-none max-lg:overflow-visible">
        {years.map((g) => {
          const isOpen = Boolean(term) || Boolean(expanded[g.year]) || g.year === activeYear
          const hits = g.visible.length
          if (term && !hits) return null
          return (
            <div key={g.year}>
              <button
                onClick={() => setExpanded((m) => ({ ...m, [g.year]: !isOpen }))}
                aria-expanded={isOpen}
                className="group flex h-7 w-full items-center gap-1.5 rounded-md px-2 text-left transition-colors duration-[var(--dur-feedback)] hover:bg-zinc-500/[0.07]"
              >
                <ChevronIcon
                  className={`size-2.5 shrink-0 text-zinc-400 transition-transform duration-[var(--dur-enter)] [transition-timing-function:var(--ease-spring)] ${
                    isOpen ? 'rotate-90' : ''
                  }`}
                />
                <span
                  className={`numeric flex-1 text-[12px] ${
                    g.year === activeYear ? 'font-medium text-zinc-900' : 'text-zinc-500'
                  }`}
                >
                  {g.year}
                </span>
                <span className="numeric w-[4ch] text-right font-mono text-[10px] text-zinc-400">{g.count}</span>
              </button>
              <div
                className="grid transition-[grid-template-rows] duration-[var(--dur-enter)] [transition-timing-function:var(--ease-spring)]"
                style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
              >
                <div className="overflow-hidden">
                  <ul className="space-y-px py-0.5">
                    {g.visible.map((it) => (
                      <li key={it.href}>
                        <Row
                          to={venueHref(it.href)}
                          label={it.label}
                          count={it.count}
                          selected={activeHref === it.href}
                          onNavigate={onNavigate}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-3 border-t border-[var(--hairline)] pt-2">
        <div className="mb-1 flex h-6 items-center justify-between px-2">
          <span className="eyebrow">归档</span>
          <span className="numeric font-mono text-[10px] text-zinc-400 pr-2">{archive.length + surveyHits.length}</span>
        </div>
        <ul className="space-y-px">
          {surveyHits.map((s) => (
            <li key={s.slug}>
              <Row
                to={`/archive/${s.slug}`}
                label="Survey Papers"
                count={s.count}
                icon={<BookIcon />}
                onNavigate={onNavigate}
              />
            </li>
          ))}
          {archiveHits.map((a) => (
            <li key={a.slug}>
              <Row
                to={`/archive/${a.slug}`}
                label={a.label}
                count={a.count}
                icon={<ArchiveIcon />}
                onNavigate={onNavigate}
              />
            </li>
          ))}
          {!archiveHits.length && <li className="px-2 py-1.5 text-[11px] text-zinc-400">没有匹配的归档</li>}
        </ul>
      </div>
    </nav>
  )
}

function PoolIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden focusable="false">
      <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h6" strokeLinecap="round" />
    </svg>
  )
}

function LibraryIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden focusable="false">
      <rect x="2.5" y="2.5" width="4" height="11" rx="1" />
      <rect x="9.5" y="2.5" width="4" height="11" rx="1" />
      <path d="M2.5 6h4" />
    </svg>
  )
}

// Full abs index browser (used by the /papers page).
export function AbsIndexPanel() {
  const [q, setQ] = useState('')
  const [limit, setLimit] = useState(60)
  const [copied, setCopied] = useState<string | null>(null)
  const sentinel = useRef<HTMLDivElement>(null)

  const hits = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return absIndex
    return absIndex.filter((a) => a.t.toLowerCase().includes(t) || a.id.includes(t))
  }, [q])

  const groups = useMemo(() => {
    const out: { year: string; rows: typeof absIndex }[] = []
    for (const a of hits) {
      const y = arxivYear(a.id) ?? '—'
      const last = out[out.length - 1]
      if (last?.year === y) last.rows.push(a)
      else out.push({ year: y, rows: [a] })
    }
    return out
  }, [hits])

  const copy = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id)
      setCopied(id)
      setTimeout(() => setCopied(null), 1200)
    } catch {
      /* clipboard unavailable: the id is still selectable on screen */
    }
  }

  const visible: typeof groups = []
  let budget = limit
  for (const g of groups) {
    if (budget <= 0) break
    visible.push({ year: g.year, rows: g.rows.slice(0, budget) })
    budget -= g.rows.length
  }
  const shown = Math.min(limit, hits.length)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setLimit(60)
            }}
            placeholder="按标题或 arXiv ID 查找"
            aria-label="按标题或 arXiv ID 查找"
            className="h-9 w-full rounded-lg border border-zinc-500/12 bg-white pl-8 pr-3 text-[13px] outline-none transition-colors duration-[var(--dur-feedback)] placeholder:text-zinc-400 focus:border-zinc-500/25"
          />
        </div>
        <span className="numeric text-[12px] text-zinc-500">
          {hits.length.toLocaleString()} / {absIndex.length.toLocaleString()}
        </span>
      </div>

      <div className="card !rounded-2xl p-0">
        {visible.map((g) => (
          <div key={g.year}>
            <div className="flex h-8 items-center gap-2 border-b border-[var(--hairline)] bg-zinc-50/80 px-4">
              <span className="numeric text-[11px] font-medium text-zinc-500">{g.year}</span>
              <span aria-hidden className="h-px flex-1 bg-[var(--hairline)]" />
              <span className="numeric font-mono text-[10.5px] text-zinc-400">{g.rows.length}</span>
            </div>
            <ul className="divide-y divide-[var(--hairline)]">
              {g.rows.map((a) => (
                <li
                  key={a.id}
                  className="group flex items-center gap-3 px-4 transition-colors duration-[var(--dur-feedback)] hover:bg-zinc-500/[0.04]"
                >
                  <Link to={`/paper/${encodeURIComponent(a.id)}`} className="flex min-w-0 flex-1 items-baseline gap-3 py-2">
                    <span className="numeric w-[92px] shrink-0 text-right font-mono text-[11px] text-zinc-400">
                      {a.id}
                    </span>
                    <span className="line-clamp-1 max-w-[72ch] text-[13px] text-zinc-700 group-hover:text-zinc-900">
                      {a.t}
                    </span>
                  </Link>
                  <button
                    onClick={() => copy(a.id)}
                    aria-label={`复制 ${a.id}`}
                    title={copied === a.id ? '已复制' : '复制 arXiv ID'}
                    className="pressable grid h-7 w-7 shrink-0 place-items-center rounded-md text-zinc-300 opacity-0 transition-opacity duration-[var(--dur-feedback)] hover:bg-zinc-500/8 hover:text-zinc-600 focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    <CopyIcon className={copied === a.id ? 'text-accent' : ''} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div ref={sentinel} className="flex h-10 items-center justify-center text-[12px] text-zinc-400">
        {shown < hits.length ? (
          <button
            onClick={() => setLimit((l) => l + 120)}
            className="pressable rounded-lg border border-zinc-500/15 bg-white px-4 py-2 text-[13px] text-zinc-600 hover:border-zinc-500/30 hover:text-zinc-900"
          >
            还有 {hits.length - shown} 篇，继续加载
          </button>
        ) : (
          hits.length > 24 && <span>已显示全部 {hits.length.toLocaleString()} 篇</span>
        )}
      </div>
    </div>
  )
}
