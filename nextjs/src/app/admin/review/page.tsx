"use client"

import { useEffect, useState } from "react"

type ReviewItem = {
  id: string; type?: string; risk_level?: string; title?: string; original_title?: string; source_name?: string; source_url?: string;
  canonical_url?: string; content?: string; raw_summary?: string; district?: string; category?: string;
  gate_reason?: string; gate_reasons?: string[]; is_official?: boolean; source_published_at?: string;
  related_sources?: any[]; created_at?: string;
}
type Duplicate = { post_id?: string; slug?: string; title?: string; source_name?: string; related_sources?: any[] }

export default function ReviewPage() {
  const [data, setData] = useState<{ pending: ReviewItem[]; all: ReviewItem[]; duplicates: Duplicate[] } | null>(null)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState("")
  const [modes, setModes] = useState<Record<string, string>>({})
  const [summaries, setSummaries] = useState<Record<string, string>>({})
  const [titles, setTitles] = useState<Record<string, string>>({})
  const [expanded, setExpanded] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    const res = await fetch("/api/admin/review")
    if (res.ok) setData(await res.json())
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function act(item: ReviewItem, action: "approve" | "reject" | "block") {
    if (action !== "approve" && !confirm(action === "reject" ? "Bu içeriği reddedip kara listeye almak istiyor musunuz?" : "Bu içeriği engellemek istiyor musunuz?")) return
    setMsg("")
    const mode = modes[item.id] || "link_only"
    const body: any = { id: item.id, action }
    if (action === "approve") {
      body.mode = mode
      body.summary = summaries[item.id] || ""
      body.title = titles[item.id] || item.title || item.original_title
    }
    const res = await fetch("/api/admin/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    const d = await res.json()
    if (res.ok) { setMsg("✅ İşlem tamamlandı"); load() }
    else setMsg("❌ " + (d.error || "Hata"))
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">🛡️ Manuel Onay Kuyruğu</h1>
      <p className="text-sm text-gray-400 mb-6">Hassas, telif açısından belirsiz veya manuel inceleme gerektiren içerikler. Onaylanmadan otomatik yayınlanmaz.</p>
      {msg && <div className="mb-4 px-4 py-2 rounded-lg text-sm bg-blue-500/10 text-blue-300 border border-blue-500/20">{msg}</div>}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-[#0f0f16] border border-white/5 rounded-xl p-4"><div className="text-xs text-gray-400">Bekleyen</div><div className="text-2xl font-bold">{data?.pending.length ?? "—"}</div></div>
        <div className="bg-[#0f0f16] border border-white/5 rounded-xl p-4"><div className="text-xs text-gray-400">Duplicate olaylar</div><div className="text-2xl font-bold">{data?.duplicates.length ?? "—"}</div></div>
        <div className="bg-[#0f0f16] border border-white/5 rounded-xl p-4"><div className="text-xs text-gray-400">Toplam kayıt</div><div className="text-2xl font-bold">{data?.all.length ?? "—"}</div></div>
      </div>

      <h2 className="font-semibold mb-3">Bekleyen İçerikler</h2>
      {loading ? <div className="text-gray-400 py-8">Yükleniyor…</div> : data?.pending.length === 0 ? (
        <div className="text-gray-400 py-8">Bekleyen içerik yok.</div>
      ) : (
        <div className="space-y-3 mb-10">
          {data?.pending.map((item) => (
            <div key={item.id} className="bg-[#0f0f16] border border-white/5 rounded-xl overflow-hidden">
              <button onClick={() => setExpanded(expanded === item.id ? null : item.id)} className="w-full text-left px-4 py-3 hover:bg-[#050508]/50">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 text-[11px]">{item.gate_reason || "manual_review"}</span>
                  {item.is_official && <span className="rounded-full bg-emerald-600/20 text-emerald-300 px-2 py-0.5 text-[11px]">Resmî kaynak</span>}
                  {item.type === "archive" && <span className="rounded-full bg-purple-600/20 text-purple-300 px-2 py-0.5 text-[11px]">Arşiv taraması · {item.risk_level}</span>}
                  <span className="text-xs text-gray-400">{item.source_name} · {item.district} · {item.category}</span>
                </div>
                <p className="mt-1 font-medium text-gray-100">{item.title || item.original_title}</p>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.content?.slice(0, 220)}</p>
              </button>
              {expanded === item.id && (
                <div className="border-t border-white/5 p-4 space-y-3">
                  {item.source_url && <a href={item.source_url} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline break-all">{item.source_url}</a>}
                  <div className="text-sm text-gray-300 whitespace-pre-wrap max-h-64 overflow-y-auto border border-white/5 rounded-lg p-3 bg-[#050508]">{item.content}</div>
                  {item.type !== "archive" && <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <label className="block text-xs text-gray-400">Başlık
                      <input defaultValue={item.title || item.original_title || ""} onChange={(e) => setTitles({ ...titles, [item.id]: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-[#050508] px-3 py-2 text-sm text-gray-200" />
                    </label>
                    <label className="block text-xs text-gray-400">Yayın Modu
                      <select value={modes[item.id] || "link_only"} onChange={(e) => setModes({ ...modes, [item.id]: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-[#050508] px-3 py-2 text-sm text-gray-200">
                        <option value="link_only">Link only (önerilen)</option>
                        <option value="factual_summary">Kısa olgusal özet (40-130 kelime)</option>
                      </select>
                    </label>
                  </div>}
                  {item.type !== "archive" && (modes[item.id] === "factual_summary") && (
                    <label className="block text-xs text-gray-400">Özet (50-100 kelime hedef; kaynak ifadelerini kopyalama)
                      <textarea rows={4} value={summaries[item.id] || ""} onChange={(e) => setSummaries({ ...summaries, [item.id]: e.target.value })} className="mt-1 w-full rounded-lg border border-white/10 bg-[#050508] px-3 py-2 text-sm text-gray-200" />
                    </label>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => act(item, "approve")} className="rounded-lg bg-green-600 px-4 py-2 text-xs font-semibold text-white hover:bg-green-700">{item.type === "archive" ? "İncelendi olarak işaretle" : "Onayla ve Yayınla"}</button>
                    <button onClick={() => act(item, "reject")} className="rounded-lg bg-red-600/15 border border-red-600/30 px-4 py-2 text-xs font-semibold text-red-400 hover:bg-red-600/25">Reddet + Kara Liste</button>
                    <button onClick={() => act(item, "block")} className="rounded-lg bg-gray-600/20 border border-gray-500/30 px-4 py-2 text-xs font-semibold text-gray-300 hover:bg-gray-600/30">Engelle</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <h2 className="font-semibold mb-3">Duplicate / Birleştirilmiş Haberler</h2>
      {!data?.duplicates.length ? <div className="text-gray-400 text-sm py-4">Duplicate kayıt yok.</div> : (
        <div className="space-y-2">
          {data.duplicates.slice(0, 100).map((d, i) => (
            <div key={`${d.post_id || d.slug || i}`} className="bg-[#0f0f16] border border-white/5 rounded-xl p-4">
              <p className="font-medium text-gray-100">{d.title || d.slug || d.post_id}</p>
              <p className="text-xs text-gray-400 mt-1">Kaynaklar: {(d.related_sources || []).map((r) => r.source_name || r.source_id).filter(Boolean).join(" · ")}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
