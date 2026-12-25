import { checkAdmin } from "@/lib/auth"
import { NextResponse } from "next/server"
import { writeFileSync } from "fs"
import { appendAudit } from "@/lib/pipelineStore"

const SIGNAL_FILE = "/data/restart-signal"

export async function POST() {
  const authErr = await checkAdmin()
  if (authErr) return authErr

  writeFileSync(SIGNAL_FILE, new Date().toISOString())
  appendAudit("bot_restart_requested", {}, "admin")
  return NextResponse.json({ success: true, message: "Bot yeniden başlatılıyor..." })
}
