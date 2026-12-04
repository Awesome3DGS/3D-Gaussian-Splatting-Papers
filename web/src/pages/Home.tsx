import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PaperGrid } from '../components/PaperCard'
import { SearchIcon } from '../components/icons'
import { applyFilters, type SortKey } from '../lib/filters'
import { index, stats } from '../lib/data'
import { allTag, archiveTags, matchesTag, papersForTag, poolTag, venueTags, yearTags, type Tag } from '../lib/tags'

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'new', label: '最新收录' },
  { key: 'old', label: '最早收录' },
  { key: 'title', label: '标题 A→Z' },
  { key: 'venue', label: '按会议' },
]

function TagButton({ tag, active, onClick }: { tag: Tag; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`pressable flex h-7 w-full items-center gap-2 rounded-md px-2.5 text-left text-[13px] transition-colors duration-[var(--dur-feedback)] ${
        active
          ? 'bg-accent/[0.09] font-medium text-accent-strong'
          : 'text-zinc-600 hover:bg-zinc-500/[0.07] hover:text-zinc-900'
      }`}
    >
      <span className="min-w-0 flex-1 truncate">{tag.label}</span>
      <span className={`numeric font-mono text-[10.5px] ${active ? 'text-accent' : 'text-zinc-400'}`}>{tag.count}</span>
    </button>
  )
}

function TagGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <div className="mb-1 px-2.5 text-[10.5px] font-medium uppercase tracking-[0.08em] text-zinc-400">{title}</div>
      <div className="space-y-px">{children}</div>
    </div>
  )
}

