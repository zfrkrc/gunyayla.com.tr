import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "fs"
import { join } from "path"
import { DEFAULT_SOURCES, normalizeSource, type SourceConfig } from "@/lib/sourceDefaults"

export function dataDir(): string {
  return process.env.DATA_DIR || "/data"
}

export function dataPath(name: string): string {
  return join(dataDir(), name)
}

export function ensureDataDir() {
  if (!existsSync(dataDir())) mkdirSync(dataDir(), { recursive: true })
}

export function readJson<T>(file: string, fallback: T): T {
  try {
    if (!existsSync(file)) return fallback
    const raw = readFileSync(file, "utf-8")
    if (!raw.trim()) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeJsonAtomic(file: string, data: unknown) {
  ensureDataDir()
  const tmp = `${file}.tmp-${process.pid}-${Date.now()}`
  writeFileSync(tmp, JSON.stringify(data, null, 2))
  renameSync(tmp, file)
}

function hostKey(url?: string | null) {
  try { return new URL(String(url)).hostname.replace(/^www\./, "").toLowerCase() } catch { return "" }
}

export function loadSources(): SourceConfig[] {
  const file = dataPath("sources.json")
  const raw = readJson<unknown>(file, null)
  const marker = dataPath("sources-migration.json")
  const defaults = DEFAULT_SOURCES.map(normalizeSource)
  if (!Array.isArray(raw) || raw.length === 0) {
    try {
      writeJsonAtomic(file, defaults)
      writeJsonAtomic(marker, { version: 2, at: new Date().toISOString() })
    } catch {}
    return defaults
  }
  if (existsSync(marker)) return (raw as any[]).map(normalizeSource)
  const legacy = (raw as any[]).map((r) => !r.id && !r.publish_mode)
  const existing = (raw as any[]).map(normalizeSource)
  const byHost = new Map(defaults.map((d) => [hostKey(d.source_url), d]))
  const used = new Set<string>()
  const usedIds = new Set<string>()
  const merged: SourceConfig[] = []
  existing.forEach((ex, i) => {
    const h = hostKey(ex.source_url)
    const def = byHost.get(h)
    if (def) {
      used.add(h)
      let item: SourceConfig
      if (legacy[i]) {
        item = normalizeSource({
          ...def, name: ex.name || def.name, source_url: ex.source_url || def.source_url,
          enabled: ex.enabled !== false ? def.enabled : false,
        })
      } else {
        item = { ...def, ...ex }
      }
      if (usedIds.has(item.id)) item = { ...item, id: `${item.id}-${i + 1}` }
      usedIds.add(item.id)
      merged.push(item)
      return
    }
    if (legacy[i] && ex.source_url) {
      const origin = h ? `https://${h}/` : ex.source_url
      const base = `${h.replace(/[^a-z0-9]+/g, "-") || "source"}-${ex.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24)}`
      let id = base
      let n = 2
      while (usedIds.has(id)) id = `${base}-${n++}`
      usedIds.add(id)
      merged.push(normalizeSource({
        ...ex, id, source_url: origin, feed_url: ex.source_url,
        source_type: h.includes("aa.com.tr") ? "news_agency" : "other",
        scope: "national", trust_level: "medium", publish_mode: "link_only",
        image_permission: "none", enabled: ex.enabled !== false,
      }))
      return
    }
    if (usedIds.has(ex.id)) ex = { ...ex, id: `${ex.id}-${i + 1}` }
    usedIds.add(ex.id)
    merged.push(ex)
  })
  for (const d of defaults) {
    const h = hostKey(d.source_url)
    if (!used.has(h)) {
      let item = d
      if (usedIds.has(item.id)) item = { ...item, id: `${item.id}-${merged.length + 1}` }
      usedIds.add(item.id)
      merged.push(item)
    }
  }
  try {
    writeFileSync(`${file}.bak-pre-v2`, JSON.stringify(raw, null, 2))
    writeJsonAtomic(file, merged)
    writeJsonAtomic(marker, { version: 2, at: new Date().toISOString(), added_defaults: merged.length - existing.length })
  } catch {}
  return merged
}

export function saveSources(sources: SourceConfig[]) {
  writeJsonAtomic(dataPath("sources.json"), sources.map(normalizeSource))
}

export function loadSourceState(): { sources: Record<string, any>; parserErrors?: any[] } {
  return readJson(dataPath("source-state.json"), { sources: {} })
}

export function loadSourcesWithRuntime(): SourceConfig[] {
  const sources = loadSources()
  const state = loadSourceState()
  return sources.map((s) => {
    const runtime = state.sources?.[s.id] || {}
    return {
      ...s,
      last_success: runtime.last_success || s.last_success || null,
      last_error: runtime.last_error || s.last_error || null,
      runtime,
    }
  })
}

export function loadReviewQueue(): any[] {
  const raw = readJson<any>(dataPath("review-queue.json"), [])
  return Array.isArray(raw) ? raw : []
}

export function saveReviewQueue(queue: any[]) {
  writeJsonAtomic(dataPath("review-queue.json"), queue)
}

export function loadRemovalRequests(): any[] {
  const raw = readJson<any>(dataPath("removal-requests.json"), [])
  return Array.isArray(raw) ? raw : []
}

export function saveRemovalRequests(list: any[]) {
  writeJsonAtomic(dataPath("removal-requests.json"), list)
}

export function loadAuditLog(): any[] {
  const raw = readJson<any>(dataPath("audit-log.json"), [])
  return Array.isArray(raw) ? raw : []
}

export function appendAudit(action: string, details: Record<string, any> = {}, actor = "admin") {
  const log = loadAuditLog()
  log.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, at: new Date().toISOString(), actor, action, details })
  writeJsonAtomic(dataPath("audit-log.json"), log.slice(-5000))
}

