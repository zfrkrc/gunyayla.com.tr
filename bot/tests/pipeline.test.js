import test from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, rmSync } from "fs"
import { tmpdir } from "os"
import { join } from "path"
import { processSource, shouldRunSource } from "../lib/pipeline.js"
import {
  addBlocklist, loadAiUsage, loadAuditLog, loadBlocklist, loadNewsIndex, loadNewsMeta,
  loadProcessed, loadReviewQueue, loadSourceState, loadSources, saveSources,
} from "../lib/storage.js"

function fresh() {
  const dir = mkdtempSync(join(tmpdir(), "gunyayla-test-"))
  process.env.DATA_DIR = dir
  return dir
}

const SUMMARY_OK = "Yozgat Valiliği tarafından yapılan açıklamada yeni hizmet binasının açılışının gerçekleştirildiği belirtildi. Valilik yetkilileri çalışmaların planlandığı şekilde ilerlediğini ifade etti. Hizmet binasının vatandaşlara sunulacak kamu hizmetlerinin daha hızlı ve erişilebilir olmasına katkı sağlayacağı kaydedildi. Kurum, süreçle ilgili duyuruların resmî kanallardan paylaşılacağını bildirdi."

function officialSource(overrides = {}) {
  return {
    id: "test-gov", name: "Test Valiliği", source_url: "https://gov.example", feed_url: "https://gov.example/rss",
    source_type: "official_government", district: "Merkez", category: "resmi-duyurular", trust_level: "high",
    fetch_method: "rss", parser: "rss", fetch_interval: 60, publish_mode: "factual_summary",
    permission_status: "unknown", image_permission: "none", scope: "local", enabled: true, ...overrides,
  }
}

function item(overrides = {}) {
  return {
    guid: "https://gov.example/haber/1", url: "https://gov.example/haber/1", canonical_url: "https://gov.example/haber/1",
    title: "Yozgat'ta yeni hizmet binası açıldı", content: "Yozgat Valiliği tarafından yapılan açıklamada yeni hizmet binasının açılışının yapıldığı belirtildi. Çalışmaların tamamlandığı ifade edildi. Hizmet binası vatandaşlara hizmet verecek.",
    source_published_at: "2026-12-24T09:00:00.000Z", image_url: "https://gov.example/foto.jpg", ...overrides,
  }
}

function mockGhost({ existing = null } = {}) {
  const state = { created: [], updated: [], posts: [], existing }
  const ghost = {
    state,
    async findPostBySlug() { return state.existing },
    async createPost(data) {
      const tags = [{ slug: data.category }, { slug: data.district }, { slug: "otomatik" }]
      if (data.isOfficial) tags.push({ slug: "resmi-kaynak" })
      if (data.isLinkOnly) tags.push({ slug: "link-only" })
      state.created.push({ ...data, tags })
      const post = { id: `post-${state.created.length}`, slug: data.slug, title: data.title, published_at: "2026-12-25T10:00:00.000Z", updated_at: "2026-12-25T10:00:00.000Z" }
      state.posts.push(post)
      return post
    },
    async updatePost(id, data) { state.updated.push({ id, data }); return { id, updated_at: "2026-12-25T11:00:00.000Z" } },
  }
  return ghost
}

const fixedNow = new Date("2026-12-25T10:00:00.000Z")

