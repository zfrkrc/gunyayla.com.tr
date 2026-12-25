import { ghostAdminFetch } from "@/lib/ghost"
import { CATEGORY_BY_SLUG, DISTRICT_BY_SLUG } from "@/lib/newsConstants"
import { appendAudit, loadNewsIndex, saveNewsIndex, upsertNewsMeta } from "@/lib/pipelineStore"

function slugify(text: string) {
  return text
    .replace(/İ/g, "i").toLowerCase()
    .replace(/ı/g, "i").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]+/g, " ").trim().replace(/\s+/g, "-").slice(0, 90) || "haber"
}

function buildMobiledoc({ summary, sourceName, sourceUrl, sourcePublishedAt, isLinkOnly }: any) {
  const markups: any[] = []
  const sections: any[] = []
  const clean = (s: string) => String(s || "").replace(/\s+/g, " ").trim()
  if (isLinkOnly) {
    sections.push([1, "p", [[0, [], 0, `Bu içerik ${sourceName || "kaynak"} kaynağında yayımlanmıştır. Ayrıntılar ve tam metin için orijinal kaynağı ziyaret edin.`]]])
  }
  for (const p of String(summary || "").split(/\n+/).map(clean).filter(Boolean)) {
    sections.push([1, "p", [[0, [], 0, p]]])
  }
  if (sourceUrl) {
    markups.push(["a", ["href", sourceUrl, "target", "_blank", "rel", "noopener noreferrer nofollow"]])
    const suffix = sourcePublishedAt ? ` (Kaynak tarihi: ${new Date(sourcePublishedAt).toLocaleDateString("tr-TR")})` : ""
    sections.push([1, "p", [[0, [], 0, "📰 Kaynak: "], [0, [markups.length - 1], (sourceName || "Orijinal haber").length, sourceName || "Orijinal haber"], ...(suffix ? [[0, [], 0, suffix]] : [])]])
  }
  if (!sections.length) sections.push([1, "p", [[0, [], 0, "İçerik bulunamadı."]]])
  return JSON.stringify({ version: "0.3.1", atoms: [], cards: [], markups, sections })
}

export async function publishApprovedReview(item: any, opts: { title?: string; summary?: string; mode?: string; actor?: string } = {}) {
  const title = String(opts.title || item.title || item.original_title || "").trim().slice(0, 180)
  const mode = opts.mode === "factual_summary" ? "factual_summary" : "link_only"
  const summary = mode === "factual_summary" ? String(opts.summary || item.summary || "").replace(/\s+/g, " ").trim().slice(0, 1800) : ""
  if (!title) throw new Error("Başlık gerekli")
  if (mode === "factual_summary") {
    const wc = summary.split(/\s+/).filter(Boolean).length
    if (wc < 40 || wc > 130) throw new Error("Özet 40-130 kelime arasında olmalı (hedef 50-100)")
  }
  const category = CATEGORY_BY_SLUG[item.category] ? item.category : "resmi-duyurular"
  const district = DISTRICT_BY_SLUG[item.district] ? item.district : "merkez"
  const tags: any[] = [
    { name: CATEGORY_BY_SLUG[category].name, slug: category },
    { name: DISTRICT_BY_SLUG[district].name, slug: district },
    { name: "Otomatik", slug: "otomatik" },
    { name: "Manuel Onay", slug: "manuel-onay" },
  ]
  if (item.is_official) tags.push({ name: "Resmî Kaynak", slug: "resmi-kaynak" })
  if (mode === "link_only") tags.push({ name: "Link Only", slug: "link-only" })

  const now = new Date().toISOString()
  const slug = slugify(title)
  const mobiledoc = buildMobiledoc({ summary, sourceName: item.source_name, sourceUrl: item.source_url, sourcePublishedAt: item.source_published_at, isLinkOnly: mode === "link_only" })
  const excerpt = mode === "factual_summary" ? summary.slice(0, 280) : `Kaynak: ${item.source_name || "Orijinal kaynak"}`
  const res = await ghostAdminFetch("/posts/", {
    method: "POST",
    body: JSON.stringify({
      posts: [{
        title,
        slug,
        mobiledoc,
        status: "published",
        visibility: "public",
        tags,
        custom_excerpt: excerpt,
        meta_description: mode === "factual_summary" ? summary.slice(0, 180) : excerpt,
        published_at: now,
      }],
    }),
  })
  if (!res || !res.ok) {
    const text = res ? await res.text() : "no response"
    throw new Error(`Ghost hatası: ${res?.status || 0} ${text.slice(0, 300)}`)
  }
  const data = await res.json()
  const post = data.posts?.[0]
  if (!post?.id) throw new Error("Ghost post ID döndürmedi")

  const related = Array.isArray(item.related_sources) && item.related_sources.length ? item.related_sources : [{
    source_id: item.source_id, source_name: item.source_name, source_url: item.source_url,
    canonical_url: item.canonical_url, trust_level: item.trust_level, source_published_at: item.source_published_at,
  }]
  const meta = {
    post_id: post.id,
    slug: post.slug || slug,
    canonical_url: item.canonical_url || item.source_url,
    source_id: item.source_id || null,
    source_name: item.source_name || null,
    source_url: item.source_url || null,
    source_published_at: item.source_published_at || null,
    first_published_at: post.published_at || now,
    updated_at: post.updated_at || post.published_at || now,
    original_title: item.original_title || item.title,
    published_title: title,
    summary,
    district,
    category,
    content_hash: item.content_hash || null,
    image_license: "none",
    review_status: "manual-approved",
    related_sources: related,
    publish_mode: mode,
    is_official: !!item.is_official,
    is_link_only: mode === "link_only",
    trust_level: item.trust_level || null,
    summary_method: mode === "factual_summary" ? "manual" : "none",
  }
  upsertNewsMeta(meta)
  const index = loadNewsIndex()
  index.items.push({
    canonical_url: meta.canonical_url, content_hash: meta.content_hash, title: title, title_norm: title.toLowerCase(),
    post_id: post.id, slug: meta.slug, source_id: meta.source_id, source_name: meta.source_name,
    trust_level: meta.trust_level || "low", source_url: meta.source_url,
    source_published_at: meta.source_published_at, first_published_at: meta.first_published_at, related_sources: related,
  })
  saveNewsIndex(index)
  appendAudit("review_approved", { review_id: item.id, post_id: post.id, slug: meta.slug, mode }, opts.actor || "admin")
  return { post, meta }
}
