import { Link } from 'react-router-dom'
import { archive, index, pool, stats, surveys, venueIndex } from '../lib/data'
import { StatTile } from '../components/ui'

export function Home() {
  const newest = [...venueIndex].sort((a, b) => b.year - a.year)[0]
  const latest = newest?.items[0]
    ? { label: newest.items[0].label, year: newest.year, slug: newest.items[0].href.replace(/\.md$/, '').replace('/', '-') }
    : null
  const recent = pool.papers.slice(0, 6)

  return (
    <div className="mx-auto max-w-6xl px-5 pb-4 pt-7 md:px-8 md:pt-10">
      {/* Hero */}
      <section className="glass animate-rise relative overflow-hidden rounded-[28px] px-6 py-9 md:px-10 md:py-12">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(109,86,242,0.13),transparent_66%)]" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.1),transparent_70%)]" />
        <div className="relative">
          <div className="eyebrow mb-3 flex items-center gap-2">
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            3D Gaussian Splatting · Paper Index
          </div>
          <h1 className="display max-w-[16ch] text-[34px] text-zinc-900 md:text-[46px]">
            3D Gaussian{' '}
            <span className="bg-[linear-gradient(100deg,#5533ea,#7c5cf6_45%,#2f8ee8)] bg-clip-text text-transparent">
              Splatting
            </span>{' '}
            Papers
          </h1>
          <p className="mt-4 max-w-[50ch] text-[14px] leading-relaxed text-zinc-500">
            按会议、期刊与归档时间浏览全部论文，含作者、单位、代码链接与中英双语摘要。
          </p>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[12.5px] text-zinc-400">
            <span>
              <span className="numeric font-semibold text-zinc-700">{venueIndex.reduce((s, g) => s + g.items.length, 0)}</span> 个会场
            </span>
            <span className="text-zinc-300">·</span>
            <span>
              <span className="numeric font-semibold text-zinc-700">{stats.abs.toLocaleString()}</span> 篇摘要页
            </span>
            <span className="text-zinc-300">·</span>
            <span>
              <span className="numeric font-semibold text-zinc-700">{stats.changelogEntries}</span> 次更新
            </span>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Link
              to={latest ? `/venue/${latest.slug}` : '/'}
              className="pressable rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-white shadow-[0_10px_24px_-14px_rgba(20,19,26,0.9)] hover:bg-zinc-800"
            >
              {latest ? `最新：${latest.year} ${latest.label}` : '开始浏览'}
            </Link>
            <Link
              to="/papers"
              className="pressable rounded-full border border-zinc-500/15 bg-white px-4 py-2 text-[13px] text-zinc-700 hover:border-zinc-500/30"
            >
              浏览摘要库
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label="正式分类收录" value={stats.venues.toLocaleString()} hint="会议 / 期刊文档" />
        <StatTile label="去重后论文" value={stats.unique.toLocaleString()} hint={`${stats.absOnly} 篇仅存于 abs/`} />
        <StatTile label="归档时间切片" value={stats.archive.toLocaleString()} hint={`${archive.length} 个快照`} />
        <StatTile label="当前条目池" value={pool.papers.length.toLocaleString()} hint="待归档的最新收录" />
      </section>

      {/* Venues + archive */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="title text-[17px] text-zinc-900">会议期刊</h2>
            <span className="text-[12px] text-zinc-400">按年份整理</span>
          </div>
          <div className="space-y-5">
            {venueIndex.map((g) => (
              <div key={g.year}>
                <Link to={`/${g.year}`} className="mb-2 flex items-center gap-3 text-[11px] font-medium text-zinc-400 transition-colors hover:text-zinc-700">
                  {g.year}
                  <span className="h-px flex-1 bg-[var(--hairline)]" />
                </Link>
                <div className="flex flex-wrap gap-2">
                  {g.items.map((it) => (
                    <Link
                      key={it.href}
                      to={`/venue/${it.href.replace(/\.md$/, '').replace('/', '-')}`}
                      className="pressable group flex items-center gap-2 rounded-full border border-zinc-500/12 bg-white px-3 py-1.5 text-[13px] text-zinc-700 shadow-[0_1px_0_rgba(255,255,255,0.8)_inset] transition-colors hover:border-accent/30 hover:text-accent-strong"
                    >
                      {it.label}
                      <span className="numeric font-mono text-[10.5px] text-zinc-400 group-hover:text-accent/70">{it.count}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="space-y-5">
          <div>
            <h2 className="title mb-3 text-[17px] text-zinc-900">归档论文</h2>
            <div className="card overflow-hidden !rounded-2xl p-0">
              {surveys.map((s) => (
                <Link
                  key={s.slug}
                  to={`/archive/${s.slug}`}
                  className="flex items-center justify-between px-3.5 py-2.5 transition-colors hover:bg-accent/[0.04]"
                >
                  <span className="text-[13px] text-zinc-700">Survey Papers</span>
                  <span className="numeric text-[11px] text-zinc-400">{s.count}</span>
                </Link>
              ))}
              <div className="h-px bg-[var(--hairline)]" />
              {archive.map((a) => (
                <Link
                  key={a.slug}
                  to={`/archive/${a.slug}`}
                  className="flex items-center justify-between px-3.5 py-2.5 transition-colors hover:bg-accent/[0.04]"
                >
                  <span className="text-[13px] text-zinc-700">{a.label}</span>
                  <span className="numeric text-[11px] text-zinc-400">{a.count}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[linear-gradient(160deg,rgba(109,86,242,0.08),rgba(56,189,248,0.06))] p-4 text-[12px] leading-relaxed text-zinc-600">
            <div className="mb-1.5 text-[12px] font-semibold text-zinc-800">关于本站</div>
            <p>
              README、年份会议文档、<code className="rounded bg-white/80 px-1">abs/</code> 摘要、归档切片与 Changelog
              在构建时解析为静态数据，无后端。
            </p>
            <p className="mt-2 text-zinc-400">数据生成于 {new Date(index.generatedAt).toLocaleString()}</p>
          </div>
        </aside>
      </div>

      {/* Latest pool */}
      <section className="mt-10">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <div>
            <h2 className="title text-[17px] text-zinc-900">当前条目池</h2>
            <p className="mt-0.5 text-[12px] text-zinc-500">尚未归入具体会议的最新收录</p>
          </div>
          <Link to="/pool" className="pressable rounded-full px-3 py-1.5 text-[12px] text-accent-strong hover:bg-accent/8">
            全部 {pool.papers.length} 篇 →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {recent.map((p, i) => (
            <Link
              key={p.id}
              to={`/paper/${encodeURIComponent(p.id)}`}
              className="card card-interactive animate-rise group p-4"
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <h3 className="title line-clamp-2 text-[14px] text-zinc-900 group-hover:text-accent-strong">{p.title}</h3>
              <p className="mt-2 font-mono text-[11px] text-zinc-400">arXiv:{p.arxivId}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
