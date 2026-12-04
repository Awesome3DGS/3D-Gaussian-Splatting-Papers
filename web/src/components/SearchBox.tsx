import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { abstractOf, venueTag } from '../lib/data'
import { searchPapers } from '../lib/search'
import { SearchIcon } from './icons'
import { Chip } from './ui'

export function SearchBox() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const nav = useNavigate()

  const hits = useMemo(() => (q.trim().length >= 2 ? searchPapers(q, undefined, 8) : []), [q])
  const expanded = open && q.trim().length >= 2

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA'
      if (e.key === '/' && !typing) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const go = (index: number) => {
    const hit = hits[index]
    if (!hit) return
    nav(`/paper/${encodeURIComponent(hit.paper.id)}`)
    setQ('')
    setOpen(false)
    inputRef.current?.blur()
  }

  const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform)

  return (
    <div className="w-full max-w-[520px]">
      {/* The field is the positioning context, so the panel grows from its trigger. */}
      <div
        className={`relative flex h-9 items-center gap-2 rounded-full border px-3 transition-colors duration-[var(--dur-feedback)] ${
          focused
            ? 'border-accent/40 bg-white shadow-[0_0_0_3px_rgba(109,86,242,0.12)]'
            : 'border-zinc-500/12 bg-zinc-500/6 hover:bg-zinc-500/8'
        }`}
      >
        <SearchIcon className="shrink-0 text-zinc-400" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setOpen(true)
            setActive(0)
          }}
          onFocus={() => {
            setFocused(true)
            setOpen(true)
          }}
          onBlur={() => {
            setFocused(false)
            setTimeout(() => setOpen(false), 140)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActive((i) => Math.min(i + 1, hits.length - 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((i) => Math.max(i - 1, 0))
            } else if (e.key === 'Enter') {
              go(active)
            } else if (e.key === 'Escape') {
              setOpen(false)
              inputRef.current?.blur()
            }
          }}
          placeholder="搜索论文、作者、单位、arXiv ID"
          aria-label="搜索论文、作者、单位或 arXiv ID"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-zinc-800 outline-none placeholder:text-zinc-400"
        />
        {!q && (
          <kbd className="hidden shrink-0 rounded border border-zinc-500/15 bg-white/80 px-1.5 font-mono text-[10px] leading-[17px] text-zinc-400 sm:block">
            {isMac ? '⌘' : '/'}
          </kbd>
        )}

        {expanded && (
          // Opaque surface: a light glass layer must not stack on the glass header.
          <div className="animate-materialize absolute left-0 top-[calc(100%+8px)] z-50 w-[max(100%,380px)] origin-top overflow-hidden rounded-xl border border-[var(--hairline)] bg-white shadow-[0_24px_60px_-28px_rgba(20,19,26,0.35)]">
            {hits.length === 0 ? (
              <div className="px-4 py-6 text-center text-[12px] text-zinc-500">没有匹配结果</div>
            ) : (
              <ul className="max-h-[min(60vh,420px)] overflow-y-auto p-1.5">
                {hits.map((h, i) => (
                  <li key={h.paper.id}>
                    <button
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => go(i)}
                      onMouseEnter={() => setActive(i)}
                      className={`relative flex h-12 w-full flex-col justify-center gap-0.5 rounded-lg px-3 text-left transition-colors duration-[var(--dur-feedback)] ${
                        i === active ? 'bg-accent/8' : ''
                      }`}
                    >
                      {i === active && (
                        <span
                          aria-hidden
                          className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-accent"
                        />
                      )}
                      <span className="line-clamp-1 text-[13px] font-medium text-zinc-800">{h.paper.title}</span>
                      <span className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                        <span className="font-mono">arXiv:{h.paper.arxivId}</span>
                        {venueTag(h.paper.note) && <Chip tone="accent">{venueTag(h.paper.note)}</Chip>}
                        {abstractOf(h.paper)?.chinese && <Chip tone="green">中英摘要</Chip>}
                        {h.paper.source === 'abs' && <Chip>仅 abs</Chip>}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex items-center gap-3 border-t border-[var(--hairline)] px-3 py-1.5 text-[10.5px] text-zinc-400">
              <span>↑↓ 选择</span>
              <span>↵ 打开</span>
              <span>esc 关闭</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
