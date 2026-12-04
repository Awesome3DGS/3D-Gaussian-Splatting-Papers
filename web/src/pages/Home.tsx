import { Link } from 'react-router-dom'
import { archive, index, pool, stats, surveys, venueIndex } from '../lib/data'

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-4 py-3">
      <div className="text-2xl font-semibold tabular-nums text-zinc-900">{value}</div>
      <div className="mt-0.5 text-xs text-zinc-500">{label}</div>
    </div>
  )
}

function VenueChip({ href, label, count }: { href: string; label: string; count: number }) {
  return (
    <Link
      to={href}
      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm text-zinc-700 transition hover:border-indigo-300 hover:text-indigo-700"
    >
      {label}
      <span className="font-mono text-[11px] text-zinc-400">{count}</span>
    </Link>
  )
}

export function Home() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="正式分类收录" value={stats.venues.toLocaleString()} />
        <Stat label="去重后论文" value={stats.unique.toLocaleString()} />
        <Stat label="归档时间切片" value={stats.archive.toLocaleString()} />
        <Stat label="当前条目池" value={pool.papers.length} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <section>
          <h2 className="mb-3 text-sm font-semibold text-zinc-900">📚 会议期刊</h2>
          <div className="space-y-4">
            {venueIndex.map((g) => (
              <div key={g.year}>
                <div className="mb-2 text-xs font-medium text-zinc-500">{g.year}</div>
                <div className="flex flex-wrap gap-2">
                  {g.items.map((it) => (
                    <VenueChip
                      key={it.href}
                      href={`/venue/${it.href.replace(/\.md$/, '').replace('/', '-')}`}
                      label={it.label}
                      count={it.count}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="space-y-6">
          <section>
            <h2 className="mb-3 text-sm font-semibold text-zinc-900">📂 归档论文</h2>
            <div className="space-y-1.5">
              {surveys.map((s) => (
                <Link
                  key={s.slug}
                  to={`/archive/${s.slug}`}
                  className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 hover:border-indigo-300"
                >
                  <span>📑 Survey Papers</span>
                  <span className="font-mono text-[11px] text-zinc-400">{s.count}</span>
                </Link>
              ))}
              {archive.map((a) => (
                <Link
                  key={a.slug}
                  to={`/archive/${a.slug}`}
                  className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 hover:border-indigo-300"
                >
                  <span>{a.label}</span>
                  <span className="font-mono text-[11px] text-zinc-400">{a.count}</span>
                </Link>
              ))}
            </div>
          </section>
          <section className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-xs leading-relaxed text-zinc-600">
            <p className="mb-2 font-medium text-zinc-800">关于本站</p>
            <p>
              页面内容直接来自仓库中的 Markdown：README、各年份会议文档、<code className="rounded bg-white px-1">abs/</code>
              中英摘要、归档切片与 Changelog。数据在构建时解析，仓库更新后自动重新部署。
            </p>
            <p className="mt-2 text-zinc-500">数据生成于 {new Date(index.generatedAt).toLocaleString()}</p>
          </section>
        </aside>
      </div>

      <section className="mt-10">
        <div className="mb-3 flex items-baseline gap-3">
          <h2 className="text-sm font-semibold text-zinc-900">🆕 当前条目池</h2>
          <span className="text-xs text-zinc-500">尚未归入具体会议的最新收录，来自 README 底部条目池</span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {pool.papers.slice(0, 9).map((p) => (
            <Link
              key={p.id}
              to={`/paper/${encodeURIComponent(p.id)}`}
              className="rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300 hover:shadow-sm"
            >
              <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-900">{p.title}</h3>
              <p className="mt-1.5 font-mono text-[11px] text-zinc-400">{p.arxivId}</p>
            </Link>
          ))}
        </div>
        <Link
          to="/pool"
          className="mt-3 inline-block rounded-lg bg-zinc-900 px-3 py-2 text-sm text-white hover:bg-zinc-700"
        >
          查看全部 {pool.papers.length} 篇 →
        </Link>
      </section>
    </div>
  )
}
