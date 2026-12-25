import type { Metadata } from "next"
import Link from "next/link"
import { ECOSYSTEM_GROUPS } from "@/lib/ecosystem"

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://gunyayla.com.tr").replace(/\/+$/, "")

export const metadata: Metadata = {
  title: "Hakkımızda | GünYayla — Yozgat Haber ve Teknoloji Ekosistemi",
  description:
    "GünYayla kimiz, ne yapıyoruz? Yozgat haber portalı, InsightMap AI, Parsel AI, CafeOS, OtelSaaS, PulseCare, Berberim Gelsin, DosyaLab, Pentaas ve ZK teknoloji ekosistemi hizmetlerimiz.",
  alternates: { canonical: `${SITE_URL}/hakkimizda` },
  openGraph: {
    title: "Hakkımızda | GünYayla",
    description: "Yerel haberin gücü, arkasında self-hosted AI, bulut, veri merkezi ve siber güvenlik ekosistemi.",
    url: `${SITE_URL}/hakkimizda`,
    siteName: "GünYayla",
    type: "website",
  },
}

const SERVICES = [
  "Yozgat ve 13 ilçe haberleri",
  "Resmî kurum ve belediye duyuruları",
  "Tarım, hayvancılık, eğitim, sağlık, spor ve ekonomi gündemi",
  "İş ilanları ve resmî duyurular",
  "Elektrik-su kesintileri, hava durumu, afet ve acil durum bildirimleri",
  "Köy yaşamı ve kültür-sanat içerikleri",
  "Self-hosted AI ajanları ve belge analizi (InsightMap AI)",
  "CV/ATS değerlendirme ve işe alım otomasyonu",
  "Parsel sorgu, imar durumu ve harita analizi (Parsel AI)",
  "Kafe POS ve offline-first işletme yönetimi (CafeOS)",
  "Otel PMS, rezervasyon ve misafir yönetimi (OtelSaaS)",
  "Klinik ve terapi yönetimi (PulseCare / Zeyna)",
  "Berber-müşteri randevu ve teklif platformu (Berberim Gelsin)",
  "Dosya dönüştürme ve belge araçları (DosyaLab)",
  "E-ticaret altyapısı ve el yapımı ürünler (Hobby Store)",
  "Veri merkezi tasarımı ve felaket kurtarma (DR)",
  "Sunucu, depolama ve sanallaştırma (Proxmox / VMware)",
  "Siber güvenlik, sızma testi ve zafiyet taraması (Pentaas)",
  "Kurumsal e-posta (Mailcow, SPF/DKIM/DMARC)",
  "Bulut çözümleri, IT danışmanlığı ve otomasyon",
  "Dijital arşiv ve PDF Oku",
  "IoT saha izleme (ESP Live / CyberSpace Map)",
  "Geliştirici araçları: Repowise, Graphify, OmniRoute",
  "Özel bulut dosya depolama (Seafile)",
]

const STATS = [
  { value: "10+", label: "Yıl sektör deneyimi" },
  { value: "19+", label: "AI ajanı" },
  { value: "22", label: "Yerel AI modeli" },
  { value: "6", label: "Veri merkezi deneyimi" },
  { value: "800+", label: "Sanal sunucu" },
  { value: "7/24", label: "Teknik destek" },
]

