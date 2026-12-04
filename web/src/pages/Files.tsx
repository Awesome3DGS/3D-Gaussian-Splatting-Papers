import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { mdFiles, stats } from '../lib/data'
import { Markdown, SourceBanner } from '../lib/markdown'

const KIND_LABEL: Record<string, string> = {
  readme: 'README',
  survey: 'Survey',
  archive: '归档切片',
  venue: '会议期刊',
  changelog: 'Changelog',
}

export function FilesPage() {
  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-6 py-8">
      <aside className="hidden w-60 shrink-0 lg:block">
        <h1 className="mb-3 text-sm font-semibold text-zinc-900">仓库 Markdown 文档</h1>
        <FileNav />
        <p className="mt-4 text-xs leading-relaxed text-zinc-500">
          共 {stats.mdFiles} 个 Markdown 源文件，摘要页 {stats.abs.toLocaleString()} 个，均按原文渲染。
        </p>
      </aside>
      <div className="min-w-0 flex-1">
        <FileView slug="" />
      </div>
    </div>
  )
}

export function FilePage() {
  const { slug } = useParams()
  const [open, setOpen] = useState(false)
  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-6 py-8">
      <button
        className="fixed bottom-6 right-6 z-20 rounded-full bg-zinc-900 px-4 py-2 text-sm text-white shadow-lg lg:hidden"
        onClick={() => setOpen(!open)}
      >
        文档列表
      </button>
      <aside
        className={`${
          open ? 'block' : 'hidden'
        } fixed inset-y-0 left-0 z-10 w-64 overflow-y-auto border-r border-zinc-200 bg-white p-4 shadow-xl lg:static lg:z-0 lg:block lg:w-60 lg:shrink-0 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
      >
        <h1 className="mb-3 text-sm font-semibold text-zinc-900">仓库 Markdown 文档</h1>
        <FileNav />
      </aside>
      <div className="min-w-0 flex-1">
        <FileView slug={slug ?? ''} />
      </div>
    </div>
  )
}

function FileNav() {
  const byKind = new Map<string, typeof mdFiles>()
  for (const f of mdFiles) {
    const k = f.kind
    if (!byKind.has(k)) byKind.set(k, [])
    byKind.get(k)!.push(f)
  }
  const order = ['readme', 'changelog', 'survey', 'archive', 'venue']
  return (
    <nav className="space-y-4">
      {order.map((k) => {
        const list = byKind.get(k)
        if (!list?.length) return null
        return (
          <div key={k}>
            <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">{KIND_LABEL[k]}</div>
            <ul className="space-y-0.5">
              {list.map((f) => (
                <li key={f.slug}>
                  <Link
                    to={`/files/${f.slug}`}
                    className="block truncate rounded px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                    title={f.path}
                  >
                    {f.title.replace(/^3D Gaussian Splatting Papers /, '')}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}

function FileView({ slug }: { slug: string }) {
  const file = mdFiles.find((f) => f.slug === slug) ?? mdFiles.find((f) => f.slug === 'readme')!
  return (
    <div>
      <SourceBanner path={file.path} />
      <div className="rounded-xl border border-zinc-200 bg-white p-6">
        <Markdown key={file.slug} slug={file.slug} />
      </div>
    </div>
  )
}
