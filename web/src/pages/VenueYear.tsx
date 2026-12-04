import { Link, useParams } from 'react-router-dom'
import { venueIndex, venues } from '../lib/data'

export function VenueYear() {
  const { year } = useParams()
  const y = Number(year)
  const group = venueIndex.find((g) => g.year === y)
  if (!group) return <NotFound label={`${year ?? ''}`} />

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="text-xl font-semibold text-zinc-900">{y} 年会议期刊</h1>
      <p className="mt-1 text-sm text-zinc-500">共 {group.items.reduce((s, i) => s + i.count, 0)} 篇 · {group.items.length} 个会场</p>
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {group.items.map((it) => {
          const slug = it.href.replace(/\.md$/, '').replace('/', '-')
          const doc = venues.find((v) => `${v.year}-${v.venue}` === slug)
          return (
            <Link
              key={it.href}
              to={`/venue/${slug}`}
              className="rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-indigo-300 hover:shadow-sm"
            >
              <div className="flex items-baseline justify-between">
                <span className="text-base font-semibold text-zinc-900">{it.label}</span>
                <span className="font-mono text-xs text-zinc-400">{it.count} 篇</span>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-zinc-500">{doc?.title ?? it.label}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

function NotFound({ label }: { label: string }) {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16 text-center text-sm text-zinc-500">
      没有 {label} 年的数据。<Link to="/" className="text-indigo-600">返回首页</Link>
    </div>
  )
}
