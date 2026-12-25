import { getPost, getSiteSettings } from "@/lib/ghost"
import { NewsImage } from "@/components/NewsImage"
import { notFound } from "next/navigation"
import { AdDisplay } from "@/components/AdDisplay"
import { ProductShowcase } from "@/components/ProductShowcase"
import { tagColor } from "@/lib/tagColors"
import { CategoryCover } from "@/components/CategoryCover"
import { ShareButtons } from "@/components/ShareButtons"
import Link from "next/link"

export const dynamic = 'force-dynamic'
export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

function fmtDate(value?: string | null) {
  if (!value) return ""
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ""
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })
}

function fmtDateTime(value?: string | null) {
  if (!value) return ""
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ""
  return d.toLocaleString("tr-TR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })
}

function isThinPost(post: any) {
  if (!post) return true
  if (post.is_link_only) return true
  const text = String(post.summary || post.excerpt || "").trim()
  const words = text ? text.split(/\s+/).length : 0
  return words < 12 && String(post.html || "").replace(/<[^>]+>/g, "").trim().length < 400
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return { title: "Haber bulunamadı" }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://gunyayla.com.tr").replace(/\/+$/, "")
  const canonical = `${siteUrl}/haberler/${post.slug}`
  return {
    title: post.meta_title || post.title,
    description: post.meta_description || post.summary || post.excerpt,
    alternates: { canonical },
    robots: isThinPost(post) ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: "article",
      title: post.og_title || post.meta_title || post.title,
      description: post.og_description || post.meta_description || post.summary || post.excerpt,
      image: post.og_image || post.feature_image,
      url: canonical,
      publishedTime: post.first_published_at || post.published_at,
      modifiedTime: post.updated_at || post.published_at,
      siteName: "GünYayla",
    },
  }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPost(slug)
  const settings = await getSiteSettings()
  const accentColor = settings?.accent_color || "#E8A020"

  if (!post) notFound()

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://gunyayla.com.tr").replace(/\/+$/, "")
  const canonical = `${siteUrl}/haberler/${post.slug}`
  const firstDate = post.first_published_at || post.published_at
  const updateDate = post.updated_at || post.published_at
  const date = fmtDate(firstDate)
  const updated = fmtDateTime(updateDate)
  const sourceDate = fmtDate(post.source_published_at)
  const updatedDiffers = updateDate && firstDate && new Date(updateDate).getTime() - new Date(firstDate).getTime() > 60000

  const jsonLd: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": post.title,
    "description": post.summary || post.excerpt || "",
    "url": canonical,
    "mainEntityOfPage": { "@type": "WebPage", "@id": canonical },
    "datePublished": firstDate,
    "dateModified": updateDate,
    "articleSection": post.category_name,
    "inLanguage": "tr-TR",
    "isAccessibleForFree": true,
    "publisher": { "@type": "Organization", "name": settings?.title || "GünYayla" },
  }
  if (post.source_name) jsonLd.author = { "@type": "Organization", "name": post.source_name }
  if (post.source_url) jsonLd.isBasedOn = post.source_url
  if (post.district_name) jsonLd.contentLocation = { "@type": "Place", "name": `${post.district_name}, Yozgat` }
  if (post.source_published_at) jsonLd.dateCreated = post.source_published_at

  return (
    <article className="max-w-4xl mx-auto">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* Kapak görseli */}
      {post.feature_image ? (
        <div className="relative w-full h-[300px] md:h-[450px] rounded-2xl overflow-hidden mb-8 shadow-md">
          <NewsImage
            src={post.feature_image}
            alt={post.title}
            fill
            className="object-cover"
            priority
          />
          {post.image_license === "ai-representative" && (
            <span className="absolute bottom-3 right-3 rounded bg-black/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
              Temsili görsel (AI)
            </span>
          )}
        </div>
      ) : (
        <div className="relative w-full h-[220px] md:h-[320px] rounded-2xl overflow-hidden mb-8 shadow-md">
          <CategoryCover category={post.category} categoryName={post.category_name || post.tags?.[0]?.name} />
        </div>
      )}

      {/* Etiketler */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span
          className={`inline-block text-xs font-bold text-white px-3 py-1 rounded-full uppercase tracking-wider ${
            tagColor(post.category || post.tags?.[0]?.slug || "")
          }`}
        >
          {post.category_name || post.tags?.[0]?.name}
        </span>
        {post.district_name && (
          <Link href={`/ilce/${post.district}`} className="inline-block text-xs font-semibold text-sky-200 bg-sky-900/50 border border-sky-400/30 px-3 py-1 rounded-full">
            {post.district_name}
          </Link>
        )}
        {post.is_official && (
          <span className="inline-block text-xs font-bold text-white bg-emerald-700 px-3 py-1 rounded-full uppercase tracking-wider">
            Resmî Kaynak
          </span>
        )}
        {post.is_link_only && (
          <span className="inline-block text-xs font-semibold text-gray-300 bg-gray-700 px-3 py-1 rounded-full">
            Kaynağa Bağlantı
          </span>
        )}
      </div>

      {/* Başlık */}
      <h1 className="text-3xl md:text-5xl font-bold text-gray-100 leading-tight mb-4">
        {post.title}
      </h1>

      {/* Meta */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-gray-400 mb-6 pb-6 border-b border-white/5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>Yayın: {date}</span>
          {updatedDiffers && <><span className="w-1 h-1 bg-gray-500 rounded-full" /><span>Güncelleme: {updated}</span></>}
          {sourceDate && <><span className="w-1 h-1 bg-gray-500 rounded-full" /><span>Kaynak tarihi: {sourceDate}</span></>}
          {post.authors?.[0] && <><span className="w-1 h-1 bg-gray-500 rounded-full" /><span>{post.authors[0].name}</span></>}
        </div>
        <ShareButtons title={post.title} slug={post.slug} />
      </div>

      {/* Kaynak ve telif kutusu */}
      {(post.source_name || post.source_url) && (
        <div className="mb-8 rounded-xl border border-white/10 bg-[#0f0f16] p-4 md:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="text-sm text-gray-300 leading-relaxed">
              {post.source_name && (
                <p>
                  <span className="text-gray-500">Kaynak:</span>{" "}
                  <strong className="text-gray-100">{post.source_name}</strong>
                  {post.is_official && <span className="ml-2 text-emerald-400 font-semibold">Resmî kaynak</span>}
                </p>
              )}
              {post.source_url && (
                <a
                  href={post.source_url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline break-all"
                >
                  Haberin tamamını kaynağından oku ↗
                </a>
              )}
              {post.related_sources?.length > 0 && (
                <p className="mt-2 text-xs text-gray-500">
                  İlgili kaynaklar: {post.related_sources.map((r: any) => r.source_name).filter(Boolean).join(", ")}
                </p>
              )}
            </div>
            <Link href="/yasal/icerik-telif-politikasi" className="text-xs text-gray-500 hover:text-primary whitespace-nowrap">
              Telif politikası
            </Link>
          </div>
          <p className="mt-3 text-xs text-gray-500 leading-relaxed">
            Bu içerik kaynak gösterilerek bağlantı veya kısa olgusal özet olarak paylaşılmıştır; tam metin, fotoğraf ve diğer haklar ilgili kaynağa aittir. Detaylar için{" "}
            <Link href="/yasal/icerik-telif-politikasi" className="underline hover:text-primary">İçerik ve Telif Hakları Politikası</Link>.
          </p>
        </div>
      )}

      {/* ─── İçerik ──────────────────────────────────────── */}
      <AdDisplay category="altsayfa" className="mb-6 flex justify-center" />
      {post.is_link_only ? (
        <div className="prose prose-lg max-w-none text-gray-300">
          <p>{post.summary || `Bu haber ${post.source_name || "orijinal kaynak"} kaynağında yayımlanmıştır. Ayrıntılar ve tam metin için yukarıdaki bağlantıyı ziyaret edebilirsiniz.`}</p>
        </div>
      ) : (
        <div
          className="prose prose-lg max-w-none prose-headings:text-gray-100 prose-a:text-primary prose-img:rounded-xl prose-img:shadow-md"
          dangerouslySetInnerHTML={{ __html: post.html || "<p>İçerik bulunamadı.</p>" }}
        />
      )}
      <AdDisplay category="paragraf" className="mt-6 flex justify-center" />

      <ProductShowcase />

      {/* Alt bilgi */}
      <div
        className="mt-12 rounded-xl p-6 text-white text-center"
        style={{ background: `linear-gradient(135deg, ${accentColor}, ${accentColor}dd)` }}
      >
        <h3 className="font-bold text-lg mb-1">{settings?.title || "GünYayla"}</h3>
        <p className="text-sm opacity-90">
          {settings?.description || "Güncel haberler için bizi takip edin."}
        </p>
      </div>
    </article>
  )
}
