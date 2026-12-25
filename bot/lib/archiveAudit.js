import { detectSensitive } from "./text.js"

export function assessPostRisk(post = {}, { ownHosts = new Set(["gunyayla.com.tr"]) } = {}) {
  const tags = (post.tags || []).map((t) => (typeof t === "string" ? t : t.slug || t.name || ""))
  const html = String(post.html || post.mobiledoc || "")
  const text = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
  const sourceMatch = html.match(/📰\s*Kaynak:\s*<a[^>]+href=["']([^"']+)["']/i)
  const sourceUrl = post.source_url || (sourceMatch ? sourceMatch[1] : null)
  const automated = tags.includes("otomatik")
  const flags = []

  if (automated && !sourceUrl) flags.push("automated_no_source_attribution")
  if (post.feature_image) {
    let host = ""
    try { host = new URL(post.feature_image).hostname.replace(/^www\./, "").toLowerCase() } catch {}
    if (host && !ownHosts.has(host) && !automated) flags.push("external_image_manual_post")
    if (host && !ownHosts.has(host) && automated) flags.push("unverified_external_image")
  }
  if (automated && text.length > 900) flags.push("possible_fulltext_copy")
  if (automated && /Haber Merkezi|Kaynak:/i.test(text) && text.length > 1200) flags.push("long_source_excerpt")
  const sensitive = detectSensitive(`${post.title || ""} ${text.slice(0, 1000)}`)
  if (sensitive.length > 0) flags.push("sensitive_content")
  if (!post.published_at) flags.push("missing_published_date")
  if (post.updated_at && post.published_at && Date.parse(post.updated_at) < Date.parse(post.published_at)) flags.push("invalid_update_date")

  const high = flags.some((f) => ["possible_fulltext_copy", "long_source_excerpt", "unverified_external_image", "automated_no_source_attribution", "sensitive_content"].includes(f))
  const medium = flags.length > 0
  return {
    risk_level: high ? "high" : medium ? "medium" : "low",
    flags,
    automated,
    source_url: sourceUrl,
    text_length: text.length,
  }
}
