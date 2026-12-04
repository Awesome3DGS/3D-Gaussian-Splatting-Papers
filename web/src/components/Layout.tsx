import { Link, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { REPO_URL } from '../config'
import { GitHubIcon } from './icons'
import { ThemeToggle } from './ThemeToggle'
import { SearchBox } from './SearchBox'

/** Single-page shell: brand, one search field, and a link to the source repo. */
export function Layout() {
  const location = useLocation()
  const last = useRef(location.pathname + location.search)

  // Filtering lives in the URL; only reset scroll when the query really changes.
  useEffect(() => {
    const now = location.pathname + location.search
    if (last.current === now) return
    last.current = now
    window.scrollTo({ top: 0 })
  }, [location.pathname, location.search])

  return (
    <div className="page-glow min-h-dvh">
      <header className="glass-strong sticky top-0 z-40 border-0 border-b border-[var(--hairline)]">
        <div className="mx-auto flex h-14 max-w-[1560px] items-center gap-3 px-4 md:px-6">
          <Link to="/" className="pressable flex shrink-0 items-center gap-2.5 rounded-lg pr-1">
            <Logo />
            <span className="title hidden text-[14px] text-[var(--ink)] sm:block">3D Gaussian Splatting Papers</span>
          </Link>

          <div className="flex min-w-0 flex-1 justify-center">
            <SearchBox />
          </div>

          <ThemeToggle />

          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="在 GitHub 上查看仓库"
            title="GitHub 仓库"
            className="pressable grid h-9 w-9 shrink-0 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-500/8 hover:text-[var(--ink)]"
          >
            <GitHubIcon />
          </a>
        </div>
      </header>

      <Outlet />
    </div>
  )
}

function Logo() {
  return (
    <span className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-[10px] bg-[linear-gradient(145deg,#8b7bff,#5b3df0_55%,#3b22c9)] shadow-[0_4px_14px_-6px_rgba(91,61,240,0.9),inset_0_1px_0_rgba(255,255,255,0.45)]">
      <span className="absolute -right-2 -top-2 h-5 w-5 rounded-full bg-[var(--surface)] blur-[6px]" />
      <span className="text-[11px] font-bold tracking-[-0.04em] text-white">3D</span>
    </span>
  )
}
