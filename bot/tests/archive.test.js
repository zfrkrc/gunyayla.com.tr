import test from "node:test"
import assert from "node:assert/strict"
import { assessPostRisk } from "../lib/archiveAudit.js"

test("arşiv risk: otomatik + kaynak yok + uzun metin + dış görsel = high", () => {
  const r = assessPostRisk({
    title: "Sarıkaya'da hayvancılık çalışması", tags: [{ slug: "otomatik" }],
    html: "<p>" + "Uzun kaynak metni ".repeat(80) + "</p>", feature_image: "https://merhabayozgat.com/img.jpg",
  })
  assert.equal(r.risk_level, "high")
  assert.ok(r.flags.includes("automated_no_source_attribution"))
  assert.ok(r.flags.includes("possible_fulltext_copy"))
  assert.ok(r.flags.includes("unverified_external_image"))
})

test("arşiv risk: kaynaklı kısa özet düşük risk", () => {
  const r = assessPostRisk({
    title: "Belediye duyurusu", tags: [{ slug: "otomatik" }],
    html: '<p>Kısa özet.</p><p>📰 Kaynak: <a href="https://yozgat.gov.tr/duyuru">Yozgat Valiliği</a></p>',
    feature_image: null, published_at: "2026-12-24T10:00:00.000Z", updated_at: "2026-12-24T10:00:00.000Z",
  })
  assert.equal(r.risk_level, "low")
  assert.equal(r.source_url, "https://yozgat.gov.tr/duyuru")
})
