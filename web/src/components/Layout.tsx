import { useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { REPO_URL } from '../config'
import { absIndex, archive, index, stats, surveys, venueIndex } from '../lib/data'
import { SearchBox } from './SearchBox'

function NavItem({ to, children, end = false }: { to: string; children: React.ReactNode; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `rounded-md px-2.5 py-1.5 text-sm transition ${
          isActive ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
        }`
      }
    >
      {children}
    </NavLink>
  )
}

export function Layout() {
  const [navOpen, setNavOpen] = useState(false)
  const location = useLocation()
  const flat = venueIndex.flatMap((g) => g.items.map((it) => ({ ...it, year: g.year })))
  const activeVenueHref = flat.find((it) => location.pathname === `/venue/${it.href.replace(/\.md$/, '').replace('/', '-')}`)

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5">
          <button
            className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 lg:hidden"
            onClick={() => setNavOpen(!navOpen)}
            aria-label="切换导航"
          >
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M3 5h14M3 10h14M3 15h14" strokeLinecap="round" />
            </svg>
          </button>
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white">
              3D
            </span>
            <span className="hidden text-sm font-semibold tracking-tight sm:block">
              3D Gaussian Splatting Papers
            </span>
          </Link>
          <div className="ml-2 flex-1">
            <SearchBox />
          </div>
          <nav className="hidden items-center gap-1 md:flex">
            <NavItem to="/" end>
              总览
            </NavItem>
            <NavItem to="/pool">条目池</NavItem>
            <NavItem to="/papers">摘要库</NavItem>
            <NavItem to="/changelog">Changelog</NavItem>
            <NavItem to="/files">文档</NavItem>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="ml-1 rounded-md px-2.5 py-1.5 text-sm text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
            >
              GitHub ↗
            </a>
          </nav>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl">
        <aside
          className={`${
            navOpen ? 'block' : 'hidden'
          } fixed inset-y-0 left-0 top-[49px] z-30 w-64 overflow-y-auto border-r border-zinc-200 bg-white p-3 shadow-xl lg:sticky lg:top-[49px] lg:block lg:h-[calc(100vh-49px)] lg:shrink-0 lg:bg-transparent lg:px-2 lg:shadow-none`}
        >
          <Sidebar activeHref={activeVenueHref?.href} />
        </aside>
        <main className="min-w-0 flex-1">
          <div className="md:hidden">
            <MobileNav />
          </div>
          {navOpen && (
            <button
              aria-label="关闭导航"
              className="fixed inset-0 z-20 bg-zinc-900/20 lg:hidden"
              onClick={() => setNavOpen(false)}
            />
          )}
          <Outlet />
          <footer className="border-t border-zinc-200 px-6 py-6 text-xs text-zinc-500">
            <p>
              论文数据整理自 3D Gaussian Splatting Papers 仓库 · 共 {stats.unique.toLocaleString()} 篇去重论文 ·{' '}
              {index.generatedAt.slice(0, 10)} 构建
            </p>
            <p className="mt-1">本站仅为静态展示，内容版权归原作者所有。</p>
          </footer>
        </main>
      </div>
    </div>
  )
}

function MobileNav() {
  return (
    <nav className="mb-2 flex gap-1 overflow-x-auto border-b border-zinc-200 px-4 py-2">
      <NavItem to="/" end>
        总览
      </NavItem>
      <NavItem to="/pool">条目池</NavItem>
      <NavItem to="/papers">摘要库</NavItem>
      <NavItem to="/changelog">Changelog</NavItem>
      <NavItem to="/files">文档</NavItem>
    </nav>
  )
}

function Sidebar({ activeHref }: { activeHref?: string }) {
  return (
    <div className="space-y-4">
      <div>
        <SidebarTitle>会议期刊</SidebarTitle>
        {venueIndex.map((g) => (
          <div key={g.year} className="mb-2">
            <Link to={`/${g.year}`} className="mb-1 block text-[11px] font-medium text-zinc-400 hover:text-zinc-700">
              {g.year}
            </Link>
            <ul className="grid grid-cols-2 gap-x-1">
              {g.items.map((it) => (
                <li key={it.href}>
                  <Link
                    to={`/venue/${it.href.replace(/\.md$/, '').replace('/', '-')}`}
                    className={`flex items-center justify-between rounded px-1.5 py-0.5 text-[13px] ${
                      activeHref === it.href
                        ? 'bg-indigo-50 font-medium text-indigo-700'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                    }`}
                  >
                    <span className="truncate">{it.label}</span>
                    <span className="ml-1 font-mono text-[10px] text-zinc-400">{it.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div>
        <SidebarTitle>归档论文</SidebarTitle>
        <ul className="space-y-0.5">
          {surveys.map((s) => (
            <li key={s.slug}>
              <Link
                to={`/archive/${s.slug}`}
                className="flex items-center justify-between rounded px-1.5 py-1 text-[13px] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <span>📑 Survey Papers</span>
                <span className="font-mono text-[10px] text-zinc-400">{s.count}</span>
              </Link>
            </li>
          ))}
          {archive.map((a) => (
            <li key={a.slug}>
              <Link
                to={`/archive/${a.slug}`}
                className="flex items-center justify-between rounded px-1.5 py-1 text-[13px] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <span>{a.label}</span>
                <span className="font-mono text-[10px] text-zinc-400">{a.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function AbsIndexPanel() {
  const [q, setQ] = useState('')
  const [limit, setLimit] = useState(200)
  const hits = useMemo(() => {
    const term = q.trim().toLowerCase()
    const list = term ? absIndex.filter((a) => a.t.toLowerCase().includes(term) || a.id.includes(term)) : absIndex
    return list
  }, [q])
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="在 abs 摘要库中查找（标题 / arXiv ID）"
          className="w-full max-w-md rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-400"
        />
        <span className="text-xs text-zinc-500">{hits.length} / {absIndex.length} 篇</span>
      </div>
      <ul className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white">
        {hits.slice(0, limit).map((a) => (
          <li key={a.id}>
            <Link to={`/paper/${encodeURIComponent(a.id)}`} className="flex items-baseline gap-3 px-3 py-2 hover:bg-zinc-50">
              <span className="w-20 shrink-0 font-mono text-[11px] text-zinc-400">{a.id}</span>
              <span className="line-clamp-1 text-[13px] text-zinc-700">{a.t}</span>
            </Link>
          </li>
        ))}
      </ul>
      {hits.length > limit && (
        <button
          onClick={() => setLimit(limit + 300)}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-600 hover:border-zinc-400"
        >
          再显示 300 篇（还有 {hits.length - limit} 篇）
        </button>
      )}
    </div>
  )
}

function SidebarTitle({ children }: { children: React.ReactNode }) {
  return <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">{children}</div>
}
