import type { FilterOptions, SortKey } from '../lib/filters'

export type FilterState = FilterOptions

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'list', label: '列表顺序' },
  { key: 'new', label: 'arXiv 新→旧' },
  { key: 'old', label: 'arXiv 旧→新' },
  { key: 'title', label: '标题 A→Z' },
  { key: 'venue', label: '会议' },
]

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
      <div className="relative min-w-56 flex-1">
        <input
          value={state.q}
          onChange={(e) => set({ q: e.target.value })}
          placeholder="在本页内筛选：标题 / 作者 / 单位 / arXiv ID"
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none placeholder:text-zinc-400 focus:border-indigo-400"
        />
      </div>
      <select
        value={state.sort}
        onChange={(e) => set({ sort: e.target.value as SortKey })}
        className="rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-sm text-zinc-700 outline-none focus:border-indigo-400"
      >
        {SORTS.map((s) => (
          <option key={s.key} value={s.key}>
            排序：{s.label}
          </option>
        ))}
      </select>
      <Toggle active={state.onlyCode} onClick={() => set({ onlyCode: !state.onlyCode })}>
        有代码
      </Toggle>
      <Toggle active={state.onlyZh} onClick={() => set({ onlyZh: !state.onlyZh })}>
        中英摘要
      </Toggle>
      <span className="ml-auto text-xs text-zinc-500">
        {shown} / {total} 篇
      </span>
    </div>
  )
}

function Toggle({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-2.5 py-2 text-sm transition ${
        active
          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
          : 'border-zinc-300 bg-white text-zinc-600 hover:border-zinc-400'
      }`}
    >
      {children}
    </button>
  )
}
