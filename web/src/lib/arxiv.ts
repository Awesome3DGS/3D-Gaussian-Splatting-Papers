/** arXiv ids look like 2405.12345 or 2405.12345v2; the first four digits are the YYMM stamp. */
export function arxivMonth(id: string | null): string | null {
  if (!id) return null
  const m = id.match(/^(\d{2})(\d{2})\./)
  return m ? `${m[1]}${m[2]}` : null
}

export function arxivYear(id: string | null): string | null {
  const month = arxivMonth(id)
  return month ? `20${month.slice(0, 2)}` : null
}
