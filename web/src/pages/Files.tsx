import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { mdFiles, stats } from '../lib/data'
import { Markdown, SourceBanner } from '../lib/markdown'

const KIND_LABEL: Record<string, string> = {
  readme: '总览',
  changelog: '更新记录',
  survey: '综述',
  archive: '归档切片',
  venue: '会议期刊',
}
const ORDER = ['readme', 'changelog', 'survey', 'archive', 'venue']

export function FilePage() {
  const { slug } = useParams()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const file = mdFiles.find((f) => f.slug === slug) ?? mdFiles.find((f) => f.slug === 'readme')!

  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-5 py-7 md:px-8">
      <button
        className="pressable fixed bottom-6 right-5 z-20 rounded-full bg-ink px-4 py-2.5 text-[13px] text-white shadow-xl xl:hidden"
        onClick={() => setDrawerOpen((v) => !v)}
      >
        {drawerOpen ? '收起列表' : '文档列表'}
      </button>

      <aside
        className={`${
          drawerOpen ? 'block' : 'hidden'
        } card fixed inset-x-4 bottom-20 top-20 z-10 overflow-y-auto !rounded-2xl p-3 xl:sticky xl:top-[4.5rem] xl:block xl:h-[calc(100dvh-6rem)] xl:w-60 xl:shrink-0 xl:border-0 xl:bg-transparent xl:p-0 xl:shadow-none`}
      >
        <div className="mb-2 px-2">
          <div className="eyebrow">来源：仓库 Markdown</div>
          <div className="mt-0.5 text-[11px] text-zinc-400">{stats.mdFiles} 个文档 · 原文渲染</div>
        </div>
        <FileNav activeSlug={file.slug} onPick={() => setDrawerOpen(false)} />
      </aside>

      <div className="min-w-0 flex-1">
        <SourceBanner path={file.path} />
        <div className="card p-5 md:p-7">
          <Markdown key={file.slug} slug={file.slug} />
        </div>
      </div>
    </div>
  )
}

function FileNav({ activeSlug, onPick }: { activeSlug: string; onPick: () => void }) {
  const groups = new Map<string, typeof mdFiles>()
  for (const f of mdFiles) {
    if (!groups.has(f.kind)) groups.set(f.kind, [])
    groups.get(f.kind)!.push(f)
  }
  return (
    <nav className="space-y-4">
      {ORDER.map((k) => {
        const list = groups.get(k)
        if (!list?.length) return null
        return (
          <div key={k}>
            <div className="mb-1 px-2 text-[10.5px] font-medium uppercase tracking-[0.08em] text-zinc-400">
              {KIND_LABEL[k]}
            </div>
            <ul className="space-y-px">
              {list.map((f) => {
                const active = f.slug === activeSlug
                return (
                  <li key={f.slug}>
                    <Link
                      to={`/files/${f.slug}`}
                      onClick={onPick}
                      title={f.path}
                      className={`block truncate rounded-lg px-2 py-[3px] text-[12.5px] transition-colors duration-150 ${
                        active
                          ? 'bg-accent/10 font-medium text-accent-strong'
                          : 'text-zinc-600 hover:bg-zinc-500/8 hover:text-zinc-900'
                      }`}
                    >
                      {f.title.replace(/^3D Gaussian Splatting Papers /, '')}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}
