import { Link } from 'react-router-dom'
import { venueIndex, venues } from '../lib/data'
import { Breadcrumb, Empty } from '../components/ui'

/** Year landing page. The year is passed as a prop because the router only
 *  exposes it through useParams when the route segment is dynamic. */
export function VenueYear({ year }: { year: string }) {
  const y = Number(year)
  const group = venueIndex.find((g) => g.year === y)

  if (!group)
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Empty>
          没有 {year} 年的数据。
          <Link to="/" className="ml-1 text-accent-strong">
            返回首页
          </Link>
        </Empty>
      </div>
    )

  const total = group.items.reduce((s, i) => s + i.count, 0)

  return (
    <div className="mx-auto max-w-5xl px-5 py-7 md:px-8 md:py-9">
      <Breadcrumb items={[{ label: '首页', to: '/' }, { label: `${y} 年` }]} />
      <div className="mb-5">
        <div className="eyebrow mb-1.5">Venues</div>
        <h1 className="title text-[26px] text-zinc-900 md:text-[30px]">{y} 年会议期刊</h1>
        <p className="mt-1.5 text-[13px] text-zinc-500">
          共 <span className="numeric">{total.toLocaleString()}</span> 篇 · {group.items.length} 个会场
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {group.items.map((it, i) => {
          const slug = it.href.replace(/\.md$/, '').replace('/', '-')
          const doc = venues.find((v) => `${v.year}-${v.venue}` === slug)
          return (
            <Link
              key={it.href}
              to={`/venue/${slug}`}
              className="card card-interactive animate-rise group flex flex-col p-4"
              style={{ animationDelay: `${Math.min(i, 12) * 25}ms` }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="title text-[16px] text-zinc-900 transition-colors group-hover:text-accent-strong">
                  {it.label}
                </span>
                <span className="numeric font-mono text-[11px] text-zinc-400">{it.count}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-zinc-500">{doc?.title ?? it.label}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