test("resmî kaynak: özet yayınlanır, izinsiz görsel engellenir, metadata yazılır", async () => {
  fresh()
  const ghost = mockGhost()
  let summarizeCalls = 0
  const res = await processSource(officialSource(), {
    force: true, now: fixedNow, ghost,
    fetchItems: async () => ({ items: [item()], cache: { "https://gov.example/rss": { etag: "e1" } } }),
    summarize: async () => { summarizeCalls++; return { ok: true, summary: SUMMARY_OK, usage: { promptChars: 500, completionChars: 300, estimatedTokens: 200 } } },
    logger: { log() {}, error() {} },
  })
  assert.equal(res.created, 1)
  assert.equal(summarizeCalls, 1)
  assert.equal(ghost.state.created[0].imageUrl, null)
  assert.equal(ghost.state.created[0].isOfficial, true)
  assert.ok(ghost.state.created[0].tags.some((t) => t.slug === "resmi-kaynak"))
  const meta = loadNewsMeta()
  const m = Object.values(meta.posts)[0]
  assert.equal(m.summary, SUMMARY_OK)
  assert.equal(m.image_license, "none")
  assert.equal(m.source_url, "https://gov.example/haber/1")
  assert.equal(m.district, "merkez")
  assert.equal(m.first_published_at, "2026-12-25T10:00:00.000Z")
  assert.equal(loadProcessed().processed["https://gov.example/haber/1"].status, "published")
  const ai = loadAiUsage()
  assert.equal(ai.totals.calls, 1)
  assert.equal(ai.totals.estimated_tokens, 200)
  const st = loadSourceState()
  assert.equal(st.sources["test-gov"].last_success, fixedNow.toISOString())
  assert.equal(st.sources["test-gov"].http_cache["https://gov.example/rss"].etag, "e1")
})

test("AI erişilemezse link-only fallback yayınlanır", async () => {
  fresh()
  const ghost = mockGhost()
  const res = await processSource(officialSource(), {
    force: true, now: fixedNow, ghost,
    fetchItems: async () => ({ items: [item()], cache: {} }),
    summarize: async () => ({ ok: false, reason: "ollama_down", usage: { promptChars: 500, completionChars: 0, estimatedTokens: 125 } }),
    logger: { log() {}, error() {} },
  })
  assert.equal(res.created, 1)
  assert.equal(ghost.state.created[0].isLinkOnly, true)
  const meta = Object.values(loadNewsMeta().posts)[0]
  assert.equal(meta.publish_mode, "link_only")
  assert.equal(meta.summary, "")
  assert.equal(meta.ai_fallback, "ollama_down")
  assert.ok(ghost.state.created[0].tags.some((t) => t.slug === "link-only"))
  assert.equal(loadAiUsage().totals.failures, 1)
})

test("hassas içerik manuel onay kuyruğuna gider, AI çağrılmaz ve yayınlanmaz", async () => {
  fresh()
  const ghost = mockGhost()
  let summarizeCalls = 0
  const res = await processSource(officialSource(), {
    force: true, now: fixedNow, ghost,
    fetchItems: async () => ({ items: [item({ title: "Çocuk mağdur hakkında soruşturma", content: "Tutuklama kararı verildi. Soruşturma sürüyor." })], cache: {} }),
    summarize: async () => { summarizeCalls++; return { ok: true, summary: SUMMARY_OK, usage: {} } },
    logger: { log() {}, error() {} },
  })
  assert.equal(res.reviewed, 1)
  assert.equal(res.created, 0)
  assert.equal(summarizeCalls, 0)
  assert.equal(ghost.state.created.length, 0)
  const q = loadReviewQueue()
  assert.equal(q.length, 1)
  assert.equal(q[0].status, "pending")
  assert.equal(q[0].gate_reason, "sensitive_content")
  assert.equal(loadProcessed().processed["https://gov.example/haber/1"].status, "manual_review")
})

test("kaynak manual_review modundaysa kuyruğa alınır", async () => {
  fresh()
  const ghost = mockGhost()
  const res = await processSource(officialSource({ publish_mode: "manual_review" }), {
    force: true, now: fixedNow, ghost,
    fetchItems: async () => ({ items: [item()], cache: {} }),
    summarize: async () => { throw new Error("çağrılmamalı") },
    logger: { log() {}, error() {} },
  })
  assert.equal(res.reviewed, 1)
  assert.equal(loadReviewQueue()[0].gate_reason, "source_requires_manual_review")
})

