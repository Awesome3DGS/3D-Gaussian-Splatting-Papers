import { useEffect, useRef, useState } from 'react'
import { applyTheme, readThemeMode, resolvedTheme, saveThemeMode, type ThemeMode } from '../lib/theme'

const OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'system', label: '跟随系统' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
]

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden focusable="false">
      <circle cx="8" cy="8" r="3" />
      <path d="M8 1.5v1.4M8 13.1v1.4M1.5 8h1.4M13.1 8h1.4M3.4 3.4l1 1M11.6 11.6l1 1M12.6 3.4l-1 1M4.4 11.6l-1 1" strokeLinecap="round" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden focusable="false">
      <path d="M13 9.6A5.2 5.2 0 0 1 6.4 3a5.4 5.4 0 1 0 6.6 6.6Z" strokeLinejoin="round" />
    </svg>
  )
}

function SystemIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden focusable="false">
      <rect x="2" y="3" width="12" height="8" rx="1.2" />
      <path d="M6 13h4" strokeLinecap="round" />
    </svg>
  )
}

const Icon = { system: SystemIcon, light: SunIcon, dark: MoonIcon }

/** Flat icon button: the icon shows the current state, a small menu sets it. */
export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>(() => readThemeMode())
  const [resolved, setResolved] = useState(() => resolvedTheme(mode))
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  // First paint is handled by the inline script in index.html; sync state with it.
  useEffect(() => {
    applyTheme(mode)
    setResolved(resolvedTheme(mode))
  }, [mode])

  // Follow the OS while the mode is "system".
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      if (mode !== 'system') return
      applyTheme('system')
      setResolved(systemResolved())
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [mode])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const choose = (next: ThemeMode) => {
    saveThemeMode(next)
    setMode(next)
    setOpen(false)
  }

  const Current = Icon[mode]
  const label = `主题：${OPTIONS.find((o) => o.value === mode)?.label ?? '跟随系统'}${mode === 'system' ? `（当前${resolved === 'dark' ? '深色' : '浅色'}）` : ''}`

  return (
    <div ref={root} className="relative shrink-0">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        className="pressable grid h-9 w-9 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-500/8 hover:text-[var(--ink)] dark:text-zinc-400 dark:hover:text-white"
      >
        <Current />
      </button>

      {open && (
        <div
          role="menu"
          className="animate-materialize absolute right-0 top-[calc(100%+6px)] z-50 w-[168px] origin-top-right overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-1 shadow-[0_2px_6px_rgba(20,19,26,0.05),0_24px_50px_-24px_rgba(20,19,26,0.4)] dark:bg-zinc-900 dark:shadow-[0_24px_50px_-20px_rgba(0,0,0,0.9)]"
        >
          {OPTIONS.map((o) => {
            const Ico = Icon[o.value]
            const active = o.value === mode
            return (
              <button
                key={o.value}
                role="menuitemradio"
                aria-checked={active}
                onClick={() => choose(o.value)}
                className={`pressable flex h-8 w-full items-center gap-2 rounded-lg px-2 text-[12.5px] ${
                  active
                    ? 'bg-accent/[0.09] font-medium text-accent-strong'
                    : 'text-[var(--ink-muted)] hover:bg-zinc-500/[0.07] dark:text-zinc-300 dark:hover:text-white'
                }`}
              >
                <Ico />
                <span className="flex-1 text-left">{o.label}</span>
                {active && (
                  <svg viewBox="0 0 10 10" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                    <path d="m2 5.2 2.1 2.1L8 3.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function systemResolved() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}
