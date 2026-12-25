import type { Metadata } from "next"
import Link from "next/link"

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://gunyayla.com.tr").replace(/\/+$/, "")

export const metadata: Metadata = {
  title: "Proje Detayı | GünYayla Haber Portalı",
  description: "GünYayla.com.tr teknik mimarisi: Ghost 5 headless CMS, Next.js 15, Better Auth, PostgreSQL, MySQL, MinIO, Nginx, Ollama ve telif odaklı RSS/HTML haber pipeline'ı.",
  alternates: { canonical: `${SITE_URL}/detay` },
  openGraph: {
    title: "Proje Detayı | GünYayla Haber Portalı",
    description: "Yozgat merkez ve 13 ilçe için resmî kaynak takibi, telif kontrolü, admin paneli ve self-hosted AI altyapısı.",
    url: `${SITE_URL}/detay`,
    siteName: "GünYayla",
    type: "website",
  },
}

const STACK = [
  ["CMS", "Ghost 5 (headless)"],
  ["Frontend", "Next.js 15 (App Router) + React 19 + Tailwind CSS"],
  ["Kimlik", "Better Auth (Google OAuth + e-posta/şifre, rol tabanlı yetki)"],
  ["Kullanıcı DB", "PostgreSQL 16 + Drizzle ORM"],
  ["İçerik DB", "MySQL 8 (Ghost)"],
  ["Medya", "MinIO (S3 uyumlu obje depolama)"],
  ["Proxy / TLS", "Nginx + Cloudflare"],
  ["AI", "Yerel Ollama (gemma3:1b) — self-hosted özetleme"],
  ["Haber Botu", "Node.js RSS/HTML toplayıcı + telif kapısı + zamanlayıcı"],
  ["E-posta", "Kurumsal SMTP / Mailgun / bülten altyapısı"],
  ["SEO", "Sitemap, RSS, canonical, JSON-LD NewsArticle, noindex kuralları"],
]

const PIPELINE = [
  ["01", "Fetch", "RSS/Atom, izinli HTML listeleri; ETag/Last-Modified, retry, exponential backoff, rate limit."],
  ["02", "Normalize", "Canonical URL, başlık temizleme, kaynak/tarih, içerik hash'i, görsel ve yazar bilgisi."],
  ["03", "Validate", "Kaynak config doğrulama, robots/erişim kuralları, kapsam (Yozgat/ilçe) filtresi."],
  ["04", "Deduplicate", "URL, içerik hash'i ve başlık benzerliğiyle tekilleştirme; birincil resmî kaynağı önceliklendirme."],
  ["05", "Classify", "16 kategori ve 14 ilçe için deterministik sınıflandırma."],
  ["06", "Copyright Gate", "Link-only / kısa olgusal özet / manuel onay / engelli modları; fail-closed yaklaşım."],
  ["07", "Summarize", "Yalnızca uygun içeriklerde yerel AI özeti; erişilemezse link-only fallback."],
  ["08", "Review / Publish", "Hassas içerik manuel kuyruğa; onaylı içerik Ghost'a yayınlanır, audit log tutulur."],
]

const FEATURES = [
  ["📰 Haber portalı", "Yozgat merkez ve 13 ilçeden güncel haberler, resmî duyurular, ilanlar ve köy içerikleri."],
  ["🛡️ Telif uyumu", "Kaynak gösterme, kullanım modları, görsel kuralları, kaldırma/düzeltme talepleri ve audit log."],
  ["🧭 Kategori & ilçe", "16 kategori landing sayfası, ilçe filtreleri ve anahtar kelime destekli arşiv erişimi."],
  ["⚙️ Admin paneli", "Kaynak yönetimi, manuel fetch, onay kuyruğu, telif/kaldırma, AI maliyet ve istatistik ekranları."],
  ["💬 Topluluk", "Üyelik, yorumlar, geri bildirim, bülten aboneliği ve okur haber başvuruları."],
  ["📢 Reklam & iş birliği", "Kampanya yönetimi, ürün vitrini ve reklam alanları."],
  ["🌐 Çok dilli yapı", "Türkçe, İngilizce, Almanca, İspanyolca, Fransızca, Rusça, Çince ve Portekizce arayüz."],
  ["🔎 SEO & dağıtım", "Sitemap, RSS, structured data, canonical, hızlı kategori/ilçe sayfaları."],
]

