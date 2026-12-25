import { NextResponse } from "next/server"
import { checkAdmin } from "@/lib/auth"
import { ghostAdminFetch } from "@/lib/ghost"
import {
  appendAudit, addBlocklist, loadAuditLog, loadBlocklist, loadNewsMetaStore,
  loadRemovalRequests, saveRemovalRequests,
} from "@/lib/pipelineStore"

export const dynamic = "force-dynamic"

export async function GET() {
  const authErr = await checkAdmin()
  if (authErr) return authErr
  const requests = loadRemovalRequests()
  return NextResponse.json({
    requests: [...requests].reverse(),
    blocklist: loadBlocklist(),
    audit: loadAuditLog().slice(-200).reverse(),
  })
}

async function unpublishPostByUrl(url: string, metaStore: { posts: Record<string, any> }) {
  const normalized = String(url || "").replace(/\/+$/, "")
  const entry = Object.values(metaStore.posts).find((m: any) =>
    [m.canonical_url, m.source_url].filter(Boolean).some((u: string) => String(u).replace(/\/+$/, "") === normalized)
  )
  if (!entry?.post_id) return null
  const currentRes = await ghostAdminFetch(`/posts/${entry.post_id}/?fields=id,updated_at,status`)
  if (!currentRes || !currentRes.ok) return { attempted: true, post_id: entry.post_id, ok: false, error: "post_fetch_failed" }
  const current = (await currentRes.json()).posts?.[0]
  if (!current) return { attempted: true, post_id: entry.post_id, ok: false, error: "post_not_found" }
  const res = await ghostAdminFetch(`/posts/${entry.post_id}/`, {
    method: "PUT",
    body: JSON.stringify({ posts: [{ id: entry.post_id, status: "draft", updated_at: current.updated_at }] }),
  })
  return { attempted: true, post_id: entry.post_id, ok: !!res?.ok, status: res?.status || 0 }
}

export async function POST(req: Request) {
  const authErr = await checkAdmin()
  if (authErr) return authErr
  const body = await req.json()
  const url = String(body.url || "").trim()
  if (!url) return NextResponse.json({ error: "URL gerekli" }, { status: 400 })
  addBlocklist({ canonical_url: url, reason: body.reason || "manual_block", source_id: body.source_id || null })
  appendAudit("blocklist_added", { url, reason: body.reason || "manual_block" }, "admin")
  return NextResponse.json({ success: true })
}

export async function PATCH(req: Request) {
  const authErr = await checkAdmin()
  if (authErr) return authErr
  const body = await req.json()
  const { id, action } = body
  if (!id || !action) return NextResponse.json({ error: "id ve action gerekli" }, { status: 400 })

  const requests = loadRemovalRequests()
  const idx = requests.findIndex((r) => r.id === id)
  if (idx < 0) return NextResponse.json({ error: "Talep bulunamadı" }, { status: 404 })
  const reqItem = requests[idx]
  const now = new Date().toISOString()
  const metaStore = loadNewsMetaStore()

  if (action === "in_review") {
    requests[idx] = { ...reqItem, status: "in_review", updated_at: now }
    saveRemovalRequests(requests)
    appendAudit("removal_request_in_review", { request_id: id, url: reqItem.url }, "admin")
    return NextResponse.json({ success: true })
  }
  if (action === "reject") {
    requests[idx] = { ...reqItem, status: "rejected", updated_at: now, resolution_note: body.note || null }
    saveRemovalRequests(requests)
    appendAudit("removal_request_rejected", { request_id: id, url: reqItem.url, note: body.note || null }, "admin")
    return NextResponse.json({ success: true })
  }
  if (action === "block") {
    addBlocklist({ canonical_url: reqItem.url, source_id: body.source_id || null, reason: "removal_request", request_id: id })
    requests[idx] = { ...reqItem, status: "blocked", updated_at: now, resolution_note: body.note || null }
    saveRemovalRequests(requests)
    appendAudit("removal_request_blocked", { request_id: id, url: reqItem.url, note: body.note || null }, "admin")
    return NextResponse.json({ success: true })
  }
  if (action === "unpublish" || action === "remove") {
    addBlocklist({ canonical_url: reqItem.url, source_id: body.source_id || null, reason: "removal_request", request_id: id })
    let unpublishResult: any = null
    let slugToRemove = body.slug || null
    if (!slugToRemove) {
      const m = String(reqItem.url || "").match(/\/haberler\/([^/?#]+)/)
      if (m) slugToRemove = decodeURIComponent(m[1])
    }
    if (slugToRemove) {
      const res = await ghostAdminFetch(`/posts/slug/${encodeURIComponent(slugToRemove)}/?fields=id,updated_at,status`)
      if (res && res.ok) {
        const post = (await res.json()).posts?.[0]
        if (post) {
          const put = await ghostAdminFetch(`/posts/${post.id}/`, { method: "PUT", body: JSON.stringify({ posts: [{ id: post.id, status: "draft", updated_at: post.updated_at }] }) })
          unpublishResult = { attempted: true, post_id: post.id, ok: !!put?.ok, status: put?.status || 0 }
        }
      }
    } else {
      unpublishResult = await unpublishPostByUrl(reqItem.url, metaStore)
    }
    requests[idx] = { ...reqItem, status: "removed", updated_at: now, resolution_note: body.note || null, unpublish: unpublishResult }
    saveRemovalRequests(requests)
    appendAudit("content_removed", { request_id: id, url: reqItem.url, unpublish: unpublishResult, note: body.note || null }, "admin")
    return NextResponse.json({ success: true, unpublish: unpublishResult })
  }
  return NextResponse.json({ error: "Geçersiz action" }, { status: 400 })
}
