import { getPostsByDistrict } from "@/lib/ghost"
import { NewsCard } from "@/components/news/NewsCard"
import { LoadMore } from "@/components/LoadMore"
import { DISTRICT_BY_SLUG, DISTRICTS } from "@/lib/newsConstants"
import { notFound } from "next/navigation"
import Link from "next/link"

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ district: string }> }

export async function generateMetadata({ params }: Props) {
  const { district } = await params
  const d = DISTRICT_BY_SLUG[district]
  if (!d) return { title: "İlçe bulunamadı" }
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://gunyayla.com.tr").replace(/\/+$/, "")
  return {
    title: `${d.name} Haberleri ve Duyuruları`,
    description: `Yozgat ${d.name} ilçesinden güncel resmî duyurular, belediye hizmetleri, ilanlar ve yerel haberler.`,
    alternates: { canonical: `${siteUrl}/ilce/${d.slug}` },
  }
}

export default async function DistrictPage({ params }: Props) {
  const { district } = await params
  const def = DISTRICT_BY_SLUG[district]
  if (!def) notFound()
  const { posts } = await getPostsByDistrict(def.slug, 1, 12)
  const [hero, ...rest] = posts

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">İlçe Sayfası</p>
        <h1 className="mt-1 text-3xl font-bold text-gray-100">{def.name}</h1>
        <p className="mt-1 text-sm text-gray-400">Yozgat {def.name} ilçesine ait güncel haber, duyuru ve hizmet içerikleri.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {DISTRICTS.map((d) => (
          <Link key={d.slug} href={`/ilce/${d.slug}`} className={`rounded-full px-3 py-1 text-xs transition ${d.slug === def.slug ? "bg-primary text-white" : "border border-white/10 bg-[#0f0f16] text-gray-300 hover:text-primary"}`}>
            {d.name}
          </Link>
        ))}
      </div>
      {posts.length === 0 ? (
        <div className="rounded-xl border border-white/5 bg-[#0f0f16] p-10 text-center text-gray-400">
          Bu ilçe için henüz yayınlanmış haber bulunmuyor.
        </div>
      ) : (
        <>
          {hero && <NewsCard post={hero} variant="hero" />}
          {rest.length > 0 && (
            <section>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rest.slice(0, 9).map((post: any) => <NewsCard key={post.id} post={post} />)}
              </div>
              {rest.length > 9 && <LoadMore initialPosts={rest.slice(9)} pageSize={12} tag={def.slug} />}
            </section>
          )}
        </>
      )}
    </div>
  )
}
