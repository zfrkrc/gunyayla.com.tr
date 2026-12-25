export const CATEGORIES = [
  { slug: "gundem", name: "Yozgat Gündem", keywords: ["gündem", "vali", "valilik", "kaymakam", "il geneli", "yozgat"] },
  { slug: "ilceler", name: "İlçeler", keywords: ["ilçe", "ilçesinde", "ilçemiz"] },
  { slug: "koy", name: "Köyler", keywords: ["köy", "köyü", "muhtar", "kırsal mahalle"] },
  { slug: "belediye-hizmetleri", name: "Belediye Hizmetleri", keywords: ["belediye", "başkan", "meclis", "zabıta", "itfaiye", "temizlik", "altyapı", "ihale"] },
  { slug: "tarim-hayvancilik", name: "Tarım ve Hayvancılık", keywords: ["tarım", "hayvan", "hayvancılık", "çiftçi", "hasat", "ekim", "destekleme", "içme suyu", "sulama"] },
  { slug: "egitim", name: "Eğitim", keywords: ["eğitim", "okul", "öğrenci", "öğretmen", "üniversite", "bozok", "sınav", "staj", "burs"] },
  { slug: "saglik", name: "Sağlık", keywords: ["sağlık", "hastane", "doktor", "hasta", "aşı", "kanser", "tedavi", "tıp", "ambulans"] },
  { slug: "ekonomi", name: "Ekonomi", keywords: ["ekonomi", "esnaf", "ticaret", "fiyat", "borsa", "dolar", "euro", "vergi", "asgari ücret", "zam", "kredi", "esnaf"] },
  { slug: "is-ilanlari", name: "İş İlanları", keywords: ["ilan", "personel alımı", "alım", "kura", "sözleşmeli", "işçi", "memur", "istihdam", "işkur", "başvuru"] },
  { slug: "spor", name: "Spor", keywords: ["spor", "maç", "takım", "futbol", "basketbol", "voleybol", "yüzme", "güreş", "turnuva", "şampiyona", "olimpiyat"] },
  { slug: "kultur-sanat", name: "Kültür ve Sanat", keywords: ["kültür", "sanat", "tiyatro", "sergi", "müze", "konser", "festival", "şiir", "sinema", "tarih"] },
  { slug: "ulasim", name: "Ulaşım", keywords: ["ulaşım", "yol", "trafik", "otobüs", "tren", "karayolu", "kavşak", "asfalt", "servis"] },
  { slug: "hava-durumu", name: "Hava Durumu", keywords: ["hava durumu", "hava sıcaklığı", "yağış", "kar yağışı", "meteoroloji", "fırtına", "don"] },
  { slug: "elektrik-su-kesintileri", name: "Elektrik ve Su Kesintileri", keywords: ["elektrik kesintisi", "su kesintisi", "kesinti", "planlı bakım", "enerji kesintisi", "şebeke"] },
  { slug: "resmi-duyurular", name: "Resmî Duyurular", keywords: ["duyuru", "ilan", "tebliğ", "genelge", "resmî gazete", "resmi gazete", "valilik", "kaymakamlık"] },
  { slug: "afet-acil-durum", name: "Afet ve Acil Durum", keywords: ["afet", "deprem", "sel", "su baskını", "yangın", "heyelan", "acil durum", "afad", "kurtarma", "fırtına"] },
]

export const CATEGORY_SLUGS = new Set(CATEGORIES.map((c) => c.slug))
export const CATEGORY_NAMES = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.name]))

