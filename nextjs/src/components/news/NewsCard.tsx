import Link from "next/link"
import { NewsImage } from "@/components/NewsImage"
import { tagColor } from "@/lib/tagColors"

export type NewsCardPost = {
  id: string
  title: string
  slug: string
  excerpt?: string
  summary?: string
  feature_image?: string | null
  published_at: string
  updated_at?: string
  reading_time?: number
  tags?: { name: string; slug: string }[]
  source_name?: string | null
  source_url?: string | null
  source_published_at?: string | null
  is_official?: boolean
  is_link_only?: boolean
  district?: string
  district_name?: string
  category?: string
  category_name?: string
  image_license?: string
}

function formatDate(value?: string | null) {
  if (!value) return ""
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ""
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })
}

function RepresentativeVisual({ category, compact = false }: { category?: string; compact?: boolean }) {
  return (
    <div className={`absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-950 flex flex-col items-center justify-center ${compact ? "gap-0.5" : "gap-2"}`}>
      <span className={`font-bold text-white/85 ${compact ? "text-xs" : "text-lg"}`}>{category || "GünYayla"}</span>
      {!compact && <span className="text-[10px] uppercase tracking-wider text-white/45">Temsili görsel</span>}
    </div>
  )
}

function CardMeta({ post, light = false }: { post: NewsCardPost; light?: boolean }) {
  const date = formatDate(post.published_at)
  const cls = light ? "text-gray-300" : "text-gray-400"
  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs ${cls}`}>
      {post.district_name && <span>{post.district_name}</span>}
      {post.source_name && <><span className="opacity-40">·</span><span>{post.source_name}</span></>}
      {date && <><span className="opacity-40">·</span><span>{date}</span></>}
    </div>
  )
}

function Badges({ post }: { post: NewsCardPost }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {post.category_name && (
        <span className={`inline-block px-2 py-0.5 ${tagColor(post.category || post.tags?.[0]?.slug || "")} text-white text-[10px] font-bold rounded uppercase tracking-wider`}>
          {post.category_name || post.tags?.[0]?.name}
        </span>
      )}
      {post.district_name && (
        <span className="inline-block px-2 py-0.5 bg-sky-900/60 border border-sky-400/30 text-sky-200 text-[10px] font-semibold rounded uppercase tracking-wider">
          {post.district_name}
        </span>
      )}
      {post.is_official && (
        <span className="inline-block px-2 py-0.5 bg-emerald-700 text-white text-[10px] font-bold rounded uppercase tracking-wider">
          Resmî Kaynak
        </span>
      )}
    </div>
  )
}

function SourceReadLink({ post, light = false }: { post: NewsCardPost; light?: boolean }) {
  if (!post.source_url) return null
  return (
    <a
      href={post.source_url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className={`inline-flex items-center gap-1 text-xs font-semibold ${light ? "text-amber-300 hover:text-amber-200" : "text-primary hover:underline"}`}
    >
      Haberin tamamını kaynağından oku ↗
    </a>
  )
}

export function NewsCard({
  post,
  variant = "default",
}: {
  post: NewsCardPost
  variant?: "hero" | "featured" | "default"
}) {
  const summary = post.summary || post.excerpt || ""
  const href = `/haberler/${post.slug}`

  if (variant === "hero") {
    return (
      <div className="group relative block w-full h-[400px] md:h-[520px] rounded-2xl overflow-hidden shadow-lg">
        {post.feature_image ? (
          <NewsImage
            src={post.feature_image}
            alt={post.title}
            fill
            className="object-cover group-hover:scale-105 transition duration-700"
            priority
          />
        ) : (
          <RepresentativeVisual category={post.category_name} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
          <div className="mb-4"><Badges post={post} /></div>
          <Link href={href} className="block">
            <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white mb-3 line-clamp-3 leading-tight hover:text-amber-200 transition">
              {post.title}
            </h1>
          </Link>
          {summary && (
            <p className="text-gray-300 text-sm md:text-base line-clamp-2 mb-4 max-w-3xl leading-relaxed">
              {summary}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardMeta post={post} light />
            <SourceReadLink post={post} light />
          </div>
        </div>
      </div>
    )
  }

  if (variant === "featured") {
    return (
      <div className="group relative block h-56 md:h-64 rounded-xl overflow-hidden shadow-md">
        {post.feature_image ? (
          <NewsImage
            src={post.feature_image}
            alt={post.title}
            fill
            className="object-cover group-hover:scale-105 transition duration-500"
          />
        ) : (
          <RepresentativeVisual category={post.category_name} compact />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5">
          <div className="mb-2"><Badges post={post} /></div>
          <Link href={href}>
            <h2 className="text-base md:text-lg font-bold text-white line-clamp-2 leading-snug hover:text-amber-200 transition">
              {post.title}
            </h2>
          </Link>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <CardMeta post={post} light />
            <SourceReadLink post={post} light />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="group block bg-[#0f0f16] rounded-xl border border-white/5 shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col">
      <Link href={href} className="block relative h-44 overflow-hidden">
        {post.feature_image ? (
          <NewsImage
            src={post.feature_image}
            alt={post.title}
            fill
            className="object-cover group-hover:scale-105 transition duration-500"
          />
        ) : (
          <RepresentativeVisual category={post.category_name} />
        )}
      </Link>
      <div className="p-4 flex-1 flex flex-col">
        <div className="mb-2"><Badges post={post} /></div>
        <Link href={href}>
          <h2 className="font-bold text-gray-100 mb-2 line-clamp-2 group-hover:text-primary transition leading-snug">
            {post.title}
          </h2>
        </Link>
        {summary && !post.is_link_only && (
          <p className="text-sm text-gray-400 line-clamp-2 mb-3 leading-relaxed">
            {summary}
          </p>
        )}
        {post.is_link_only && (
          <p className="text-sm text-gray-500 mb-3 leading-relaxed">
            Bağlantılı haber — ayrıntılar orijinal kaynakta.
          </p>
        )}
        <div className="mt-auto space-y-2">
          <CardMeta post={post} />
          <SourceReadLink post={post} />
        </div>
      </div>
    </div>
  )
}
