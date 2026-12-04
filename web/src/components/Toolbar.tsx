import type { FilterOptions, SortKey } from '../lib/filters'
import { Toggle } from './ui'

export type FilterState = FilterOptions

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'list', label: '列表顺序' },
  { key: 'new', label: 'arXiv 新→旧' },
  { key: 'old', label: 'arXiv 旧→新' },
  { key: 'title', label: '标题 A→Z' },
  { key: 'venue', label: '会议' },
]

const selectClass =
  'pressable h-9 appearance-none rounded-full border border-zinc-500/15 bg-white pl-3.5 pr-8 text-[13px] text-zinc-700 outline-none transition hover:border-zinc-500/30 focus:border-accent/40'

export function Toolbar({
  state,
  onChange,
  total,
  shown,
}: {
  state: FilterState
  onChange: (s: FilterState) => void
  total: number
  shown: number
}) {
  const set = (patch: Partial<FilterState>) => onChange({ ...state, ...patch })
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <div className="relative min-w-52 flex-1">
        <input
          value={state.q}
          onChange={(e) => set({ q: e.target.value })}
          placeholder="在本页内筛选：标题 / 作者 / 单位 / arXiv ID"
          className="h-9 w-full rounded-full border border-zinc-500/12 bg-zinc-500/6 pl-8 pr-3 text-[13px] text-zinc-800 outline-none transition-all duration-300 placeholder:text-zinc-400 focus:border-accent/40 focus:bg-white focus:shadow-[0_0_0_3px_rgba(109,86,242,0.12)]"
        />
        <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" fill="none">
          <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="m13.2 13.2 3 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </div>

      <div className="relative">
        <select
          value={state.sort}
          onChange={(e) => set({ sort: e.target.value as SortKey })}
          className={selectClass}
          aria-label="排序方式"
        >
          {SORTS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
        <svg viewBox="0 0 12 12" className="pointer-events-none absolute right-3 top-1/2 h-2.5 w-2.5 -translate-y-1/2 text-zinc-400" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="m2.5 4.5 3.5 3.5 3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <Toggle active={state.onlyCode} onClick={() => set({ onlyCode: !state.onlyCode })}>
        有代码
      </Toggle>
      <Toggle active={state.onlyZh} onClick={() => set({ onlyZh: !state.onlyZh })}>
        中英摘要
      </Toggle>

      <span className="numeric ml-auto text-[12px] text-zinc-500">
        {shown} / {total}
      </span>
    </div>
  )
}
