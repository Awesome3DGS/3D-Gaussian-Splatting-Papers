import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { abstractOf, venueTag, type Paper } from '../lib/data'

/** Abstract reader shown over the list; the whole abstract lives here, not in the card. */
export function AbstractDialog({ paper, onClose }: { paper: Paper; onClose: () => void }) {
  const abs = abstractOf(paper)
  const hasZh = Boolean(abs?.chinese)
  const hasEn = Boolean(abs?.english)
  const [lang, setLang] = useState<'zh' | 'en'>(hasZh ? 'zh' : 'en')
  const [copied, setCopied] = useState(false)
  const [closing, setClosing] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  // Exit is a short compositor animation; the state is cleared when it ends.
  const requestClose = () => {
    if (closing) return
    setClosing(true)
    window.setTimeout(onClose, 120)
  }

  // Reserve the scrollbar lane before hiding overflow, so nothing reflows sideways.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    const prevPad = document.body.style.paddingRight
    const gap = window.innerWidth - document.documentElement.clientWidth
    if (gap > 0) document.body.style.paddingRight = `${gap}px`
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        requestClose()
      } else if (e.key === 'Tab' && panelRef.current) {
        // Keep focus inside the dialog.
        const nodes = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )
        if (!nodes.length) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    // Focus without scrolling; the dialog is already in view.
    closeRef.current?.focus({ preventScroll: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      document.body.style.paddingRight = prevPad
    }
    // requestClose only reads `closing`; re-subscribing on every render is not worth it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose])

  const copy = async () => {
    const text = lang === 'zh' ? abs?.chinese : abs?.english
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      /* clipboard blocked: the text is still selectable */
    }
  }

  const tag = venueTag(paper.note)
  const body = lang === 'zh' ? abs?.chinese : abs?.english

  return createPortal(
    <div
      className={`${closing ? 'animate-fade-out' : 'animate-fade'} fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-6 dark:bg-black/65`}
      onMouseDown={(e) => e.target === e.currentTarget && requestClose()}
      role="presentation"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="abs-title"
        className={`${closing ? 'animate-sheet-out' : 'animate-sheet'} [transform:translateZ(0)] flex max-h-[88dvh] w-full max-w-[680px] flex-col overflow-hidden rounded-t-[20px] border border-[var(--hairline)] bg-[var(--surface)] shadow-[0_30px_80px_-30px_rgba(20,19,26,0.5)] dark:bg-zinc-900 dark:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)] sm:rounded-[20px]`}
      >
        <header className="flex items-start gap-3 border-b border-[var(--hairline)] px-5 pb-3.5 pt-4">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400">
              {tag && <span className="text-accent-strong">{tag}</span>}
              {paper.arxivId && <span className="font-mono">{paper.arxivId}</span>}
              {paper.affiliations[0] && <span className="truncate">· {paper.affiliations[0]}</span>}
            </div>
            <h2 id="abs-title" className="title text-[17px] leading-snug text-[var(--ink)]">
              {paper.title}
            </h2>
            {paper.authors.length > 0 && (
              <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-zinc-500">{paper.authors.join(', ')}</p>
            )}
          </div>
          <button
            ref={closeRef}
            onClick={requestClose}
            aria-label="关闭摘要"
            className="pressable -mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-zinc-400 outline-none hover:bg-zinc-500/8 hover:text-[var(--ink-soft)] focus-visible:!outline-none"
          >
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="m4 4 8 8M12 4l-8 8" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        {hasZh && hasEn && (
          <div className="flex items-center gap-1 border-b border-[var(--hairline)] px-4 py-1.5">
            {(['zh', 'en'] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`pressable h-7 rounded-md px-2.5 text-[12px] transition-colors duration-[var(--dur-feedback)] ${
                  lang === l ? 'bg-accent/[0.09] font-medium text-accent-strong' : 'text-zinc-500 hover:bg-zinc-500/[0.07]'
                }`}
              >
                {l === 'zh' ? '中文摘要' : 'English'}
              </button>
            ))}
            <span className="ml-auto text-[10.5px] text-zinc-400">{lang === 'zh' ? '机器翻译' : 'Original'}</span>
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {body ? (
            <p className="whitespace-pre-line text-[14px] leading-[1.9] text-[var(--ink-soft)]">{body}</p>
          ) : (
            <p className="text-[13px] text-zinc-500">这条记录没有收录该语言的摘要。</p>
          )}
        </div>

        <footer className="flex flex-wrap items-center gap-2 border-t border-[var(--hairline)] bg-zinc-50/70 px-4 py-2.5 dark:bg-[var(--surface)]/[0.04]">
          <button
            onClick={copy}
            className="pressable h-8 rounded-lg border border-zinc-500/15 bg-[var(--surface)] px-3 text-[12px] text-[var(--ink-muted)] hover:border-zinc-500/30 hover:text-[var(--ink)] dark:border-zinc-400/20 dark:bg-[var(--surface)]/[0.06] dark:text-zinc-300 dark:hover:text-white"
          >
            {copied ? '已复制' : '复制摘要'}
          </button>
          {paper.arxivId && (
            <a
              href={paper.arxivUrl ?? `https://arxiv.org/abs/${paper.arxivId}`}
              target="_blank"
              rel="noreferrer"
              className="pressable inline-flex h-8 items-center rounded-lg bg-[var(--btn-primary)] px-3 text-[12px] text-[var(--btn-primary-fg)] hover:opacity-90"
            >
              在 arXiv 打开 ↗
            </a>
          )}
          {paper.codeUrl && (
            <a
              href={paper.codeUrl}
              target="_blank"
              rel="noreferrer"
              className="pressable inline-flex h-8 items-center rounded-lg border border-zinc-500/15 bg-[var(--surface)] px-3 text-[12px] text-[var(--ink-muted)] hover:border-zinc-500/30"
            >
              Code ↗
            </a>
          )}
          <span className="ml-auto hidden text-[10.5px] text-zinc-400 sm:block">esc 关闭</span>
        </footer>
      </div>
    </div>,
    // Portaled to body: the dialog is not inside the 1,444-card tree, so its
    // animation does not force that subtree to restyle or repaint.
    document.body,
  )
}
