export type CategoryDef = { slug: string; name: string }
export type DistrictDef = { slug: string; name: string; aliases: string[] }

export const CATEGORIES: CategoryDef[] = [
  { slug: "gundem", name: "Yozgat Gündem" },
  { slug: "ilceler", name: "İlçeler" },
  { slug: "koy", name: "Köyler" },
  { slug: "belediye-hizmetleri", name: "Belediye Hizmetleri" },
  { slug: "tarim-hayvancilik", name: "Tarım ve Hayvancılık" },
  { slug: "egitim", name: "Eğitim" },
  { slug: "saglik", name: "Sağlık" },
  { slug: "ekonomi", name: "Ekonomi" },
  { slug: "is-ilanlari", name: "İş İlanları" },
  { slug: "spor", name: "Spor" },
  { slug: "kultur-sanat", name: "Kültür ve Sanat" },
  { slug: "ulasim", name: "Ulaşım" },
  { slug: "hava-durumu", name: "Hava Durumu" },
  { slug: "elektrik-su-kesintileri", name: "Elektrik ve Su Kesintileri" },
  { slug: "resmi-duyurular", name: "Resmî Duyurular" },
  { slug: "afet-acil-durum", name: "Afet ve Acil Durum" },
]

export const DISTRICTS: DistrictDef[] = [
  { slug: "merkez", name: "Merkez", aliases: ["merkez"] },
  { slug: "akdagmadeni", name: "Akdağmadeni", aliases: ["akdağmadeni"] },
  { slug: "aydincik", name: "Aydıncık", aliases: ["aydıncık"] },
  { slug: "bogazliyan", name: "Boğazlıyan", aliases: ["bogazliyan"] },
  { slug: "candir", name: "Çandır", aliases: ["çandır"] },
  { slug: "cayiralan", name: "Çayıralan", aliases: ["çayıralan"] },
  { slug: "cekerek", name: "Çekerek", aliases: ["çekerek"] },
  { slug: "kadisehri", name: "Kadışehri", aliases: ["kadışehri"] },
  { slug: "saraykent", name: "Saraykent", aliases: ["saraykent"] },
  { slug: "sarikaya", name: "Sarıkaya", aliases: ["sarıkaya"] },
  { slug: "sorgun", name: "Sorgun", aliases: ["sorgun"] },
  { slug: "sefaatli", name: "Şefaatli", aliases: ["şefaatli"] },
  { slug: "yenifakili", name: "Yenifakılı", aliases: ["yenifakılı"] },
  { slug: "yerkoy", name: "Yerköy", aliases: ["yerköy"] },
]

export const CATEGORY_BY_SLUG: Record<string, CategoryDef> = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c]))
export const DISTRICT_BY_SLUG: Record<string, DistrictDef> = Object.fromEntries(DISTRICTS.map((d) => [d.slug, d]))
export const OFFICIAL_SOURCE_TYPES = new Set(["official_government", "municipality", "university", "public_service"])
export const META_TAG_SLUGS = new Set(["otomatik", "resmi-kaynak", "link-only", "manuel-onay", "telif-inceleme"])

export const LEGAL_PAGES = [
  ["kunye", "Künye"],
  ["iletisim", "İletişim"],
  ["icerik-telif-politikasi", "İçerik ve Telif Hakları Politikası"],
  ["gizlilik", "Gizlilik Politikası"],
  ["duzeltme-cevap-hakki", "Düzeltme ve Cevap Hakkı"],
  ["icerik-kaldirma-talebi", "İçerik Kaldırma Talebi"],
  ["kvkk", "KVKK Aydınlatma"],
  ["kullanim-kosullari", "Kullanım Koşulları"],
] as const
