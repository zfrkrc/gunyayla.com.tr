import Parser from "rss-parser"
import { decodeEntities, stripHtml, stripTagsKeepText, cleanTitle, truncateText, canonicalizeUrl } from "./text.js"
import { fetchWithRetry } from "./http.js"
import { MAX_ITEMS_PER_SOURCE } from "./constants.js"

const rssParser = new Parser({
  customFields: {
    item: [
      ["media:content", "mediaContent", { keepArray: false }],
      ["media:thumbnail", "mediaThumbnail", { keepArray: false }],
      ["dc:creator", "dcCreator", { keepArray: false }],
      ["content:encoded", "contentEncoded", { keepArray: false }],
    ],
  },
})

const MONTHS = {
  ocak: 0, subat: 1, şubat: 1, mart: 2, nisan: 3, mayis: 4, mayıs: 4, haziran: 5,
  temmuz: 6, agustos: 7, ağustos: 7, eylul: 8, eylül: 8, ekim: 9, kasim: 10, kasım: 10, aralik: 11, aralık: 11,
}

export function parseDate(input) {
  if (!input) return null
  if (input instanceof Date && !Number.isNaN(input.getTime())) return input.toISOString()
  const s = String(input).trim()
  if (!s) return null
  const iso = Date.parse(s)
  if (Number.isFinite(iso) && /^\d{4}-\d{2}-\d{2}/.test(s)) return new Date(iso).toISOString()
  const tr = s.match(/(\d{1,2})\s+(Ocak|Şubat|Subat|Mart|Nisan|Mayıs|Mayis|Haziran|Temmuz|Ağustos|Agustos|Eylül|Eylul|Ekim|Kasım|Kasim|Aralık|Aralik)\s+(\d{4})/i)
  if (tr) {
    const d = Number(tr[1])
    const m = MONTHS[tr[2].toLowerCase()]
    const y = Number(tr[3])
    if (m !== undefined) return new Date(Date.UTC(y, m, d, 12)).toISOString()
  }
  const dmy = s.match(/(\d{1,2})[./](\d{1,2})[./](\d{2,4})/)
  if (dmy) {
    const d = Number(dmy[1]), m = Number(dmy[2]) - 1
    let y = Number(dmy[3])
    if (dmy[3].length === 2) y += 2000
    if (m >= 0 && m <= 11 && d >= 1 && d <= 31) return new Date(Date.UTC(y, m, d, 12)).toISOString()
  }
  const ymd = s.match(/(\d{4})-(\d{2})-(\d{2})/)
  if (ymd) return new Date(Date.UTC(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]), 12)).toISOString()
  if (Number.isFinite(iso)) return new Date(iso).toISOString()
  return null
}

export function extractFirstDate(text = "") {
  const s = String(text)
  const patterns = [
    /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:?\d{2})?/,
    /\d{1,2}\s+(?:Ocak|Şubat|Subat|Mart|Nisan|Mayıs|Mayis|Haziran|Temmuz|Ağustos|Agustos|Eylül|Eylul|Ekim|Kasım|Kasim|Aralık|Aralik)\s+\d{4}/i,
    /\b\d{1,2}[./]\d{1,2}[./]\d{4}\b/,
    /\b\d{4}-\d{2}-\d{2}\b/,
  ]
  for (const re of patterns) {
    const m = s.match(re)
    if (m) {
      const d = parseDate(m[0])
      if (d) return d
    }
  }
  return null
}

export function extractElementByClass(html, className) {
  const s = String(html)
  const classRe = new RegExp(`<([a-zA-Z0-9]+)\\b[^>]*class=["'][^"']*\\b${className}\\b[^"']*["'][^>]*>`, "i")
  const start = classRe.exec(s)
  if (!start) return ""
  const tag = start[1].toLowerCase()
  const openEnd = start.index + start[0].length
  const tagRe = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi")
  tagRe.lastIndex = openEnd
  let depth = 1
  let m
  while ((m = tagRe.exec(s))) {
    if (m[1] === "/") depth--
    else if (!m[0].endsWith("/>")) depth++
    if (depth === 0) return s.slice(openEnd, m.index)
  }
  return s.slice(openEnd)
}

