import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/* Small shared primitives. Everything here keeps press feedback on
 * pointer-down and motion on the compositor (transform / opacity). */

export function Chip({
  children,
  tone = 'neutral',
  mono = false,
}: {
  children: ReactNode
  tone?: 'neutral' | 'accent' | 'green' | 'ink' | 'amber' | 'outline'
  mono?: boolean
}) {
  const tones: Record<string, string> = {
    neutral: 'bg-zinc-500/8 text-zinc-600',
    accent: 'bg-accent/10 text-accent-strong',
    green: 'bg-emerald-500/10 text-emerald-700',
    ink: 'bg-ink text-white/90',
    amber: 'bg-amber-500/12 text-amber-700',
    outline: 'border border-dashed border-zinc-300 text-zinc-400',
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] leading-5 ${mono ? 'font-mono tracking-tight' : ''} ${tones[tone]}`}
    >
      {children}
    </span>
  )
}

export function Toggle({
  active,
  onClick,
  children,
  className = '',
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`pressable rounded-full border px-3 py-1.5 text-[13px] ${className} ${
        active
          ? 'border-accent/30 bg-accent/10 text-accent-strong shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]'
          : 'border-zinc-500/15 bg-white text-zinc-600 hover:border-zinc-500/30 hover:text-zinc-900'
      }`}
    >
      {children}
    </button>
  )
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="relative inline-flex rounded-full border border-zinc-500/12 bg-zinc-500/6 p-0.5" role="tablist">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`relative rounded-full px-3 py-1.5 text-[13px] transition-colors duration-200 ${
              active ? 'text-zinc-900' : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            {active && (
              <span className="animate-fade absolute inset-0 rounded-full bg-white shadow-[0_1px_3px_rgba(20,19,26,0.12),0_0_0_0.5px_rgba(20,19,26,0.04)]" />
            )}
            <span className="relative">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card px-4 py-3.5">
      <div className="numeric text-[28px] font-semibold text-zinc-900">{value}</div>
      <div className="mt-0.5 text-[12px] text-zinc-500">{label}</div>
      {hint && <div className="mt-0.5 text-[11px] text-zinc-400">{hint}</div>}
    </div>
  )
}

export function PageHeader({
  eyebrow,
  title,
  meta,
  actions,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  meta?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && <div className="eyebrow mb-1.5">{eyebrow}</div>}
        <h1 className="title text-[26px] text-zinc-900 md:text-[30px]">{title}</h1>
        {meta && <div className="mt-1.5 text-[13px] text-zinc-500">{meta}</div>}
      </div>
      {actions}
    </div>
  )
}

export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav className="mb-4 flex flex-wrap items-center gap-1 text-[12px] text-zinc-400">
      {items.map((it, i) => (
        <span key={`${it.label}-${i}`} className="inline-flex items-center gap-1">
          {i > 0 && <span className="text-zinc-300">/</span>}
          {it.to ? (
            <Link to={it.to} className="rounded px-0.5 text-zinc-500 transition-colors hover:text-zinc-900">
              {it.label}
            </Link>
          ) : (
            <span className="text-zinc-700">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-dashed border-zinc-300/70 bg-white/50 px-6 py-14 text-center text-[13px] text-zinc-500">
      {children}
    </div>
  )
}

export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="animate-pulse space-y-2.5" aria-busy>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-3 rounded bg-zinc-500/8"
          style={{ width: `${[92, 78, 64, 85][i % 4]}%` }}
        />
      ))}
    </div>
  )
}
