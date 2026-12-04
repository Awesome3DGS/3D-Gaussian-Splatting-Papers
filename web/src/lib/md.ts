// Lazy-load raw markdown for the "source" view; one JSON chunk per document.
const loaders = import.meta.glob<{ markdown: string }>('../data/md/*.json', { eager: false })

const cache = new Map<string, string>()

export async function loadMarkdown(slug: string): Promise<string | null> {
  const hit = cache.get(slug)
  if (hit) return hit
  const key = Object.keys(loaders).find((k) => k.endsWith(`/${slug}.json`))
  if (!key) return null
  const mod = await loaders[key]()
  cache.set(slug, mod.markdown)
  return mod.markdown
}
