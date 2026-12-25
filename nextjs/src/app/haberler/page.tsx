import { getPosts } from "@/lib/ghost"
import { NewsCard } from "@/components/news/NewsCard"
import Link from "next/link"
import { CATEGORIES, DISTRICTS } from "@/lib/newsConstants"

export const dynamic = 'force-dynamic'
export const revalidate = 60

export const metadata = {
  title: "Haberler",
  description: "Yozgat merkez ve 13 ilçeden güncel resmî duyurular, yerel haberler ve ilanlar.",
  alternates: { canonical: "https://gunyayla.com.tr/haberler" },
}

export default async function HaberlerPage() {
  const { posts } = await getPosts(1, 30)

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-100">Haberler</h1>
        <p className="text-gray-400 mt-1">Yozgat merkez ve 13 ilçeden güncel haberler</p>
      </div>

      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap gap-2">
          {DISTRICTS.map((d) => (
            <Link key={d.slug} href={`/ilce/${d.slug}`} className="rounded-full border border-white/10 bg-[#0f0f16] px-3 py-1 text-xs text-gray-300 hover:border-primary hover:text-primary transition">
              {d.name}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/kategori/${c.slug}`} className="rounded-full border border-white/10 bg-[#0f0f16] px-3 py-1 text-xs text-gray-400 hover:border-primary hover:text-primary transition">
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-gray-400 text-lg">Henüz yayınlanmış haber yok.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post: any) => (
            <NewsCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  )
}