export function Home() {
  const [params, setParams] = useSearchParams()
  const activeTag = params.get('tag') ?? 'all'
  const q = params.get('q') ?? ''
  const sort = (params.get('sort') as SortKey) ?? 'new'
  const [page, setPage] = useState(1)

  const tags = useMemo(() => [allTag, poolTag, ...yearTags, ...venueTags, ...archiveTags], [])
  const counts = useMemo(
    () => new Map(tags.map((t) => [t.id, t.id === 'all' ? stats.unique : papersForTag(t.id).length])),
    [tags],
  )
  const withCounts = useMemo(() => tags.map((t) => ({ ...t, count: counts.get(t.id) ?? t.count })), [tags, counts])
  const selected = withCounts.find((t) => t.id === activeTag) ?? allTag

  const papers = useMemo(() => {
    const base = activeTag === 'all' ? papersForTag('all') : papersForTag(activeTag).filter((p) => matchesTag(p, activeTag))
    return applyFilters(base, { q, sort, onlyCode: false, onlyZh: false })
  }, [activeTag, q, sort])

  const pageSize = 60
  const shown = papers.slice(0, page * pageSize)

  const patch = (next: Record<string, string | null>) => {
    const p = new URLSearchParams(params)
    for (const [k, v] of Object.entries(next)) {
      if (!v || v === 'all' || (k === 'sort' && v === 'new')) p.delete(k)
      else p.set(k, v)
    }
    setParams(p, { replace: true })
    setPage(1)
  }

  const groups: { title: string; items: Tag[] }[] = [
    { title: '范围', items: withCounts.filter((t) => t.id === 'all' || t.id === 'pool') },
    { title: '年份', items: withCounts.filter((t) => t.id.startsWith('year-')) },
    { title: '会议 / 期刊', items: withCounts.filter((t) => t.id.startsWith('venue-')) },
    { title: '归档', items: withCounts.filter((t) => t.id.startsWith('archive-')) },
  ]

  return (
    <div className="mx-auto flex max-w-[1560px] gap-6 px-4 py-6 md:px-6">
      {/* Tag rail — every tag filters the one list on the right */}
      <aside className="sticky top-[4.25rem] hidden h-[calc(100dvh-5.5rem)] w-[188px] shrink-0 flex-col lg:flex">
        <div className="mb-2 flex items-baseline justify-between px-2.5">
          <span className="eyebrow">标签</span>
          <span className="numeric font-mono text-[10px] text-zinc-400">{stats.unique.toLocaleString()}</span>
        </div>
        <nav className="min-h-0 flex-1 overflow-y-auto pr-0.5" aria-label="论文标签">
          {groups.map((g) => (
            <TagGroup key={g.title} title={g.title}>
              {g.items.map((t) => (
                <TagButton key={t.id} tag={t} active={t.id === activeTag} onClick={() => patch({ tag: t.id })} />
              ))}
            </TagGroup>
          ))}
        </nav>
      </aside>

      <main className="min-w-0 flex-1">
        {/* Narrow screens: the top-level tags as a horizontal chip row */}
        <div className="mb-4 flex flex-wrap gap-1.5 lg:hidden">
          {withCounts
            .filter((t) => t.id === 'all' || t.id === 'pool' || t.id.startsWith('year-'))
            .map((t) => (
              <button
                key={t.id}
                onClick={() => patch({ tag: t.id })}
                aria-pressed={t.id === activeTag}
                className={`pressable flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12.5px] ${
                  t.id === activeTag
                    ? 'border-accent/30 bg-accent/10 text-accent-strong'
                    : 'border-zinc-500/15 bg-white text-zinc-600'
                }`}
              >
                {t.label}
                <span className="numeric font-mono text-[10px] opacity-60">{t.count}</span>
              </button>
            ))}
        </div>

        <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="eyebrow mb-1">{selected.id === 'all' ? '论文库' : '标签'}</div>
            <h1 className="title text-[24px] text-zinc-900 md:text-[28px]">{selected.label}</h1>
            <p className="mt-1 text-[12.5px] text-zinc-500">
              <span className="numeric">{papers.length.toLocaleString()}</span> 篇
              {selected.note ? <span> · {selected.note}</span> : selected.id === 'all' ? <span> · 来自全部会议、归档与条目池</span> : null}
              {q && (
                <>
                  {' · '}
                  匹配 “{q}”
                  <button onClick={() => patch({ q: null })} className="pressable ml-1.5 rounded px-1 text-accent-strong hover:bg-accent/8">
                    清除
                  </button>
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="relative">
              <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                value={q}
                onChange={(e) => patch({ q: e.target.value })}
                placeholder="在结果中筛选"
                aria-label="在当前结果中筛选"
                className="h-8 w-40 rounded-lg border border-zinc-500/12 bg-white pl-8 pr-2 text-[12.5px] outline-none transition-colors duration-[var(--dur-feedback)] placeholder:text-zinc-400 focus:border-zinc-500/25"
              />
            </label>
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => patch({ sort: e.target.value })}
                aria-label="排序"
                className="pressable h-8 appearance-none rounded-lg border border-zinc-500/15 bg-white pl-3 pr-7 text-[12.5px] text-zinc-700 outline-none hover:border-zinc-500/30"
              >
                {SORTS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
              <svg
                viewBox="0 0 12 12"
                className="pointer-events-none absolute right-2.5 top-1/2 size-2.5 -translate-y-1/2 text-zinc-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden
              >
                <path d="m2.5 4.5 3.5 3.5 3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </header>

        <PaperGrid papers={shown} query={q} />

        {shown.length < papers.length && (
          <div className="mt-4 flex justify-center">
            <button
              onClick={() => setPage((n) => n + 1)}
              className="pressable rounded-lg border border-zinc-500/15 bg-white px-4 py-2 text-[13px] text-zinc-600 hover:border-zinc-500/30 hover:text-zinc-900"
            >
              再显示 {Math.min(pageSize, papers.length - shown.length)} 篇（还有 {papers.length - shown.length} 篇）
            </button>
          </div>
        )}

        <footer className="mt-10 border-t border-[var(--hairline)] pt-4 text-[11.5px] leading-relaxed text-zinc-400">
          论文数据整理自 3D Gaussian Splatting Papers 仓库 · 共 {stats.unique.toLocaleString()} 篇去重论文 ·{' '}
          {index.generatedAt.slice(0, 10)} 构建 · 仅做静态展示，版权归原作者所有
        </footer>
      </main>
    </div>
  )
}