export function extractElementByTag(html, tagName) {
  const re = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i")
  const m = String(html).match(re)
  return m ? m[1] : ""
}

export function extractMeta(html, property) {
  const s = String(html)
  const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`, "i")
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`, "i")
  const m = s.match(re1) || s.match(re2)
  return m ? decodeEntities(m[1]) : ""
}

export function htmlToParagraphs(html = "", maxChars = 4000) {
  let s = String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<(?:nav|header|footer|aside|form)[\s\S]*?<\/(?:nav|header|footer|aside|form)>/gi, " ")
  const parts = s
    .split(/<\/(?:p|div|li|h[1-6]|tr|blockquote|section)>|<br\s*\/?>/i)
    .map((p) => stripTagsKeepText(p))
    .filter((p) => p.length >= 15)
  let out = parts.join("\n\n") || stripHtml(s)
  return truncateText(out, maxChars)
}

export function parseRssItems(xml, source = {}) {
  return rssParser.parseString(xml).then((feed) => {
    return (feed.items || []).slice(0, MAX_ITEMS_PER_SOURCE).map((it) => {
      const rawContent = it.contentEncoded || it.content || it.contentSnippet || it.summary || ""
      const content = truncateText(stripHtml(String(rawContent)), 4000)
      const url = it.link || it.guid || ""
      const contentImage = String(rawContent).match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] || null
      const image = it.enclosure?.type?.startsWith("image") ? it.enclosure.url
        : it.mediaContent?.$?.url || it.mediaThumbnail?.$?.url || contentImage || null
      return {
        guid: it.guid || url || it.title || "",
        url,
        canonical_url: canonicalizeUrl(url),
        title: cleanTitle(decodeEntities(it.title || "")),
        content,
        rawSummary: stripHtml(String(it.contentSnippet || it.summary || "")).slice(0, 500),
        source_published_at: parseDate(it.isoDate || it.pubDate || it.date) || null,
        author: it.creator || it.dcCreator || it.author || null,
        categories: Array.isArray(it.categories) ? it.categories : [],
        image_url: image,
        fetch_method: "rss",
      }
    }).filter((it) => it.url && it.title)
  })
}

function sameHost(url, base) {
  try {
    return new URL(url).hostname.replace(/^www\./, "") === new URL(base).hostname.replace(/^www\./, "")
  } catch { return false }
}

const NAV_PATHS = new Set([
  "/", "/duyurular", "/haberler", "/duyuru", "/haber", "/iletisim", "/kurumsal", "/kaymakamimiz",
  "/kaymakamlarimiz", "/ilcelerimiz", "/sehrimiz", "/vali-ozgecmis", "/vali-yardimcilari",
  "/valilik-birimleri", "/mudurlerimiz", "/tarihce", "/misyon-vizyon", "/kvkk", "/gizlilik",
  "/robots.txt", "/sitemap.xml", "/rss", "/rss.xml", "/feed", "/feed/", "/search", "/arama",
])

function pathMatchesSource(pathWithQuery, source, parser) {
  if (!pathWithQuery || pathWithQuery === "/") return false
  if (/\.(?:css|js|png|jpe?g|webp|gif|svg|ico|pdf|docx?|xlsx?|zip|mp4|mp3)(?:\?|$)/i.test(pathWithQuery)) return false
  if (source.link_regex) {
    try { return new RegExp(source.link_regex, "i").test(pathWithQuery) } catch { return false }
  }
  if (parser === "govcms") {
    if (NAV_PATHS.has(pathWithQuery)) return false
    if (/^\/[a-z0-9][a-z0-9-]{7,}$/i.test(pathWithQuery)) {
      return !/merkezicerik$/i.test(pathWithQuery)
    }
    return false
  }
  if (parser === "belcms") {
    return /^\/(?:duyurular|haberler|duyuru|haber)\/.+$/i.test(pathWithQuery) && !/\/(?:duyurular|haberler)$/i.test(pathWithQuery)
  }
  if (parser === "belweb") {
    return /-(?:s\d+)?\.html?$/i.test(pathWithQuery) || /^\/(?:duyuru|haber)\/[^/]+$/i.test(pathWithQuery)
  }
  if (parser === "bozok") {
    return /^\/(?:duyuru|haber)\//i.test(pathWithQuery)
  }
  return true
}

