import { detectAgencyOrExclusive, detectSensitive, isYozgatRelated } from "./text.js"

export const SOURCE_TYPES = [
  "official_government", "municipality", "university", "public_service",
  "local_press", "news_agency", "other",
]

export const PUBLISH_MODES = ["link_only", "factual_summary", "licensed_fulltext", "manual_review", "blocked"]

export const IMAGE_PERMISSIONS = ["none", "permitted", "unknown"]

export function normalizeSource(raw = {}) {
  const url = raw.source_url || raw.url || raw.feed_url || ""
  let host = ""
  try { host = new URL(url).hostname.replace(/^www\./, "") } catch {}
  const id = raw.id || host.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "source"
  let publishMode = PUBLISH_MODES.includes(raw.publish_mode) ? raw.publish_mode : null
  if (!publishMode) publishMode = raw.source_type === "local_press" ? "link_only" : "link_only"
  if (raw.source_type === "local_press" && !["link_only", "manual_review", "blocked"].includes(publishMode)) {
    publishMode = "link_only"
  }
  return {
    id,
    name: raw.name || raw.source_name || host || id,
    source_url: raw.source_url || raw.url || "",
    feed_url: raw.feed_url || null,
    list_urls: Array.isArray(raw.list_urls) ? raw.list_urls : (raw.list_url ? [raw.list_url] : []),
    source_type: SOURCE_TYPES.includes(raw.source_type) ? raw.source_type : "other",
    district: raw.district ?? null,
    category: raw.category || "gundem",
    trust_level: ["high", "medium", "low"].includes(raw.trust_level) ? raw.trust_level : "low",
    fetch_method: raw.fetch_method || "rss",
    parser: raw.parser || null,
    fetch_interval: Math.max(15, Number(raw.fetch_interval) || 60),
    copyright_policy_url: raw.copyright_policy_url ?? null,
    permission_status: raw.permission_status || "unknown",
    image_permission: IMAGE_PERMISSIONS.includes(raw.image_permission) ? raw.image_permission : "none",
    publish_mode: publishMode,
    scope: raw.scope === "national" ? "national" : "local",
    enabled: raw.enabled !== false,
    last_success: raw.last_success ?? null,
    last_error: raw.last_error ?? null,
    robots_status: raw.robots_status || "unknown",
    verification: raw.verification || null,
    link_regex: raw.link_regex || null,
    min_title_length: Number(raw.min_title_length) || 8,
    notes: raw.notes || raw.note || null,
  }
}

export function validateSourceConfig(source) {
  const errors = []
  if (!source.id) errors.push("id gerekli")
  if (!source.name) errors.push("name gerekli")
  if (!source.source_url?.startsWith("http")) errors.push("source_url http(s) olmalı")
  if (!SOURCE_TYPES.includes(source.source_type)) errors.push("geçersiz source_type")
  if (!PUBLISH_MODES.includes(source.publish_mode)) errors.push("geçersiz publish_mode")
  if (!IMAGE_PERMISSIONS.includes(source.image_permission)) errors.push("geçersiz image_permission")
  if (!["high", "medium", "low"].includes(source.trust_level)) errors.push("geçersiz trust_level")
  if (source.fetch_method === "rss" && !source.feed_url) errors.push("rss için feed_url gerekli")
  if (source.fetch_method === "html" && !source.list_urls.length) errors.push("html için list_urls gerekli")
  if (source.fetch_interval < 15) errors.push("fetch_interval en az 15 dakika olmalı")
  return errors
}

export function isUrlBlocked(url, blocklist = []) {
  if (!url) return false
  const target = String(url).replace(/\/+$/, "")
  return blocklist.some((b) => {
    const blocked = String(b.canonical_url || b.url || "").replace(/\/+$/, "")
    return blocked && (target === blocked || target.startsWith(blocked + "?"))
  })
}

/**
 * Telif kapısı (fail-closed).
 * Kaynak göstermek tek başına yayın izni değildir.
 * Varsayılan: tam metin kapalı, görsel yayını kapalı, yerel basın link-only.
 */
export function copyrightGate({ source, item, blocklist = [], fulltextEnabled = false, allowSourceImages = process.env.ALLOW_SOURCE_IMAGES === "true", now = new Date() }) {
  const src = normalizeSource(source)
  const reasons = []

  if (!src.enabled) return { action: "skip", reason: "source_disabled", reasons: ["source_disabled"] }
  if (isUrlBlocked(item?.canonical_url || item?.url, blocklist) || isUrlBlocked(item?.url, blocklist)) {
    return { action: "skip", reason: "removal_blocklist", reasons: ["removal_blocklist"] }
  }
  if (!item?.url || !item?.title) return { action: "skip", reason: "invalid_item", reasons: ["invalid_item"] }
  if (src.publish_mode === "blocked") return { action: "skip", reason: "source_publish_blocked", reasons: ["source_publish_blocked"] }
  if (src.publish_mode === "manual_review") {
    return { action: "manual_review", mode: "manual_review", reason: "source_requires_manual_review", summaryAllowed: false, imageAllowed: false, reasons: ["source_requires_manual_review"] }
  }

  const combinedText = `${item.title || ""}\n${item.content || ""}\n${item.rawSummary || ""}`
  if (src.scope === "national" && !isYozgatRelated(combinedText)) {
    return { action: "skip", reason: "not_yozgat_related", reasons: ["not_yozgat_related"] }
  }

  const sensitive = detectSensitive(`${item.title || ""}\n${item.content || ""}`)
  if (sensitive.length > 0) {
    return { action: "manual_review", mode: "manual_review", reason: "sensitive_content", reasons: ["sensitive_content", ...sensitive.map((s) => `keyword:${s}`)], summaryAllowed: false, imageAllowed: false }
  }

  let mode = src.publish_mode
  if (mode === "licensed_fulltext") {
    const licensed = fulltextEnabled && src.permission_status === "permitted" && src.fulltext_permission === true
    if (!licensed) {
      mode = "factual_summary"
      reasons.push("fulltext_not_permitted_downgraded")
    }
  }

  if (src.source_type === "local_press" && mode !== "link_only") {
    mode = "link_only"
    reasons.push("local_press_link_only_default")
  }

  if (mode === "factual_summary") {
    if (detectAgencyOrExclusive(combinedText)) {
      return { action: "publish", mode: "link_only", reason: "agency_or_exclusive_link_only", summaryAllowed: false, imageAllowed: allowSourceImages, reasons: [...reasons, "agency_or_exclusive_link_only", allowSourceImages ? "image_source_thumb" : "image_blocked"] }
    }
    const imageAllowed = src.image_permission === "permitted" || allowSourceImages
    return { action: "publish", mode: "factual_summary", reason: "factual_summary_allowed", summaryAllowed: true, imageAllowed, reasons: [...reasons, "factual_summary_allowed", imageAllowed ? "image_permitted" : "image_blocked"] }
  }

  // link_only
  return { action: "publish", mode: "link_only", reason: "link_only", summaryAllowed: false, imageAllowed: allowSourceImages, reasons: [...reasons, "link_only", allowSourceImages ? "image_source_thumb" : "image_blocked"] }
}

export function imageAllowedForSource(source) {
  const src = normalizeSource(source)
  return src.image_permission === "permitted" && src.publish_mode !== "link_only" && src.publish_mode !== "blocked"
}