export default function DetayPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: "GünYayla Haber Portalı — Proje Detayı",
    description: "GünYayla.com.tr teknik mimarisi, haber pipeline'ı, telif kontrolleri ve yönetim paneli.",
    url: `${SITE_URL}/detay`,
    inLanguage: "tr-TR",
    author: { "@type": "Organization", name: "GünYayla" },
    publisher: { "@type": "Organization", name: "GünYayla" },
  }

  return (
    <div className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0f2238] via-[#0f0f16] to-[#050508] p-6 md:p-10">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">Proje Detayı</p>
          <h1 className="mt-3 text-3xl md:text-5xl font-black leading-tight text-white">
            GünYayla Haber Portalı <span className="text-primary">teknik mimarisi</span>
          </h1>
          <p className="mt-4 text-sm md:text-base leading-relaxed text-gray-300">
            GünYayla.com.tr; Yozgat merkez ve 13 ilçenin gündemini resmî kaynaklardan ve yerel basından takip eden,
            telif kurallarını otomatik denetleyen, yönetimi tamamen kendi sunucusunda çalışan bir haber platformudur.
            Ghost 5 headless CMS + Next.js 15 + self-hosted AI altyapısı üzerine kuruludur.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/hakkimizda" className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white hover:opacity-90 transition">Hakkımızda &amp; Hizmetler</Link>
            <Link href="/kategori" className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-gray-100 hover:border-primary transition">Kategoriler</Link>
            <a href="https://github.com/zfrkrc/gunyayla.com.tr" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-gray-100 hover:border-primary transition">GitHub Deposu ↗</a>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-3 mb-4">
          <span className="w-1 h-7 bg-primary rounded-full" />
          <h2 className="text-xl md:text-2xl font-bold text-gray-100">Teknoloji yığını</h2>
        </div>
        <div className="overflow-hidden rounded-2xl border border-white/5 bg-[#0f0f16]">
          <table className="w-full text-sm">
            <tbody>
              {STACK.map(([k, v]) => (
                <tr key={k} className="border-b border-white/5 last:border-0">
                  <td className="w-40 px-4 py-3 font-semibold text-gray-300 align-top">{k}</td>
                  <td className="px-4 py-3 text-gray-400">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-3 mb-4">
          <span className="w-1 h-7 bg-primary rounded-full" />
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-100">Haber işleme pipeline&apos;ı</h2>
            <p className="text-xs text-gray-400 mt-1">Önce deterministik kod, sonra AI; maliyet ve telif riski minimumda.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {PIPELINE.map(([no, title, desc]) => (
            <div key={no} className="rounded-2xl border border-white/5 bg-[#0f0f16] p-4 flex gap-4">
              <div className="text-primary font-black text-lg w-8 shrink-0">{no}</div>
              <div>
                <h3 className="font-bold text-gray-100">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-gray-400">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center gap-3 mb-4">
          <span className="w-1 h-7 bg-primary rounded-full" />
          <h2 className="text-xl md:text-2xl font-bold text-gray-100">Öne çıkan özellikler</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map(([title, desc]) => (
            <div key={title} className="rounded-2xl border border-white/5 bg-[#0f0f16] p-5">
              <h3 className="font-bold text-gray-100">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-white/5 bg-[#0f0f16] p-6 md:p-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div><div className="text-2xl md:text-3xl font-black text-primary">51</div><div className="text-xs text-gray-400 mt-1">Kayıtlı kaynak</div></div>
          <div><div className="text-2xl md:text-3xl font-black text-primary">38</div><div className="text-xs text-gray-400 mt-1">Aktif kaynak</div></div>
          <div><div className="text-2xl md:text-3xl font-black text-primary">16</div><div className="text-xs text-gray-400 mt-1">Kategori</div></div>
          <div><div className="text-2xl md:text-3xl font-black text-primary">13+1</div><div className="text-xs text-gray-400 mt-1">İlçe + Merkez</div></div>
        </div>
        <p className="mt-5 text-xs leading-relaxed text-gray-500 text-center">
          Kaynak sayıları 25.12.2026 itibarıyladır. Resmî kaynaklar için robots.txt, erişim koşulları ve telif politikaları
          kontrol edilir; erişim engelleri aşılmaz. Hukuki ayrıntılar için{" "}
          <Link href="/yasal/icerik-telif-politikasi" className="underline hover:text-primary">İçerik ve Telif Hakları Politikası</Link>.
        </p>
      </section>

      <section className="rounded-3xl border border-primary/20 bg-gradient-to-r from-primary/20 via-[#0f0f16] to-[#0f0f16] p-6 md:p-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">İletişim</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-100">Proje veya iş birliği için ulaşın</h2>
            <p className="mt-1 text-sm text-gray-400">Teknik sorular, reklam, haber ihbarı ve iş birlikleri için:</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="mailto:zafer@zaferkaraca.net" className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white hover:opacity-90 transition">zafer@zaferkaraca.net</a>
            <a href="tel:+905346636464" className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-gray-100 hover:border-primary transition">0534 663 64 64</a>
            <a href="https://zaferkaraca.net" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-gray-100 hover:border-primary transition">zaferkaraca.net ↗</a>
          </div>
        </div>
      </section>
    </div>
  )
}
