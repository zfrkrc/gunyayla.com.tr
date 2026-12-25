import { canonicalizeUrl, titleSimilarity, normalizeText } from "./text.js"

export function normalizeIndexEntry(entry = {}) {
  return {
    canonical_url: canonicalizeUrl(entry.canonical_url || entry.url || ""),
    content_hash: entry.content_hash || "",
    title: entry.title || "",
    title_norm: normalizeText(entry.title || ""),
    post_id: entry.post_id || null,
    slug: entry.slug || null,
    source_id: entry.source_id || null,
    source_name: entry.source_name || null,
    trust_level: entry.trust_level || "low",
    source_url: entry.source_url || null,
    source_published_at: entry.source_published_at || null,
    first_published_at: entry.first_published_at || null,
    related_sources: Array.isArray(entry.related_sources) ? entry.related_sources : [],
  }
}

function datesClose(a, b, windowDays = 4) {
  if (!a || !b) return true
  const ta = Date.parse(a)
  const tb = Date.parse(b)
  if (!Number.isFinite(ta) || !Number.isFinite(tb)) return true
  return Math.abs(ta - tb) <= windowDays * 86400000
}

export function findDuplicate(items = [], item = {}, { titleThreshold = 0.64, windowDays = 4 } = {}) {
  const url = canonicalizeUrl(item.canonical_url || item.url || "")
  const hash = item.content_hash || ""
  const title = item.title || item.original_title || ""
  let best = null
  let bestScore = 0

  for (const raw of items) {
    const entry = normalizeIndexEntry(raw)
    if (url && entry.canonical_url && url === entry.canonical_url) return entry
    if (hash && entry.content_hash && hash === entry.content_hash) return entry
    if (!title || !entry.title) continue
    if (!datesClose(item.source_published_at || item.published_at, entry.source_published_at || entry.first_published_at, windowDays)) continue
    const score = titleSimilarity(title, entry.title)
    if (score >= titleThreshold && score > bestScore) {
      best = entry
      bestScore = score
    }
  }
  return best
}

export function mergeRelatedSources(existing = [], newSource = {}) {
  const out = [...(existing || [])]
  const key = newSource.source_id || newSource.source_url || newSource.source_name
  if (!key) return out
  const idx = out.findIndex((r) => (r.source_id || r.source_url || r.source_name) === key)
  if (idx >= 0) {
    out[idx] = { ...out[idx], ...newSource }
  } else {
    out.push({
      source_id: newSource.source_id || null,
      source_name: newSource.source_name || null,
      source_url: newSource.source_url || null,
      canonical_url: canonicalizeUrl(newSource.canonical_url || newSource.url || ""),
      trust_level: newSource.trust_level || "low",
      source_published_at: newSource.source_published_at || null,
    })
  }
  return out
}

export function shouldPreferNewSource(existing, incoming) {
  const rank = { high: 3, medium: 2, low: 1 }
  return (rank[incoming.trust_level] || 0) > (rank[existing.trust_level] || 0)
}
