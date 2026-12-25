import test from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "fs"
import { join, dirname } from "path"
import { fileURLToPath } from "url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const repo = join(root, "..")
const read = (p) => readFileSync(join(root, p), "utf8")

test("NewsCard kaynak etiketi, ilçe, kategori ve kaynağa oku bağlantısını içerir", () => {
  const s = read("src/components/news/NewsCard.tsx")
  assert.match(s, /Resmî Kaynak/)
  assert.match(s, /Haberin tamamını kaynağından oku/)
  assert.match(s, /district_name/)
  assert.match(s, /source_url/)
  assert.match(s, /Haberin tamamını kaynağından oku/)
})

test("detay sayfası JSON-LD NewsArticle, canonical, noindex ve tarih alanlarını içerir", () => {
  const s = read("src/app/haberler/[slug]/page.tsx")
  assert.match(s, /"@type": "NewsArticle"/)
  assert.match(s, /isBasedOn/)
  assert.match(s, /robots: isThinPost\(post\) \? \{ index: false/)
  assert.match(s, /Yayın:/)
  assert.match(s, /Güncelleme:/)
  assert.match(s, /first_published_at/)
  assert.match(s, /source_published_at/)
})

test("ilçe ve kategori landing sayfaları ile sitemap/rss mevcut", () => {
  for (const p of ["src/app/ilce/[district]/page.tsx", "src/app/kategori/[slug]/page.tsx", "src/app/rss.xml/route.ts", "src/app/api/sitemap/[...path]/route.ts"]) {
    assert.ok(existsSync(join(root, p)), `${p} olmalı`)
  }
  const sitemap = read("src/app/api/sitemap/[...path]/route.ts")
  assert.match(sitemap, /sitemap-pages\.xml/)
  assert.match(sitemap, /link-only/)
  assert.match(read("src/app/rss.xml/route.ts"), /<source url=/)
})

test("yasal sayfalar telif, düzeltme, kaldırma ve 5187/FSEK içeriklerini içerir", () => {
  const s = read("src/app/yasal/[slug]/page.tsx")
  for (const slug of ["kunye", "icerik-telif-politikasi", "duzeltme-cevap-hakki", "icerik-kaldirma-talebi", "gizlilik", "iletisim"]) {
    assert.ok(s.includes(slug), `${slug} olmalı`)
  }
  for (const phrase of ["5846", "5187", "6102", "6698", "5651", "m.4", "m.14", "m.24", "50-100", "hukuki olarak güvenli bir sınır değildir", "sorumluluğu ortadan kaldırmaz"]) {
    assert.ok(s.includes(phrase), `${phrase} metinde olmalı`)
  }
  assert.ok(existsSync(join(root, "src/components/RemovalRequestForm.tsx")))
  assert.ok(existsSync(join(root, "src/app/api/content-removal/route.ts")))
})

test("admin panel kaynak, onay, telif ve istatistik yönetimini içerir", () => {
  for (const p of [
    "src/app/admin/rss-sources/page.tsx", "src/app/admin/review/page.tsx",
    "src/app/admin/copyright/page.tsx", "src/app/admin/pipeline/page.tsx",
    "src/app/api/admin/rss-sources/route.ts", "src/app/api/admin/review/route.ts",
    "src/app/api/admin/copyright/route.ts", "src/app/api/admin/pipeline-stats/route.ts",
    "src/app/api/admin/pipeline/fetch/route.ts",
  ]) assert.ok(existsSync(join(root, p)), `${p} olmalı`)
  const layout = read("src/app/admin/layout.tsx")
  assert.match(layout, /Manuel Onay/)
  assert.match(layout, /Telif & Kaldırma/)
  assert.match(layout, /İstatistikler/)
  assert.match(read("src/app/admin/rss-sources/page.tsx"), /Telif \/ Robots URL/)
  assert.match(read("src/app/admin/copyright/page.tsx"), /Audit Log/)
  assert.match(read("src/app/admin/pipeline/page.tsx"), /Tahmini token/)
})

test("source registry frontend/backend kopyaları aynı ve fulltext varsayılan kapalı", () => {
  const bot = JSON.parse(readFileSync(join(repo, "bot/sources.default.json"), "utf8"))
  const web = JSON.parse(readFileSync(join(root, "src/data/defaultSources.json"), "utf8"))
  assert.deepEqual(bot, web)
  assert.ok(bot.length >= 47)
  assert.equal(bot.some((s) => s.publish_mode === "licensed_fulltext"), false)
  assert.equal(bot.filter((s) => s.source_type === "local_press").every((s) => s.publish_mode === "link_only"), true)
  const types = new Set(bot.map((s) => s.source_type))
  for (const t of ["official_government", "municipality", "university", "public_service", "local_press"]) assert.ok(types.has(t))
})

test("kategori ve ilçe tanımları 16 kategori + merkez ve 13 ilçeyi kapsar", () => {
  const s = read("src/lib/newsConstants.ts")
  for (const c of ["Yozgat Gündem", "İlçeler", "Köyler", "Belediye Hizmetleri", "Tarım ve Hayvancılık", "Eğitim", "Sağlık", "Ekonomi", "İş İlanları", "Spor", "Kültür ve Sanat", "Ulaşım", "Hava Durumu", "Elektrik ve Su Kesintileri", "Resmî Duyurular", "Afet ve Acil Durum"]) {
    assert.ok(s.includes(c), `${c} kategorisi olmalı`)
  }
  for (const d of ["Merkez", "Akdağmadeni", "Aydıncık", "Boğazlıyan", "Çandır", "Çayıralan", "Çekerek", "Kadışehri", "Saraykent", "Sarıkaya", "Sorgun", "Şefaatli", "Yenifakılı", "Yerköy"]) {
    assert.ok(s.includes(d), `${d} ilçesi olmalı`)
  }
})

test("hakkımızda sayfası 404 değil; ekosistem, ürün ve hizmetleri listeler", () => {
  assert.ok(existsSync(join(root, "src/app/hakkimizda/page.tsx")))
  const page = read("src/app/hakkimizda/page.tsx")
  const eco = read("src/lib/ecosystem.ts")
  for (const phrase of ["Hakkımızda", "Verdiğimiz hizmetler", "zaferkaraca.net", "InsightMap AI", "Parsel AI", "CafeOS", "OtelSaaS", "PulseCare", "Berberim Gelsin", "DosyaLab", "Pentaas", "Hobby Store", "PDF Oku", "ESP Live", "Repowise", "Graphify", "OmniRoute", "Seafile", "Veri Merkezi", "Sanallaştırma", "Kurumsal E-Posta"]) {
    assert.ok(page.includes(phrase) || eco.includes(phrase), `${phrase} hakkımızda/ekosistemde olmalı`)
  }
  for (const url of ["https://zaferkaraca.net", "https://zk.net.tr", "https://insightmap.tr", "https://cv.zk.net.tr", "https://parsel.zk.net.tr", "https://cafe.zk.net.tr", "https://otel.zk.net.tr", "https://we.zk.net.tr", "https://yescanim.tr", "https://dosyalab.tr", "https://pentestone.zaferkaraca.net", "https://hobby.zaferkaraca.net", "https://omniroute.zk.net.tr", "https://file.zk.net.tr"]) {
    assert.ok(eco.includes(url), `${url} ekosistemde olmalı`)
  }
  assert.match(page, /canonical: `\$\{SITE_URL\}\/hakkimizda`/)
  assert.match(read("src/components/ui/Navbar.tsx"), /normalizeNavigation/)
  assert.match(read("src/lib/nav.ts"), /"\/hakkimizda"/)
  assert.match(read("src/lib/nav.ts"), /"Kategoriler", "\/kategori"/)
  assert.match(read("src/app/layout.tsx"), /href="\/hakkimizda"/)
  assert.match(read("src/app/api/sitemap/[...path]/route.ts"), /"\/hakkimizda"/)
  assert.match(read("src/app/reklam/page.tsx"), /Hakkımızda &amp; Hizmetler/)
})

test("detay sayfası güncel proje mimarisini gösterir", () => {
  assert.ok(existsSync(join(root, "src/app/detay/page.tsx")))
  const page = read("src/app/detay/page.tsx")
  for (const phrase of ["Proje Detayı", "Ghost 5", "Next.js 15", "Better Auth", "PostgreSQL", "MinIO", "Ollama", "RSS", "telif", "Copyright Gate", "zafer@zaferkaraca.net"]) {
    assert.ok(page.includes(phrase), `${phrase} detay sayfasında olmalı`)
  }
  assert.match(read("src/app/api/sitemap/[...path]/route.ts"), /"\/detay"/)
})

test("i18n ve mevcut sayfalar korunmuş (regression)", () => {
  for (const p of ["src/lib/i18n.ts", "src/lib/i18n-server.ts", "src/locales/tr.json", "src/app/page.tsx", "src/app/koy/page.tsx", "src/app/galeri/page.tsx", "src/app/admin/comments/page.tsx"]) {
    assert.ok(existsSync(join(root, p)), `${p} korunmalı`)
  }
})
