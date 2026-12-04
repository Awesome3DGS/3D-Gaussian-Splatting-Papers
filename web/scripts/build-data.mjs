// Parse the repository's markdown into JSON consumed by the web front-end.
// Source of truth stays in the repo root; this script never writes outside web/src/data.
//
//   node scripts/build-data.mjs [repoRoot] [outDir]
//
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(process.argv[2] ?? path.join(here, '..', '..'))
const outDir = path.resolve(process.argv[3] ?? path.join(here, '..', 'src', 'data'))

const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), 'utf8')

const absCache = new Map()
function readAbs(rel) {
  let p = path.join(repoRoot, rel)
  if (!fs.existsSync(p)) p = path.join(repoRoot, 'abs', path.basename(rel))
  if (!fs.existsSync(p)) return null
  if (absCache.has(p)) return absCache.get(p)
  const text = fs.readFileSync(p, 'utf8')
  // "### Title" followed by English and Chinese paragraphs
  const body = text.replace(/^###\s+/, '').trim()
  const parts = body.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean)
  const paras = parts.slice(1) // first paragraph is the title
  const entry = {
    id: path.basename(p, '.md'),
    title: parts[0] ?? '',
    english: paras[0] ?? '',
    chinese: paras[1] ?? '',
  }
  absCache.set(p, entry)
  return entry
}