test("duplicate haber tek post altında birleşir, resmî kaynak önceliklendirilir, AI tekrar çağrılmaz", async () => {
  fresh()
  const ghost = mockGhost()
  const localSource = officialSource({ id: "local", name: "Yerel Gazete", source_url: "https://local.example", feed_url: "https://local.example/rss", source_type: "local_press", trust_level: "medium", publish_mode: "link_only" })
  await processSource(localSource, {
    force: true, now: fixedNow, ghost,
    fetchItems: async () => ({ items: [item({ guid: "local1", url: "https://local.example/haber/1", canonical_url: "https://local.example/haber/1", title: "Yozgat'ta yeni hizmet binası açıldı", image_url: null })], cache: {} }),
    summarize: async () => { throw new Error("yerel basında AI çağrılmamalı") },
    logger: { log() {}, error() {} },
  })
  assert.equal(ghost.state.created.length, 1)
  const localPost = loadNewsMeta()
  const postId = Object.keys(localPost.posts)[0]
  const firstPublished = localPost.posts[postId].first_published_at

  let summarizeCalls = 0
  const govSource = officialSource({ id: "gov", name: "Valilik", source_url: "https://gov.example", feed_url: "https://gov.example/rss" })
  const res = await processSource(govSource, {
    force: true, now: fixedNow, ghost,
    fetchItems: async () => ({ items: [item({ guid: "gov1", url: "https://gov.example/haber/1", canonical_url: "https://gov.example/haber/1", title: "Yozgat yeni hizmet binası açıldı", source_published_at: "2026-12-24T10:00:00.000Z" })], cache: {} }),
    summarize: async () => { summarizeCalls++; return { ok: true, summary: SUMMARY_OK, usage: {} } },
    logger: { log() {}, error() {} },
  })
  assert.equal(summarizeCalls, 0)
  assert.equal(res.created, 0)
  assert.equal(res.duplicates, 1)
  assert.equal(res.updated, 1)
  assert.equal(ghost.state.updated.length, 1)
  assert.equal(ghost.state.updated[0].data.sourceName, "Valilik")
  assert.equal(ghost.state.updated[0].data.isOfficial, true)
  const meta = loadNewsMeta().posts[postId]
  assert.equal(meta.first_published_at, firstPublished)
  assert.equal(meta.source_id, "gov")
  assert.equal(meta.related_sources.length, 2)
  const idx = loadNewsIndex().items.find((i) => i.post_id === postId)
  assert.equal(idx.related_sources.length, 2)
})

test("içerik değişmediyse tekrar analiz/paylaşım yapılmaz", async () => {
  fresh()
  const ghost = mockGhost()
  let summarizeCalls = 0
  const deps = {
    force: true, now: fixedNow, ghost,
    fetchItems: async () => ({ items: [item()], cache: {} }),
    summarize: async () => { summarizeCalls++; return { ok: true, summary: SUMMARY_OK, usage: { promptChars: 10, completionChars: 10, estimatedTokens: 5 } } },
    logger: { log() {}, error() {} },
  }
  const r1 = await processSource(officialSource(), deps)
  const r2 = await processSource(officialSource(), { ...deps, now: new Date("2026-12-25T10:30:00.000Z") })
  assert.equal(r1.created, 1)
  assert.equal(r2.created, 0)
  assert.equal(summarizeCalls, 1)
  assert.equal(ghost.state.created.length, 1)
})

test("kara listedeki URL yeniden yayınlanmaz", async () => {
  fresh()
  const ghost = mockGhost()
  addBlocklist({ canonical_url: "https://gov.example/haber/1", reason: "removal_request" })
  const res = await processSource(officialSource(), {
    force: true, now: fixedNow, ghost,
    fetchItems: async () => ({ items: [item()], cache: {} }),
    summarize: async () => ({ ok: true, summary: SUMMARY_OK, usage: {} }),
    logger: { log() {}, error() {} },
  })
  assert.equal(res.created, 0)
  assert.equal(res.skipped, 1)
  assert.equal(ghost.state.created.length, 0)
})