function slugToTitle(pathname) {
  try {
    const parts = decodeURIComponent(pathname).split("/").filter(Boolean)
    let last = parts[parts.length - 1] || ""
    last = last.replace(/\.(?:html?|aspx?)$/i, "").replace(/-s\d+$/i, "").replace(/^\d+[-_]?/, "")
    return cleanTitle(last.replace(/[-_]+/g, " "))
  } catch { return "" }
}

export function parseListLinks(html, baseUrl, source = {}, parser = source.parser || "generic") {
  const out = []
  const seen = new Set()
  const structuredGov = parser === "govcms" && /announce-text|news-card-horizontal|announcement-card/.test(html)
  const structuredBelweb = parser === "belweb" && /entry-title/.test(html)
  const anchorRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi
  let m
  while ((m = anchorRe.exec(html))) {
    const attrs = m[1]
    const hrefMatch = attrs.match(/href\s*=\s*["']([^"']+)["']/i)
    if (!hrefMatch) continue
    const href = decodeEntities(hrefMatch[1]).trim()
    if (!href || href.startsWith("#") || /^(?:javascript|mailto|tel):/i.test(href)) continue
    let abs
    try { abs = new URL(href, baseUrl).toString() } catch { continue }
    if (!sameHost(abs, baseUrl)) continue
    const u = new URL(abs)
    const pathWithQuery = u.pathname + (u.search || "")
    if (!pathMatchesSource(pathWithQuery, source, parser)) continue
    if (structuredGov && !/(?:announce-text|news-card-horizontal|announcement-card)/.test(attrs)) continue
    if (structuredBelweb) {
      const before = html.slice(Math.max(0, m.index - 160), m.index)
      if (!/<h[1-5][^>]*class=["'][^"']*entry-title[^"']*["'][^>]*>\s*$/i.test(before)) continue
    }
    const innerP = m[2].match(/<p[^>]*>([\s\S]*?)<\/p>/i)
    let title = (innerP ? stripTagsKeepText(innerP[1]) : stripTagsKeepText(m[2])) || decodeEntities((attrs.match(/title\s*=\s*["']([^"']+)["']/i) || [])[1] || "")
    title = cleanTitle(title)
    title = title.replace(/^\d{1,2}[./]\d{1,2}[./]\d{2,4}\s+/, "").trim()
    title = title.replace(/\s+\d{1,2}[./]\d{1,2}[./]\d{2,4}$/, "").trim()
    title = title.replace(/\s+\d{1,2}\s+(?:Ocak|Şubat|Subat|Mart|Nisan|Mayıs|Mayis|Haziran|Temmuz|Ağustos|Agustos|Eylül|Eylul|Ekim|Kasım|Kasim|Aralık|Aralik)\s+\d{4}$/i, "").trim()
    let titleFromSlug = false
    if (title.length < (source.min_title_length || 8)) { title = slugToTitle(u.pathname); titleFromSlug = true }
    if (title.length < (source.min_title_length || 8)) continue
    if (NAV_PATHS.has(u.pathname.toLowerCase())) continue
    const canonical = canonicalizeUrl(abs)
    if (seen.has(canonical)) continue
    seen.add(canonical)
    const context = html.slice(Math.max(0, m.index - 250), Math.min(html.length, m.index + m[0].length + 350))
    const published_at = extractFirstDate(context)
    out.push({ url: abs, canonical_url: canonical, title, title_from_slug: titleFromSlug, source_published_at: published_at, fetch_method: "html" })
  }
  return out.slice(0, MAX_ITEMS_PER_SOURCE)
}

export function extractDetail(html, url, source = {}) {
  const parser = source.parser || "generic"
  const ogTitle = extractMeta(html, "og:title")
  let h1 = stripTagsKeepText(extractElementByTag(html, "h1"))
  const titleTag = stripTagsKeepText(extractElementByTag(html, "title"))
  const title = cleanTitle(ogTitle || h1 || titleTag)

  let date = parseDate(extractMeta(html, "article:published_time") || extractMeta(html, "og:published_time"))
  if (!date) {
    const timeEl = String(html).match(/<time\b([^>]*)>([\s\S]*?)<\/time>/i)
    if (timeEl) {
      date = parseDate(stripTagsKeepText(timeEl[2]))
      if (!date) {
        const dt = timeEl[1].match(/datetime=["']([^"']+)["']/i)
        if (dt) date = parseDate(dt[1])
      }
    }
    if (!date) {
      const timeMatch = String(html).match(/<time\b[^>]*datetime=["']([^"']+)["']/i)
      if (timeMatch) date = parseDate(timeMatch[1])
    }
  }
  if (!date) {
    const dateSelectors = ["card-date", "dateandtag", "contentable_date", "itemDateCreated", "update-date", "entry-date", "date", "contentable_text"]
    for (const cls of dateSelectors) {
      const block = extractElementByClass(html, cls)
      if (block) {
        const d = extractFirstDate(stripTagsKeepText(block))
        if (d) { date = d; break }
      }
    }
  }
  if (!date) date = extractFirstDate(stripTagsKeepText(html).slice(0, 8000))

  let contentHtml = ""
  if (parser === "govcms") {
    contentHtml = extractElementByClass(html, "icerik") || extractElementByClass(html, "detail-content-container")
  } else if (parser === "belcms") {
    contentHtml = extractElementByClass(html, "page-content__description") || extractElementByClass(html, "main_contentable_contentbox") || extractElementByClass(html, "contentable_menu_contentbox")
  } else if (parser === "belweb") {
    contentHtml = extractElementByTag(html, "article") || extractElementByClass(html, "entry-body")
  } else if (parser === "saglik") {
    contentHtml = extractElementByClass(html, "page-content-body") || extractElementByClass(html, "pages-content-inner")
  } else if (parser === "cedas") {
    contentHtml = extractElementByClass(html, "chBody") || extractElementByTag(html, "article")
  } else if (parser === "resmigazete") {
    contentHtml = extractElementByTag(html, "main") || extractElementByTag(html, "article")
  } else {
    contentHtml = extractElementByTag(html, "article") || extractElementByTag(html, "main") || extractElementByClass(html, "content") || extractElementByClass(html, "icerik") || extractElementByClass(html, "page-content") || extractElementByClass(html, "itemBody")
  }
  if (!contentHtml) {
    contentHtml = String(html)
      .replace(/<(?:nav|header|footer|aside|form)[\s\S]*?<\/(?:nav|header|footer|aside|form)>/gi, " ")
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ")
  }
  let content = htmlToParagraphs(contentHtml, 4000)
  if (content.length < 40) {
    // Last resort: pick the longest text block from <p> tags
    const ps = [...String(html).matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((x) => stripTagsKeepText(x[1]))
      .filter((x) => x.length >= 40)
    if (ps.length) content = truncateText(ps.slice(0, 10).join("\n\n"), 4000)
  }

  const badImage = (u) => !u || /(?:ataturk|logo|loading|favicon|placeholder|sprite|icon[_-]|\/icon\.|header_menu|cimer|warning_bar|ie8-panel)/i.test(String(u)) || /\.svg(?:\?|$)/i.test(String(u))
  const contentImgMatch = String(contentHtml || "").match(/<img[^>]+src=["']([^"']+)["']/i)
  let imageUrl = contentImgMatch?.[1] || null
  if (badImage(imageUrl)) imageUrl = null
  if (!imageUrl) {
    const candidate = extractMeta(html, "og:image") || extractMeta(html, "twitter:image") || (String(html).match(/<img[^>]+src=["']([^"']+)["']/i) || [])[1] || null
    if (!badImage(candidate)) imageUrl = candidate
  }
  if (imageUrl && imageUrl.startsWith("//")) imageUrl = "https:" + imageUrl
  else if (imageUrl && imageUrl.startsWith("/")) { try { imageUrl = new URL(imageUrl, url).toString() } catch {} }
  const author = extractMeta(html, "article:author") || extractMeta(html, "author") || null
  return { title, content, source_published_at: date, image_url: imageUrl, author, url }
}

export async function fetchSourceItems(source, { cache = {}, fetchOptions = {}, knownUrls = new Set(), maxItems = MAX_ITEMS_PER_SOURCE } = {}) {
  const items = []
  const errors = []
  const newCache = { ...cache }
  const urls = (source.fetch_method === "rss" ? [source.feed_url] : (source.list_urls || [])).filter(Boolean)
  if (!urls.length) throw new Error("Kaynak için taranacak URL yok")
  const perUrlLimit = urls.length > 1 ? Math.ceil(maxItems / urls.length) : maxItems

  for (const url of urls) {
    const cached = cache[url] || {}
    let res
    try {
      res = await fetchWithRetry(url, { etag: cached.etag, lastModified: cached.last_modified, ...fetchOptions })
    } catch (e) {
      errors.push({ url, message: e?.message || "fetch_error" })
      continue
    }
    newCache[url] = { etag: res.etag || cached.etag || null, last_modified: res.lastModified || cached.last_modified || null, checked_at: new Date().toISOString() }
    if (res.notModified) continue
    if (source.fetch_method === "rss") {
      const parsed = await parseRssItems(res.body, source)
      for (const it of parsed.slice(0, maxItems)) {
        if (source.publish_mode !== "link_only" && (it.content || "").length < 80 && it.url && !knownUrls.has(it.canonical_url)) {
          try {
            const detailRes = await fetchWithRetry(it.url, fetchOptions)
            const detail = extractDetail(detailRes.body, it.url, source)
            it.content = detail.content || it.content
            it.source_published_at = it.source_published_at || detail.source_published_at
            it.title = cleanTitle(detail.title || it.title) || it.title
            it.author = it.author || detail.author
          } catch {}
        }
        items.push({ ...it, source_url: url })
      }
    } else {
      const links = parseListLinks(res.body, res.url || url, source, source.parser || "generic").slice(0, perUrlLimit)
      for (const link of links) {
        if (knownUrls.has(link.canonical_url)) {
          items.push({ ...link, content: "", rawSummary: "", guid: link.canonical_url, source_url: url, already_processed: true })
          continue
        }
        if (source.publish_mode === "link_only" && process.env.ALLOW_SOURCE_IMAGES !== "true") {
          items.push({ ...link, content: "", rawSummary: "", guid: link.canonical_url, source_url: url })
        } else if (source.publish_mode === "link_only" && process.env.ALLOW_SOURCE_IMAGES === "true") {
          try {
            const detailRes = await fetchWithRetry(link.url, fetchOptions)
            const detail = extractDetail(detailRes.body, link.url, source)
            items.push({
              ...link, guid: link.canonical_url, content: "", rawSummary: "",
              source_published_at: detail.source_published_at || link.source_published_at,
              image_url: detail.image_url, author: detail.author || null, source_url: url,
            })
          } catch (e) {
            items.push({ ...link, content: "", rawSummary: "", guid: link.canonical_url, source_url: url, fetch_error: e.message })
          }
        } else {
          try {
            const detailRes = await fetchWithRetry(link.url, fetchOptions)
            const detail = extractDetail(detailRes.body, link.url, source)
            items.push({
              ...link,
              guid: link.canonical_url,
              title: link.title_from_slug ? (detail.title || link.title) : (link.title || detail.title),
              content: detail.content || "",
              rawSummary: "",
              source_published_at: detail.source_published_at || link.source_published_at,
              image_url: detail.image_url,
              author: detail.author || null,
              source_url: url,
            })
          } catch (e) {
            items.push({ ...link, guid: link.canonical_url, content: "", rawSummary: "", source_published_at: link.source_published_at, source_url: url, fetch_error: e.message })
          }
        }
      }
    }
  }

  if (items.length === 0 && errors.length === urls.length) throw new Error(errors[0]?.message || "fetch_error")
  const seen = new Set()
  return {
    items: items.filter((it) => {
      const key = it.canonical_url || it.url
      if (!key || seen.has(key)) return false
      seen.add(key)
      return true
    }).slice(0, maxItems),
    cache: newCache,
    errors,
  }
}
