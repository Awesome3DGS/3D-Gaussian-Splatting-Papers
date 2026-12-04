import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Chip } from './ui'
import { abstractOf, venueTag } from '../lib/data'
import { searchPapers } from '../lib/search'

export function SearchBox() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const nav = useNavigate()

  const hits = useMemo(() => (q.trim().length >= 2 ? searchPapers(q, undefined, 8) : []), [q])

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
    <div className="relative w-full max-w-[520px]">
      <div
        className={`flex h-9 items-center gap-2 rounded-full border px-3 transition-all duration-300 [transition-timing-function:var(--ease-spring)] ${
          focused
            ? 'border-accent/40 bg-white shadow-[0_0_0_3px_rgba(109,86,242,0.12)]'
            : 'border-zinc-500/12 bg-zinc-500/6 hover:bg-zinc-500/8'
        }`}
      >
        <svg viewBox="0 0 20 20" className="h-[15px] w-[15px] shrink-0 text-zinc-400" fill="none">
          <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="m13.2 13.2 3 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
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
          className="min-w-0 flex-1 bg-transparent text-[13px] text-zinc-800 outline-none placeholder:text-zinc-400"
        />
        {!q && (
          <kbd className="hidden shrink-0 rounded border border-zinc-500/15 bg-white/80 px-1.5 font-mono text-[10px] leading-[17px] text-zinc-400 sm:block">
            {isMac ? '⌘' : '/'}
          </kbd>
        )}
      </div>

      {open && q.trim().length >= 2 && (
        <div className="glass-strong animate-materialize absolute left-0 right-0 top-[calc(100%+8px)] z-50 origin-top overflow-hidden rounded-2xl border border-[var(--hairline)] shadow-[0_24px_60px_-24px_rgba(20,19,26,0.45)]">
          {hits.length === 0 ? (
            <div className="px-4 py-6 text-center text-[12px] text-zinc-500">没有匹配结果</div>
          ) : (
            <ul className="max-h-[min(60vh,420px)] overflow-y-auto p-1.5">
              {hits.map((h, i) => {
                const tag = venueTag(h.paper.note)
                return (
                  <li key={h.paper.id}>
                    <button
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => go(i)}
                      onMouseEnter={() => setActive(i)}
                      className={`flex w-full flex-col gap-1 rounded-xl px-2.5 py-2 text-left transition-colors duration-100 ${
                        i === active ? 'bg-accent/8' : ''
                      }`}
                    >
                      <span className="line-clamp-1 text-[13px] font-medium text-zinc-800">{h.paper.title}</span>
                      <span className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                        <span className="font-mono">arXiv:{h.paper.arxivId}</span>
                        {tag && <Chip tone="accent">{tag}</Chip>}
                        {abstractOf(h.paper)?.chinese && <Chip tone="green">中英摘要</Chip>}
                        {h.paper.source === 'abs' && <Chip>仅 abs</Chip>}
                      </span>
                    </button>
                  </li>
                )
              })}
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
  )
}
