import type { Metadata } from "next"
import Link from "next/link"
import { CATEGORIES } from "@/lib/newsConstants"
import { CategoryCover } from "@/components/CategoryCover"

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://gunyayla.com.tr").replace(/\/+$/, "")

export const metadata: Metadata = {
  title: "Kategoriler | GünYayla",
  description: "Yozgat Gündem, İlçeler, Köyler, Belediye Hizmetleri, Tarım, Eğitim, Sağlık, Ekonomi, Spor, Kültür, Ulaşım, Hava Durumu, Resmî Duyurular ve daha fazlası.",
  alternates: { canonical: `${SITE_URL}/kategori` },
}

export default function KategoriIndexPage() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Kategoriler</p>
        <h1 className="mt-1 text-3xl font-bold text-gray-100">Haber Kategorileri</h1>
        <p className="mt-1 text-sm text-gray-400">Yozgat merkez ve 13 ilçeden ilgilendiğiniz alanı seçin.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CATEGORIES.map((c) => (
          <Link key={c.slug} href={`/kategori/${c.slug}`} className="group block rounded-2xl overflow-hidden border border-white/5 bg-[#0f0f16] hover:border-primary/40 hover:shadow-lg transition-all">
            <div className="relative h-36">
              <CategoryCover category={c.slug} categoryName={c.name} compact />
            </div>
            <div className="p-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-200 group-hover:text-primary transition">{c.name}</span>
              <span className="text-primary text-sm">→</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
