import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { allPapers, changelog } from '../lib/data'
import { Markdown, SourceBanner } from '../lib/markdown'
import { PageHeader, Segmented } from '../components/ui'

const byTitle = new Map(allPapers.map((p) => [p.title.toLowerCase(), p]))

export function ChangelogPage() {
  const [q, setQ] = useState('')
  const [mode, setMode] = useState<'timeline' | 'source'>('timeline')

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
    <div className="mx-auto max-w-4xl px-5 py-7 md:px-8 md:py-9">
      <PageHeader
        eyebrow="Changelog.md"
        title="更新记录"
        meta={
          <>
            {changelog.length} 次更新 · 新增 {totalAdds} 条
            {changelog[0]?.date && <> · 最近 {changelog[0].date}</>}
          </>
        }
        actions={
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'timeline', label: '时间线' },
              { value: 'source', label: '原始 Markdown' },
            ]}
          />
        }
      />

      {mode === 'source' ? (
        <div className="animate-fade">
          <SourceBanner path="Changelog.md" />
          <div className="card p-5 md:p-7">
            <Markdown slug="changelog" />
          </div>
        </div>
      ) : (
        <div className="animate-fade">
          <div className="relative mb-6">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="在更新记录中搜索"
              className="h-9 w-full rounded-full border border-zinc-500/12 bg-zinc-500/6 pl-8 pr-3 text-[13px] outline-none transition-all duration-300 placeholder:text-zinc-400 focus:border-accent/40 focus:bg-white focus:shadow-[0_0_0_3px_rgba(109,86,242,0.12)]"
            />
            <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" fill="none">
              <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.7" />
              <path d="m13.2 13.2 3 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </div>

          <ol className="relative ml-2 space-y-7 border-l border-[var(--hairline)] pl-6">
            {entries.map((e, i) => (
              <li key={`${e.date}-${i}`} className="relative">
                <span className="absolute -left-[30px] top-1 grid h-2.5 w-2.5 place-items-center rounded-full bg-white ring-1 ring-accent/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                </span>
                <div className="numeric sticky top-16 z-10 mb-2 -mt-1 inline-block rounded-full bg-white/80 px-2 py-0.5 text-[12px] font-semibold text-zinc-900 backdrop-blur">
                  {e.date || '未标注日期'}
                </div>
                <ul className="space-y-0.5">
                  {e.items.map((it, j) =>
                    it.type === 'add' ? (
                      <ChangelogAdd key={j} title={it.title!} />
                    ) : (
                      <li key={j} className="rounded-lg bg-amber-500/8 px-2.5 py-1.5 text-[12px] text-amber-800">
                        Archive papers accepted to {it.text}
                      </li>
                    ),
                  )}
                </ul>
              </li>
            ))}
          </ol>
          {!entries.length && <p className="mt-6 text-[13px] text-zinc-500">没有匹配记录。</p>}
        </div>
      )}
    </div>
  )
}

function ChangelogAdd({ title }: { title: string }) {
  const paper = byTitle.get(title.toLowerCase())
  return (
    <li className="text-[13px] leading-relaxed">
      {paper ? (
        <Link
          to={`/paper/${encodeURIComponent(paper.id)}`}
          className="group inline-flex items-start gap-1.5 text-zinc-600 transition-colors hover:text-accent-strong"
        >
          <span className="mt-[3px] text-[10px] text-accent/40 transition-colors group-hover:text-accent">＋</span>
          <span className="group-hover:underline group-hover:underline-offset-2">{title}</span>
        </Link>
      ) : (
        <span className="inline-flex items-start gap-1.5 text-zinc-600">
          <span className="mt-[3px] text-[10px] text-zinc-300">＋</span>
          {title}
        </span>
      )}
    </li>
  )
}
