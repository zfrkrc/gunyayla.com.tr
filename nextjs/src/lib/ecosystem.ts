export type EcosystemItem = {
  name: string
  href: string
  domain: string
  description: string
  tag: string
  icon: string
  external?: boolean
}

export type EcosystemGroup = {
  title: string
  subtitle: string
  items: EcosystemItem[]
}

export const ECOSYSTEM_GROUPS: EcosystemGroup[] = [
  {
    title: "Medya & Kurumsal",
    subtitle: "Yerel haber, içerik ve teknoloji danışmanlığı",
    items: [
      {
        name: "GünYayla.com.tr",
        href: "/",
        domain: "gunyayla.com.tr",
        description: "Yozgat merkez ve 13 ilçeden güncel haberler, resmî duyurular, ilanlar ve köy yaşamına dair içerikler.",
        tag: "Haber Portalı",
        icon: "📰",
        external: false,
      },
      {
        name: "Zafer Karaca",
        href: "https://zaferkaraca.net",
        domain: "zaferkaraca.net",
        description: "IT altyapı, AI, veri merkezi, kurumsal e-posta ve siber güvenlik çözümleri; danışmanlık ve teklif sihirbazı.",
        tag: "Kurumsal Hub",
        icon: "🌐",
      },
      {
        name: "ZK Teknoloji Ekosistemi",
        href: "https://zk.net.tr",
        domain: "zk.net.tr",
        description: "InsightMap AI ve ZK ürün ailesinin merkezi giriş noktası.",
        tag: "Ekosistem",
        icon: "🔗",
      },
    ],
  },
  {
    title: "AI & Otomasyon",
    subtitle: "Self-hosted yapay zekâ, belge analizi ve akıllı ajanlar",
    items: [
      {
        name: "InsightMap AI",
        href: "https://insightmap.tr",
        domain: "insightmap.tr",
        description: "Kendi sunucunuzda çalışan çoklu ajan platformu: belge analizi, CV/ATS, görsel üretim, proje yönetimi ve raporlama.",
        tag: "AI Platformu",
        icon: "🤖",
      },
      {
        name: "ThoughtMap CV & ATS",
        href: "https://cv.zk.net.tr",
        domain: "cv.zk.net.tr",
        description: "Aday CV'lerini otomatik puanlayan, pozisyona uygunluğu değerlendiren ve işe alım sürecini hızlandıran AI destekli ATS.",
        tag: "İK / ATS",
        icon: "👤",
      },
      {
        name: "Parsel AI",
        href: "https://parsel.zk.net.tr",
        domain: "parsel.zk.net.tr",
        description: "TKGM parsel sorgu, imar durumu analizi, harita görünümü ve video üretimi tek panelde.",
        tag: "Gayrimenkul & Harita",
        icon: "🗺️",
      },
      {
        name: "OmniRoute AI Gateway",
        href: "https://omniroute.zk.net.tr",
        domain: "omniroute.zk.net.tr",
        description: "Çoklu model sağlayıcılarını tek uç noktada birleştiren, akıllı yönlendirme ve maliyet optimizasyonu sağlayan AI ağ geçidi.",
        tag: "AI Altyapı",
        icon: "🧭",
      },
    ],
  },
  {
    title: "SaaS Ürünleri",
    subtitle: "İşletmeler için kendi sunucunuzda çalışan yönetim platformları",
    items: [
      {
        name: "CafeOS Edge",
        href: "https://cafe.zk.net.tr",
        domain: "cafe.zk.net.tr",
        description: "Offline-first kafe yönetimi: POS, masa, sipariş, stok, KDS ve raporlama; bağlantı kopsa da satış durmaz.",
        tag: "Kafe / POS",
        icon: "☕",
      },
      {
        name: "OtelSaaS",
        href: "https://otel.zk.net.tr",
        domain: "otel.zk.net.tr",
        description: "Çok kiracılı otel yönetimi: oda, rezervasyon, giriş-çıkış, misafir, kat hizmetleri, stok, fatura ve raporlama.",
        tag: "Otel PMS",
        icon: "🏨",
      },
      {
        name: "PulseCare / Zeyna",
        href: "https://we.zk.net.tr",
        domain: "we.zk.net.tr",
        description: "Çok kiracılı klinik ve terapi yönetimi: hasta, randevu, tedavi, ödeme, 2FA güvenlik ve içerik yönetimi.",
        tag: "Sağlık SaaS",
        icon: "🩺",
      },
      {
        name: "Berberim Gelsin / YesCanım",
        href: "https://yescanim.tr",
        domain: "yescanim.tr",
        description: "Berber ve müşteri buluşma platformu: talep, teklif, randevu, mesajlaşma ve cari takip.",
        tag: "Randevu Platformu",
        icon: "💈",
      },
      {
        name: "DosyaLab",
        href: "https://dosyalab.tr",
        domain: "dosyalab.tr",
        description: "Dosyanı yükle, istediğin hâle getir: dönüştürme, düzenleme ve pratik belge araçları.",
        tag: "Doküman Araçları",
        icon: "📄",
      },
      {
        name: "Hobby Store",
        href: "https://hobby.zaferkaraca.net",
        domain: "hobby.zaferkaraca.net",
        description: "El yapımı sedef kakma ürünler ve MedusaJS tabanlı e-ticaret altyapısı.",
        tag: "E-Ticaret",
        icon: "🛍️",
      },
    ],
  },
  {
    title: "Altyapı, Bulut & Güvenlik",
    subtitle: "Kurumsal ölçekte veri merkezi, sanallaştırma ve siber güvenlik",
    items: [
      {
        name: "Veri Merkezi & DR",
        href: "https://zaferkaraca.net/veri-merkezi-dr",
        domain: "zaferkaraca.net",
        description: "Veri merkezi tasarımı, felaket kurtarma, replikasyon, yedeklilik ve iş sürekliliği planlaması.",
        tag: "Altyapı",
        icon: "🖥️",
      },
      {
        name: "Altyapı & Sanallaştırma",
        href: "https://zaferkaraca.net/altyapi-sanallastirma",
        domain: "zaferkaraca.net",
        description: "Proxmox, VMware, Hyper-V, sunucu/depolama, PFSense ve MikroTik ağ güvenliği çözümleri.",
        tag: "Sanallaştırma",
        icon: "☁️",
      },
      {
        name: "Pentaas / Pentest",
        href: "https://pentestone.zaferkaraca.net",
        domain: "pentestone.zaferkaraca.net",
        description: "Tek tıkla sızma testi ve güvenlik açığı taraması: önem skorlama, detaylı rapor ve CSV dışa aktarım.",
        tag: "Siber Güvenlik",
        icon: "🛡️",
      },
      {
        name: "Kurumsal E-Posta",
        href: "https://zaferkaraca.net/posta",
        domain: "zaferkaraca.net",
        description: "Mailcow tabanlı kurumsal e-posta: SPF, DKIM, DMARC, antispam, IMAP/SMTP/POP3 ve mobil erişim.",
        tag: "E-Posta",
        icon: "📧",
      },
      {
        name: "AI Altyapı Entegrasyonu",
        href: "https://zaferkaraca.net/insightmap",
        domain: "zaferkaraca.net",
        description: "Self-hosted LLM, GPU çıkarım, otomasyon ve kurumsal veri güvenliğiyle AI entegrasyonu.",
        tag: "Danışmanlık",
        icon: "⚙️",
      },
      {
        name: "IT Danışmanlığı & Otomasyon",
        href: "https://zaferkaraca.net/teklif-sihirbazi",
        domain: "zaferkaraca.net",
        description: "Sistem mimarisi, bulut çözümleri, CI/CD, izleme, yedekleme ve tekrarlayan işlerde otomasyon.",
        tag: "IT Hizmeti",
        icon: "🚀",
      },
    ],
  },
  {
    title: "Araçlar, Arşiv & Geliştirici Ürünleri",
    subtitle: "Açık erişim araçlar, dijital arşiv ve mühendislik platformları",
    items: [
      {
        name: "PDF Oku",
        href: "https://zaferkaraca.net/pdf-oku",
        domain: "zaferkaraca.net",
        description: "Üyeliksiz dijital kitap ve belge arşivi: PDF.js görüntüleyici, tarihi belgeler ve teknik kitaplar.",
        tag: "Dijital Arşiv",
        icon: "📚",
      },
      {
        name: "ESP Live / CyberSpace Map",
        href: "https://zaferkaraca.net/esp-live",
        domain: "zaferkaraca.net",
        description: "ESP32 tabanlı WiFi/BLE saha izleme, RSSI konum tahmini ve canlı harita dashboard'u.",
        tag: "IoT",
        icon: "📡",
      },
      {
        name: "Repowise",
        href: "https://repowise.zk.net.tr",
        domain: "repowise.zk.net.tr",
        description: "Kod tabanı zekâsı: bilgi grafiği, mimari analiz, risk haritası ve geliştirici bağlam araçları.",
        tag: "Geliştirici Aracı",
        icon: "🧠",
      },
      {
        name: "Graphify",
        href: "https://graphify.zk.net.tr",
        domain: "graphify.zk.net.tr",
        description: "Kod ve bilgi grafiği görselleştirme, ilişki keşfi ve mimari navigasyon.",
        tag: "Geliştirici Aracı",
        icon: "🕸️",
      },
      {
        name: "Dosya Depolama (Seafile)",
        href: "https://file.zk.net.tr",
        domain: "file.zk.net.tr",
        description: "Kurumsal dosya senkronizasyonu, paylaşım ve özel bulut depolama altyapısı.",
        tag: "Özel Bulut",
        icon: "🗂️",
      },
      {
        name: "Teklif Sihirbazı",
        href: "https://zaferkaraca.net/teklif-sihirbazi",
        domain: "zaferkaraca.net",
        description: "İhtiyacınıza göre hizmet kapsamı ve teklif oluşturan interaktif ön görüşme aracı.",
        tag: "İletişim",
        icon: "🧾",
      },
    ],
  },
]

export const ECOSYSTEM_LINKS = ECOSYSTEM_GROUPS.flatMap((g) => g.items.map((i) => i.href))
