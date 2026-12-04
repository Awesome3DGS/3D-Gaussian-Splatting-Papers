import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { changelog, allPapers } from '../lib/data'
import { Markdown, SourceBanner } from '../lib/markdown'

const byTitle = new Map(allPapers.map((p) => [p.title.toLowerCase(), p]))

export function ChangelogPage() {
  const [q, setQ] = useState('')
  const [showSource, setShowSource] = useState(false)

  const entries = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return changelog
    return changelog
      .map((e) => ({
        ...e,
        items: e.items.filter((it) => (it.title ?? it.text ?? '').toLowerCase().includes(term)),
      }))
      .filter((e) => e.items.length)
  }, [q])

  const totalAdds = changelog.reduce((s, e) => s + e.items.filter((i) => i.type === 'add').length, 0)

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900">Changelog</h1>
          <p className="mt-1 text-sm text-zinc-500">
            {changelog.length} 次更新 · 新增 {totalAdds} 条
            {changelog[0]?.date && <span> · 最近 {changelog[0].date}</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜索标题或会议"
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-400"
          />
          <button
            onClick={() => setShowSource(!showSource)}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-600 hover:text-zinc-900"
          >
            {showSource ? '时间线' : '原始 Markdown'}
          </button>
        </div>
      </div>

      {showSource ? (
        <div className="mt-6">
          <SourceBanner path="Changelog.md" />
          <div className="rounded-xl border border-zinc-200 bg-white p-6">
            <Markdown slug="changelog" />
          </div>
        </div>
      ) : (
        <ol className="mt-6 space-y-6 border-l border-zinc-200 pl-5">
          {entries.map((e, i) => (
            <li key={`${e.date}-${i}`} className="relative">
              <span className="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-indigo-500 ring-1 ring-indigo-200" />
              <div className="text-sm font-semibold text-zinc-900">{e.date || '未标注日期'}</div>
              <ul className="mt-2 space-y-1">
                {e.items.map((it, j) =>
                  it.type === 'add' ? (
                    <ChangelogAdd key={j} title={it.title!} />
                  ) : (
                    <li key={j} className="rounded-md bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800">
                      📦 Archive papers accepted to {it.text}
                    </li>
                  ),
                )}
              </ul>
            </li>
          ))}
        </ol>
      )}
      {!showSource && !entries.length && <p className="mt-6 text-sm text-zinc-500">没有匹配记录。</p>}
    </div>
  )
}

function ChangelogAdd({ title }: { title: string }) {
  const paper = byTitle.get(title.toLowerCase())
  return (
    <li className="text-sm">
      <span className="mr-1.5 text-zinc-300">＋</span>
      {paper ? (
        <Link to={`/paper/${encodeURIComponent(paper.id)}`} className="text-zinc-700 hover:text-indigo-700 hover:underline">
          {title}
        </Link>
      ) : (
        <span className="text-zinc-700">{title}</span>
      )}
    </li>
  )
}
