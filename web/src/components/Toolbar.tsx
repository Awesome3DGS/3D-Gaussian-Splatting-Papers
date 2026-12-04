import type { FilterOptions, SortKey } from '../lib/filters'
import { SearchIcon } from './icons'
import { Toggle } from './ui'

export type FilterState = FilterOptions

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'list', label: '列表顺序' },
  { key: 'new', label: 'arXiv 新→旧' },
  { key: 'old', label: 'arXiv 旧→新' },
  { key: 'title', label: '标题 A→Z' },
  { key: 'venue', label: '会议' },
]

/** One control size for every item in the bar (36px), so nothing sits off-baseline. */
const control = 'h-9 rounded-lg'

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
    <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
      <div className="relative col-span-2 sm:col-span-1">
        <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
        <input
          value={state.q}
          onChange={(e) => set({ q: e.target.value })}
          placeholder="筛选本页"
          aria-label="筛选本页：标题、作者、单位或 arXiv ID"
          title="标题 / 作者 / 单位 / arXiv ID，多个词用空格分隔"
          className={`${control} w-full border border-zinc-500/12 bg-zinc-500/6 pl-8 pr-3 text-[13px] text-zinc-800 outline-none transition-colors duration-[var(--dur-feedback)] placeholder:text-zinc-400 focus:border-accent/40 focus:bg-white`}
        />
      </div>

      <div className="relative">
        <select
          value={state.sort}
          onChange={(e) => set({ sort: e.target.value as SortKey })}
          className={`${control} pressable w-full appearance-none border border-zinc-500/15 bg-white pl-3 pr-8 text-[13px] text-zinc-700 outline-none transition-colors duration-[var(--dur-feedback)] hover:border-zinc-500/30 focus:border-accent/40 sm:w-auto`}
          aria-label="排序方式"
        >
          {SORTS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
        <svg
          viewBox="0 0 12 12"
          className="pointer-events-none absolute right-3 top-1/2 h-2.5 w-2.5 -translate-y-1/2 text-zinc-400"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden
        >
          <path d="m2.5 4.5 3.5 3.5 3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <div className="col-span-2 flex items-center gap-2 sm:col-span-2">
        <Toggle active={state.onlyCode} onClick={() => set({ onlyCode: !state.onlyCode })} className={control}>
          有代码
        </Toggle>
        <Toggle active={state.onlyZh} onClick={() => set({ onlyZh: !state.onlyZh })} className={control}>
          中英摘要
        </Toggle>
        <span className="numeric ml-auto text-[12px] text-zinc-500">
          {shown} / {total}
        </span>
      </div>
    </div>
  )
}
