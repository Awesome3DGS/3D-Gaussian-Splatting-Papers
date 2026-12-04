import { useEffect, useRef, useState } from 'react'

export interface MenuItem<T extends string> {
  value: T
  label: string
  hint?: string
}

/**
 * A styled listbox for small option sets. The native <select> popup is drawn by
 * the OS, which is where the styling tends to break, so this renders its own
 * surface using the same tokens as the rest of the UI.
 */
export function MenuSelect<T extends string>({
  value,
  options,
  onChange,
  label,
  align = 'right',
}: {
  value: T
  options: MenuItem<T>[]
  onChange: (v: T) => void
  label: string
  align?: 'left' | 'right'
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(() => Math.max(0, options.findIndex((o) => o.value === value)))
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const current = options.find((o) => o.value === value) ?? options[0]

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('mousedown', onDown)
    list.current?.focus()
    return () => window.removeEventListener('mousedown', onDown)
  }, [open])

  const choose = (v: T) => {
    onChange(v)
    setOpen(false)
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}：${current.label}`}
        onClick={() => {
          setActive(Math.max(0, options.findIndex((o) => o.value === value)))
          setOpen((v) => !v)
        }}
        className={`pressable flex h-8 items-center gap-1.5 rounded-lg border border-zinc-500/15 bg-[var(--surface)] pl-3 pr-2 text-[12.5px] text-[var(--ink-soft)] hover:border-zinc-500/30 dark:border-zinc-400/20 ${
          open ? 'border-zinc-500/30' : ''
        }`}
      >
        <span className="text-[11px] text-zinc-400">{label}</span>
        <span className="text-[var(--ink)]">{current.label}</span>
        <svg
          viewBox="0 0 12 12"
          className={`ml-0.5 size-2.5 text-zinc-400 transition-transform duration-[var(--dur-enter)] ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden
        >
          <path d="m2.5 4.5 3.5 3.5 3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          ref={list}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`menu-${String(current.value)}`}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((i) => {
                const next = e.key === 'ArrowDown' ? Math.min(i + 1, options.length - 1) : Math.max(i - 1, 0)
                return next
              })
            } else if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              const picked = options[active]
              if (picked) choose(picked.value)
            } else if (e.key === 'Escape' || e.key === 'Tab') {
              setOpen(false)
            }
          }}
          className={`animate-materialize absolute top-[calc(100%+6px)] z-50 w-[176px] origin-top overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-1 shadow-[0_2px_6px_rgba(20,19,26,0.05),0_24px_50px_-24px_rgba(20,19,26,0.4)] outline-none dark:shadow-[0_24px_50px_-20px_rgba(0,0,0,0.9)] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {options.map((o, i) => {
            const selected = o.value === value
            return (
              <button
                key={o.value}
                id={`menu-${String(o.value)}`}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(o.value)}
                className={`flex h-8 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-[12.5px] transition-colors duration-[var(--dur-feedback)] ${
                  i === active ? 'bg-zinc-500/[0.08]' : ''
                } ${selected ? 'font-medium text-[var(--ink)]' : 'text-[var(--ink-soft)]'}`}
              >
                <span className="flex-1 text-left">{o.label}</span>
                {o.hint && <span className="text-[10.5px] text-zinc-400">{o.hint}</span>}
                {/* The tick marks the current value; it sits at the trailing edge like a radio. */}
                <svg
                  viewBox="0 0 10 10"
                  className={`size-2.5 shrink-0 text-accent ${selected ? 'opacity-100' : 'opacity-0'}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden
                >
                  <path d="m2 5.2 2.1 2.1L8 3.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