export const DISTRICTS = [
  { slug: "merkez", name: "Merkez", aliases: ["merkez", "yozgat merkez"] },
  { slug: "akdagmadeni", name: "Akdağmadeni", aliases: ["akdağmadeni", "akdagmadeni"] },
  { slug: "aydincik", name: "Aydıncık", aliases: ["aydıncık", "yozgataydıncık"] },
  { slug: "bogazliyan", name: "Boğazlıyan", aliases: ["boğazlıyan", "bogazliyan"] },
  { slug: "candir", name: "Çandır", aliases: ["çandır", "candir"] },
  { slug: "cayiralan", name: "Çayıralan", aliases: ["çayıralan", "cayiralan"] },
  { slug: "cekerek", name: "Çekerek", aliases: ["çekerek", "cekerek"] },
  { slug: "kadisehri", name: "Kadışehri", aliases: ["kadışehri", "kadisehri"] },
  { slug: "saraykent", name: "Saraykent", aliases: ["saraykent"] },
  { slug: "sarikaya", name: "Sarıkaya", aliases: ["sarıkaya", "sarikaya"] },
  { slug: "sorgun", name: "Sorgun", aliases: ["sorgun"] },
  { slug: "sefaatli", name: "Şefaatli", aliases: ["şefaatli", "sefaatli"] },
  { slug: "yenifakili", name: "Yenifakılı", aliases: ["yenifakılı", "yenifakili"] },
  { slug: "yerkoy", name: "Yerköy", aliases: ["yerköy", "yerkoy"] },
]

export const DISTRICT_BY_SLUG = Object.fromEntries(DISTRICTS.map((d) => [d.slug, d]))
export const DISTRICT_BY_NAME = Object.fromEntries(DISTRICTS.flatMap((d) => [[d.name, d], ...d.aliases.map((a) => [a, d])]))

export const YOZGAT_KEYWORDS = [
  "yozgat", "bozok", "yozgatlı", "yozgatspor",
  ...DISTRICTS.filter((d) => d.slug !== "merkez").flatMap((d) => [d.name, ...d.aliases]),
]

export const STOP_WORDS = new Set([
  "ve", "veya", "ile", "icin", "için", "bir", "bu", "su", "şu", "o", "da", "de", "ta", "te",
  "en", "cok", "çok", "daha", "ama", "fakat", "ancak", "ki", "mi", "mu", "ne", "nasil", "nasıl",
  "neden", "nicin", "niçin", "olan", "olarak", "gibi", "kadar", "sonra", "once", "önce", "yeni",
  "son", "gore", "göre", "hakkinda", "hakkında", "yapildi", "yapıldı", "oldu", "olacak", "merkez",
])

export const SENSITIVE_KEYWORDS = [
  "çocuk", "cocuk", "bebek", "reşit olmayan", "mağdur", "magdur", "cinsel", "istismar",
  "intihar", "cinayet", "katil", "suç isnat", "suçlama", "tutuklama", "gözaltı", "gozalti",
  "dava", "mahkeme", "soruşturma", "sorusturma", "kimlik", "tckn", "telefon numarası",
  "ev adresi", "ikamet adresi", "açık adres", "sağlık raporu", "hastalık", "hastalik", "ölüm", "olum", "cenaze", "yaralı", "yarali",
  "kayıp", "kayip", "tecavüz", "tecavuz", "şiddet", "siddet", "taciz", "taciz", "uyuşturucu",
  "uyusturucu", "terör", "teror", "patlama", "intihal", "fuhuş", "fuhus",
]

export const AGENCY_EXCLUSIVE_PATTERNS = [
  /(?:^|\s)(?:AA|İHA|DHA|ANKA|Anadolu Ajansı|İhlas Haber Ajansı|Demirören Haber Ajansı)(?:\s|$|,|\.)/,
  /özel haber/i,
  /röportaj/i,
  /roportaj/i,
  /köşe yazısı/i,
  /kose yazisi/i,
  /muhabirimizden/i,
]

export const META_TAG_SLUGS = new Set(["otomatik", "resmi-kaynak", "link-only", "manuel-onay", "telif-inceleme"])

export const DEFAULT_FETCH_INTERVAL = 60
export const MIN_FETCH_INTERVAL = 15
export const MAX_ITEMS_PER_SOURCE = 10
