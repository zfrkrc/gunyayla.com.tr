import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, unlinkSync } from "fs"
import { dirname, join } from "path"
import { fileURLToPath } from "url"
import { normalizeSource } from "./copyright.js"

const __dirname = dirname(fileURLToPath(import.meta.url))
const DEFAULT_SOURCES_FILE = join(__dirname, "..", "sources.default.json")

export function dataDir() {
  return process.env.DATA_DIR || "/data"
}

export function dataPath(name) {
  return join(dataDir(), name)
}

export function ensureDataDir() {
  const dir = dataDir()
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
}

export function readJson(file, fallback) {
  try {
    if (!existsSync(file)) return fallback
    const raw = readFileSync(file, "utf-8")
    if (!raw.trim()) return fallback
    return JSON.parse(raw)
  } catch (e) {
    console.error(`  JSON okuma hatası (${file}): ${e.message}`)
    return fallback
  }
}

export function writeJsonAtomic(file, data) {
  ensureDataDir()
  const tmp = `${file}.tmp-${process.pid}-${Date.now()}`
  writeFileSync(tmp, JSON.stringify(data, null, 2))
  renameSync(tmp, file)
}

export function getDefaultSources() {
  const raw = readJson(DEFAULT_SOURCES_FILE, [])
  return Array.isArray(raw) ? raw.map(normalizeSource) : []
}

function hostKey(url) {
  try { return new URL(url).hostname.replace(/^www\./, "").toLowerCase() } catch { return "" }
}

