import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { absIndex, archive, surveys, venueIndex } from '../lib/data'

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
        className="group flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left"
        aria-expanded={open}
      >
        <span className="eyebrow flex-1">{title}</span>
        {count !== undefined && <span className="numeric text-[10px] text-zinc-400">{count}</span>}
        <svg
          viewBox="0 0 12 12"
          className={`h-2.5 w-2.5 text-zinc-400 transition-transform duration-300 [transition-timing-function:var(--ease-spring)] ${
            open ? 'rotate-90' : ''
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path d="M4.5 2.5 8 6l-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div
        className="grid transition-[grid-template-rows] duration-300 [transition-timing-function:var(--ease-spring)]"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">{children}</div>
      </div>
    </section>
  )
}

function Row({
  to,
  label,
  count,
  active,
  onNavigate,
}: {
  to: string
  label: React.ReactNode
  count: number
  active?: boolean
  onNavigate?: () => void
}) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      className={`group flex items-center justify-between gap-2 rounded-lg px-2 py-[3px] text-[13px] transition-colors duration-150 ${
        active ? 'bg-accent/10 font-medium text-accent-strong' : 'text-zinc-600 hover:bg-zinc-500/8 hover:text-zinc-900'
      }`}
    >
      <span className="truncate">{label}</span>
      <span className={`numeric text-[10.5px] ${active ? 'text-accent' : 'text-zinc-400'}`}>{count}</span>
    </Link>
  )
}

export function Sidebar({ activeHref, onNavigate }: { activeHref?: string; onNavigate?: () => void }) {
  const [q, setQ] = useState('')
  const term = q.trim().toLowerCase()

  const years = useMemo(
    () =>
      venueIndex.map((g) => ({
        year: g.year,
        items: term ? g.items.filter((i) => i.label.toLowerCase().includes(term)) : g.items,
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
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="筛选侧边栏"
            className="w-full rounded-lg border border-zinc-500/12 bg-white/70 py-1.5 pl-7 pr-2 text-[12px] text-zinc-700 outline-none transition placeholder:text-zinc-400 focus:border-accent/40 focus:bg-white"
          />
          <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" fill="none">
            <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.7" />
            <path d="m13.2 13.2 3 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      <Section title="会议期刊" count={years.reduce((s, y) => s + y.items.length, 0)}>
        {years.map((g) =>
          g.items.length ? (
            <div key={g.year} className="mb-1.5">
              <Link
                to={`/${g.year}`}
                onClick={onNavigate}
                className="mb-0.5 flex items-center gap-1.5 px-2 text-[10.5px] font-medium text-zinc-400 transition-colors hover:text-zinc-700"
              >
                {g.year}
                <span className="h-px flex-1 bg-[var(--hairline)]" />
              </Link>
              <ul className="grid grid-cols-2 gap-x-0.5">
                {g.items.map((it) => (
                  <li key={it.href}>
                    <Row
                      to={`/venue/${it.href.replace(/\.md$/, '').replace('/', '-')}`}
                      label={it.label}
                      count={it.count}
                      active={activeHref === it.href}
                      onNavigate={onNavigate}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ) : null,
        )}
      </Section>

      <Section title="归档论文" count={archiveHits.length + surveys.length}>
        <ul className="space-y-px">
          {surveys.map((s) => (
            <li key={s.slug}>
              <Row to={`/archive/${s.slug}`} label={<span>Survey Papers</span>} count={s.count} onNavigate={onNavigate} />
            </li>
          ))}
          {archiveHits.map((a) => (
            <li key={a.slug}>
              <Row to={`/archive/${a.slug}`} label={a.label} count={a.count} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      </Section>

      <div className="px-2 pt-3">
        <p className="text-[11px] leading-relaxed text-zinc-400">
          {absIndex.length.toLocaleString()} 个摘要页 · 按会议 / 归档浏览，或直接搜索标题、作者、单位与 arXiv ID。
        </p>
      </div>
    </div>
  )
}

// Full abs index browser (used by the /papers page).
export function AbsIndexPanel() {
  const [q, setQ] = useState('')
  const [limit, setLimit] = useState(150)
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return absIndex
    return absIndex.filter((a) => a.t.toLowerCase().includes(t) || a.id.includes(t))
  }, [q])
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setLimit(150)
            }}
            placeholder="按标题或 arXiv ID 查找"
            className="w-full rounded-xl border border-zinc-500/12 bg-white py-2 pl-8 pr-3 text-[13px] outline-none transition placeholder:text-zinc-400 focus:border-accent/40"
          />
          <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" fill="none">
            <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.7" />
            <path d="m13.2 13.2 3 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </div>
        <span className="numeric text-[12px] text-zinc-500">
          {hits.length.toLocaleString()} / {absIndex.length.toLocaleString()}
        </span>
      </div>
      <ul className="card divide-y divide-[var(--hairline)] overflow-hidden !rounded-2xl p-0">
        {hits.slice(0, limit).map((a) => (
          <li key={a.id}>
            <Link
              to={`/paper/${encodeURIComponent(a.id)}`}
              className="flex items-baseline gap-3 px-4 py-2 transition-colors hover:bg-accent/[0.04]"
            >
              <span className="w-[74px] shrink-0 font-mono text-[11px] text-zinc-400">{a.id}</span>
              <span className="line-clamp-1 text-[13px] text-zinc-700">{a.t}</span>
            </Link>
          </li>
        ))}
      </ul>
      {hits.length > limit && (
        <button
          onClick={() => setLimit((l) => l + 300)}
          className="pressable rounded-full border border-zinc-500/15 bg-white px-4 py-2 text-[13px] text-zinc-600 hover:border-zinc-500/30 hover:text-zinc-900"
        >
          再显示 300 篇（还有 {hits.length - limit} 篇）
        </button>
      )}
    </div>
  )
}