function stripMarkdown(s) {
  return s
    .replace(/\[([^[]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/^\w[\w\s/]*:\s*/, '')
    .trim()
}

// Links inside "🔗 链接" line: "[[label](href)]" optionally "[[Code](url)]" or "[Code]"
function parseLinks(line) {
  const links = []
  const re = /\[+([^[\]]+)\]\((https?:\/\/[^)\s]+)\)\]*/g
  let m
  while ((m = re.exec(line))) {
    links.push({ label: m[1], href: m[2] })
  }
  const rest = line.replace(re, '')
  if (/\[Code\]/.test(rest) && !links.some((l) => l.label === 'Code')) {
    links.push({ label: 'Code', href: null })
  }
  const arxiv = links.find((l) => /arxiv\.org\/abs\//.test(l.href))
  const code = links.find((l) => l.label === 'Code')
  const arxivId = arxiv ? arxiv.href.split('/abs/')[1].split(/[?#]/)[0] : null
  return { arxivId, arxivUrl: arxiv ? arxiv.href : null, codeUrl: code ? code.href : null }
}

// Parse a paper list document (venue / archive / survey / README pool).
function parsePapers(md, sourceFile) {
  const lines = md.split(/\r?\n/)
  const papers = []
  let cur = null
  const headerRe = /^####\s+\[(\d+)\]\s+(.*)$/
  const titleH1 = (md.match(/^#\s+(.+)$/m)?.[1] ?? '').trim()

  const flush = () => {
    if (!cur) return
    cur.title = cur.title.trim()
    papers.push(cur)
    cur = null
  }

  for (const raw of lines) {
    const line = raw.trim()
    const h = line.match(headerRe)
    if (h) {
      flush()
      cur = {
        index: Number(h[1]),
        title: h[2],
        authors: [],
        affiliations: [],
        note: '',
        arxivId: null,
        arxivUrl: null,
        codeUrl: null,
        absPath: null,
      }
      continue
    }
    if (!cur) continue
    if (/^\*\*.?作者/.test(line) || /作者\*\*/.test(line)) {
      cur.authors = stripMarkdown(line.replace(/^.*?[：:]\s*/, '')).split(/[,，]\s*/).filter(Boolean)
    } else if (/\*\*.*单位\*\*/.test(line)) {
      const v = line.replace(/^.*?[：:]\s*/, '').trim()
      cur.affiliations = v.split(/\s*⟐\s*/).map((s) => s.trim()).filter(Boolean)
    } else if (/\*\*.*链接\*\*/.test(line)) {
      const abs = line.match(/\[中英摘要\]\(([^)]+)\)/)
      if (abs) cur.absPath = abs[1]
      Object.assign(cur, parseLinks(line))
    } else if (/\*\*.*说明\*\*/.test(line)) {
      cur.note = (line.split(/说明\*\*/)[1] ?? '').replace(/^[：:]\s*/, '').trim()
    }
  }
  flush()

  for (const p of papers) {
    p.source = sourceFile
    if (p.absPath) {
      const abs = readAbs(p.absPath)
      if (abs) {
        p.abs = { english: abs.english, chinese: abs.chinese }
        if (!p.arxivId) p.arxivId = abs.id
      }
    }
    if (!p.arxivId && p.absPath) p.arxivId = path.basename(p.absPath, '.md')
    p.id = p.arxivId ?? `${sourceFile}#${p.index}`
  }
  return { title: titleH1, papers }
}

// README: index (counts) + current paper pool after the separators
function parseReadme(md) {
  const groups = []
  let curGroup = null
  let curYear = null
  for (const raw of md.split(/\r?\n/)) {
    const line = raw.trim()
    const year = line.match(/^-\s+\*\*(\d{4})\*\*\s*$/)
    if (year) {
      curYear = Number(year[1])
      curGroup = null
      continue
    }
    // Two README styles: "[[CVPR](./2025/CVPR.md)] (158 篇)" or "[[2024/07/01](#)] (171 篇)".
    // The regex only anchors on the "N 篇)" suffix; label / href are sliced from
    // the line head, which keeps it independent of raw CJK inside the pattern.
    const itemRe = /(\d+)\s*(?:篇|\u7bc7)\)/g
    let m
    while ((m = itemRe.exec(line))) {
      const head = line.slice(0, m.index)
      const open = head.lastIndexOf('](')
      const close = open >= 0 ? head.indexOf(')', open) : -1
      if (open < 0 || close < 0) continue
      const labelStart = head.lastIndexOf('[', open)
      const label = head.slice(labelStart + 1, open).replace(/^\[+/, '').replace(/\]+\s*$/, '').trim()
      const href = head.slice(open + 2, close).trim()
      const count = Number(m[1])
      const isArchive = href.includes('archive/') || href.includes('Survey')
      // normalize "./foo.md" -> "foo.md"
      const rel = href.includes('./') ? href.slice(href.indexOf('./') + 2) : href
      if (isArchive) {
        groups.push({ kind: 'archive', year: null, label, href: rel, count })
      } else {
        if (!curGroup) {
          curGroup = { kind: 'venue', year: curYear, items: [] }
          groups.push(curGroup)
        }
        curGroup.items.push({ label, href: rel, count })
      }
    }
  }
  const split = md.split(/\r?\n---\r?\n/)
  const poolMd = split.length > 1 ? split.slice(1).join('\n---\n') : ''
  return { groups, pool: parsePapers(poolMd, 'README.md') }
}

function parseChangelog(md) {
  const entries = []
  let cur = null
  for (const raw of md.split(/\r?\n/)) {
    const line = raw.trim()
    const d = line.match(/^###\s+(\d{4})\/(\d{2})\/(\d{2})/)
    if (d) {
      cur = { date: `${d[1]}-${d[2]}-${d[3]}`, items: [] }
      entries.push(cur)
      continue
    }
    const add = line.match(/^Add\s+"(.+)"\s*$/)
    if (add) {
      if (!cur) {
        cur = { date: '', items: [] }
        entries.push(cur)
      }
      cur.items.push({ type: 'add', title: add[1] })
      continue
    }
    const arch = line.match(/^Archive papers accepted to (.+)$/)
    if (arch) {
      if (!cur) {
        cur = { date: '', items: [] }
        entries.push(cur)
      }
      cur.items.push({ type: 'archive', text: arch[1] })
    }
  }
  return entries
}

function listMd(dir) {
  const p = path.join(repoRoot, dir)
  if (!fs.existsSync(p)) return []
  return fs.readdirSync(p).filter((f) => f.endsWith('.md')).sort()
}

// ---------------------------------------------------------------------------
const readme = parseReadme(read('README.md'))
const venues = []
const venueKind = new Map()
for (const g of readme.groups) {
  if (g.kind === 'venue') {
    for (const it of g.items) {
      const rel = it.href
      if (!fs.existsSync(path.join(repoRoot, rel))) continue
      const { title, papers } = parsePapers(read(rel), rel)
      const [yearStr, name] = rel.replace(/\.md$/, '').split('/')
      venues.push({
        year: Number(yearStr),
        venue: name,
        label: it.label,
        title,
        count: papers.length,
        declaredCount: it.count,
        papers,
      })
      venueKind.set(rel, 'venue')
    }
  }
}

const archive = []
for (const g of readme.groups) {
  if (g.kind === 'archive') {
    const rel = g.href
    if (!fs.existsSync(path.join(repoRoot, rel))) continue
    const { title, papers } = parsePapers(read(rel), rel)
    const survey = rel === 'Survey.md'
    archive.push({
      slug: survey ? 'survey' : path.basename(rel, '.md'),
      kind: survey ? 'survey' : 'archive',
      label: g.label,
      title,
      count: papers.length,
      declaredCount: g.count,
      papers,
    })
    venueKind.set(rel, survey ? 'survey' : 'archive')
  }
}

// anything in 20xx dirs not referenced from README (keep it reachable anyway)
for (const year of ['2024', '2025', '2026']) {
  for (const f of listMd(year)) {
    const rel = `${year}/${f}`
    if (venueKind.has(rel)) continue
    const { title, papers } = parsePapers(read(rel), rel)
    venues.push({ year: Number(year), venue: f.replace(/\.md$/, ''), label: f.replace(/\.md$/, ''), title, count: papers.length, declaredCount: papers.length, papers })
  }
}
for (const f of listMd('archive')) {
  const rel = `archive/${f}`
  if (venueKind.has(rel)) continue
  const { title, papers } = parsePapers(read(rel), rel)
  archive.push({ slug: path.basename(f, '.md'), kind: 'archive', label: title, title, count: papers.length, declaredCount: papers.length, papers })
}

const changelog = parseChangelog(read('Changelog.md'))
const surveys = archive.find((a) => a.kind === 'survey')

const allFiles = [
  { slug: 'readme', title: 'README', path: 'README.md', kind: 'readme' },
  { slug: 'survey', title: 'Survey Papers', path: 'Survey.md', kind: 'survey' },
  ...archive.filter((a) => a.kind !== 'survey').map((a) => ({ slug: `archive-${a.slug}`, title: a.title, path: `archive/${a.slug}.md`, kind: 'archive' })),
  ...venues.map((v) => ({ slug: `${v.year}-${v.venue}`, title: v.title, path: `${v.year}/${v.venue}.md`, kind: 'venue' })),
  { slug: 'changelog', title: 'Changelog', path: 'Changelog.md', kind: 'changelog' },
]


const stats = {
  venues: venues.reduce((s, v) => s + v.count, 0),
  pool: readme.pool.papers.length,
  survey: surveys?.count ?? 0,
  archive: archive.filter((a) => a.kind === 'archive').reduce((s, a) => s + a.count, 0),
  abs: absCache.size,
}

fs.mkdirSync(path.join(outDir, 'md'), { recursive: true })
const write = (name, data) => fs.writeFileSync(path.join(outDir, name), JSON.stringify(data))
// Abstracts are stored once, in pool order then venue order; other documents
// reference them as { id, title, authors, affiliations, note, ... } without `abs`.
const absTable = new Map()
const collect = (papers) => {
  for (const p of papers) {
    const k = p.arxivId ?? `${p.source}#${p.index}`
    if (!absTable.has(k)) absTable.set(k, p.abs ?? null)
  }
}
collect(readme.pool.papers)
venues.forEach((v) => collect(v.papers))
archive.forEach((a) => collect(a.papers))
// Drop the `abs` payload; front-end looks it up through abstracts.json.
const slim = (papers) => papers.map(({ abs: _abs, ...rest }) => rest)

write('venues.json', venues.map((v) => ({ ...v, papers: slim(v.papers) })))
write('archive.json', archive.map((a) => ({ ...a, papers: slim(a.papers) })))
write('pool.json', { ...readme.pool, papers: slim(readme.pool.papers) })


const absDir = path.join(repoRoot, 'abs')
const absFiles = fs.existsSync(absDir) ? fs.readdirSync(absDir).filter((f) => f.endsWith('.md')) : []
const absIndex = absFiles
  .map((f) => readAbs(`abs/${f}`))
  .filter(Boolean)
  .map((a) => ({ id: a.id, t: a.title }))
  .sort((x, y) => y.id.localeCompare(x.id))

// Some papers (e.g. the original 3DGS paper) live only in abs/ and appear in no
// document; keep their abstract text so their detail page still renders.
let absOnly = 0
for (const a of absIndex) {
  if (!absTable.has(a.id)) {
    absTable.set(a.id, readAbs(`abs/${a.id}.md`))
    absOnly++
  }
}
stats.absOnly = absOnly
write('abs-index.json', absIndex)
write('abstracts.json', Object.fromEntries(absTable))
write('index.json', { groups: readme.groups, stats, generatedAt: new Date().toISOString() })
write('changelog.json', changelog)
write('files.json', allFiles)
for (const f of allFiles) {
  const p = path.join(repoRoot, f.path)
  if (fs.existsSync(p)) write(`md/${f.slug}.json`, { slug: f.slug, title: f.title, path: f.path, markdown: fs.readFileSync(p, 'utf8') })
}
console.log('wrote', outDir, stats)
