import { existsSync, unlinkSync } from "fs"
import { loadSources, consumeFetchSignal, dataPath, appendAudit } from "./lib/storage.js"
import { processSource } from "./lib/pipeline.js"
import { createGhostClient } from "./lib/ghost.js"

const TICK_SECONDS = Math.max(5, Number(process.env.SCHEDULER_TICK_SECONDS || 30))

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function runPass({ forceAll = false, forceSourceId = null, logger = console } = {}) {
  const sources = loadSources().filter((s) => s.enabled)
  const results = []
  for (const source of sources) {
    if (forceSourceId && source.id !== forceSourceId) continue
    const force = forceAll || (forceSourceId && source.id === forceSourceId)
    logger.log?.(`[${new Date().toISOString()}] 📡 ${source.name} (${source.id})`)
    const result = await processSource(source, { force, logger })
    results.push(result)
    if (!result.skipped) {
      logger.log?.(`  → fetched=${result.fetched || 0} created=${result.created || 0} updated=${result.updated || 0} review=${result.reviewed || 0} skipped=${result.skipped || 0} errors=${result.errors || 0}${result.error ? ` hata=${result.error}` : ""}`)
    }
  }
  return results
}

async function main() {
  if (!process.env.GHOST_ADMIN_API_KEY) {
    console.error("❌ GHOST_ADMIN_API_KEY gerekli")
    process.exit(1)
  }
  console.log(`[${new Date().toISOString()}] RSS bot scheduler başladı (tick=${TICK_SECONDS}s)`)
  let stopping = false
  const stop = () => { stopping = true }
  process.on("SIGTERM", stop)
  process.on("SIGINT", stop)

  while (!stopping) {
    try {
      const restartFile = dataPath("restart-signal")
      if (existsSync(restartFile)) {
        try { unlinkSync(restartFile) } catch {}
        console.log("=== Restart sinyali alındı, çıkılıyor ===")
        process.exit(0)
      }
      const signal = consumeFetchSignal()
      const forceAll = !!signal && !signal.source_id
      const forceSourceId = signal?.source_id || null
      if (signal) {
        console.log(`[${new Date().toISOString()}] Manuel tarama sinyali: ${forceSourceId || "tüm kaynaklar"}`)
        appendAudit("manual_fetch_requested", { source_id: forceSourceId, requested_at: signal.requested_at || null }, "admin")
      }
      const results = await runPass({ forceAll, forceSourceId })
      const changed = results.filter((r) => !r.skipped).length
      if (changed) {
        appendAudit("scheduler_pass", {
          checked: results.length,
          changed,
          created: results.reduce((a, r) => a + (r.created || 0), 0),
          reviewed: results.reduce((a, r) => a + (r.reviewed || 0), 0),
          errors: results.filter((r) => r.error).length,
        })
      }
    } catch (e) {
      console.error("❌ Scheduler hatası:", e?.message || e)
      appendAudit("scheduler_error", { error: String(e?.message || e).slice(0, 300) })
    }
    const until = Date.now() + TICK_SECONDS * 1000
    while (!stopping && Date.now() < until) {
      if (existsSync(dataPath("fetch-signal.json")) || existsSync(dataPath("restart-signal"))) break
      await sleep(Math.min(5000, until - Date.now()))
    }
  }
  console.log("Bot durduruldu.")
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error("❌ Hata:", e)
    process.exit(1)
  })
}
