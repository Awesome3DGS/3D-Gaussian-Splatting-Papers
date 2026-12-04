import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AbstractDialog } from '../components/AbstractDialog'
import { PaperGrid } from '../components/PaperCard'
import { SearchIcon } from '../components/icons'
import { applyFilters, type SortKey } from '../lib/filters'
import { index, stats, type Paper } from '../lib/data'
import {
  archiveTags,
  countFor,
  papersForSelection,
  scopeTags,
  tagOf,
  venueTags,
  yearTags,
  type Tag,
  type TagGroup,
} from '../lib/tags'

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'new', label: '最新收录' },
  { key: 'old', label: '最早收录' },
  { key: 'title', label: '标题 A→Z' },
  { key: 'venue', label: '按会议' },
]

const GROUP_LABEL: Record<TagGroup, string> = {
  scope: '范围',
  year: '年份',
  venue: '会议 / 期刊',
  archive: '归档',
}
const ARCHIVE_PREVIEW = 3

function FolderIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`size-3 shrink-0 text-zinc-400 transition-transform duration-[var(--dur-enter)] ${open ? 'rotate-90' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden
    >
      <path d="m6 3.5 4.5 4.5L6 12.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function TagGroupView({
  group,
  selected,
  children,
  collapsible = false,
  defaultOpen = true,
}: {
  group: TagGroup
  selected: string[]
  children: React.ReactNode
  collapsible?: boolean
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  const picked = selected.filter((id) => tagOf(id)?.group === group).length
  const header = (
    <>
      {collapsible && <FolderIcon open={open} />}
      <span className="eyebrow flex-1 text-left">{GROUP_LABEL[group]}</span>
      {picked > 0 && (
        <span className="rounded-full bg-accent/10 px-1.5 font-mono text-[9.5px] leading-[15px] text-accent-strong">
          {picked}
        </span>
      )}
    </>
  )
  return (
    <div className="mb-3">
      {collapsible ? (
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="pressable mb-1 flex h-6 w-full items-center gap-1.5 rounded-md px-2 hover:bg-zinc-500/[0.06]"
        >
          {header}
        </button>
      ) : (
        <div className="mb-1 flex h-6 items-center gap-1.5 px-2">{header}</div>
      )}
      {(!collapsible || open) && <div className="space-y-px">{children}</div>}
    </div>
  )
}

function TagRow({
  tag,
  selected,
  disabled,
  onToggle,
}: {
  tag: Tag
  selected: boolean
  disabled: boolean
  onToggle: (id: string) => void
}) {
  return (
    <button
      onClick={() => onToggle(tag.id)}
      aria-pressed={selected}
      disabled={disabled}
      title={disabled && !selected ? '与当前已选条件没有交集' : undefined}
      className={`pressable flex h-7 w-full items-center gap-2 rounded-md px-2 text-left text-[13px] transition-colors duration-[var(--dur-feedback)] ${
        selected
          ? 'bg-accent/[0.09] font-medium text-accent-strong'
          : disabled
            ? 'cursor-not-allowed text-zinc-300'
            : 'text-[var(--ink-muted)] hover:bg-zinc-500/[0.07] hover:text-[var(--ink)]'
      }`}
    >
      <span
        aria-hidden
        className={`grid size-3.5 shrink-0 place-items-center rounded-[4px] border transition-colors duration-[var(--dur-feedback)] ${
          selected ? 'border-accent bg-accent text-white' : 'border-zinc-300 bg-[var(--surface)]'
        }`}
      >
        {selected && (
          <svg viewBox="0 0 10 10" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="m2 5.2 2.1 2.1L8 3.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className="min-w-0 flex-1 truncate">{tag.label}</span>
      <span
        className={`numeric font-mono text-[10.5px] ${
          selected ? 'text-accent' : disabled ? 'text-zinc-300' : 'text-zinc-400'
        }`}
      >
        {tag.count}
      </span>
    </button>
  )
}

export function Home() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const sortKey = params.get('sort') ?? 'new'
  const sort = ['new', 'old', 'title', 'venue'].includes(sortKey) ? (sortKey as SortKey) : 'new'
  const selected = useMemo(() => (params.get('tag') ?? '').split(',').filter(Boolean), [params])
  const [page, setPage] = useState(1)
  const [showAllArchive, setShowAllArchive] = useState(false)
  const [reading, setReading] = useState<Paper | null>(null)

  const patch = (next: Record<string, string | null>) => {
    const p = new URLSearchParams(params)
    for (const [k, v] of Object.entries(next)) {
      if (!v || (k === 'sort' && v === 'new')) p.delete(k)
      else p.set(k, v)
    }
    setParams(p, { replace: true })
    setPage(1)
  }

  const toggle = (id: string) => {
    if (id === 'all') return patch({ tag: null })
    if (id === 'pool') {
      // A pool pick is a scope of its own; toggling it clears the other groups.
      const on = selected.includes('pool')
      const next = on ? [] : ['pool']
      return patch({ tag: next.join(',') || null, sort: on ? sort : 'new' })
    }
    // Groups are independent; several tags inside one group simply stack (OR).
    const next = selected.includes(id) ? selected.filter((t) => t !== id) : [...selected, id]
    patch({ tag: next.join(',') || null })
  }

  // A single tag acts like the old one, several stack: same group = OR, groups = AND.
  const selectedKey = selected.join(',')
  const papers = useMemo(() => {
    const base = papersForSelection(selectedKey ? selectedKey.split(',') : [])
    return applyFilters(base, { q, sort: sortKey as SortKey, onlyCode: false, onlyZh: false })
    // primitives only: selectedKey stands in for the tag array
  }, [selectedKey, q, sortKey])

  // Counts answer "what happens if I click this on top of what is already on".
  const counts = useMemo(() => {
    const ids = selectedKey ? selectedKey.split(',') : []
    const map = new Map<string, number>()
    for (const t of [...scopeTags, ...yearTags, ...venueTags, ...archiveTags]) map.set(t.id, countFor(t.id, ids))
    return map
  }, [selectedKey])

  const pageSize = 60
  const shown = papers.slice(0, page * pageSize)

  const selectedTags = selected.map((id) => tagOf(id)).filter((t): t is Tag => Boolean(t))
  const archiveSelected = selected.filter((t) => t.startsWith('archive-'))
  // Keep selected archive snapshots visible even while the group is collapsed.
  const archiveVisible = showAllArchive
    ? archiveTags
    : [
        ...archiveTags.filter((t) => selected.includes(t.id)),
        ...archiveTags.filter((t) => !selected.includes(t.id)).slice(0, ARCHIVE_PREVIEW),
      ]

  const chipRow = (t: Tag) => (
    <button
      key={t.id}
      onClick={() => toggle(t.id)}
      aria-pressed={selected.includes(t.id)}
      className={`pressable flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12.5px] ${
        selected.includes(t.id)
          ? 'border-accent/30 bg-accent/10 text-accent-strong'
          : counts.get(t.id) === 0
            ? 'border-zinc-200 bg-[var(--surface)] text-zinc-300 dark:border-zinc-800 dark:bg-[var(--surface)]/[0.03] dark:text-[var(--ink-muted)]'
            : 'border-zinc-500/15 bg-[var(--surface)] text-[var(--ink-muted)] dark:border-zinc-400/20 dark:bg-[var(--surface)]/[0.05] dark:text-zinc-300'
      }`}
    >
      {t.label}
      <span className="numeric font-mono text-[10px] opacity-60">{counts.get(t.id)}</span>
    </button>
  )

  return (
    <div className="mx-auto flex max-w-[1560px] gap-6 px-4 py-6 md:px-6">
      <aside className="sticky top-[4.25rem] hidden h-[calc(100dvh-5.5rem)] w-[196px] shrink-0 flex-col lg:flex">
        <div className="mb-2 flex items-baseline justify-between px-2">
          <span className="eyebrow">标签</span>
          {selected.length > 0 ? (
            <button onClick={() => patch({ tag: null })} className="pressable rounded px-1 text-[11px] text-accent-strong hover:bg-accent/8">
              清除 {selected.length} 项
            </button>
          ) : (
            <span className="numeric font-mono text-[10px] text-zinc-400">{stats.unique.toLocaleString()}</span>
          )}
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto pr-0.5" aria-label="论文标签">
          <TagGroupView group="scope" selected={selected}>
            <TagRow
              tag={{ ...scopeTags[0], count: selected.length ? 0 : counts.get('all') ?? 0 }}
              selected={!selected.length}
              disabled={false}
              onToggle={toggle}
            />
            <TagRow tag={{ ...scopeTags[1], count: counts.get('pool') ?? 0 }} selected={selected.includes('pool')} disabled={false} onToggle={toggle} />
          </TagGroupView>

          <TagGroupView group="year" selected={selected}>
            {yearTags.map((t) => (
              <TagRow
                key={t.id}
                tag={{ ...t, count: counts.get(t.id) ?? 0 }}
                selected={selected.includes(t.id)}
                disabled={(counts.get(t.id) ?? 0) === 0 && !selected.includes(t.id)}
                onToggle={toggle}
              />
            ))}
          </TagGroupView>

          <TagGroupView group="venue" selected={selected}>
            {venueTags.map((t) => (
              <TagRow
                key={t.id}
                tag={{ ...t, count: counts.get(t.id) ?? 0 }}
                selected={selected.includes(t.id)}
                disabled={(counts.get(t.id) ?? 0) === 0 && !selected.includes(t.id)}
                onToggle={toggle}
              />
            ))}
          </TagGroupView>

          <TagGroupView group="archive" selected={selected} collapsible defaultOpen={false}>
            {archiveVisible.map((t) => (
              <TagRow
                key={t.id}
                tag={{ ...t, count: counts.get(t.id) ?? 0 }}
                selected={selected.includes(t.id)}
                disabled={(counts.get(t.id) ?? 0) === 0 && !selected.includes(t.id)}
                onToggle={toggle}
              />
            ))}
            {archiveTags.length > ARCHIVE_PREVIEW && (
              <button
                onClick={() => setShowAllArchive((v) => !v)}
                className="pressable mt-0.5 h-6 w-full rounded-md px-2 text-left text-[11.5px] text-zinc-400 hover:bg-zinc-500/[0.06] hover:text-[var(--ink-soft)]"
              >
                {showAllArchive ? '收起' : `展开全部 ${archiveTags.length} 个`}
              </button>
            )}
            {archiveSelected.length > 0 && !showAllArchive && (
              <p className="px-2 pt-1 text-[10.5px] leading-relaxed text-zinc-400">
                已选归档中的 {archiveSelected.length} 个
              </p>
            )}
          </TagGroupView>
        </nav>
      </aside>

      <main className="min-w-0 flex-1">
        {/* Narrow screens: the top-level tags as wrapping chips */}
        <div className="mb-4 flex flex-wrap gap-1.5 lg:hidden">
          {chipRow({ ...scopeTags[0], count: selected.length ? 0 : counts.get('all') ?? 0 })}
          {[...scopeTags.filter((t) => t.id === 'pool'), ...yearTags].map(chipRow)}
        </div>

        <header className="mb-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="eyebrow mb-1">{selectedTags.length ? '组合筛选' : '论文库'}</div>
              <h1 className="title text-[24px] text-[var(--ink)] md:text-[28px]">
                {selectedTags.length ? '筛选结果' : '全部论文'}
              </h1>
              <p className="mt-1 text-[12.5px] text-zinc-500">
                <span className="numeric">{papers.length.toLocaleString()}</span> 篇
                {selectedTags.length ? (
                  <span>
                    {' · '}
                    {selectedTags.length > 1 ? '同组取并集，跨组取交集' : selectedTags[0].note ?? selectedTags[0].label}
                  </span>
                ) : (
                  <span> · 来自全部会议、归档与条目池</span>
                )}
                {q && (
                  <>
                    {' · '}匹配 “{q}”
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
                  className="h-8 w-40 rounded-lg border border-zinc-500/12 bg-[var(--surface)] pl-8 pr-2 dark:border-zinc-400/20 dark:bg-[var(--surface)]/[0.05] text-[12.5px] outline-none transition-colors duration-[var(--dur-feedback)] placeholder:text-zinc-400 focus:border-zinc-500/25"
                />
              </label>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => patch({ sort: e.target.value })}
                  aria-label="排序"
                  className="pressable h-8 appearance-none rounded-lg border border-zinc-500/15 bg-[var(--surface)] pl-3 pr-7 dark:border-zinc-400/20 dark:bg-[var(--surface)]/[0.05] text-[12.5px] text-[var(--ink-soft)] outline-none hover:border-zinc-500/30"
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
          </div>

          {/* Selected tags, removable one by one */}
          {selectedTags.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {selectedTags.map((t, i) => (
                <span key={t.id} className="inline-flex items-center">
                  {i > 0 && (
                    <span aria-hidden className="mr-1.5 text-[10px] text-zinc-300">
                      {tagOf(selected[i - 1])?.group !== t.group ? '且' : '或'}
                    </span>
                  )}
                  <button
                    onClick={() => toggle(t.id)}
                    className="pressable inline-flex h-7 items-center gap-1.5 rounded-full border border-accent/25 bg-accent/[0.07] pl-2.5 pr-1.5 text-[12px] text-accent-strong hover:bg-accent/12"
                  >
                    <span className="text-[10px] uppercase tracking-wide text-accent/60">{GROUP_LABEL[t.group]}</span>
                    {t.label}
                    <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
                      <path d="m3 3 6 6M9 3 3 9" strokeLinecap="round" />
                    </svg>
                  </button>
                </span>
              ))}
              <button
                onClick={() => patch({ tag: null })}
                className="pressable ml-1 rounded px-1.5 py-1 text-[11.5px] text-zinc-500 hover:bg-zinc-500/8 hover:text-[var(--ink-soft)]"
              >
                全部清除
              </button>
            </div>
          )}
        </header>

        <PaperGrid papers={shown} query={q} onOpenAbstract={setReading} />

        {shown.length < papers.length && (
          <div className="mt-4 flex justify-center">
            <button
              onClick={() => setPage((n) => n + 1)}
              className="pressable rounded-lg border border-zinc-500/15 bg-[var(--surface)] px-4 py-2 text-[13px] text-[var(--ink-muted)] hover:border-zinc-500/30 hover:text-[var(--ink)] dark:border-zinc-400/20 dark:bg-[var(--surface)]/[0.05] dark:text-zinc-300 dark:hover:text-white"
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

      {reading && <AbstractDialog paper={reading} onClose={() => setReading(null)} />}
    </div>
  )
}
