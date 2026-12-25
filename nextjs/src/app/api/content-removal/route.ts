import { NextResponse } from "next/server"
import crypto from "crypto"
import { appendAudit, loadRemovalRequests, saveRemovalRequests } from "@/lib/pipelineStore"

export const dynamic = "force-dynamic"

const TYPES = ["copyright", "personality", "kvkk", "correction", "other"]
const recentByKey = new Map<string, { count: number; reset: number }>()

export async function POST(req: Request) {
  let body: any
  try { body = await req.json() } catch { return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 }) }

  const name = String(body.name || "").trim().slice(0, 120)
  const email = String(body.email || "").trim().slice(0, 180)
  const url = String(body.url || "").trim().slice(0, 1000)
  const title = String(body.title || "").trim().slice(0, 300)
  const reason = String(body.reason || "").trim().slice(0, 4000)
  const authority = String(body.authority || "").trim().slice(0, 500)
  const requestType = TYPES.includes(body.request_type) ? body.request_type : "other"

  if (!name || !email || !url || reason.length < 20) {
    return NextResponse.json({ error: "Ad, e-posta, URL ve en az 20 karakterlik gerekçe zorunludur" }, { status: 400 })
  }
  if (!/^https?:\/\//i.test(url)) {
    return NextResponse.json({ error: "Geçerli bir http(s) URL girin" }, { status: 400 })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Geçerli bir e-posta girin" }, { status: 400 })
  }

  // Lightweight in-memory abuse guard (best effort; resets with process)
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  const now = Date.now()
  const bucket = recentByKey.get(ip)
  if (!bucket || now > bucket.reset) recentByKey.set(ip, { count: 1, reset: now + 10 * 60 * 1000 })
  else if (bucket.count >= 5) return NextResponse.json({ error: "Çok fazla istek. Lütfen daha sonra tekrar deneyin." }, { status: 429 })
  else bucket.count++

  const id = `REM-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`
  const entry = {
    id,
    name,
    email,
    url,
    title: title || null,
    request_type: requestType,
    reason,
    authority: authority || null,
    status: "new",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  const list = loadRemovalRequests()
  list.push(entry)
  saveRemovalRequests(list)
  appendAudit("removal_request_created", { id, url, request_type: requestType, title: entry.title }, "public")
  return NextResponse.json({ ok: true, id })
}
