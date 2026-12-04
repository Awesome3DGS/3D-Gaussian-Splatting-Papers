import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PaperGrid } from '../components/PaperCard'
import { Toolbar, type FilterState } from '../components/Toolbar'
import { Breadcrumb, Empty, PageHeader, Segmented } from '../components/ui'
import { applyFilters } from '../lib/filters'
import { findArchive, findVenue, pool, type Paper } from '../lib/data'
import { Markdown, SourceBanner } from '../lib/markdown'

type View = 'cards' | 'source'

const EMPTY: FilterState = { q: '', sort: 'list', onlyCode: false, onlyZh: false }

interface Doc {
  eyebrow: string
  heading: string
  meta: string
  papers: Paper[]
  sourcePath: string | null
  back: { label: string; to: string } | null
  missing?: boolean
}

export function PaperListPage() {
  const { slug } = useParams()
  return <PaperList key={slug ?? 'pool'} slug={slug} />
}

function PaperList({ slug }: { slug?: string }) {
  const [state, setState] = useState<FilterState>(EMPTY)
  const [view, setView] = useState<View>('cards')

  const doc = useMemo<Doc>(() => {
    if (!slug || slug === 'pool') {
      return {
        eyebrow: 'README',
        heading: '当前条目池',
        meta: `README 底部尚未归档的最新收录 · 共 ${pool.papers.length} 篇`,
        papers: pool.papers,
        sourcePath: slug ? 'README.md' : null,
        back: null,
      }
    }
    const v = findVenue(slug)
    if (v) {
      return {
        eyebrow: String(v.year),
        heading: v.venue === 'Accepted' ? '其他会议与期刊' : v.venue,
        meta: `${v.title.replace(/^3D Gaussian Splatting Papers /, '')} · 共 ${v.papers.length} 篇`,
        papers: v.papers,
        sourcePath: `${v.year}/${v.venue}.md`,
        back: { label: `${v.year} 年`, to: `/${v.year}` },
      }
    }
    const a = findArchive(slug)
    if (a) {
      const survey = a.kind === 'survey'
      return {
        eyebrow: survey ? 'Survey' : 'Archive',
        heading: survey ? 'Survey Papers' : a.label,
        meta: `${a.title} · 共 ${a.papers.length} 篇`,
        papers: a.papers,
        sourcePath: survey ? 'Survey.md' : `archive/${a.slug}.md`,
        back: null,
      }
    }
    return { eyebrow: '', heading: '未找到', meta: '', papers: [], sourcePath: null, back: null, missing: true }
  }, [slug])

  const filtered = useMemo(() => applyFilters(doc.papers, state), [doc.papers, state])

  if (doc.missing)
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <Empty>
          没有找到这个文档。
          <Link to="/" className="ml-1 text-accent-strong">
            返回首页
          </Link>
        </Empty>
      </div>
    )

  return (
    <div className="mx-auto max-w-6xl px-5 py-7 md:px-8 md:py-9">
      <Breadcrumb
        items={[
          { label: '首页', to: '/' },
          ...(doc.back ? [doc.back] : []),
          { label: doc.heading },
        ]}
      />

      <PageHeader
        eyebrow={doc.eyebrow}
        title={doc.heading}
        meta={doc.meta}
        actions={
          doc.sourcePath && (
            <Segmented<View>
              value={view}
              onChange={setView}
              options={[
                { value: 'cards', label: '论文卡片' },
                { value: 'source', label: '原始 Markdown' },
              ]}
            />
          )
        }
      />

      {view === 'source' && doc.sourcePath ? (
        <div key="source" className="animate-enter">
          <SourceBanner path={doc.sourcePath} />
          <div className="card mb-3 flex flex-wrap items-center gap-3 px-4 py-2.5 text-[12px] text-zinc-500">
            <span>关键词过滤</span>
            <input
              value={state.q}
              onChange={(e) => setState({ ...state, q: e.target.value })}
              placeholder="多个词用空格分隔"
              aria-label="关键词过滤"
              className="h-9 w-56 rounded-lg border border-zinc-500/12 bg-zinc-500/6 px-3 text-[12px] outline-none transition-colors duration-[var(--dur-feedback)] focus:border-accent/40 focus:bg-white"
            />
            <span className="numeric">
              {filtered.length} / {doc.papers.length} 篇命中
            </span>
          </div>
          <div className="card p-5 md:p-7">
            <Markdown slug={sourceSlug(doc.sourcePath)} highlight={state.q} />
          </div>
        </div>
      ) : (
        <div key="cards" className="animate-enter">
          <Toolbar state={state} onChange={setState} total={doc.papers.length} shown={filtered.length} />
          <PaperGrid papers={filtered} query={state.q} />
        </div>
      )}
    </div>
  )
}

function sourceSlug(path: string) {
  if (path === 'README.md') return 'readme'
  if (path === 'Survey.md') return 'survey'
  if (path.startsWith('archive/')) return `archive-${path.replace(/^archive\//, '').replace(/\.md$/, '')}`
  return path.replace(/\.md$/, '').replace('/', '-')
}
