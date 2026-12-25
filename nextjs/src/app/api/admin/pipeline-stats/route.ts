import { NextResponse } from "next/server"
import { checkAdmin } from "@/lib/auth"
import {
  loadAiUsage, loadAuditLog, loadBlocklist, loadNewsMetaStore, loadRemovalRequests,
  loadReviewQueue, loadSourcesWithRuntime,
} from "@/lib/pipelineStore"

export const dynamic = "force-dynamic"

export async function GET() {
  const authErr = await checkAdmin()
  if (authErr) return authErr
  const sources = loadSourcesWithRuntime()
  const meta = loadNewsMetaStore()
  const postsBySource: Record<string, number> = {}
  for (const post of Object.values(meta.posts)) {
    const key = (post as any).source_id || (post as any).source_name || "bilinmiyor"
    postsBySource[key] = (postsBySource[key] || 0) + 1
  }
  const queue = loadReviewQueue()
  const now = Date.now()
  const reviewAging = queue.filter((q) => q.status === "pending" && now - Date.parse(q.created_at || 0) > 24 * 3600 * 1000).length
  const removalRequests = loadRemovalRequests()
  const audit = loadAuditLog()
  return NextResponse.json({
    sources: sources.map((s: any) => ({
      id: s.id, name: s.name, enabled: s.enabled, publish_mode: s.publish_mode,
      permission_status: s.permission_status, image_permission: s.image_permission,
      fetch_method: s.fetch_method, fetch_interval: s.fetch_interval, scope: s.scope,
      last_success: s.last_success, last_error: s.last_error,
      runtime: s.runtime || {},
      posts_count: postsBySource[s.id] || 0,
    })),
    ai: loadAiUsage(),
    review: {
      pending: queue.filter((q) => q.status === "pending").length,
      approved: queue.filter((q) => q.status === "approved").length,
      rejected: queue.filter((q) => q.status === "rejected").length,
      blocked: queue.filter((q) => q.status === "blocked").length,
      aging_over_24h: reviewAging,
    },
    removals: {
      total: removalRequests.length,
      new: removalRequests.filter((r) => r.status === "new").length,
      in_review: removalRequests.filter((r) => r.status === "in_review").length,
      blocked: removalRequests.filter((r) => r.status === "blocked").length,
      removed: removalRequests.filter((r) => r.status === "removed").length,
    },
    blocklist_count: loadBlocklist().length,
    published_posts_meta: Object.keys(meta.posts).length,
    audit_events: audit.length,
    recent_audit: audit.slice(-30).reverse(),
  })
}
