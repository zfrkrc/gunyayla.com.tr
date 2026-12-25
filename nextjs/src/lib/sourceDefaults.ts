import rawDefaults from "@/data/defaultSources.json"

export type SourceConfig = {
  id: string
  name: string
  source_url: string
  feed_url: string | null
  list_urls: string[]
  source_type: string
  district: string | null
  category: string
  trust_level: string
  fetch_method: string
  parser: string | null
  fetch_interval: number
  copyright_policy_url: string | null
  permission_status: string
  image_permission: string
  publish_mode: string
  scope: string
  enabled: boolean
  last_success?: string | null
  last_error?: string | null
  robots_status?: string
  verification?: any
  link_regex?: string | null
  min_title_length?: number
  notes?: string | null
  [key: string]: any
}

export const DEFAULT_SOURCES = (rawDefaults as unknown as SourceConfig[]).map(normalizeSource)

export function normalizeSource(raw: any = {}): SourceConfig {
  const url = raw.source_url || raw.url || raw.feed_url || ""
  let host = ""
  try { host = new URL(url).hostname.replace(/^www\./, "") } catch {}
  const id = raw.id || host.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "source"
  const validModes = ["link_only", "factual_summary", "licensed_fulltext", "manual_review", "blocked"]
  let mode = validModes.includes(raw.publish_mode) ? raw.publish_mode : "link_only"
  if (raw.source_type === "local_press" && !["link_only", "manual_review", "blocked"].includes(mode)) mode = "link_only"
  return {
    id,
    name: raw.name || raw.source_name || host || id,
    source_url: raw.source_url || raw.url || "",
    feed_url: raw.feed_url || null,
    list_urls: Array.isArray(raw.list_urls) ? raw.list_urls : (raw.list_url ? [raw.list_url] : []),
    source_type: raw.source_type || "other",
    district: raw.district ?? null,
    category: raw.category || "gundem",
    trust_level: ["high", "medium", "low"].includes(raw.trust_level) ? raw.trust_level : "low",
    fetch_method: raw.fetch_method || "rss",
    parser: raw.parser || null,
    fetch_interval: Math.max(15, Number(raw.fetch_interval) || 60),
    copyright_policy_url: raw.copyright_policy_url ?? null,
    permission_status: raw.permission_status || "unknown",
    image_permission: ["none", "permitted", "unknown"].includes(raw.image_permission) ? raw.image_permission : "none",
    publish_mode: mode,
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
