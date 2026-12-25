import { createHmac } from "crypto"
import mysql from "mysql2/promise"
import { CATEGORY_NAMES, DISTRICT_BY_SLUG } from "./constants.js"

const GHOST_ADMIN_VERSION = process.env.GHOST_ADMIN_VERSION || "v5.130"

export function ghostToken(key, now = Math.floor(Date.now() / 1000)) {
  const [id, secret] = String(key || "").split(":")
  if (!id || !secret) throw new Error("Geçersiz Ghost Admin API anahtarı")
  const iat = now
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url")
  const header = b64({ alg: "HS256", kid: id, typ: "JWT" })
  const payload = b64({ iat, exp: iat + 300, aud: "/admin/" })
  const sig = createHmac("sha256", Buffer.from(secret, "hex"))
    .update(`${header}.${payload}`)
    .digest("base64url")
  return `${header}.${payload}.${sig}`
}

export function buildMobiledoc({ paragraphs = [], sourceName, sourceUrl, sourcePublishedAt, author, isLinkOnly = false, isOfficial = false }) {
  const cards = []
  const markups = []
  const sections = []

  const addParagraph = (text) => {
    const clean = String(text || "").replace(/\s+/g, " ").trim()
    if (!clean) return
    sections.push([1, "p", [[0, [], 0, clean]]])
  }
  const addLinkParagraph = (link) => {
    markups.push(["a", ["href", link.url, "target", "_blank", "rel", "noopener noreferrer"]])
    const markupIndex = markups.length - 1
    sections.push([1, "p", [
      [0, [], 0, link.prefix || "📰 Kaynak: "],
      [0, [markupIndex], link.text.length, link.text],
      ...(link.suffix ? [[0, [], 0, link.suffix]] : []),
    ]])
  }

  if (isLinkOnly) {
    addParagraph(`Bu içerik ${sourceName} kaynağında yayımlanmıştır. Ayrıntılar ve tam metin için orijinal kaynağı ziyaret edin.`)
  }
  for (const p of paragraphs) addParagraph(p)
  if (sourceUrl) {
    const suffix = [sourcePublishedAt ? ` (Kaynak tarihi: ${new Date(sourcePublishedAt).toLocaleDateString("tr-TR")})` : "", author ? ` — ${author}` : "", isOfficial ? " · Resmî kaynak" : ""].join("")
    addLinkParagraph({ url: sourceUrl, text: sourceName || "Orijinal haber", prefix: "📰 Kaynak: ", suffix })
  }
  if (!sections.length) sections.push([1, "p", [[0, [], 0, "İçerik bulunamadı."]]])
  return JSON.stringify({ version: "0.3.1", atoms: [], cards, markups, sections })
}

export function buildPostTags({ category, district, isOfficial, isLinkOnly, reviewStatus }) {
  const tags = []
  if (category && CATEGORY_NAMES[category]) tags.push({ name: CATEGORY_NAMES[category], slug: category })
  else if (category) tags.push({ name: category, slug: category })
  if (district && DISTRICT_BY_SLUG[district]) tags.push({ name: DISTRICT_BY_SLUG[district].name, slug: district })
  tags.push({ name: "Otomatik", slug: "otomatik" })
  if (isOfficial) tags.push({ name: "Resmî Kaynak", slug: "resmi-kaynak" })
  if (isLinkOnly) tags.push({ name: "Link Only", slug: "link-only" })
  if (reviewStatus === "manual-approved") tags.push({ name: "Manuel Onay", slug: "manuel-onay" })
  return tags
}

