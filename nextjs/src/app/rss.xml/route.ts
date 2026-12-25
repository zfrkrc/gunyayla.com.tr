import { getPosts } from "@/lib/ghost"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

function xmlEscape(value: string) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function cdata(value: string) {
  return `<![CDATA[${String(value || "").replace(/]]>/g, "]]]]><![CDATA[>")}]]>`
}

export async function GET() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://gunyayla.com.tr").replace(/\/+$/, "")
  const { posts } = await getPosts(1, 50)
  const items = posts.map((p: any) => {
    const link = `${siteUrl}/haberler/${encodeURIComponent(p.slug)}`
    const summary = p.summary || p.excerpt || ""
    const source = p.source_url ? `<source url="${xmlEscape(p.source_url)}">${xmlEscape(p.source_name || "Kaynak")}</source>` : ""
    const cats = (p.tags || []).map((t: any) => `<category>${xmlEscape(t.name || t.slug)}</category>`).join("")
    return `<item>
<title>${xmlEscape(p.title)}</title>
<link>${xmlEscape(link)}</link>
<guid isPermaLink="true">${xmlEscape(link)}</guid>
<pubDate>${new Date(p.first_published_at || p.published_at).toUTCString()}</pubDate>
${p.updated_at ? `<lastBuildDate>${new Date(p.updated_at).toUTCString()}</lastBuildDate>` : ""}
<description>${cdata(summary)}</description>
${source}
${cats}
</item>`
  }).join("\n")

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
<title>GünYayla Haber</title>
<link>${xmlEscape(siteUrl)}</link>
<atom:link href="${xmlEscape(siteUrl)}/rss.xml" rel="self" type="application/rss+xml" />
<description>Yozgat merkez ve 13 ilçeden güncel haberler, resmî duyurular ve ilanlar</description>
<language>tr-TR</language>
${items}
</channel>
</rss>`
  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=600, stale-while-revalidate=120",
    },
  })
}
