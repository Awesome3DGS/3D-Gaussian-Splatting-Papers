import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loadMarkdown } from './md'

function rewriteRepoLinks(html: string, repoBase: string): string {
  return html.replace(/href="([^"]+)"/g, (all, href: string) => {
    if (/^(https?:|mailto:|#)/.test(href)) return all
    const clean = href.replace(/^\.?\//, '')
    if (clean === 'README.md') return 'href="/"'
    if (clean === 'Survey.md') return 'href="/archive/survey"'
    if (clean === 'Changelog.md') return 'href="/changelog"'
    const venue = clean.match(/^(\d{4})\/([^/]+)\.md$/)
    if (venue) return `href="/venue/${venue[1]}-${venue[2]}"`
    const arc = clean.match(/^archive\/([^/]+)\.md$/)
    if (arc) return `href="/archive/${arc[1]}"`
    return `href="${repoBase}/${clean}"`
  })
}

// marked + DOMPurify are only needed for the source views, so load them lazily.
const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, ' ')

async function render(md: string, highlight = ''): Promise<string> {
  const [{ marked }, { default: DOMPurify }] = await Promise.all([import('marked'), import('dompurify')])
  // In-page keyword filter for the raw view: hide paper blocks that don't match.
  let source = md
  const terms = highlight.toLowerCase().split(/\s+/).filter(Boolean)
  if (terms.length) {
    const blocks = source.split(/(?=^####\s)/m)
    source = blocks
      .filter((b) => {
        if (!b.startsWith('####')) return true
        const hay = normalize(b)
        return terms.every((t) => hay.includes(t))
      })
      .join('')
  }
  const rendered = marked.parse(source, { async: false, gfm: true }) as string
  return DOMPurify.sanitize(rewriteRepoLinks(rendered, ''))
}

// Parent renders <Markdown key={slug} /> so the state below resets per document.
export function Markdown({ slug, highlight = '' }: { slug: string; highlight?: string }) {
  const [loaded, setLoaded] = useState<{ slug: string; html: string | null }>({ slug, html: null })
  const navigate = useNavigate()

  useEffect(() => {
    let alive = true
    loadMarkdown(slug).then(async (md) => {
      const html = md === null ? null : await render(md, highlight)
      if (alive) setLoaded({ slug, html })
    })
    return () => {
      alive = false
    }
  }, [slug, highlight])

  const html = loaded.slug === slug ? loaded.html : null


  // Intercept internal links so they stay inside the SPA.
  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const a = (e.target as HTMLElement).closest('a')
    if (!a) return
    const href = a.getAttribute('href') ?? ''
    if (href.startsWith('/')) {
      e.preventDefault()
      navigate(href)
    }
  }

  if (html === null && loaded.slug === slug) return <p className="text-sm text-zinc-500">未找到该文档。</p>
  if (html === null) return <p className="text-sm text-zinc-500">加载中…</p>
  return <div className="md-body" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
}

export function SourceBanner({ path }: { path: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 text-[12px] text-zinc-500">
      <span className="text-zinc-400">源文件</span>
      <code className="rounded-md border border-zinc-500/10 bg-white/80 px-1.5 py-0.5 font-mono text-[11px] text-zinc-600">
        {path}
      </code>
      <Link to="/files" className="pressable ml-auto rounded-full px-2.5 py-1 text-zinc-500 hover:bg-zinc-500/8 hover:text-zinc-900">
        全部文档 →
      </Link>
    </div>
  )
}
