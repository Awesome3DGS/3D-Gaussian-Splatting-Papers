import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { absIndex, archive, surveys, venueIndex } from '../lib/data'
import { arxivYear } from '../lib/arxiv'
import { ArchiveIcon, BookIcon, ChevronIcon, CopyIcon, SearchIcon } from './icons'

function Section({
  title,
  count,
  children,
  defaultOpen = true,
}: {
  title: string
  count?: number
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section className="mb-1">
      <button
        onClick={() => setOpen((v) => !v)}
        className="pressable flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left"
        aria-expanded={open}
      >
        <span className="eyebrow flex-1">{title}</span>
        {count !== undefined && <span className="numeric text-[10px] text-zinc-400">{count}</span>}
        <ChevronIcon
          className={`h-2.5 w-2.5 text-zinc-400 transition-transform duration-[var(--dur-enter)] [transition-timing-function:var(--ease-spring)] ${
            open ? 'rotate-90' : ''
          }`}
        />
      </button>
      <div
        className="grid transition-[grid-template-rows] duration-[var(--dur-enter)] [transition-timing-function:var(--ease-spring)]"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">{children}</div>
      </div>
    </section>
  )
}

// Year tint on the left edge of each row, matching top-to-bottom year order.
const YEAR_RULE: Record<number, string> = {
  2024: 'bg-zinc-300',
  2025: 'bg-zinc-400',
  2026: 'bg-accent/45',
}

function Row({
  to,
  label,
  count,
  active,
  icon,
  rule,
  onNavigate,
}: {
  to: string
  label: React.ReactNode
  count: number
  active?: boolean
  icon?: React.ReactNode
  rule?: string
  onNavigate?: () => void
}) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={`group relative flex h-8 items-center gap-2 rounded-md pl-2.5 pr-2 text-[13px] transition-colors duration-[var(--dur-feedback)] ${
        active
          ? 'bg-accent/10 text-zinc-900'
          : 'text-zinc-600 hover:bg-zinc-500/8 hover:text-zinc-900'
      }`}
    >
      {(rule || active) && (
        <span
          aria-hidden
          className={`absolute left-0 top-1/2 h-3.5 w-[2px] -translate-y-1/2 rounded-full ${active ? 'bg-accent' : rule}`}
        />
      )}
      {icon && <span className="shrink-0 text-zinc-400 group-hover:text-zinc-600">{icon}</span>}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {/* Counts get their own fixed, right-aligned column so they never run into the name. */}
      <span
        className={`numeric w-[3ch] shrink-0 text-right font-mono text-[10.5px] ${active ? 'text-accent' : 'text-zinc-400'}`}
      >
        {count}
      </span>
    </Link>
  )
}

