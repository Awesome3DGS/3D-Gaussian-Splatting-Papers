import { Link, useParams } from 'react-router-dom'
import { abstractOf, paperById, venueTag, type Paper } from '../lib/data'

function idFromSlug(slug: string) {
  // ids are arXiv ids; some documents fall back to "<file>#<n>"
  return decodeURIComponent(slug)
}

function locate(p: Paper) {
  const src = p.source
  if (src === 'README.md') return { href: '/pool', label: '当前条目池' }
  if (src === 'Survey.md') return { href: '/archive/survey', label: 'Survey Papers' }
  if (src.startsWith('archive/')) {
    const s = src.slice('archive/'.length).replace(/\.md$/, '')
    return { href: `/archive/${s}`, label: `归档 ${s}` }
  }
  if (src === 'abs') return { href: '/files', label: 'abs 摘要库' }
  const m = src.match(/^(\d{4})\/(.+)\.md$/)
  if (m) return { href: `/venue/${m[1]}-${m[2]}`, label: `${m[2]} ${m[1]}` }
  return { href: '/files', label: src }
}

export function PaperDetail() {
  const { id } = useParams()
  const paper = id ? paperById(idFromSlug(id)) : undefined

  if (!paper)
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-center text-sm text-zinc-500">
        未找到该论文。<Link to="/">返回首页</Link>
      </div>
    )

  const tag = venueTag(paper.note)
  const where = locate(paper)

  return (
    <article className="mx-auto max-w-3xl px-6 py-8">
      <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
        <Link to="/" className="hover:text-zinc-800">
          首页
        </Link>
        <span>/</span>
        {where.href.startsWith('/') ? (
          <Link to={where.href} className="hover:text-zinc-800">
            {where.label}
          </Link>
        ) : (
          <span>{where.label}</span>
        )}
        <span>/</span>
        <span className="font-mono">{paper.id}</span>
      </nav>

      <h1 className="text-2xl font-semibold leading-tight text-zinc-900">{paper.title}</h1>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        {tag && <span className="rounded-md bg-indigo-50 px-2 py-1 text-indigo-700">{tag}</span>}
        {paper.arxivId && (
          <a
            href={paper.arxivUrl ?? `https://arxiv.org/abs/${paper.arxivId}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-md bg-zinc-100 px-2 py-1 font-mono text-zinc-700 hover:bg-zinc-200"
          >
            arXiv:{paper.arxivId} ↗
          </a>
        )}
        {paper.codeUrl ? (
          <a
            href={paper.codeUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-md bg-zinc-900 px-2 py-1 text-white hover:bg-zinc-700"
          >
            Code ↗
          </a>
        ) : (
          <span className="rounded-md border border-dashed border-zinc-300 px-2 py-1 text-zinc-400">Code（暂缺）</span>
        )}
      </div>

      <dl className="mt-6 space-y-3 rounded-xl border border-zinc-200 bg-white p-4 text-sm">
        <div className="flex gap-3">
          <dt className="w-16 shrink-0 text-zinc-400">作者</dt>
          <dd className="text-zinc-700">{paper.authors.join(', ') || '—'}</dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-16 shrink-0 text-zinc-400">单位</dt>
          <dd className="flex flex-wrap gap-1.5">
            {paper.affiliations.length ? (
              paper.affiliations.map((a) => (
                <span key={a} className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-600">
                  {a}
                </span>
              ))
            ) : (
              <span className="text-zinc-400">—</span>
            )}
          </dd>
        </div>
        {paper.note && paper.note !== '🏆' && (
          <div className="flex gap-3">
            <dt className="w-16 shrink-0 text-zinc-400">说明</dt>
            <dd className="text-zinc-700">{paper.note}</dd>
          </div>
        )}
        <div className="flex gap-3">
          <dt className="w-16 shrink-0 text-zinc-400">出处</dt>
          <dd className="font-mono text-xs text-zinc-600">{paper.source}</dd>
        </div>
      </dl>

      <Abstracts paper={paper} />
    </article>
  )
}

function Abstracts({ paper }: { paper: Paper }) {
  const abs = abstractOf(paper)
  const empty = !abs || (!abs.english && !abs.chinese)
  return (
    <section className="mt-6 space-y-4">
      <h2 className="text-sm font-semibold text-zinc-900">摘要</h2>
      {empty ? (
        <p className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500">
          该论文暂无收录的中英摘要（abs 未收录）。
          {paper.arxivUrl && (
            <a href={paper.arxivUrl} target="_blank" rel="noreferrer" className="ml-1 text-indigo-600 hover:underline">
              前往 arXiv 查看原文 ↗
            </a>
          )}
        </p>
      ) : (
        <>
          {abs?.chinese && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-5">
              <div className="mb-2 text-xs font-medium text-emerald-700">中文摘要</div>
              <p className="whitespace-pre-line text-[15px] leading-7 text-zinc-800">{abs.chinese}</p>
            </div>
          )}
          {abs?.english && (
            <div className="rounded-xl border border-zinc-200 bg-white p-5">
              <div className="mb-2 text-xs font-medium text-zinc-500">English Abstract</div>
              <p className="whitespace-pre-line text-[14px] leading-6 text-zinc-700">{abs.english}</p>
            </div>
          )}
        </>
      )}
    </section>
  )
}
