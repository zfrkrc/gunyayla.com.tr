import { CATEGORIES, DISTRICTS, CATEGORY_BY_SLUG, DISTRICT_BY_SLUG, META_TAG_SLUGS, OFFICIAL_SOURCE_TYPES } from "@/lib/newsConstants"
import { loadNewsMetaStore, loadSources } from "@/lib/pipelineStore"

const GHOST_URL = process.env.GHOST_URL || "http://ghost:2368"
const GHOST_KEY = process.env.GHOST_CONTENT_API_KEY
const GHOST_ADMIN_VERSION = process.env.GHOST_ADMIN_VERSION || "v5.130"
const MAX_NOTE_LENGTH = 2000

const ghostFetch = (path: string) => {
  const separator = path.includes("?") ? "&" : "?"
  return fetch(`${GHOST_URL}/ghost/api/content${path}${separator}key=${GHOST_KEY}`, {
    next: { revalidate: 60 },
  })
}

const DOMAIN = process.env.SITE_DOMAIN || "gunyayla.com.tr"
const escapedDomain = DOMAIN.replace(/[.*+?^=!:${}()|\[\]\/\\]/g, "\\$&")

// Ghost HTML icindeki http://domain → https://domain (mixed content onlemi)
function fixHttps(html?: string) {
  if (!html) return html
  return html.replace(new RegExp("http://" + escapedDomain, "gi"), "https://" + DOMAIN)
}

function hostOf(url?: string | null) {
  if (!url) return ""
  try { return new URL(url).hostname.replace(/^www\./, "").toLowerCase() } catch { return "" }
}

function parseSourceFromHtml(html?: string) {
  if (!html) return { source_url: null as string | null, source_name: null as string | null, source_published_at: null as string | null }
  const m = html.match(/📰\s*Kaynak:\s*<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i)
  const source_url = m ? m[1] : null
  const source_name = m ? m[2].replace(/<[^>]+>/g, "").trim() : null
  const dm = html.match(/Kaynak tarihi:\s*(\d{1,2}[./]\d{1,2}[./]\d{4})/i)
  let source_published_at: string | null = null
  if (dm) {
    const parts = dm[1].split(/[./]/)
    if (parts.length === 3) source_published_at = new Date(Date.UTC(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]), 12)).toISOString()
  }
  return { source_url, source_name, source_published_at }
}

function enrichPost(post: any) {
  if (!post) return post
  let meta: any = {}
  try {
    const store = loadNewsMetaStore()
    meta = (post.id && store.posts[post.id]) || (post.slug && store.posts[store.bySlug[post.slug]]) || {}
  } catch {}
  let registry: any[] = []
  try { registry = loadSources() } catch {}

  const tags: { name: string; slug: string }[] = post.tags || []
  const tagSlugs = tags.map((t) => t.slug)
  const html = String(post.html || "")
  const parsed = parseSourceFromHtml(html)
  const sourceUrl = meta.source_url || parsed.source_url || null
  const sourceHost = hostOf(sourceUrl)
  const registrySource = registry.find((s) => (sourceHost && hostOf(s.source_url) === sourceHost) || (meta.source_id && s.id === meta.source_id))
  const sourceName = meta.source_name || parsed.source_name || registrySource?.name || null

  const isOfficial = meta.is_official !== undefined
    ? !!meta.is_official
    : tagSlugs.includes("resmi-kaynak") || !!(registrySource && registrySource.trust_level === "high" && OFFICIAL_SOURCE_TYPES.has(registrySource.source_type))

  const districtTag = tags.find((t) => DISTRICT_BY_SLUG[t.slug])
  const categoryTag = tags.find((t) => CATEGORY_BY_SLUG[t.slug])
  const firstContentTag = tags.find((t) => !META_TAG_SLUGS.has(t.slug))
  const districtSlug = meta.district || districtTag?.slug || "merkez"
  const categorySlug = meta.category || categoryTag?.slug || (firstContentTag && CATEGORY_BY_SLUG[firstContentTag.slug] ? firstContentTag.slug : "gundem")
  const isLinkOnly = meta.is_link_only !== undefined
    ? !!meta.is_link_only
    : tagSlugs.includes("link-only") || (/Bu içerik .+ kaynağında yayımlanmıştır/.test(html) && !post.excerpt)

  post.source_id = meta.source_id || registrySource?.id || null
  post.source_url = sourceUrl
  post.source_name = sourceName
  post.is_official = isOfficial
  post.is_link_only = isLinkOnly
  post.source_published_at = meta.source_published_at || parsed.source_published_at || null
  post.first_published_at = meta.first_published_at || post.published_at || null
  post.updated_at = post.updated_at || meta.updated_at || post.published_at || null
  post.summary = meta.summary || post.excerpt || ""
  post.district = districtSlug
  post.district_name = DISTRICT_BY_SLUG[districtSlug]?.name || (DISTRICTS.find((d) => d.slug === districtSlug)?.name) || districtTag?.name || "Merkez"
  post.category = categorySlug
  post.category_name = CATEGORY_BY_SLUG[categorySlug]?.name || categoryTag?.name || (CATEGORIES.find((c) => c.slug === categorySlug)?.name) || "Yozgat Gündem"
  post.related_sources = meta.related_sources || []
  const autoPost = tagSlugs.includes("otomatik")
  let imageLicense = meta.image_license || (autoPost ? "unverified-archive" : "site-owned")
  if (imageLicense === "unverified-archive" && post.feature_image) {
    const imageHost = hostOf(post.feature_image)
    const ownHosts = new Set([hostOf("https://" + DOMAIN), hostOf("https://" + (process.env.MINIO_PUBLIC_URL || "https://" + DOMAIN + "/uploads"))])
    if (!post.feature_image.startsWith("/") && !ownHosts.has(imageHost)) {
      post.feature_image = null
      post.image_blocked_unverified = true
    }
  }
  post.image_license = imageLicense
  post.review_status = meta.review_status || (isLinkOnly ? "auto-link-only" : "published")
  post.publish_mode = meta.publish_mode || (isLinkOnly ? "link_only" : "factual_summary")
  post.trust_level = meta.trust_level || registrySource?.trust_level || null
  return post
}

