import { createHmac } from "crypto"
import { writeJsonAtomic, dataPath, enqueueReview, appendAudit } from "../lib/storage.js"
import { assessPostRisk } from "../lib/archiveAudit.js"

const GHOST_URL = process.env.GHOST_URL || "http://ghost:2368"
const KEY = process.env.GHOST_ADMIN_API_KEY
if (!KEY) { console.error("GHOST_ADMIN_API_KEY gerekli"); process.exit(1) }

function token() {
  const [id, secret] = KEY.split(":")
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url")
  const iat = Math.floor(Date.now() / 1000)
  const h = b64({ alg: "HS256", kid: id, typ: "JWT" })
  const p = b64({ iat, exp: iat + 300, aud: "/admin/" })
  const sig = createHmac("sha256", Buffer.from(secret, "hex")).update(`${h}.${p}`).digest("base64url")
  return `${h}.${p}.${sig}`
}

async function api(path, opts = {}) {
  const res = await fetch(`${GHOST_URL}/ghost/api/admin${path}`, {
    ...opts,
    headers: { Authorization: `Ghost ${token()}`, "Accept-Version": "v5.130", "Content-Type": "application/json", ...opts.headers },
  })
  if (!res.ok) throw new Error(`Ghost API ${res.status}`)
  return res.json()
}

const args = process.argv.slice(2)
const enqueue = args.includes("--enqueue")
const limitArg = args.find((a) => a.startsWith("--enqueue-limit="))
const enqueueLimit = limitArg ? Number(limitArg.split("=")[1]) : 200

async function main() {
  const findings = []
  let page = 1
  let total = 0
  while (true) {
    const data = await api(`/posts/?limit=100&page=${page}&include=tags&formats=html&fields=id,title,slug,url,html,feature_image,published_at,updated_at,status`)
    const posts = data.posts || []
    if (!posts.length) break
    total += posts.length
    for (const post of posts) {
      const risk = assessPostRisk(post)
      if (risk.risk_level !== "low") {
        findings.push({
          post_id: post.id, slug: post.slug, title: post.title, url: post.url,
          published_at: post.published_at, updated_at: post.updated_at,
          feature_image: post.feature_image, ...risk,
        })
      }
    }
    if (page >= (data.meta?.pagination?.pages || 1)) break
    page++
    if (page > 1000) break
  }
  const summary = { scanned_at: new Date().toISOString(), total_scanned: total, risky: findings.length, high: findings.filter((f) => f.risk_level === "high").length, medium: findings.filter((f) => f.risk_level === "medium").length, enqueued: 0 }
  if (enqueue) {
    for (const f of findings.slice(0, enqueueLimit)) {
      enqueueReview({
        id: `archive:${f.post_id}`,
        type: "archive",
        post_id: f.post_id,
        slug: f.slug,
        source_id: "archive-audit",
        source_name: f.source_url ? "Arşiv / dış kaynak" : "Arşiv (kaynak belirtilmemiş)",
        source_url: f.source_url,
        canonical_url: f.source_url || f.url,
        title: f.title,
        original_title: f.title,
        content: `Arşiv tarama risk bayrakları: ${f.flags.join(", ")}`,
        gate_reason: "archive_copyright_review",
        gate_reasons: f.flags,
        risk_level: f.risk_level,
        review_status: "pending",
        created_at: new Date().toISOString(),
      })
      summary.enqueued++
    }
    if (summary.enqueued > 0) appendAudit("archive_audit_enqueued", summary, "system")
  }
  const report = { summary, findings }
  writeJsonAtomic(dataPath("archive-audit.json"), report)
  console.log(JSON.stringify(summary, null, 2))
  console.log(`Rapor: ${dataPath("archive-audit.json")}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
