import { getPostsByCategory } from "@/lib/ghost"
import { NewsCard } from "@/components/news/NewsCard"
import { CATEGORIES, CATEGORY_BY_SLUG } from "@/lib/newsConstants"
import { notFound } from "next/navigation"
import Link from "next/link"

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const c = CATEGORY_BY_SLUG[slug]
  if (!c) return { title: "Kategori bulunamadı" }
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://gunyayla.com.tr").replace(/\/+$/, "")
  return {
    title: `${c.name} Haberleri`,
    description: `Yozgat ve ilçelerinden ${c.name} kategorisindeki güncel haberler, duyurular ve içerikler.`,
    alternates: { canonical: `${siteUrl}/kategori/${c.slug}` },
  }
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params
  const def = CATEGORY_BY_SLUG[slug]
  if (!def) notFound()
  const { posts } = await getPostsByCategory(def.slug, 1, 24)

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Kategori</p>
        <h1 className="mt-1 text-3xl font-bold text-gray-100">{def.name}</h1>
        <p className="mt-1 text-sm text-gray-400">{def.name} kategorisindeki güncel içerikler.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <Link key={c.slug} href={`/kategori/${c.slug}`} className={`rounded-full px-3 py-1 text-xs transition ${c.slug === def.slug ? "bg-primary text-white" : "border border-white/10 bg-[#0f0f16] text-gray-300 hover:text-primary"}`}>
            {c.name}
          </Link>
        ))}
      </div>
      {posts.length === 0 ? (
        <div className="rounded-xl border border-white/5 bg-[#0f0f16] p-10 text-center text-gray-400">
          Bu kategoride henüz yayınlanmış haber bulunmuyor.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post: any) => <NewsCard key={post.id} post={post} />)}
        </div>
      )}
    </div>
  )
}
