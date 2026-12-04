import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { abstractOf, paperById, venueTag, type Paper } from '../lib/data'
import { AwardIcon } from '../components/icons'
import { Breadcrumb, Empty, Segmented } from '../components/ui'

function idFromSlug(slug: string) {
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
  const m = src.match(/^(\d{4})\/(.+)\.md$/)
  if (m) return { href: `/venue/${m[1]}-${m[2]}`, label: `${m[2]} ${m[1]}` }
  if (src === 'abs') return { href: '/papers', label: '摘要库' }
  return { href: '/files', label: src }
}

/** The note keeps its original text; only the leading trophy emoji becomes an icon. */
function Note({ note }: { note: string }) {
  const text = note.replace(/^\s*🏆\s*/, '').trim()
  return (
    <span className="inline-flex items-start gap-1.5">
      <AwardIcon className="mt-[3px] shrink-0 text-amber-600" />
      <span>{text || '—'}</span>
    </span>
  )
}

export function PaperDetail() {
  const { id } = useParams()
  const paper = id ? paperById(idFromSlug(id)) : undefined
  const [showAllAuthors, setShowAllAuthors] = useState(false)
  const [lang, setLang] = useState<'zh' | 'en'>('zh')

  if (!paper)
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Empty>
          未找到该论文。
          <Link to="/" className="ml-1 text-accent-strong">
            返回首页
          </Link>
        </Empty>
      </div>
    )

  const tag = venueTag(paper.note)
  const where = locate(paper)
  const abs = abstractOf(paper)
  const hasZh = Boolean(abs?.chinese)
  const hasEn = Boolean(abs?.english)
  const authors = showAllAuthors ? paper.authors : paper.authors.slice(0, 6)
  const hiddenAuthors = paper.authors.length - authors.length

  return (
    <article className="mx-auto max-w-3xl px-5 py-8 md:px-8 md:py-10">
      <Breadcrumb items={[{ label: '首页', to: '/' }, where, { label: paper.id }]} />

      <header className="animate-rise">
        <h1 className="display text-[26px] text-zinc-900 md:text-[32px]">{paper.title}</h1>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {paper.arxivId && (
            <a
              href={paper.arxivUrl ?? `https://arxiv.org/abs/${paper.arxivId}`}
              target="_blank"
              rel="noreferrer"
              className="pressable on-ink inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-3.5 text-[12.5px] font-medium text-white hover:bg-zinc-800"
            >
              arXiv:{paper.arxivId}
              <span className="text-white/60">↗</span>
            </a>
          )}
          {paper.codeUrl && (
            <a
              href={paper.codeUrl}
              target="_blank"
              rel="noreferrer"
              className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-500/15 bg-white px-3.5 text-[12.5px] text-zinc-700 hover:border-zinc-500/30"
            >
              Code
              <span className="text-zinc-400">↗</span>
            </a>
          )}
        </div>
      </header>

      <dl className="card mt-6 space-y-3 p-5 text-[13px]">
        <Row label="作者">
          {paper.authors.length ? (
            <span className="text-zinc-700">
              {authors.join(', ')}
              {hiddenAuthors > 0 && (
                <>
                  <span className="text-zinc-400"> 等 {paper.authors.length} 人</span>
                  <button
                    onClick={() => setShowAllAuthors(true)}
                    className="pressable ml-2 rounded-md px-1.5 py-0.5 text-[12px] text-accent-strong hover:bg-accent/8"
                  >
                    展开全部
                  </button>
                </>
              )}
            </span>
          ) : (
            <span className="text-zinc-400">—</span>
          )}
        </Row>
        <Row label="单位">
          {paper.affiliations.length ? (
            <span className="flex flex-wrap gap-1.5">
              {paper.affiliations.map((a) => (
                <span key={a} className="flex h-5 items-center rounded-md bg-zinc-500/8 px-1.5 text-[11.5px] text-zinc-600">
                  {a}
                </span>
              ))}
            </span>
          ) : (
            <span className="text-zinc-400">—</span>
          )}
        </Row>
        {(paper.note || tag) && (
          <Row label="说明">
            <span className="text-zinc-700">
              <Note note={paper.note} />
            </span>
          </Row>
        )}
        <Row label="出处">
          <Link to={where.href} className="text-accent-strong hover:underline">
            {where.label}
          </Link>
          <span className="ml-2 font-mono text-[11px] text-zinc-400">
            {paper.source === 'abs' ? `abs/${paper.id}.md` : paper.source}
          </span>
        </Row>
      </dl>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="eyebrow">摘要</h2>
          {hasZh && hasEn && (
            <Segmented<'zh' | 'en'>
              value={lang}
              onChange={setLang}
              options={[
                { value: 'zh', label: '中文' },
                { value: 'en', label: 'English' },
              ]}
            />
          )}
        </div>

        {!abs || (!hasZh && !hasEn) ? (
          <div className="rounded-[16px] border border-dashed border-zinc-300/70 bg-white/50 px-6 py-10 text-center text-[13px] text-zinc-500">
            该论文暂无收录的中英摘要。
            {paper.arxivUrl && (
              <a href={paper.arxivUrl} target="_blank" rel="noreferrer" className="ml-1 text-accent-strong hover:underline">
                前往 arXiv 查看原文 ↗
              </a>
            )}
          </div>
        ) : (
          <div className="animate-enter" key={lang}>
            {lang === 'zh' && abs?.chinese ? (
              <div className="relative overflow-hidden rounded-[16px] border border-emerald-600/10 bg-[linear-gradient(160deg,rgba(16,185,129,0.05),rgba(255,255,255,0.92))] p-5 md:p-6">
                <p className="text-[15px] leading-[1.9] text-zinc-800">{abs.chinese}</p>
              </div>
            ) : (
              <div className="card p-5 md:p-6">
                <p className="text-[13.5px] leading-[1.8] text-zinc-600">{abs?.english}</p>
              </div>
            )}
          </div>
        )}
      </section>
    </article>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <dt className="w-14 shrink-0 pt-px text-right text-[12px] text-zinc-400">{label}</dt>
      <dd className="min-w-0 leading-relaxed">{children}</dd>
    </div>
  )
}
