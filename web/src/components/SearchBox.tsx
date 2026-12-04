import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { abstractOf, venueTag } from '../lib/data'
import { searchPapers } from '../lib/search'
import { SearchIcon } from './icons'

function Highlight({ text, q }: { text: string; q: string }) {
  const term = q.trim().split(/\s+/)[0]?.toLowerCase()
  if (!term) return <>{text}</>
  const idx = text.toLowerCase().indexOf(term)
  if (idx < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-[3px] bg-accent/15 px-[2px] text-inherit">{text.slice(idx, idx + term.length)}</mark>
      {text.slice(idx + term.length)}
    </>
  )
}

export function SearchBox() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const nav = useNavigate()

  const hits = useMemo(() => (q.trim().length >= 2 ? searchPapers(q, undefined, 7) : []), [q])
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
  // One element is the surface: it grows and lifts on focus, so no second focus ring appears.
  const shell = `relative flex items-center rounded-[14px] border transition-[background-color,border-color,box-shadow,height,border-radius] duration-[180ms] [transition-timing-function:var(--ease-spring)] ${
    focused
      ? 'h-10 border-zinc-500/20 bg-white shadow-[0_1px_2px_rgba(20,19,26,0.05),0_10px_28px_-16px_rgba(20,19,26,0.35)]'
      : 'h-9 border-transparent bg-zinc-500/6 hover:bg-zinc-500/8'
  }`

  return (
    <div className="w-full max-w-[560px]">
      <div className={shell}>
        <SearchIcon className={`ml-3 shrink-0 transition-colors duration-[var(--dur-feedback)] ${focused ? 'text-zinc-500' : 'text-zinc-400'}`} />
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
          aria-expanded={expanded}
          aria-controls="search-results"
          className="min-w-0 flex-1 bg-transparent px-2.5 text-[13px] text-zinc-800 outline-none selection:bg-accent/20 placeholder:text-zinc-400"
        />
        {q ? (
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setQ('')
              inputRef.current?.focus()
            }}
            aria-label="清空搜索"
            className="pressable mr-1.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-zinc-400 hover:bg-zinc-500/10 hover:text-zinc-700"
          >
            <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden focusable="false">
              <path d="m3 3 6 6M9 3 3 9" strokeLinecap="round" />
            </svg>
          </button>
        ) : (
          <kbd className="mr-2 hidden shrink-0 rounded-[5px] border border-zinc-500/15 bg-white/80 px-1.5 font-mono text-[10px] leading-[16px] text-zinc-400 sm:block">
            {isMac ? '⌘' : '/'}
          </kbd>
        )}

        {expanded && (
          // Opaque surface that hangs below the field; it takes the field's corner radius and lifts.
          <div
            id="search-results"
            role="listbox"
            className="animate-materialize absolute left-0 right-0 top-[calc(100%+6px)] z-50 origin-top overflow-hidden rounded-[14px] border border-[var(--hairline)] bg-white shadow-[0_2px_6px_rgba(20,19,26,0.05),0_30px_70px_-34px_rgba(20,19,26,0.45)]"
          >
            {hits.length === 0 ? (
              <div className="px-4 py-8 text-center text-[12px] text-zinc-500">
                没有匹配 “{q.trim()}” 的论文
              </div>
            ) : (
              <ul className="max-h-[min(60vh,440px)] overflow-y-auto p-1.5">
                {hits.map((h, i) => {
                  const tag = venueTag(h.paper.note)
                  const selected = i === active
                  return (
                    <li key={h.paper.id} role="option" aria-selected={selected}>
                      <button
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => go(i)}
                        onMouseEnter={() => setActive(i)}
                        className={`flex w-full items-center gap-3 rounded-[10px] px-2.5 py-2 text-left transition-colors duration-100 ${
                          selected ? 'bg-zinc-500/8' : ''
                        }`}
                      >
                        <span
                          aria-hidden
                          className={`h-8 w-[2px] shrink-0 rounded-full transition-colors duration-100 ${
                            selected ? 'bg-accent' : 'bg-transparent'
                          }`}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-1 text-[13px] leading-5 text-zinc-800">
                            <Highlight text={h.paper.title} q={q} />
                          </span>
                          <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-400">
                            <span className={`font-mono ${selected ? 'text-zinc-500' : ''}`}>
                              {h.paper.arxivId ?? '—'}
                            </span>
                            {tag && (
                              <>
                                <span aria-hidden>·</span>
                                <span className={selected ? 'text-accent-strong' : 'text-zinc-500'}>{tag}</span>
                              </>
                            )}
                            {abstractOf(h.paper)?.chinese && (
                              <>
                                <span aria-hidden>·</span>
                                <span>中英摘要</span>
                              </>
                            )}
                            {h.paper.source === 'abs' && (
                              <>
                                <span aria-hidden>·</span>
                                <span>仅 abs</span>
                              </>
                            )}
                          </span>
                        </span>
                        <span
                          aria-hidden
                          className={`shrink-0 font-mono text-[10px] transition-colors duration-100 ${
                            selected ? 'text-accent' : 'text-zinc-300'
                          }`}
                        >
                          ↵
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
            <div className="flex items-center gap-3 border-t border-[var(--hairline)] bg-zinc-50/60 px-3 py-1.5 text-[10.5px] text-zinc-400">
              <span className="mr-auto">
                {hits.length ? `${hits.length} 条结果` : '换个关键词试试'}
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded border border-zinc-500/15 bg-white px-[3px] font-mono text-[9.5px] leading-[14px]">↑</kbd>
                <kbd className="rounded border border-zinc-500/15 bg-white px-[3px] font-mono text-[9.5px] leading-[14px]">↓</kbd>
                选择
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded border border-zinc-500/15 bg-white px-[3px] font-mono text-[9.5px] leading-[14px]">↵</kbd>
                打开
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded border border-zinc-500/15 bg-white px-[3px] font-mono text-[9.5px] leading-[14px]">esc</kbd>
                关闭
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