export function Sidebar({ activeHref, onNavigate }: { activeHref?: string; onNavigate?: () => void }) {
  const [q, setQ] = useState('')
  const term = q.trim().toLowerCase()

  const activeYear = useMemo(() => {
    const hit = venueIndex.find((g) => g.items.some((it) => it.href === activeHref))
    return hit?.year ?? Math.max(...venueIndex.map((g) => g.year))
  }, [activeHref])

  const years = useMemo(
    () =>
      venueIndex.map((g) => ({
        year: g.year,
        items: term ? g.items.filter((i) => i.label.toLowerCase().includes(term)) : g.items,
        total: g.items.reduce((s, i) => s + i.count, 0),
      })),
    [term],
  )
  const archiveHits = term
    ? archive.filter((a) => a.label.toLowerCase().includes(term) || a.title.toLowerCase().includes(term))
    : archive

  return (
    <div>
      <div className="mb-3 px-1">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="筛选侧边栏"
            aria-label="筛选侧边栏"
            className="h-8 w-full rounded-lg border border-zinc-500/12 bg-white/70 pl-7 pr-2 text-[12px] text-zinc-700 outline-none transition-colors duration-[var(--dur-feedback)] placeholder:text-zinc-400 focus:border-accent/40 focus:bg-white"
          />
        </div>
      </div>

      <Section title="会议期刊" count={years.reduce((s, y) => s + y.items.length, 0)}>
        {years.map((g) => {
          // Only the year being read stays open; filtering expands everything that matches.
          const open = Boolean(term) || g.year === activeYear
          return (
            <div key={g.year} className="mb-1">
              <YearHeader year={g.year} total={g.total} open={open} />
              {open && (
                <ul className="mt-0.5 space-y-px">
                  {g.items.map((it) => (
                    <li key={it.href}>
                      <Row
                        to={`/venue/${it.href.replace(/\.md$/, '').replace('/', '-')}`}
                        label={it.label}
                        count={it.count}
                        active={activeHref === it.href}
                        rule={YEAR_RULE[g.year]}
                        onNavigate={onNavigate}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </Section>

      <Section title="归档论文" count={archiveHits.length + surveys.length}>
        <ul className="space-y-px">
          {surveys.map((s) => (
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
        </ul>
      </Section>

      <div className="px-2 pt-3 text-[11px] leading-relaxed text-zinc-400">
        {absIndex.length.toLocaleString()} 个摘要页 · 按会议 / 归档浏览，或直接搜索标题、作者、单位与 arXiv ID。
      </div>
    </div>
  )
}

function YearHeader({ year, total, open }: { year: number; total: number; open: boolean }) {
  return (
    <Link
      to={`/${year}`}
      className="sticky top-14 z-10 -mx-1 flex h-6 items-center gap-2 rounded-md bg-white/75 px-2 backdrop-blur-sm"
    >
      <span className="numeric text-[10.5px] font-medium text-zinc-500">{year}</span>
      <span aria-hidden className="h-px flex-1 bg-[var(--hairline)]" />
      <span className="numeric text-[10px] text-zinc-400">{open ? `合计 ${total}` : `${total} 篇`}</span>
    </Link>
  )
}

// Full abs index browser (used by the /papers page).
export function AbsIndexPanel() {
  const [q, setQ] = useState('')
  const [limit, setLimit] = useState(60)
  const [copied, setCopied] = useState<string | null>(null)
  const sentinel = useRef<HTMLDivElement>(null)

  // Grow the list as the bottom of the page comes into view (no button hunt).
  useEffect(() => {
    const el = sentinel.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) setLimit((l) => l + 120)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const hits = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return absIndex
    return absIndex.filter((a) => a.t.toLowerCase().includes(t) || a.id.includes(t))
  }, [q])

  // Group by arXiv year, keeping the descending id order from the data.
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

  // Render up to `limit` rows across the year groups.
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
            className="h-9 w-full rounded-lg border border-zinc-500/12 bg-white pl-8 pr-3 text-[13px] outline-none transition-colors duration-[var(--dur-feedback)] placeholder:text-zinc-400 focus:border-accent/40"
          />
        </div>
        <span className="numeric text-[12px] text-zinc-500">
          {hits.length.toLocaleString()} / {absIndex.length.toLocaleString()}
        </span>
      </div>

      <div className="card !rounded-2xl p-0">
        {visible.map((g) => (
          <div key={g.year}>
            <div className="sticky top-14 z-10 flex h-8 items-center gap-2 border-b border-[var(--hairline)] bg-white/85 px-4 backdrop-blur-sm">
              <span className="numeric text-[11px] font-medium text-zinc-500">{g.year}</span>
              <span aria-hidden className="h-px flex-1 bg-[var(--hairline)]" />
              <span className="numeric text-[10.5px] text-zinc-400">{g.rows.length}</span>
            </div>
            <ul className="divide-y divide-[var(--hairline)]">
              {g.rows.map((a) => (
                <li
                  key={a.id}
                  className="group flex items-center gap-3 px-4 transition-colors duration-[var(--dur-feedback)] hover:bg-accent/[0.04]"
                >
                  <Link to={`/paper/${encodeURIComponent(a.id)}`} className="flex min-w-0 flex-1 items-baseline gap-3 py-2">
                    <span className="numeric w-[92px] shrink-0 text-right font-mono text-[11px] text-zinc-300 group-hover:text-accent/60">
                      {a.id}
                    </span>
                    <span className="line-clamp-1 max-w-[72ch] text-[13px] text-zinc-700 group-hover:text-zinc-900">{a.t}</span>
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