test("açık görsel izni varsa görsel yayınlanabilir", async () => {
  fresh()
  const ghost = mockGhost()
  const res = await processSource(officialSource({ id: "licensed", image_permission: "permitted" }), {
    force: true, now: fixedNow, ghost,
    fetchItems: async () => ({ items: [item()], cache: {} }),
    summarize: async () => ({ ok: true, summary: SUMMARY_OK, usage: {} }),
    logger: { log() {}, error() {} },
  })
  assert.equal(res.created, 1)
  assert.equal(ghost.state.created[0].imageUrl, "https://gov.example/foto.jpg")
  assert.equal(Object.values(loadNewsMeta().posts)[0].image_license, "source-permitted")
})

test("kaynak erişim hatası state'e yazılır, süreç çökmez, audit log oluşur", async () => {
  fresh()
  const res = await processSource(officialSource(), {
    force: true, now: fixedNow,
    fetchItems: async () => { throw new Error("HTTP 503") },
    logger: { log() {}, error() {} },
  })
  assert.equal(res.error, "HTTP 503")
  const st = loadSourceState()
  assert.match(st.sources["test-gov"].last_error, /503/)
  assert.equal(st.sources["test-gov"].error_count, 1)
  assert.ok(loadAuditLog().some((a) => a.action === "source_fetch_error"))
})

test("ulusal kaynakta Yozgat dışı içerik yayınlanmaz", async () => {
  fresh()
  const ghost = mockGhost()
  const res = await processSource(officialSource({ id: "national", scope: "national" }), {
    force: true, now: fixedNow, ghost,
    fetchItems: async () => ({ items: [item({ title: "Ankara'da yeni düzenleme", content: "Ankara merkezli açıklama yapıldı." })], cache: {} }),
    summarize: async () => ({ ok: true, summary: SUMMARY_OK, usage: {} }),
    logger: { log() {}, error() {} },
  })
  assert.equal(res.created, 0)
  assert.equal(res.skipped, 1)
  assert.equal(ghost.state.created.length, 0)
})

test("scheduler due kontrolü fetch_interval ve force uygular", () => {
  const source = officialSource({ fetch_interval: 60 })
  const now = new Date("2026-12-25T10:00:00.000Z")
  assert.equal(shouldRunSource(source, {}, now), true)
  assert.equal(shouldRunSource(source, { last_fetch: "2026-12-25T09:30:00.000Z" }, now), false)
  assert.equal(shouldRunSource(source, { last_fetch: "2026-12-25T08:59:00.000Z" }, now), true)
  assert.equal(shouldRunSource(source, { last_fetch: "2026-12-25T09:59:00.000Z" }, now, true), true)
  assert.equal(shouldRunSource({ ...source, enabled: false }, {}, now, false), false)
})

test("eski sources.json formatı geriye uyumlu normalize edilir", () => {
  fresh()
  const legacy = [{ name: "Eski Kaynak", url: "https://www.eski.example/rss/" }]
  // write legacy directly
  saveSources(legacy)
  const sources = loadSources()
  assert.equal(sources[0].name, "Eski Kaynak")
  assert.equal(sources[0].source_url, "https://www.eski.example/rss/")
  assert.equal(sources[0].publish_mode, "link_only")
  assert.equal(sources[0].image_permission, "none")
  assert.equal(sources[0].trust_level, "low")
})

test("eski tarihli içerik otomatik yayınlanmaz", async () => {
  fresh()
  const ghost = mockGhost()
  const res = await processSource(officialSource({ id: "stale-test" }), {
    force: true, now: fixedNow, ghost,
    fetchItems: async () => ({ items: [item({ guid: "old1", url: "https://gov.example/haber/old", canonical_url: "https://gov.example/haber/old", source_published_at: "2022-04-06T09:00:00.000Z" })], cache: {} }),
    summarize: async () => ({ ok: true, summary: SUMMARY_OK, usage: {} }),
    logger: { log() {}, error() {} },
  })
  assert.equal(res.created, 0)
  assert.equal(res.skipped, 1)
  assert.equal(ghost.state.created.length, 0)
  assert.equal(loadProcessed().processed["old1"].reason, "stale_item")
})
