import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { REPO_URL } from '../config'
import { index, stats, venueIndex } from '../lib/data'
import { GitHubIcon, MenuIcon } from './icons'
import { SearchBox } from './SearchBox'
import { Sidebar } from './Sidebar'

const NAV = [
  { to: '/', label: '总览', end: true },
  { to: '/pool', label: '条目池' },
  { to: '/papers', label: '摘要库' },
  { to: '/changelog', label: 'Changelog' },
  { to: '/files', label: '文档' },
]

/** Active state is text weight plus a 2px accent rule, never a fill alone. */
function NavItem({ to, children, end = false }: { to: string; children: React.ReactNode; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `pressable relative flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg px-2.5 text-[13px] transition-colors duration-[var(--dur-feedback)] ${
          isActive
            ? 'font-medium text-zinc-900 after:absolute after:inset-x-2.5 after:-bottom-[7px] after:h-0.5 after:rounded-full after:bg-accent'
            : 'text-zinc-600 hover:bg-zinc-500/8 hover:text-zinc-900'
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
            className="pressable -ml-1 grid h-9 w-9 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-500/8 hover:text-zinc-900 lg:hidden"
            onClick={() => {
              setOpenFor(location.pathname)
              setNavOpen((v) => !v)
            }}
            aria-label="切换导航"
            aria-expanded={drawerOpen}
          >
            <MenuIcon />
          </button>

          <Link to="/" className="pressable flex shrink-0 items-center gap-2.5 rounded-lg pr-1">
            <Logo />
            <span className="title hidden text-[14px] text-zinc-900 sm:block">3D Gaussian Splatting Papers</span>
          </Link>

          <div className="mx-1 flex min-w-0 flex-1 justify-center">
            <SearchBox />
          </div>

          <nav className="hidden items-center gap-1 md:flex" aria-label="主导航">
            {NAV.map((n) => (
              <NavItem key={n.to} to={n.to} end={n.end}>
                {n.label}
              </NavItem>
            ))}
            <span aria-hidden className="mx-1 h-4 w-px bg-zinc-500/20" />
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="在 GitHub 上查看仓库"
              title="GitHub 仓库"
              className="pressable grid h-9 w-9 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-500/8 hover:text-zinc-900"
            >
              <GitHubIcon />
            </a>
          </nav>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1400px]">
        {/* Desktop rail. 1024–1279 gets a narrower rail so cards keep their width. */}
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] shrink-0 overflow-y-auto px-3 py-5 lg:block lg:w-[212px] xl:w-[248px]">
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
            className={`absolute inset-0 bg-ink/25 transition-opacity duration-[var(--dur-scene)] ${
              drawerOpen ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <div
            className={`glass-strong absolute inset-y-0 left-0 w-[276px] overflow-y-auto border-0 px-4 pb-10 pt-[4.5rem] shadow-2xl transition-transform duration-[var(--dur-scene)] [transition-timing-function:var(--ease-spring)] ${
              drawerOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <Sidebar activeHref={activeVenueHref} onNavigate={() => setNavOpen(false)} />
          </div>
        </div>

        <main className="min-w-0 flex-1">
          <div className="md:hidden">
            <nav
              className="flex gap-1 overflow-x-auto px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              aria-label="主导航"
            >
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
