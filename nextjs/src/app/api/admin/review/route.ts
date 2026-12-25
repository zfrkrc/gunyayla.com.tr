import { NextResponse } from "next/server"
import { checkAdmin } from "@/lib/auth"
import { appendAudit, addBlocklist, loadNewsIndex, loadReviewQueue, saveReviewQueue } from "@/lib/pipelineStore"
import { publishApprovedReview } from "@/lib/publishToGhost"

export const dynamic = "force-dynamic"

export async function GET() {
  const authErr = await checkAdmin()
  if (authErr) return authErr
  const queue = loadReviewQueue()
  const index = loadNewsIndex()
  const duplicates = (index.items || []).filter((i: any) => Array.isArray(i.related_sources) && i.related_sources.length > 1)
  return NextResponse.json({
    pending: queue.filter((q) => q.status === "pending"),
    all: queue,
    duplicates,
  })
}

export async function POST(req: Request) {
  const authErr = await checkAdmin()
  if (authErr) return authErr
  const body = await req.json()
  const { id, action } = body
  if (!id || !["approve", "reject", "block"].includes(action)) {
    return NextResponse.json({ error: "id ve geçerli action gerekli" }, { status: 400 })
  }
  const queue = loadReviewQueue()
  const idx = queue.findIndex((q) => q.id === id)
  if (idx < 0) return NextResponse.json({ error: "Kuyruk kaydı bulunamadı" }, { status: 404 })
  const item = queue[idx]

  try {
    if (action === "approve") {
      if (item.type === "archive") {
        queue[idx] = { ...item, status: "reviewed", reviewed_at: new Date().toISOString() }
        saveReviewQueue(queue)
        appendAudit("archive_reviewed", { review_id: id, post_id: item.post_id, slug: item.slug, risk_level: item.risk_level }, "admin")
        return NextResponse.json({ success: true, archived_review: true })
      }
      const { post, meta } = await publishApprovedReview(item, {
        title: body.title,
        summary: body.summary,
        mode: body.mode || "link_only",
        actor: "admin",
      })
      queue[idx] = { ...item, status: "approved", post_id: post.id, slug: meta.slug, approved_at: new Date().toISOString() }
      saveReviewQueue(queue)
      return NextResponse.json({ success: true, post_id: post.id, slug: meta.slug })
    }
    if (action === "reject") {
      queue[idx] = { ...item, status: "rejected", rejected_at: new Date().toISOString(), reject_reason: body.reason || null }
      saveReviewQueue(queue)
      if (item.canonical_url) addBlocklist({ canonical_url: item.canonical_url, source_id: item.source_id, reason: "review_rejected", title: item.title })
      appendAudit("review_rejected", { review_id: id, source_id: item.source_id, url: item.canonical_url, reason: body.reason || null }, "admin")
      return NextResponse.json({ success: true })
    }
    if (action === "block") {
      queue[idx] = { ...item, status: "blocked", blocked_at: new Date().toISOString() }
      saveReviewQueue(queue)
      if (item.canonical_url) addBlocklist({ canonical_url: item.canonical_url, source_id: item.source_id, reason: "review_blocked", title: item.title })
      appendAudit("review_blocked", { review_id: id, source_id: item.source_id, url: item.canonical_url }, "admin")
      return NextResponse.json({ success: true })
    }
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "İşlem hatası" }, { status: 500 })
  }
  return NextResponse.json({ error: "Bilinmeyen action" }, { status: 400 })
}
