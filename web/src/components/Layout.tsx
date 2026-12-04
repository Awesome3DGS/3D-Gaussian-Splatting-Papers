import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { REPO_URL } from '../config'
import { index, stats, venueIndex } from '../lib/data'
import { SearchBox } from './SearchBox'
import { Sidebar } from './Sidebar'

const NAV = [
  { to: '/', label: '总览', end: true },
  { to: '/pool', label: '条目池' },
  { to: '/papers', label: '摘要库' },
  { to: '/changelog', label: 'Changelog' },
  { to: '/files', label: '文档' },
]

function NavItem({ to, children, end = false }: { to: string; children: React.ReactNode; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `pressable shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] ${
          isActive ? 'bg-ink text-white' : 'text-zinc-600 hover:bg-zinc-500/8 hover:text-zinc-900'
        }`
      }
    >
      {children}
    </NavLink>
  )
}

export function Layout() {
  const [navOpen, setNavOpen] = useState(false)
  const [openFor, setOpenFor] = useState<string | null>(null)
  const location = useLocation()
  const lastPath = useRef(location.pathname)
  const drawerOpen = navOpen && openFor === location.pathname
  const activeVenueHref = venueIndex
    .flatMap((g) => g.items)
    .find((it) => location.pathname === `/venue/${it.href.replace(/\.md$/, '').replace('/', '-')}`)?.href

  // Client-side navigation (e.g. breadcrumb / search result): return to the top.
  useEffect(() => {
    if (lastPath.current === location.pathname) return
    lastPath.current = location.pathname
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setNavOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="page-glow min-h-dvh">
      <header className="glass-strong sticky top-0 z-40 border-0 border-b border-[var(--hairline)]">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-2 px-3 sm:px-5">
          <button
            className="pressable -ml-1 grid h-9 w-9 place-items-center rounded-full text-zinc-500 hover:bg-zinc-500/8 hover:text-zinc-900 lg:hidden"
            onClick={() => {
              setOpenFor(location.pathname)
              setNavOpen((v) => !v)
            }}
            aria-label="切换导航"
            aria-expanded={drawerOpen}
          >
            <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M3.5 6h13M3.5 10h13M3.5 14h13" strokeLinecap="round" />
            </svg>
          </button>

          <Link to="/" className="pressable flex shrink-0 items-center gap-2.5 pr-1">
            <Logo />
            <span className="title hidden text-[14px] text-zinc-900 sm:block">3D Gaussian Splatting Papers</span>
          </Link>

          <div className="mx-1 flex min-w-0 flex-1 justify-center">
            <SearchBox />
          </div>

          <nav className="hidden items-center gap-0.5 md:flex">
            {NAV.map((n) => (
              <NavItem key={n.to} to={n.to} end={n.end}>
                {n.label}
              </NavItem>
            ))}
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="pressable ml-1 rounded-full px-3 py-1.5 text-[13px] text-zinc-500 hover:bg-zinc-500/8 hover:text-zinc-900"
            >
              GitHub ↗
            </a>
          </nav>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1400px]">
        {/* Desktop rail */}
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 overflow-y-auto px-3 py-5 lg:block">
          <Sidebar activeHref={activeVenueHref} />
        </aside>

        {/* Mobile drawer — enters and leaves along the same path */}
        <div
          className={`fixed inset-0 z-30 lg:hidden ${drawerOpen ? '' : 'pointer-events-none'}`}
          aria-hidden={!drawerOpen}
        >
          <button
            aria-label="关闭导航"
            onClick={() => setNavOpen(false)}
            className={`absolute inset-0 bg-ink/25 backdrop-blur-[2px] transition-opacity duration-300 ${
              navOpen ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <div
            className={`glass-strong absolute inset-y-0 left-0 w-[276px] overflow-y-auto border-0 px-4 pb-10 pt-[4.5rem] shadow-2xl transition-transform duration-500 [transition-timing-function:var(--ease-spring)] ${
              navOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <Sidebar activeHref={activeVenueHref} onNavigate={() => setNavOpen(false)} />
          </div>
        </div>

        <main className="min-w-0 flex-1">
          <div className="md:hidden">
            <nav className="flex gap-1 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {NAV.map((n) => (
                <NavItem key={n.to} to={n.to} end={n.end}>
                  {n.label}
                </NavItem>
              ))}
            </nav>
          </div>
          <Outlet />
          <footer className="mt-10 border-t border-[var(--hairline)] px-6 py-7 text-[12px] leading-relaxed text-zinc-400">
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

function Logo() {
  return (
    <span className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-[10px] bg-[linear-gradient(145deg,#8b7bff,#5b3df0_55%,#3b22c9)] shadow-[0_4px_14px_-6px_rgba(91,61,240,0.9),inset_0_1px_0_rgba(255,255,255,0.45)]">
      <span className="absolute -right-2 -top-2 h-5 w-5 rounded-full bg-white/30 blur-[6px]" />
      <span className="text-[11px] font-bold tracking-[-0.04em] text-white">3D</span>
    </span>
  )
}
