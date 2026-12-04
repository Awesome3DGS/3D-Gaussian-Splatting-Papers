import type { ReactNode } from 'react'

export function Chip({
  children,
  tone = 'neutral',
  mono = false,
}: {
  children: ReactNode
  tone?: 'neutral' | 'accent' | 'green' | 'ink'
  mono?: boolean
}) {
  const tones: Record<string, string> = {
    neutral: 'bg-zinc-500/8 text-zinc-600',
    accent: 'bg-accent/10 text-accent-strong',
    green: 'bg-emerald-500/10 text-emerald-700',
    ink: 'bg-ink text-white/90',
  }
  return (
    <span
      className={`inline-flex h-[20px] items-center gap-1 rounded-[5px] px-1.5 text-[11px] leading-none ${
        mono ? 'font-mono tracking-tight' : ''
      } ${tones[tone]}`}
    >
      {children}
    </span>
  )
}