export default function HakkimizdaPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "GünYayla",
    url: SITE_URL,
    description: "Yozgat merkez ve 13 ilçeden haberler, resmî duyurular ve ZK teknoloji ekosistemi ürünleri.",
    founder: { "@type": "Person", name: "Zafer Karaca", url: "https://zaferkaraca.net" },
    sameAs: [
      "https://zaferkaraca.net",
      "https://zk.net.tr",
      "https://insightmap.tr",
      "https://parsel.zk.net.tr",
      "https://cafe.zk.net.tr",
      "https://otel.zk.net.tr",
      "https://yescanim.tr",
      "https://dosyalab.tr",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "zafer@zaferkaraca.net",
      telephone: "+90 534 663 64 64",
      areaServed: "TR",
      availableLanguage: ["Turkish"],
    },
  }

  return (
    <div className="space-y-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0f2238] via-[#0f0f16] to-[#050508] p-6 md:p-10">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />
        <div className="relative max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">Hakkımızda · GünYayla</p>
          <h1 className="mt-3 text-3xl md:text-5xl font-black leading-tight text-white">
            Yerel haberin gücü, arkasında <span className="text-primary">teknoloji ekosistemi</span>
          </h1>
          <p className="mt-4 text-sm md:text-base leading-relaxed text-gray-300 max-w-3xl">
            GünYayla; Yozgat merkez ve 13 ilçesinin gündemini, resmî kurum duyurularını ve köy yaşamını okuyucuya ulaştıran
            bağımsız bir haber portalıdır. Arkasında ise <strong className="text-gray-100">Zafer Karaca (ZK)</strong> tarafından
            geliştirilen self-hosted yapay zekâ, bulut, veri merkezi, siber güvenlik ve SaaS ürünleri bulunur.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/haberler" className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white hover:opacity-90 transition">
              Haberlere Göz At
            </Link>
            <a href="https://zaferkaraca.net" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-gray-100 hover:border-primary hover:text-primary transition">
              zaferkaraca.net ↗
            </a>
            <a href="https://insightmap.tr" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-gray-100 hover:border-primary hover:text-primary transition">
              InsightMap AI ↗
            </a>
          </div>
        </div>
      </section>

      {/* İSTATİSTİKLER */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {STATS.map((s) => (
          <div key={s.label} className="rounded-2xl border border-white/5 bg-[#0f0f16] p-4 text-center">
            <div className="text-2xl md:text-3xl font-black text-primary">{s.value}</div>
            <div className="mt-1 text-[11px] md:text-xs text-gray-400">{s.label}</div>
          </div>
        ))}
      </section>

      {/* KİMİZ / NE YAPIYORUZ */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-white/5 bg-[#0f0f16] p-6">
          <div className="text-3xl">📰</div>
          <h2 className="mt-3 text-lg font-bold text-gray-100">Kimiz?</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-400">
            GünYayla, Yozgat ve çevresine dair doğru, hızlı ve erişilebilir bilgi sunmak için kurulmuş yerel bir haber
            platformudur. Resmî kurumları, belediyeleri, ilçe kaymakamlıklarını ve yerel basını takip eder; kaynağı ve
            tarihi belli, şeffaf içerikler üretiriz.
          </p>
        </div>
        <div className="rounded-2xl border border-white/5 bg-[#0f0f16] p-6">
          <div className="text-3xl">🛠️</div>
          <h2 className="mt-3 text-lg font-bold text-gray-100">Ne yapıyoruz?</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-400">
            Haber üretiminin yanında kurumlar ve işletmeler için uçtan uca teknoloji çözümleri geliştiriyoruz: kendi
            sunucunuzda çalışan AI platformları, işletme yazılımları, veri merkezi ve sanallaştırma, kurumsal e-posta,
            siber güvenlik ve otomasyon.
          </p>
        </div>
        <div className="rounded-2xl border border-white/5 bg-[#0f0f16] p-6">
          <div className="text-3xl">🔐</div>
          <h2 className="mt-3 text-lg font-bold text-gray-100">Nasıl çalışıyoruz?</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-400">
            Veriniz dışarı çıkmadan: self-hosted mimari, KVKK odaklı yaklaşım, açık kaynak ve kendi altyapımız. Kaynak
            göstermeyi esas alan telif politikası, manuel onay mekanizmaları ve 7/24 destek ile sürdürülebilir sistemler
            kuruyoruz.
          </p>
        </div>
      </section>

      {/* HİZMET LİSTESİ */}
      <section className="rounded-2xl border border-white/5 bg-[#0f0f16] p-6 md:p-8">
        <div className="flex items-center gap-3 mb-5">
          <span className="w-1 h-7 bg-primary rounded-full" />
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-100">Verdiğimiz hizmetler</h2>
            <p className="text-xs text-gray-400 mt-1">Haber, AI, SaaS, altyapı, güvenlik ve geliştirici araçları — tek ekosistem.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {SERVICES.map((s) => (
            <div key={s} className="flex items-start gap-2 rounded-xl border border-white/5 bg-[#050508] px-3 py-2.5 text-sm text-gray-300">
              <span className="mt-0.5 text-primary">✓</span>
              <span>{s}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ÜRÜN VE HİZMET GRUPLARI */}
      {ECOSYSTEM_GROUPS.map((group) => (
        <section key={group.title}>
          <div className="flex items-center gap-3 mb-5">
            <span className="w-1 h-7 bg-primary rounded-full" />
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-100">{group.title}</h2>
              <p className="text-xs text-gray-400 mt-1">{group.subtitle}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {group.items.map((item) => {
              const inner = (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#050508] border border-white/10 text-2xl">{item.icon}</span>
                      <div>
                        <h3 className="font-bold text-gray-100 leading-snug">{item.name}</h3>
                        <p className="text-[11px] font-mono text-primary/80">{item.domain}</p>
                      </div>
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400 whitespace-nowrap">{item.tag}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-gray-400">{item.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary group-hover:underline">
                    {item.external === false ? "Sayfayı aç" : "Siteyi ziyaret et"} ↗
                  </span>
                </>
              )
              return item.external === false ? (
                <Link key={item.name} href={item.href} className="group block rounded-2xl border border-white/5 bg-[#0f0f16] p-5 hover:border-primary/40 hover:shadow-lg transition-all">
                  {inner}
                </Link>
              ) : (
                <a key={item.name} href={item.href} target="_blank" rel="noopener noreferrer" className="group block rounded-2xl border border-white/5 bg-[#0f0f16] p-5 hover:border-primary/40 hover:shadow-lg transition-all">
                  {inner}
                </a>
              )
            })}
          </div>
        </section>
      ))}

      {/* CTA */}
      <section className="rounded-3xl border border-primary/20 bg-gradient-to-r from-primary/20 via-[#0f0f16] to-[#0f0f16] p-6 md:p-10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Birlikte çalışalım</p>
            <h2 className="mt-2 text-2xl md:text-3xl font-bold text-gray-100">Projeniz veya işletmeniz için doğru çözümü konuşalım</h2>
            <p className="mt-2 text-sm text-gray-400 max-w-2xl">
              Haber, reklam, iş birliği, AI entegrasyonu, altyapı, güvenlik veya özel yazılım talepleriniz için bize ulaşın.
              Teklif sihirbazından ön görüşme oluşturabilir veya doğrudan iletişime geçebilirsiniz.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/reklam" className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white hover:opacity-90 transition">
              Reklam & İş Birliği
            </Link>
            <a href="mailto:zafer@zaferkaraca.net" className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-gray-100 hover:border-primary transition">
              zafer@zaferkaraca.net
            </a>
            <a href="tel:+905346636464" className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-gray-100 hover:border-primary transition">
              +90 534 663 64 64
            </a>
            <a href="https://zaferkaraca.net/teklif-sihirbazi" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-gray-100 hover:border-primary transition">
              Teklif Al ↗
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