export function loadBlocklist(): any[] {
  const raw = readJson<any>(dataPath("blocklist.json"), [])
  return Array.isArray(raw) ? raw : []
}

export function addBlocklist(entry: any) {
  const list = loadBlocklist()
  const url = entry.canonical_url || entry.url
  if (!url) return list
  if (!list.some((b) => (b.canonical_url || b.url) === url)) {
    list.push({ ...entry, canonical_url: url, created_at: new Date().toISOString() })
    writeJsonAtomic(dataPath("blocklist.json"), list)
  }
  return list
}

export function loadNewsMetaStore(): { posts: Record<string, any>; bySlug: Record<string, string> } {
  const raw = readJson<any>(dataPath("news-meta.json"), { posts: {}, bySlug: {} })
  return { posts: raw.posts || {}, bySlug: raw.bySlug || {} }
}

export function saveNewsMetaStore(store: { posts: Record<string, any>; bySlug: Record<string, string> }) {
  writeJsonAtomic(dataPath("news-meta.json"), store)
}

export function upsertNewsMeta(meta: Record<string, any>) {
  const store = loadNewsMetaStore()
  const postId = meta.post_id || meta.id
  if (!postId) return store
  store.posts[postId] = { ...(store.posts[postId] || {}), ...meta, post_id: postId }
  if (meta.slug) store.bySlug[meta.slug] = postId
  saveNewsMetaStore(store)
  return store
}

export function loadNewsIndex(): { items: any[] } {
  const raw = readJson<any>(dataPath("news-index.json"), { items: [] })
  return Array.isArray(raw.items) ? raw : { items: [] }
}

export function saveNewsIndex(index: { items: any[] }) {
  writeJsonAtomic(dataPath("news-index.json"), { items: (index.items || []).slice(-5000) })
}

export function loadAiUsage(): any {
  const raw = readJson<any>(dataPath("ai-usage.json"), null)
  return raw && typeof raw === "object" ? raw : {
    totals: { calls: 0, failures: 0, prompt_chars: 0, completion_chars: 0, estimated_tokens: 0, estimated_cost_usd: 0 },
    by_source: {}, by_day: {}, last_error: null,
  }
}

export function writeFetchSignal(sourceId?: string | null) {
  writeJsonAtomic(dataPath("fetch-signal.json"), {
    ...(sourceId ? { source_id: sourceId } : {}),
    requested_at: new Date().toISOString(),
  })
}

export function writeRestartSignal() {
  writeJsonAtomic(dataPath("restart-signal.json"), { requested_at: new Date().toISOString() })
}
