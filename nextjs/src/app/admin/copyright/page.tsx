"use client"

import { useEffect, useState } from "react"

type Removal = { id: string; name: string; email: string; url: string; title?: string | null; request_type: string; reason: string; authority?: string | null; status: string; created_at: string; resolution_note?: string | null }
type Audit = { id: string; at: string; actor: string; action: string; details: any }

export default function CopyrightPage() {
  const [data, setData] = useState<{ requests: Removal[]; blocklist: any[]; audit: Audit[] } | null>(null)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState("")
  const [blockUrl, setBlockUrl] = useState("")
  const [blockReason, setBlockReason] = useState("manual_block")

  async function load() {
    setLoading(true)
    const res = await fetch("/api/admin/copyright")
    if (res.ok) setData(await res.json())
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function patch(id: string, action: string, extra: any = {}) {
    setMsg("")
    const res = await fetch("/api/admin/copyright", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action, ...extra }),
    })
    const d = await res.json()
    if (res.ok) { setMsg("✅ İşlem kaydedildi" + (d.unpublish?.attempted ? ` · Ghost: ${d.unpublish.ok ? "yayından kaldırıldı" : "kaldırılamadı"}` : "")); load() }
    else setMsg("❌ " + (d.error || "Hata"))
  }

  async function addBlock(e: React.FormEvent) {
    e.preventDefault()
    if (!blockUrl.trim()) return
    const res = await fetch("/api/admin/copyright", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: blockUrl, reason: blockReason }),
    })
    if (res.ok) { setBlockUrl(""); setMsg("✅ URL kara listeye eklendi"); load() }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">⚖️ Telif ve Kaldırma Talepleri</h1>
      <p className="text-sm text-gray-400 mb-6">Tüm işlemler audit log’a yazılır. İncelenen/engellenen içerikler otomatik yayına geri dönmez.</p>
      {msg && <div className="mb-4 px-4 py-2 rounded-lg text-sm bg-blue-500/10 text-blue-300 border border-blue-500/20">{msg}</div>}

      <form onSubmit={addBlock} className="bg-[#0f0f16] border border-white/5 rounded-xl p-4 mb-6 flex flex-wrap gap-3 items-end">
        <div className="flex-[3] min-w-[240px]"><label className="block text-xs text-gray-400 mb-1">URL engelle (kara liste)</label><input value={blockUrl} onChange={(e) => setBlockUrl(e.target.value)} placeholder="https://..." className="w-full rounded-lg border border-white/10 bg-[#050508] px-3 py-2 text-sm text-gray-200" /></div>
        <div className="flex-1 min-w-[160px]"><label className="block text-xs text-gray-400 mb-1">Gerekçe</label><input value={blockReason} onChange={(e) => setBlockReason(e.target.value)} className="w-full rounded-lg border border-white/10 bg-[#050508] px-3 py-2 text-sm text-gray-200" /></div>
        <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Ekle</button>
      </form>

      <h2 className="font-semibold mb-3">Talepler</h2>
      {loading ? <div className="text-gray-400 py-6">Yükleniyor…</div> : !data?.requests.length ? <div className="text-gray-400 py-4">Henüz talep yok.</div> : (
        <div className="space-y-3 mb-10">
          {data?.requests.map((r) => (
            <div key={r.id} className="bg-[#0f0f16] border border-white/5 rounded-xl p-4">
              <div className="flex flex-wrap items-center gap-2 justify-between">
                <div>
                  <span className="rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 text-[11px]">{r.status}</span>
                  <span className="ml-2 text-xs text-gray-400">{r.id} · {r.request_type} · {new Date(r.created_at).toLocaleString("tr-TR")}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => patch(r.id, "in_review")} className="rounded border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs text-blue-300">İncelemede</button>
                  <button onClick={() => patch(r.id, "block")} className="rounded border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-300">Engelle + Kara Liste</button>
                  <button onClick={() => patch(r.id, "unpublish")} className="rounded border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs text-red-300">Kaldır / Yayından Al</button>
                  <button onClick={() => patch(r.id, "reject")} className="rounded border border-gray-500/30 bg-gray-500/10 px-3 py-1 text-xs text-gray-300">Reddet</button>
                </div>
              </div>
              <p className="mt-2 font-medium text-gray-100">{r.title || "(başlık yok)"}</p>
              <a href={r.url} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline break-all">{r.url}</a>
              <p className="mt-2 text-sm text-gray-300 whitespace-pre-wrap">{r.reason}</p>
              <p className="mt-2 text-xs text-gray-500">{r.name} &lt;{r.email}&gt;{r.authority ? ` · ${r.authority}` : ""}</p>
            </div>
          ))}
        </div>
      )}

      <h2 className="font-semibold mb-3">Kara Liste ({data?.blocklist.length ?? 0})</h2>
      <div className="bg-[#0f0f16] border border-white/5 rounded-xl overflow-x-auto mb-10">
        <table className="w-full text-xs min-w-[600px]">
          <thead><tr className="bg-[#050508] text-gray-400"><th className="text-left px-3 py-2">URL</th><th className="text-left px-3 py-2">Gerekçe</th><th className="text-left px-3 py-2">Tarih</th></tr></thead>
          <tbody>
            {data?.blocklist.map((b, i) => (
              <tr key={i} className="border-t border-white/5"><td className="px-3 py-2 font-mono break-all text-gray-300">{b.canonical_url || b.url}</td><td className="px-3 py-2 text-gray-400">{b.reason}</td><td className="px-3 py-2 text-gray-500">{b.created_at ? new Date(b.created_at).toLocaleString("tr-TR") : "—"}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="font-semibold mb-3">Audit Log (son 200)</h2>
      <div className="bg-[#0f0f16] border border-white/5 rounded-xl p-4 max-h-96 overflow-y-auto space-y-2">
        {data?.audit.map((a) => (
          <div key={a.id} className="text-xs border-b border-white/5 pb-2">
            <span className="text-gray-500">{new Date(a.at).toLocaleString("tr-TR")}</span>{" "}
            <span className="text-amber-300 font-mono">{a.action}</span>{" "}
            <span className="text-gray-400">[{a.actor}]</span>{" "}
            <span className="text-gray-500 break-all">{JSON.stringify(a.details)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
