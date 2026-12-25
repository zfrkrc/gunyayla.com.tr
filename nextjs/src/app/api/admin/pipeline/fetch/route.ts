import { NextResponse } from "next/server"
import { checkAdmin } from "@/lib/auth"
import { appendAudit, writeFetchSignal } from "@/lib/pipelineStore"

export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  const authErr = await checkAdmin()
  if (authErr) return authErr
  let body: any = {}
  try { body = await req.json() } catch {}
  const sourceId = body.source_id ? String(body.source_id) : null
  writeFetchSignal(sourceId)
  appendAudit("manual_fetch_requested", { source_id: sourceId }, "admin")
  return NextResponse.json({ success: true, message: sourceId ? "Kaynak tarama sinyali gönderildi" : "Tüm kaynaklar için tarama sinyali gönderildi" })
}
