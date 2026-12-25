import test from "node:test"
import assert from "node:assert/strict"
import { parseDate, extractFirstDate, parseRssItems, parseListLinks, extractDetail } from "../lib/fetchers.js"

const RSS_FIXTURE = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>Test</title>
<item><title>Yozgat&#39;ta yeni duyuru</title><link>https://example.gov.tr/haber/1?utm_source=rss</link><guid>g1</guid><pubDate>Wed, 24 Dec 2026 09:00:00 +0300</pubDate><description>Kısa açıklama</description><content:encoded><![CDATA[<p>Yozgat Valiliği yeni bir duyuru yayımladı.</p>]]></content:encoded></item>
</channel></rss>`

test("RSS parse: başlık, URL, tarih ve içerik", async () => {
  const items = await parseRssItems(RSS_FIXTURE, { id: "test" })
  assert.equal(items.length, 1)
  assert.equal(items[0].title, "Yozgat'ta yeni duyuru")
  assert.equal(items[0].canonical_url, "https://example.gov.tr/haber/1")
  assert.equal(items[0].source_published_at, "2026-12-24T06:00:00.000Z")
  assert.match(items[0].content, /Yozgat Valiliği/)
})

test("Türkçe ve ISO tarih parse", () => {
  assert.equal(parseDate("23.12.2026"), "2026-12-23T12:00:00.000Z")
  assert.equal(parseDate("25 Aralık 2026"), "2026-12-25T12:00:00.000Z")
  assert.equal(parseDate("2026-12-24T10:20:00+03:00"), "2026-12-24T07:20:00.000Z")
  assert.equal(extractFirstDate("Yayın tarihi: 4 Kasım 2026"), "2026-11-04T12:00:00.000Z")
})

const GOV_LIST = `<html><body>
<a href="/duyurular">Duyurular</a>
<div class="card"><a href="//example.gov.tr/2026-yili-personel-alimi-duyurusu">2026 Yılı Personel Alımı Duyurusu</a><span>25 Aralık 2026</span></div>
<a href="/haberler">Haberler</a>
</body></html>`

test("govcms HTML liste parser nav'ı dışlar, haber linkini alır", () => {
  const links = parseListLinks(GOV_LIST, "https://example.gov.tr/duyurular", { parser: "govcms", min_title_length: 8 }, "govcms")
  assert.equal(links.length, 1)
  assert.equal(links[0].url, "https://example.gov.tr/2026-yili-personel-alimi-duyurusu")
  assert.equal(links[0].source_published_at, "2026-12-25T12:00:00.000Z")
})

const BEL_LIST = `<html><body>
<a href="/duyurular">Duyurular</a>
<a href="/duyurular/arsa-satis-ihalesi-ekim-2026">Arsa Satış İhalesi Ekim 2026</a>
<a href="/haberler/baskan-ziyaret">Başkan Ziyareti</a>
</body></html>`

test("belcms HTML liste parser", () => {
  const links = parseListLinks(BEL_LIST, "https://bel.example/duyurular", { parser: "belcms", min_title_length: 8 }, "belcms")
  assert.equal(links.length, 2)
  assert.ok(links.some((l) => l.url.endsWith("/duyurular/arsa-satis-ihalesi-ekim-2026")))
})

const DETAIL = `<html><head><meta property="og:title" content="Yeni Duyuru"><meta property="article:published_time" content="2026-12-23T09:00:00+03:00"></head>
<body><nav>Menü linkleri</nav><div class="row detail-content-container"><div class="card-date">23.12.2026</div><div class="icerik"><p>Yozgat Valiliği tarafından yapılan açıklamada yeni hizmet binasının açılışının yapıldığı belirtildi.</p><p>Çalışmaların 2027 yılında tamamlanması planlanıyor.</p></div></div><footer>Alt bilgi</footer></body></html>`

test("HTML detay parser başlık, tarih ve içerik çıkarır", () => {
  const d = extractDetail(DETAIL, "https://example.gov.tr/duyuru", { parser: "govcms" })
  assert.equal(d.title, "Yeni Duyuru")
  assert.equal(d.source_published_at, "2026-12-23T06:00:00.000Z")
  assert.match(d.content, /yeni hizmet binasının açılış/)
  assert.doesNotMatch(d.content, /Menü linkleri/)
  assert.doesNotMatch(d.content, /Alt bilgi/)
})
