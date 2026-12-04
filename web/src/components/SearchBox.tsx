import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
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

// The list page owns the query; this box mirrors it and also offers paper jumps.
export function SearchBox() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const nav = useNavigate()
  const urlQ = location.pathname === '/' ? (params.get('q') ?? '') : ''
  // Local draft; the URL is the source of truth, so external changes (tag switch,
  // back button) win and the draft only tracks what is typed here.
  const [draft, setDraft] = useState<{ url: string; value: string }>({ url: urlQ, value: urlQ })
  const q = draft.url === urlQ ? draft.value : urlQ
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const hits = useMemo(() => (q.trim().length >= 2 ? searchPapers(q, undefined, 6) : []), [q])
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

  // Typing filters the list in place instead of navigating away.
  const commit = (value: string) => {
    setDraft({ url: urlQ, value })
    setOpen(true)
    setActive(0)
    if (location.pathname !== '/') nav(`/?q=${encodeURIComponent(value)}`)
    else {
      const p = new URLSearchParams(params)
      if (value) p.set('q', value)
      else p.delete('q')
      setParams(p, { replace: true })
    }
  }

  const jump = (index: number) => {
    const hit = hits[index]
    if (!hit) return
    nav(`/?q=${encodeURIComponent(hit.paper.title)}`)
    setOpen(false)
    inputRef.current?.blur()
  }

  const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform)
  const shell = `relative flex items-center rounded-[14px] border transition-[background-color,border-color,box-shadow,height,border-radius] duration-[var(--dur-enter)] [transition-timing-function:var(--ease-spring)] ${
    focused
      ? 'h-10 border-zinc-500/20 bg-[var(--surface)] shadow-[0_1px_2px_rgba(20,19,26,0.05),0_10px_28px_-16px_rgba(20,19,26,0.35)] dark:border-zinc-400/25 dark:bg-zinc-800 dark:shadow-[0_10px_28px_-16px_rgba(0,0,0,0.9)]'
      : 'h-9 border-transparent bg-zinc-500/6 hover:bg-zinc-500/8'
  }`

  return (
    <div className="w-full max-w-[560px]">
      <div className={shell}>
        <SearchIcon className={`ml-3 shrink-0 transition-colors duration-[var(--dur-feedback)] ${focused ? 'text-zinc-500' : 'text-zinc-400'}`} />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => commit(e.target.value)}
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
              if (hits.length) jump(active)
              else setOpen(false)
            } else if (e.key === 'Escape') {
              setOpen(false)
              inputRef.current?.blur()
            }
          }}
          placeholder="搜索论文、作者、单位、arXiv ID"
          aria-label="搜索论文、作者、单位或 arXiv ID"
          aria-expanded={expanded}
          aria-controls="search-results"
          className="min-w-0 flex-1 bg-transparent px-2.5 text-[13px] text-[var(--ink-soft)] outline-none placeholder:text-zinc-400"
        />
        {q ? (
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              commit('')
              inputRef.current?.focus()
            }}
            aria-label="清空搜索"
            className="pressable mr-1.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-zinc-400 hover:bg-zinc-500/10 hover:text-[var(--ink-soft)]"
          >
            <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden focusable="false">
              <path d="m3 3 6 6M9 3 3 9" strokeLinecap="round" />
            </svg>
          </button>
        ) : (
          <kbd className="mr-2 hidden shrink-0 rounded-[5px] border border-zinc-500/15 bg-[var(--surface)] px-1.5 font-mono text-[10px] leading-[16px] text-zinc-400 sm:block dark:border-zinc-400/20 dark:bg-[var(--surface)]">
            {isMac ? '⌘' : '/'}
          </kbd>
        )}

        {expanded && (
          <div
            id="search-results"
            role="listbox"
            className="animate-materialize absolute left-0 right-0 top-[calc(100%+6px)] z-50 origin-top overflow-hidden rounded-[14px] border border-[var(--hairline)] bg-[var(--surface)] shadow-[0_2px_6px_rgba(20,19,26,0.05),0_30px_70px_-34px_rgba(20,19,26,0.45)] dark:bg-zinc-900 dark:shadow-[0_30px_70px_-34px_rgba(0,0,0,0.95)]"
          >
            <ul className="max-h-[min(60vh,380px)] overflow-y-auto p-1.5">
              {hits.map((h, i) => {
                const tag = venueTag(h.paper.note)
                const selected = i === active
                return (
                  <li key={h.paper.id} role="option" aria-selected={selected}>
                    <button
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => jump(i)}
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
                        <span className="line-clamp-1 text-[13px] leading-5 text-[var(--ink-soft)]">
                          <Highlight text={h.paper.title} q={q} />
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-400">
                          <span className="font-mono">{h.paper.arxivId ?? '—'}</span>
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
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="flex items-center gap-3 border-t border-[var(--hairline)] bg-zinc-50/60 px-3 py-1.5 text-[10.5px] text-zinc-400 dark:bg-[var(--surface)]/[0.04]">
              <span className="mr-auto">
                {hits.length ? '输入即筛选右侧列表 · ↵ 定位到这一篇' : '继续输入以查看建议'}
              </span>
              <kbd className="rounded border border-zinc-500/15 bg-[var(--surface)] px-[3px] dark:border-zinc-400/20 dark:bg-[var(--surface)] font-mono text-[9.5px] leading-[14px]">esc</kbd>
              关闭
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
