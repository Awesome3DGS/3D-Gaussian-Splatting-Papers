import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchPapers } from '../lib/search'

export function SearchBox() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const nav = useNavigate()

  const hits = useMemo(() => (q.trim().length >= 2 ? searchPapers(q, undefined, 12) : []), [q])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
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

  return (
    <div className="relative w-full max-w-md">
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => {
          setQ(e.target.value)
          setOpen(true)
          setActive(0)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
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
        placeholder="搜索全部论文：标题、作者、单位、arXiv ID    ( / )"
        className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 pl-9 text-sm outline-none placeholder:text-zinc-400 focus:border-indigo-400"
      />
      <svg className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" viewBox="0 0 20 20" fill="none">
        <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
        <path d="M13.5 13.5 17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>

      {open && q.trim().length >= 2 && (
        <div className="absolute z-30 mt-1.5 w-full overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg">
          {hits.length === 0 ? (
            <div className="px-3 py-4 text-xs text-zinc-500">没有匹配结果</div>
          ) : (
            <ul className="max-h-96 overflow-y-auto py-1">
              {hits.map((h, i) => (
                <li key={h.paper.id}>
                  <button
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => go(i)}
                    onMouseEnter={() => setActive(i)}
                    className={`block w-full px-3 py-2 text-left ${i === active ? 'bg-indigo-50' : ''}`}
                  >
                    <div className="line-clamp-1 text-[13px] font-medium text-zinc-800">{h.paper.title}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-zinc-400">
                      {h.paper.arxivId} · {h.paper.source}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-zinc-100 px-3 py-1.5 text-[11px] text-zinc-400">
            ↑↓ 选择 · Enter 打开 · Esc 关闭
          </div>
        </div>
      )}
    </div>
  )
}