function fixPost(post: any) {
  if (!post) return post
  if (post.html) {
    post.html = fixHttps(post.html)
    // Ghost internal container URL'lerini public URL'e çevir
    post.html = post.html.replace(/http:\/\/(?:ghost|localhost):\d+\//g, "https://" + DOMAIN + "/")
  }
  if (post.feature_image) {
    post.feature_image = post.feature_image.replace(/^http:\/\/(?:ghost|localhost):\d+\//, "https://" + DOMAIN + "/")
  }
  return enrichPost(post)
}

// --- Tum haberler ---
export async function getPosts(page = 1, limit = 12) {
  const res = await ghostFetch(
    `/posts/?limit=${limit}&page=${page}&include=tags,authors&fields=id,title,slug,excerpt,feature_image,published_at,updated_at,reading_time`
  )
  if (!res.ok) return { posts: [], meta: null }
  const data = await res.json()
  return { posts: (data.posts ?? []).map(fixPost), meta: data.meta }
}

// --- Tek haber (slug ile) ---
export async function getPost(slug: string) {
  const res = await ghostFetch(
    `/posts/slug/${slug}/?include=tags,authors`
  )
  if (!res.ok) return null
  const data = await res.json()
  const post = data.posts?.[0] ?? null
  return fixPost(post)
}

// --- Kategoriye gore haberler ---
export async function getPostsByTag(tag: string, limit = 12) {
  const res = await ghostFetch(
    `/posts/?filter=tag:${tag}&limit=${limit}&include=tags,authors&fields=id,title,slug,excerpt,feature_image,published_at,updated_at,reading_time`
  )
  if (!res.ok) return []
  const data = await res.json()
  return (data.posts ?? []).map(fixPost)
}

// --- Kategoriye gore haberler (sayfali) ---
export async function getPostsByTagPaginated(tag: string, page = 1, limit = 12) {
  const res = await ghostFetch(
    `/posts/?filter=tag:${tag}&page=${page}&limit=${limit}&include=tags,authors&fields=id,title,slug,excerpt,feature_image,published_at,updated_at,reading_time`
  )
  if (!res.ok) return { posts: [], meta: null }
  const data = await res.json()
  return { posts: (data.posts ?? []).map(fixPost), meta: data.meta }
}

// --- Tum etiketler ---
export async function getTags() {
  const res = await ghostFetch(`/tags/?limit=100&include=`)
  if (!res.ok) return []
  const data = await res.json()
  return data.tags ?? []
}

// --- Arama (baslikta gecen kelime) ---
export async function searchPosts(query: string, limit = 20) {
  const q = query.trim()
  if (!q) return []
  const filter = `title:~'${q.replace(/'/g, "")}'`
  const res = await ghostFetch(
    `/posts/?filter=${encodeURIComponent(filter)}&limit=${limit}&include=tags,authors&fields=id,title,slug,excerpt,feature_image,published_at,updated_at,reading_time`
  )
  if (!res.ok) return []
  const data = await res.json()
  return (data.posts ?? []).map(fixPost)
}

// --- Site ayarlari (baslik, logo, aciklama) ---
export async function getSiteSettings() {
  try {
    const res = await ghostFetch("/settings/")
    if (!res.ok) return null
    const data = await res.json()
    return data.settings ?? null
  } catch {
    return null
  }
}

// --- Sayfalar ---
export async function getPage(slug: string) {
  const res = await ghostFetch(`/pages/slug/${slug}/`)
  if (!res.ok) return null
  const data = await res.json()
  return data.pages?.[0] ?? null
}

// --- İlçe / kategori sayfaları ---
export async function getPostsByDistrict(districtSlug: string, page = 1, limit = 20) {
  return getPostsByTagPaginated(districtSlug, page, limit)
}

export async function getPostsByCategory(categorySlug: string, page = 1, limit = 20) {
  return getPostsByTagPaginated(categorySlug, page, limit)
}

// --- Ghost Admin API JWT token ---
export async function ghostAdminToken() {
  const key = process.env.GHOST_ADMIN_API_KEY
  if (!key) return null

  const [id, secret] = key.split(":")
  const iat = Math.floor(Date.now() / 1000)
  const b64 = (o: any) => Buffer.from(JSON.stringify(o)).toString("base64url")
  const header = b64({ alg: "HS256", kid: id, typ: "JWT" })
  const payload = b64({ iat, exp: iat + 300, aud: "/admin/" })

  const { createHmac } = await import("crypto")
  const sig = createHmac("sha256", Buffer.from(secret, "hex"))
    .update(`${header}.${payload}`)
    .digest("base64url")

  return `${header}.${payload}.${sig}`
}

export async function ghostAdminFetch(path: string, options: RequestInit = {}) {
  const token = await ghostAdminToken()
  if (!token) return null
  const url = process.env.GHOST_URL || "http://ghost:2368"
  return fetch(`${url}/ghost/api/admin${path}`, {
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

function truncateNote(note: string) {
  if (note.length <= MAX_NOTE_LENGTH) return note
  // En eski satırları at, en yenileri koru
  const lines = note.split("\n")
  while (lines.join("\n").length > MAX_NOTE_LENGTH && lines.length > 1) {
    lines.shift()
  }
  return lines.join("\n")
}

// --- Ghost Admin API: member bul (email ile) ---
async function findGhostMember(email: string): Promise<{ id: string; note: string | null } | null> {
  const res = await ghostAdminFetch(`/members/?filter=email:${encodeURIComponent(email)}`)
  if (!res || !res.ok) return null
  const data = await res.json()
  if (!data.members?.[0]) return null
  return { id: data.members[0].id, note: data.members[0].note ?? null }
}

// --- Ghost Admin API: member guncelle ---
async function updateGhostMember(id: string, note: string) {
  const res = await ghostAdminFetch(`/members/${id}/`, {
    method: "PUT",
    body: JSON.stringify({ members: [{ id, note }] }),
  })
  if (!res || !res.ok) {
    const text = res ? await res.text() : "no response"
    console.error("Ghost member update failed:", res?.status, text)
  }
}

function formatDate() {
  const d = new Date()
  const pad = (n: number) => n.toString().padStart(2, "0")
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// --- Ghost Admin API: member olustur veya nota ekleme yap ---
export async function syncGhostMember(email: string, name: string, prefix: string) {
  const now = formatDate()
  const line = `${prefix} ${now}`

  const existing = await findGhostMember(email)
  if (existing) {
    const newNote = truncateNote(existing.note ? existing.note + "\n" + line : line)
    await updateGhostMember(existing.id, newNote)
    return
  }
  // Yeni member olustur
  const res = await ghostAdminFetch("/members/", {
    method: "POST",
    body: JSON.stringify({ members: [{ email, name, note: line }] }),
  })
  if (!res || !res.ok) {
    const text = res ? await res.text() : "no response"
    console.error("Ghost member create failed:", res?.status, text)
  }
}
