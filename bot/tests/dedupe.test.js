import test from "node:test"
import assert from "node:assert/strict"
import { findDuplicate, mergeRelatedSources, shouldPreferNewSource } from "../lib/dedupe.js"

test("aynı canonical URL duplicate sayılır", () => {
  const items = [{ canonical_url: "https://a.example/haber/1", title: "Bir başlık", source_id: "a", trust_level: "medium" }]
  const d = findDuplicate(items, { canonical_url: "https://www.a.example/haber/1?utm_source=x", title: "Başka başlık" })
  assert.ok(d)
  assert.equal(d.source_id, "a")
})

test("aynı içerik hash duplicate sayılır", () => {
  const items = [{ canonical_url: "https://a.example/1", content_hash: "abc", title: "A" }]
  assert.ok(findDuplicate(items, { canonical_url: "https://b.example/2", content_hash: "abc", title: "B" }))
})

test("benzer başlık farklı kaynakta duplicate sayılır, alakasız değil", () => {
  const items = [{ canonical_url: "https://a.example/1", title: "Sarıkaya'da hayvancılıkta dikkat çeken çalışma", source_id: "a", source_published_at: "2026-12-24T10:00:00.000Z" }]
  const dup = findDuplicate(items, { canonical_url: "https://b.example/2", title: "Sarıkaya hayvancılık çalışması dikkat çekti", source_published_at: "2026-12-24T12:00:00.000Z" })
  assert.ok(dup)
  const notDup = findDuplicate(items, { canonical_url: "https://b.example/3", title: "Yozgat'ta yeni otobüs hattı açıldı", source_published_at: "2026-12-24T12:00:00.000Z" })
  assert.equal(notDup, null)
})

test("ilgili kaynaklar birleştirilir, resmî kaynak önceliklendirilir", () => {
  const merged = mergeRelatedSources(
    [{ source_id: "local", source_name: "Yerel", trust_level: "medium" }],
    { source_id: "gov", source_name: "Valilik", trust_level: "high", canonical_url: "https://gov.example/1" }
  )
  assert.equal(merged.length, 2)
  assert.equal(shouldPreferNewSource({ trust_level: "medium" }, { trust_level: "high" }), true)
  assert.equal(shouldPreferNewSource({ trust_level: "high" }, { trust_level: "medium" }), false)
})
