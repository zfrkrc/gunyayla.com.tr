import { NextRequest, NextResponse } from "next/server"

const GHOST_URL = process.env.GHOST_URL || "http://ghost:2368"
const GHOST_KEY = process.env.GHOST_CONTENT_API_KEY
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://gunyayla.com.tr").replace(/\/+$/, "")
const PAGE_SIZE = 45000

const STATIC_PATHS: string[] = [
  "/hakkimizda",
  "/detay",
  "/haberler",
  "/kategori",
  ...["merkez","akdagmadeni","aydincik","bogazliyan","candir","cayiralan","cekerek","kadisehri","saraykent","sarikaya","sorgun","sefaatli","yenifakili","yerkoy"].map((d) => `/ilce/${d}`),
  ...["gundem","ilceler","koy","belediye-hizmetleri","tarim-hayvancilik","egitim","saglik","ekonomi","is-ilanlari","spor","kultur-sanat","ulasim","hava-durumu","elektrik-su-kesintileri","resmi-duyurular","afet-acil-durum"].map((c) => `/kategori/${c}`),
  "/yasal/kunye","/yasal/iletisim","/yasal/icerik-telif-politikasi","/yasal/gizlilik","/yasal/duzeltme-cevap-hakki","/yasal/icerik-kaldirma-talebi","/yasal/kvkk","/yasal/kullanim-kosullari",
]

type SitemapPost = { slug: string; updated_at?: string | null; tags?: { slug?: string }[] }

const pageCache = new Map<number, { at: number; posts: SitemapPost[] }>()

async function loadPosts(page: number): Promise<SitemapPost[]> {
  const cached = pageCache.get(page)
  if (cached && Date.now() - cached.at < 10 * 60 * 1000) return cached.posts
  if (!GHOST_KEY) return []
  const url = `${GHOST_URL}/ghost/api/content/posts/?limit=${PAGE_SIZE}&page=${page}&include=tags&fields=slug,updated_at`
  const res = await fetch(`${url}&key=${GHOST_KEY}`, { next: { revalidate: 300 } })
  if (!res.ok) return []
  const data = await res.json()
  const posts: SitemapPost[] = (data.posts ?? [])
    .filter((p: any) => typeof p?.slug === "string" && p.slug.trim().length > 0)
    .filter((p: any) => !(p.tags || []).some((t: any) => t?.slug === "link-only"))
    .map((p: any) => ({ slug: p.slug.trim(), updated_at: p.updated_at || null }))
  pageCache.set(page, { at: Date.now(), posts })
  return posts
}

async function loadIndexMeta(): Promise<{ total: number; lastmod: string | null }> {
  if (!GHOST_KEY) return { total: 0, lastmod: null }
  const url = `${GHOST_URL}/ghost/api/content/posts/?limit=1&page=1&fields=updated_at&order=updated_at%20desc`
  const res = await fetch(`${url}&key=${GHOST_KEY}`, { next: { revalidate: 300 } })
  if (!res.ok) return { total: 0, lastmod: null }
  const data = await res.json()
  return {
    total: Number(data.meta?.pagination?.total || 0),
    lastmod: data.posts?.[0]?.updated_at || null,
  }
}

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function xmlResponse(body: string) {
  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
    },
  })
}

export async function GET(_req: NextRequest, context: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await context.params

  if (path[0] === "index") {
    const meta = await loadIndexMeta()
    const pages = Math.max(1, Math.ceil(meta.total / PAGE_SIZE))
    const lastmod = meta.lastmod
    const items = Array.from({ length: pages }, (_, i) => {
      const loc = `${SITE_URL}/sitemap-posts-${i + 1}.xml`
      return `<sitemap><loc>${xmlEscape(loc)}</loc>${lastmod ? `<lastmod>${xmlEscape(String(lastmod))}</lastmod>` : ""}</sitemap>`
    }).join("") + `<sitemap><loc>${xmlEscape(SITE_URL + "/sitemap-pages.xml")}</loc>${lastmod ? `<lastmod>${xmlEscape(String(lastmod))}</lastmod>` : ""}</sitemap>`
    return xmlResponse(
      `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items}</sitemapindex>`
    )
  }

  if (path[0] === "posts") {
    const page = Math.max(1, parseInt(path[1] || "1", 10) || 1)
    const posts = await loadPosts(page)
    if (posts.length === 0) {
      return new NextResponse("Not Found", { status: 404 })
    }
    const urls = posts
      .map((p) => {
        const loc = `${SITE_URL}/haberler/${encodeURIComponent(p.slug)}`
        return `<url><loc>${xmlEscape(loc)}</loc>${p.updated_at ? `<lastmod>${xmlEscape(String(p.updated_at))}</lastmod>` : ""}</url>`
      })
      .join("")
    return xmlResponse(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`
    )
  }

  if (path[0] === "pages") {
    const meta = await loadIndexMeta()
    const lastmod = meta.lastmod ? `<lastmod>${xmlEscape(String(meta.lastmod))}</lastmod>` : ""
    const urls = STATIC_PATHS.map((p) => `<url><loc>${xmlEscape(SITE_URL + p)}</loc>${lastmod}</url>`).join("")
    return xmlResponse(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`)
  }

  return new NextResponse("Not Found", { status: 404 })
}