export function createGhostClient({ ghostUrl = process.env.GHOST_URL || "http://ghost:2368", adminKey = process.env.GHOST_ADMIN_API_KEY, fetchImpl = fetch, mysqlEnv = process.env } = {}) {
  let pool = null
  const getPool = () => {
    if (!mysqlEnv.MYSQL_HOST) return null
    if (!pool) {
      pool = mysql.createPool({
        host: mysqlEnv.MYSQL_HOST,
        port: Number(mysqlEnv.MYSQL_PORT || 3306),
        user: mysqlEnv.MYSQL_USER,
        password: mysqlEnv.MYSQL_PASSWORD,
        database: mysqlEnv.MYSQL_DATABASE || mysqlEnv.MYSQL_DB,
        waitForConnections: true,
        connectionLimit: 2,
      })
    }
    return pool
  }

  const ghostFetch = async (path, options = {}) => {
    const token = ghostToken(adminKey)
    return fetchImpl(`${ghostUrl}/ghost/api/admin${path}`, {
      ...options,
      headers: {
        Authorization: `Ghost ${token}`,
        "Accept-Version": GHOST_ADMIN_VERSION,
        "Content-Type": "application/json",
        "X-Forwarded-Proto": "https",
        ...options.headers,
      },
    })
  }

  const saveSourceUrl = async (postId, sourceUrl) => {
    const p = getPool()
    if (!p || !postId || !sourceUrl) return
    try {
      await p.execute("UPDATE posts SET source_url = ? WHERE id = ?", [sourceUrl, postId])
    } catch (e) {
      console.error(`  ⚠️ source_url yazılamadı: ${e.message}`)
    }
  }

  const findPostBySlug = async (slug) => {
    const res = await ghostFetch(`/posts/slug/${slug}/`)
    if (!res || !res.ok) return null
    const data = await res.json()
    return data.posts?.[0] || null
  }

  const fetchPost = async (postId) => {
    const res = await ghostFetch(`/posts/${postId}/?fields=id,title,updated_at,published_at`)
    if (!res || !res.ok) return null
    const data = await res.json()
    return data.posts?.[0] || null
  }

  const createPost = async ({ title, slug, paragraphs, sourceName, sourceUrl, sourcePublishedAt, author, isOfficial, isLinkOnly, category, district, imageUrl, excerpt, publishedAt, metaDescription }) => {
    const mobiledoc = buildMobiledoc({ paragraphs, sourceName, sourceUrl, sourcePublishedAt, author, isOfficial, isLinkOnly })
    const tags = buildPostTags({ category, district, isOfficial, isLinkOnly })
    const body = {
      posts: [{
        title,
        slug,
        mobiledoc,
        status: "published",
        visibility: "public",
        tags,
        custom_excerpt: excerpt || undefined,
        meta_description: metaDescription || excerpt || undefined,
        feature_image: imageUrl || undefined,
        published_at: publishedAt || new Date().toISOString(),
        ...(process.env.NEWSLETTER_ID ? { newsletter_id: process.env.NEWSLETTER_ID, email_recipient_filter: "all" } : {}),
      }],
    }
    const res = await ghostFetch("/posts/", { method: "POST", body: JSON.stringify(body) })
    if (!res || !res.ok) {
      const text = res ? await res.text() : "no response"
      throw new Error(`Ghost post oluşturma hatası: ${res?.status || 0} ${text.slice(0, 300)}`)
    }
    const data = await res.json()
    const post = data.posts?.[0]
    if (post?.id) await saveSourceUrl(post.id, sourceUrl)
    return post || null
  }

  const updatePost = async (postId, { title, paragraphs, sourceName, sourceUrl, sourcePublishedAt, author, isOfficial, isLinkOnly, category, district, imageUrl, excerpt, metaDescription }) => {
    const current = await fetchPost(postId)
    if (!current) throw new Error("Güncellenecek Ghost post bulunamadı")
    const mobiledoc = buildMobiledoc({ paragraphs, sourceName, sourceUrl, sourcePublishedAt, author, isOfficial, isLinkOnly })
    const tags = buildPostTags({ category, district, isOfficial, isLinkOnly })
    const patch = {
      id: postId,
      title,
      mobiledoc,
      tags,
      custom_excerpt: excerpt || undefined,
      meta_description: metaDescription || excerpt || undefined,
      updated_at: current.updated_at,
    }
    if (imageUrl) patch.feature_image = imageUrl
    const res = await ghostFetch(`/posts/${postId}/`, { method: "PUT", body: JSON.stringify({ posts: [patch] }) })
    if (!res || !res.ok) {
      const text = res ? await res.text() : "no response"
      throw new Error(`Ghost post güncelleme hatası: ${res?.status || 0} ${text.slice(0, 300)}`)
    }
    const data = await res.json()
    await saveSourceUrl(postId, sourceUrl)
    return data.posts?.[0] || current
  }

  return { ghostFetch, findPostBySlug, fetchPost, createPost, updatePost, saveSourceUrl, close: async () => { if (pool) await pool.end() } }
}
