import { checkAdmin } from "@/lib/auth"
import { NextResponse } from "next/server"
import { appendAudit, loadSources, loadSourcesWithRuntime, saveSources } from "@/lib/pipelineStore"
import { normalizeSource } from "@/lib/sourceDefaults"

export const dynamic = "force-dynamic"

const TYPES = ["official_government", "municipality", "university", "public_service", "local_press", "news_agency", "other"]
const MODES = ["link_only", "factual_summary", "licensed_fulltext", "manual_review", "blocked"]

export async function GET() {
  const authErr = await checkAdmin()
  if (authErr) return authErr
  return NextResponse.json(loadSourcesWithRuntime())
}

export async function POST(req: Request) {
  const authErr = await checkAdmin()
  if (authErr) return authErr
  const body = await req.json()
  const sourceUrl = String(body.source_url || body.url || "").trim()
  const name = String(body.name || "").trim()
  if (!name || !sourceUrl) return NextResponse.json({ error: "İsim ve kaynak URL gerekli" }, { status: 400 })
  if (!/^https?:\/\//i.test(sourceUrl)) return NextResponse.json({ error: "Kaynak URL http(s) olmalı" }, { status: 400 })
  if (body.source_type && !TYPES.includes(body.source_type)) return NextResponse.json({ error: "Geçersiz kaynak türü" }, { status: 400 })
  if (body.publish_mode && !MODES.includes(body.publish_mode)) return NextResponse.json({ error: "Geçersiz yayın modu" }, { status: 400 })

  const sources = loadSources()
  let src = normalizeSource({
    ...body,
    name,
    source_url: sourceUrl,
    feed_url: body.feed_url || null,
    list_urls: Array.isArray(body.list_urls) ? body.list_urls : (body.list_urls ? String(body.list_urls).split(/\n+/).map((s: string) => s.trim()).filter(Boolean) : []),
    enabled: body.enabled !== false,
  })
  if (sources.some((s) => s.id === src.id)) src = { ...src, id: `${src.id}-${Date.now().toString(36).slice(-4)}` }
  if (src.source_type === "local_press" && !["link_only", "manual_review", "blocked"].includes(src.publish_mode)) src.publish_mode = "link_only"
  sources.push(src)
  saveSources(sources)
  appendAudit("source_created", { source_id: src.id, name: src.name, publish_mode: src.publish_mode, enabled: src.enabled })
  return NextResponse.json({ success: true, sources: loadSourcesWithRuntime(), source: src })
}

export async function PUT(req: Request) {
  const authErr = await checkAdmin()
  if (authErr) return authErr
  const body = await req.json()
  const sources = loadSources()
  const idx = body.id ? sources.findIndex((s) => s.id === body.id) : Number(body.index)
  if (idx < 0 || idx >= sources.length || Number.isNaN(idx)) return NextResponse.json({ error: "Kaynak bulunamadı" }, { status: 404 })
  const prev = sources[idx]
  const listUrls = body.list_urls !== undefined
    ? (Array.isArray(body.list_urls) ? body.list_urls : String(body.list_urls).split(/\n+/).map((s: string) => s.trim()).filter(Boolean))
    : prev.list_urls
  const merged = normalizeSource({
    ...prev,
    ...body,
    id: prev.id,
    name: body.name?.trim() || prev.name,
    source_url: body.source_url?.trim() || prev.source_url,
    list_urls: listUrls,
    feed_url: body.feed_url !== undefined ? (body.feed_url?.trim() || null) : prev.feed_url,
    source_type: TYPES.includes(body.source_type) ? body.source_type : prev.source_type,
    publish_mode: MODES.includes(body.publish_mode) ? body.publish_mode : prev.publish_mode,
    enabled: body.enabled !== undefined ? !!body.enabled : prev.enabled,
  })
  if (merged.source_type === "local_press" && !["link_only", "manual_review", "blocked"].includes(merged.publish_mode)) {
    merged.publish_mode = "link_only"
  }
  sources[idx] = merged
  saveSources(sources)
  appendAudit("source_updated", { source_id: merged.id, enabled: merged.enabled, publish_mode: merged.publish_mode, permission_status: merged.permission_status })
  return NextResponse.json({ success: true, sources: loadSourcesWithRuntime(), source: merged })
}

export async function DELETE(req: Request) {
  const authErr = await checkAdmin()
  if (authErr) return authErr
  const body = await req.json()
  const sources = loadSources()
  const idx = body.id ? sources.findIndex((s) => s.id === body.id) : Number(body.index)
  if (idx < 0 || idx >= sources.length || Number.isNaN(idx)) return NextResponse.json({ error: "Kaynak bulunamadı" }, { status: 404 })
  const [removed] = sources.splice(idx, 1)
  saveSources(sources)
  appendAudit("source_deleted", { source_id: removed.id, name: removed.name })
  return NextResponse.json({ success: true, sources: loadSourcesWithRuntime() })
}
