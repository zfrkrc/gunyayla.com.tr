import test from "node:test"
import assert from "node:assert/strict"
import { copyrightGate, normalizeSource, validateSourceConfig } from "../lib/copyright.js"
import { getDefaultSources } from "../lib/storage.js"

const baseItem = { url: "https://example.com/haber/1", canonical_url: "https://example.com/haber/1", title: "Yozgat'ta duyuru", content: "Yozgat Valiliği bir duyuru yayımladı." }

test("yerel basın varsayılan link-only, görsel ve tam metin kapalı", () => {
  const source = normalizeSource({ id: "local", name: "Yerel", source_url: "https://local.example", source_type: "local_press", publish_mode: "factual_summary", permission_status: "unknown", image_permission: "permitted" })
  assert.equal(source.publish_mode, "link_only")
  const gate = copyrightGate({ source, item: { ...baseItem, image_url: "https://local.example/img.jpg" } })
  assert.equal(gate.action, "publish")
  assert.equal(gate.mode, "link_only")
  assert.equal(gate.summaryAllowed, false)
  assert.equal(gate.imageAllowed, false)
})

test("resmî kaynakta özet serbest, izinsiz görsel engellenir", () => {
  const source = normalizeSource({ id: "gov", name: "Valilik", source_url: "https://gov.example", source_type: "official_government", trust_level: "high", publish_mode: "factual_summary", image_permission: "none" })
  const gate = copyrightGate({ source, item: { ...baseItem, image_url: "https://gov.example/foto.jpg" } })
  assert.equal(gate.action, "publish")
  assert.equal(gate.mode, "factual_summary")
  assert.equal(gate.summaryAllowed, true)
  assert.equal(gate.imageAllowed, false)
})

test("açık izin yoksa licensed_fulltext özete düşürülür", () => {
  const source = normalizeSource({ id: "full", name: "Kaynak", source_url: "https://full.example", source_type: "official_government", publish_mode: "licensed_fulltext", permission_status: "unknown" })
  const gate = copyrightGate({ source, item: baseItem, fulltextEnabled: true })
  assert.equal(gate.mode, "factual_summary")
  assert.ok(gate.reasons.includes("fulltext_not_permitted_downgraded"))
})

test("hassas içerik manuel onaya gider (fail-closed)", () => {
  const source = normalizeSource({ id: "gov2", name: "Valilik", source_url: "https://gov.example", source_type: "official_government", trust_level: "high", publish_mode: "factual_summary" })
  const gate = copyrightGate({ source, item: { ...baseItem, title: "Çocuk mağdur soruşturması", content: "Tutuklama kararı verildi." } })
  assert.equal(gate.action, "manual_review")
  assert.equal(gate.reason, "sensitive_content")
})

test("ajans/özel haber özeti link-only'ye düşer", () => {
  const source = normalizeSource({ id: "gov3", name: "Valilik", source_url: "https://gov.example", source_type: "official_government", trust_level: "high", publish_mode: "factual_summary" })
  const gate = copyrightGate({ source, item: { ...baseItem, title: "Özel haber: Yeni proje", content: "Anadolu Ajansı aktardı." } })
  assert.equal(gate.mode, "link_only")
  assert.equal(gate.summaryAllowed, false)
})

test("ulusal kaynakta Yozgat dışı içerik atlanır", () => {
  const source = normalizeSource({ id: "nat", name: "Ulusal", source_url: "https://nat.example", source_type: "official_government", trust_level: "high", publish_mode: "factual_summary", scope: "national" })
  const gate = copyrightGate({ source, item: { ...baseItem, title: "Ankara'da yeni düzenleme", content: "Ankara merkezli açıklama." } })
  assert.equal(gate.action, "skip")
  assert.equal(gate.reason, "not_yozgat_related")
})

test("kara listedeki URL atlanır", () => {
  const source = normalizeSource({ id: "gov4", name: "Valilik", source_url: "https://gov.example", source_type: "official_government", trust_level: "high", publish_mode: "factual_summary" })
  const gate = copyrightGate({ source, item: baseItem, blocklist: [{ canonical_url: baseItem.canonical_url }] })
  assert.equal(gate.action, "skip")
  assert.equal(gate.reason, "removal_blocklist")
})

test("pasif kaynak atlanır", () => {
  const source = normalizeSource({ id: "off", name: "Kapalı", source_url: "https://off.example", enabled: false })
  assert.equal(copyrightGate({ source, item: baseItem }).reason, "source_disabled")
})

test("kaynak konfigürasyon doğrulama", () => {
  assert.deepEqual(validateSourceConfig(normalizeSource({ id: "a", name: "A", source_url: "https://a.example", fetch_method: "rss", feed_url: "https://a.example/rss", source_type: "official_government", trust_level: "high", publish_mode: "factual_summary" })), [])
  const errs = validateSourceConfig(normalizeSource({ id: "b", name: "B", source_url: "ftp://x", fetch_method: "rss", publish_mode: "nope" }))
  assert.ok(errs.length >= 2)
})

test("varsayılan registry bütün resmî/ilçe/belediye kaynaklarını içerir ve fulltext açık değil", () => {
  const DEFAULT_SOURCES = getDefaultSources()
  const domains = new Set(DEFAULT_SOURCES.map((s) => new URL(s.source_url).hostname.replace(/^www\./, "")))
  for (const d of ["yozgat.gov.tr", "yozgat.bel.tr", "bozok.edu.tr", "yozgat.meb.gov.tr", "afad.gov.tr", "mgm.gov.tr", "cedas.com.tr", "tkdk.gov.tr", "akdagmadeni.gov.tr", "yerkoy.gov.tr", "sorgun.bel.tr"]) {
    assert.ok(domains.has(d), `${d} registryde olmalı`)
  }
  assert.equal(DEFAULT_SOURCES.length >= 47, true)
  assert.equal(DEFAULT_SOURCES.some((s) => s.publish_mode === "licensed_fulltext"), false)
  assert.equal(DEFAULT_SOURCES.filter((s) => s.source_type === "local_press").every((s) => s.publish_mode === "link_only" && s.image_permission === "none"), true)
})
