import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PaperGrid } from '../components/PaperCard'
import { Toolbar, type FilterState } from '../components/Toolbar'
import { applyFilters } from '../lib/filters'
import { findArchive, findVenue, pool, type Paper } from '../lib/data'
import { Markdown, SourceBanner } from '../lib/markdown'

type View = 'cards' | 'source'

const EMPTY: FilterState = { q: '', sort: 'list', onlyCode: false, onlyZh: false }

export function PaperListPage() {
  const { slug } = useParams()
  return <PaperList key={slug ?? 'pool'} slug={slug} />
}

function PaperList({ slug }: { slug?: string }) {
  const [state, setState] = useState<FilterState>(EMPTY)
  const [view, setView] = useState<View>('cards')

  const doc = useMemo(() => {
    if (!slug || slug === 'pool') {
      return {
        heading: '当前条目池',
        sub: 'README 底部尚未归档的最新收录',
        papers: pool.papers,
        sourcePath: slug ? 'README.md' : null,
        back: null as string | null,
      }
    }
    const v = findVenue(slug)
    if (v) {
      return {
        heading: v.venue === 'Accepted' ? `${v.year} 年 · 其他会议与期刊` : `${v.venue} ${v.year}`,
        sub: `${v.title} · 共 ${v.papers.length} 篇`,
        papers: v.papers,
        sourcePath: `${v.year}/${v.venue}.md`,
        back: `/${v.year}/${v.venue}`,
      }
    }
    return {
      heading: '未找到',
      sub: '',
      papers: [] as Paper[],
      sourcePath: null,
      back: null,
    }
  }, [slug])

  const filtered = useMemo(() => applyFilters(doc.papers, state), [doc.papers, state])

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <Breadcrumb slug={slug} />
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900">{doc.heading}</h1>
          {doc.sub && <p className="mt-1 text-sm text-zinc-500">{doc.sub}</p>}
        </div>
        {doc.sourcePath && (
          <div className="flex items-center rounded-lg border border-zinc-300 bg-white p-0.5 text-xs">
            {(['cards', 'source'] as View[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-md px-2.5 py-1.5 transition ${
                  view === v ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {v === 'cards' ? '论文卡片' : '原始 Markdown'}
              </button>
            ))}
          </div>
        )}
      </div>

      {view === 'source' && doc.sourcePath ? (
        <div>
          <SourceBanner path={doc.sourcePath} />
          <div className="mb-3 flex items-center gap-2 text-xs text-zinc-500">
            <span>关键词过滤（多个词用空格分隔）：</span>
            <HighlightInput value={state.q} onChange={(q) => setState({ ...state, q })} />
            <span>{filtered.length} / {doc.papers.length} 篇命中</span>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-6">
            <Markdown slug={sourceSlug(doc.sourcePath)} highlight={state.q} />
          </div>
        </div>
      ) : (
        <>
          <Toolbar state={state} onChange={setState} total={doc.papers.length} shown={filtered.length} />
          <PaperGrid papers={filtered} query={state.q} />
        </>
      )}
    </div>
  )
}

function HighlightInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-64 rounded-md border border-zinc-300 px-2 py-1 outline-none focus:border-indigo-400"
    />
  )
}

function sourceSlug(path: string) {
  if (path === 'README.md') return 'readme'
  if (path === 'Survey.md') return 'survey'
  if (path.startsWith('archive/')) return `archive-${path.replace(/^archive\//, '').replace(/\.md$/, '')}`
  return path.replace(/\.md$/, '').replace('/', '-')
}

function Breadcrumb({ slug }: { slug?: string }) {
  const v = slug ? findVenue(slug) : null
  const s = !v && slug ? findArchive(slug) : null
  return (
    <nav className="mb-3 flex items-center gap-1.5 text-xs text-zinc-500">
      <Link to="/" className="hover:text-zinc-800">
        首页
      </Link>
      {(v || s) && <span>/</span>}
      {v && (
        <>
          <Link to={`/${v.year}/${v.venue}`} className="hover:text-zinc-800">
            {v.year} 年 · {v.venue}
          </Link>
        </>
      )}
      {s && <span>{s.title}</span>}
    </nav>
  )
}