function migrateSources(file, raw) {
  const marker = dataPath("sources-migration.json")
  const defaults = getDefaultSources()
  if (!Array.isArray(raw) || raw.length === 0) {
    writeJsonAtomic(file, defaults)
    writeJsonAtomic(marker, { version: 2, at: new Date().toISOString() })
    return defaults
  }
  if (existsSync(marker)) return raw.map(normalizeSource)

  // One-time v2 migration: preserve existing entries, enrich legacy local entries, append missing official defaults.
  const legacyFlags = raw.map((r) => !r.id && !r.publish_mode)
  const existingNorm = raw.map(normalizeSource)
  const defaultsByHost = new Map(defaults.map((d) => [hostKey(d.source_url), d]))
  const usedDefaultHosts = new Set()
  const merged = []
  const usedIds = new Set()
  existingNorm.forEach((ex, i) => {
    const h = hostKey(ex.source_url)
    const def = defaultsByHost.get(h)
    if (def) {
      usedDefaultHosts.add(h)
      let item
      if (legacyFlags[i]) {
        item = normalizeSource({
          ...def,
          name: ex.name || def.name,
          source_url: ex.source_url || def.source_url,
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
    // Eski {name,url} formatındaki ek kaynaklar (ör. AA RSS): URL feed_url olarak korunur, ulusal link-only olur.
    if (legacyFlags[i] && ex.source_url) {
      const origin = h ? `https://${h}/` : ex.source_url
      const base = `${h.replace(/[^a-z0-9]+/g, "-") || "source"}-${ex.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24)}`
      let id = base
      let n = 2
      while (usedIds.has(id)) id = `${base}-${n++}`
      usedIds.add(id)
      merged.push(normalizeSource({
        ...ex,
        id,
        source_url: origin,
        feed_url: ex.source_url,
        source_type: h.includes("aa.com.tr") ? "news_agency" : "other",
        scope: "national",
        trust_level: "medium",
        publish_mode: "link_only",
        image_permission: "none",
        enabled: ex.enabled !== false,
      }))
      return
    }
    if (usedIds.has(ex.id)) ex = { ...ex, id: `${ex.id}-${i + 1}` }
    usedIds.add(ex.id)
    merged.push(ex)
  })
  for (const d of defaults) {
    const h = hostKey(d.source_url)
    if (!usedDefaultHosts.has(h)) {
      let item = d
      if (usedIds.has(item.id)) item = { ...item, id: `${item.id}-${merged.length + 1}` }
      usedIds.add(item.id)
      merged.push(item)
    }
  }
  try {
    writeFileSync(`${file}.bak-pre-v2`, JSON.stringify(raw, null, 2))
    writeJsonAtomic(file, merged)
    writeJsonAtomic(marker, { version: 2, at: new Date().toISOString(), added_defaults: merged.length - raw.length })
  } catch (e) {
    console.error(`  ⚠️ Kaynak migration yazılamadı: ${e.message}`)
  }
  return merged
}

export function loadSources() {
  const file = dataPath("sources.json")
  const raw = readJson(file, null)
  return migrateSources(file, raw)
}

export function saveSources(sources) {
  writeJsonAtomic(dataPath("sources.json"), sources.map(normalizeSource))
}

export function loadSourceState() {
  return readJson(dataPath("source-state.json"), { sources: {}, parserErrors: [] })
}

export function saveSourceState(state) {
  writeJsonAtomic(dataPath("source-state.json"), state)
}

export function updateSourceState(id, patch) {
  const state = loadSourceState()
  const prev = state.sources[id] || { last_fetch: null, last_success: null, last_error: null, fetch_count: 0, created_count: 0, updated_count: 0, review_count: 0, skipped_count: 0, error_count: 0, errors: [] }
  const next = { ...prev, ...patch }
  if (patch.error) {
    next.last_error = patch.error
    next.error_count = (prev.error_count || 0) + 1
    next.errors = [...(prev.errors || []), { at: new Date().toISOString(), message: String(patch.error).slice(0, 500) }].slice(-20)
  }
  if (patch.last_success) next.last_error = null
  state.sources[id] = next
  saveSourceState(state)
  return next
}

export function loadProcessed() {
  const raw = readJson(dataPath("processed-guids.json"), { processed: {} })
  if (!raw || typeof raw !== "object") return { processed: {} }
  if (!raw.processed) raw.processed = {}
  return raw
}

export function saveProcessed(state) {
  writeJsonAtomic(dataPath("processed-guids.json"), state)
}

export function loadNewsIndex() {
  const raw = readJson(dataPath("news-index.json"), { items: [] })
  return Array.isArray(raw.items) ? raw : { items: [] }
}

export function saveNewsIndex(index) {
  writeJsonAtomic(dataPath("news-index.json"), { items: (index.items || []).slice(-5000) })
}

export function loadNewsMeta() {
  const raw = readJson(dataPath("news-meta.json"), { posts: {}, bySlug: {} })
  return { posts: raw.posts || {}, bySlug: raw.bySlug || {} }
}

export function saveNewsMeta(meta) {
  writeJsonAtomic(dataPath("news-meta.json"), meta)
}

export function upsertNewsMeta(meta) {
  const store = loadNewsMeta()
  const postId = meta.post_id || meta.id
  if (!postId) return store
  const prev = store.posts[postId] || {}
  const merged = { ...prev, ...meta, post_id: postId, updated_at: meta.updated_at || new Date().toISOString() }
  store.posts[postId] = merged
  if (merged.slug) store.bySlug[merged.slug] = postId
  saveNewsMeta(store)
  return store
}

export function loadReviewQueue() {
  const raw = readJson(dataPath("review-queue.json"), [])
  return Array.isArray(raw) ? raw : []
}

export function saveReviewQueue(queue) {
  writeJsonAtomic(dataPath("review-queue.json"), queue)
}

export function enqueueReview(entry) {
  const queue = loadReviewQueue()
  const id = entry.id || entry.canonical_url || `${Date.now()}`
  const exists = queue.findIndex((q) => q.id === id)
  const item = { ...entry, id, status: entry.status || "pending", created_at: entry.created_at || new Date().toISOString() }
  if (exists >= 0) queue[exists] = { ...queue[exists], ...item }
  else queue.push(item)
  saveReviewQueue(queue)
  return item
}

export function loadRemovalRequests() {
  const raw = readJson(dataPath("removal-requests.json"), [])
  return Array.isArray(raw) ? raw : []
}

export function saveRemovalRequests(list) {
  writeJsonAtomic(dataPath("removal-requests.json"), list)
}

export function loadBlocklist() {
  const raw = readJson(dataPath("blocklist.json"), [])
  return Array.isArray(raw) ? raw : []
}

export function saveBlocklist(list) {
  writeJsonAtomic(dataPath("blocklist.json"), list)
}

export function addBlocklist(entry) {
  const list = loadBlocklist()
  const url = entry.canonical_url || entry.url
  if (!url) return list
  if (!list.some((b) => (b.canonical_url || b.url) === url)) {
    list.push({ ...entry, canonical_url: url, created_at: new Date().toISOString() })
    saveBlocklist(list)
  }
  return list
}

export function loadAuditLog() {
  const raw = readJson(dataPath("audit-log.json"), [])
  return Array.isArray(raw) ? raw : []
}

export function appendAudit(action, details = {}, actor = "system") {
  const log = loadAuditLog()
  log.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, at: new Date().toISOString(), actor, action, details })
  writeJsonAtomic(dataPath("audit-log.json"), log.slice(-5000))
}

export function loadAiUsage() {
  const raw = readJson(dataPath("ai-usage.json"), null)
  if (raw && typeof raw === "object") {
    return {
      totals: { calls: 0, failures: 0, prompt_chars: 0, completion_chars: 0, estimated_tokens: 0, estimated_cost_usd: 0 },
      by_source: {},
      by_day: {},
      last_error: null,
      ...raw,
    }
  }
  return {
    totals: { calls: 0, failures: 0, prompt_chars: 0, completion_chars: 0, estimated_tokens: 0, estimated_cost_usd: 0 },
    by_source: {},
    by_day: {},
    last_error: null,
  }
}

export function saveAiUsage(usage) {
  writeJsonAtomic(dataPath("ai-usage.json"), usage)
}

export function recordAiUsage({ sourceId = "unknown", ok = true, promptChars = 0, completionChars = 0, estimatedTokens = 0, error = null }) {
  const usage = loadAiUsage()
  const day = new Date().toISOString().slice(0, 10)
  const add = (obj) => {
    obj.calls = (obj.calls || 0) + (ok ? 1 : 0)
    obj.failures = (obj.failures || 0) + (ok ? 0 : 1)
    obj.prompt_chars = (obj.prompt_chars || 0) + promptChars
    obj.completion_chars = (obj.completion_chars || 0) + completionChars
    obj.estimated_tokens = (obj.estimated_tokens || 0) + estimatedTokens
    obj.estimated_cost_usd = 0
  }
  add(usage.totals)
  usage.by_source[sourceId] = usage.by_source[sourceId] || { calls: 0, failures: 0, prompt_chars: 0, completion_chars: 0, estimated_tokens: 0, estimated_cost_usd: 0 }
  add(usage.by_source[sourceId])
  usage.by_day[day] = usage.by_day[day] || { calls: 0, failures: 0, prompt_chars: 0, completion_chars: 0, estimated_tokens: 0, estimated_cost_usd: 0 }
  add(usage.by_day[day])
  if (error) usage.last_error = { at: new Date().toISOString(), message: String(error).slice(0, 300) }
  saveAiUsage(usage)
  return usage
}

export function writeFetchSignal(payload = {}) {
  writeJsonAtomic(dataPath("fetch-signal.json"), { ...payload, requested_at: new Date().toISOString() })
}

export function consumeFetchSignal() {
  const file = dataPath("fetch-signal.json")
  if (!existsSync(file)) return null
  const signal = readJson(file, null)
  try { unlinkSync(file) } catch {}
  return signal
}
