"use client"

import { useEffect, useState } from "react"

export default function PipelinePage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/admin/pipeline-stats").then((r) => r.ok ? r.json() : null).then((d) => { setData(d); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-gray-400 py-10">Yükleniyor…</div>
  if (!data) return <div className="text-red-400 py-10">İstatistikler alınamadı.</div>

  const ai = data.ai?.totals || {}
  const aiSources = Object.entries(data.ai?.by_source || {}) as [string, any][]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">📊 Pipeline İstatistikleri</h1>
        <p className="text-xs text-gray-400 mt-1">Kaynak bazlı haber sayıları, AI token kullanımı, parser hataları ve kuyruk durumu.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#0f0f16] border border-white/5 rounded-xl p-4"><div className="text-xs text-gray-400">AI çağrısı</div><div className="text-2xl font-bold">{ai.calls ?? 0}</div><div className="text-[11px] text-gray-500">{ai.failures ?? 0} başarısız</div></div>
        <div className="bg-[#0f0f16] border border-white/5 rounded-xl p-4"><div className="text-xs text-gray-400">Tahmini token</div><div className="text-2xl font-bold">{ai.estimated_tokens ?? 0}</div><div className="text-[11px] text-gray-500">{ai.prompt_chars ?? 0} + {ai.completion_chars ?? 0} karakter</div></div>
        <div className="bg-[#0f0f16] border border-white/5 rounded-xl p-4"><div className="text-xs text-gray-400">Tahmini maliyet</div><div className="text-2xl font-bold">${(ai.estimated_cost_usd ?? 0).toFixed(2)}</div><div className="text-[11px] text-gray-500">Yerel Ollama — 0 ücretli API</div></div>
        <div className="bg-[#0f0f16] border border-white/5 rounded-xl p-4"><div className="text-xs text-gray-400">Bekleyen inceleme</div><div className="text-2xl font-bold">{data.review?.pending ?? 0}</div><div className="text-[11px] text-gray-500">{data.review?.aging_over_24h ?? 0} adet 24 saatten eski</div></div>
        <div className="bg-[#0f0f16] border border-white/5 rounded-xl p-4"><div className="text-xs text-gray-400">Kaldırma talebi</div><div className="text-2xl font-bold">{data.removals?.total ?? 0}</div><div className="text-[11px] text-gray-500">{data.removals?.new ?? 0} yeni · {data.removals?.removed ?? 0} kaldırıldı</div></div>
        <div className="bg-[#0f0f16] border border-white/5 rounded-xl p-4"><div className="text-xs text-gray-400">Kara liste</div><div className="text-2xl font-bold">{data.blocklist_count ?? 0}</div></div>
        <div className="bg-[#0f0f16] border border-white/5 rounded-xl p-4"><div className="text-xs text-gray-400">Meta kayıtlı haber</div><div className="text-2xl font-bold">{data.published_posts_meta ?? 0}</div></div>
        <div className="bg-[#0f0f16] border border-white/5 rounded-xl p-4"><div className="text-xs text-gray-400">Audit olayı</div><div className="text-2xl font-bold">{data.audit_events ?? 0}</div></div>
      </div>

      <section>
        <h2 className="font-semibold mb-3">Kaynak Bazlı Haber Sayısı ve Hatalar</h2>
        <div className="bg-[#0f0f16] border border-white/5 rounded-xl overflow-x-auto">
          <table className="w-full text-xs min-w-[900px]">
            <thead><tr className="bg-[#050508] text-gray-400"><th className="text-left px-3 py-2">Kaynak</th><th className="text-left px-3 py-2">Durum</th><th className="text-left px-3 py-2">Mod</th><th className="text-left px-3 py-2">Haber</th><th className="text-left px-3 py-2">Oluşturulan/Güncelleme/İnceleme</th><th className="text-left px-3 py-2">Son başarı</th><th className="text-left px-3 py-2">Son hata / parser</th></tr></thead>
            <tbody>
              {data.sources.map((s: any) => (
                <tr key={s.id} className="border-t border-white/5">
                  <td className="px-3 py-2 text-gray-200">{s.name}<div className="text-gray-500 font-mono">{s.id}</div></td>
                  <td className="px-3 py-2"><span className={s.enabled ? "text-green-400" : "text-red-400"}>{s.enabled ? "aktif" : "pasif"}</span><div className="text-gray-500">{s.fetch_method} · {s.fetch_interval} dk</div></td>
                  <td className="px-3 py-2 text-gray-300">{s.publish_mode}<div className="text-gray-500">görsel: {s.image_permission}</div></td>
                  <td className="px-3 py-2 text-gray-100 font-semibold">{s.posts_count}</td>
                  <td className="px-3 py-2 text-gray-400">{s.runtime?.created_count ?? 0} / {s.runtime?.updated_count ?? 0} / {s.runtime?.review_count ?? 0}</td>
                  <td className="px-3 py-2 text-gray-400">{s.last_success ? new Date(s.last_success).toLocaleString("tr-TR") : "—"}</td>
                  <td className="px-3 py-2 text-red-400 max-w-[280px] break-all">{s.last_error || "—"}{s.runtime?.parser_errors?.length ? <div className="text-amber-400">parser: {s.runtime.parser_errors.length}</div> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="font-semibold mb-3">AI Token / Maliyet — Kaynak Bazlı</h2>
        {aiSources.length === 0 ? <div className="text-gray-400 text-sm">Henüz AI çağrısı yok.</div> : (
          <div className="bg-[#0f0f16] border border-white/5 rounded-xl overflow-x-auto">
            <table className="w-full text-xs">
              <thead><tr className="bg-[#050508] text-gray-400"><th className="text-left px-3 py-2">Kaynak</th><th className="text-left px-3 py-2">Çağrı</th><th className="text-left px-3 py-2">Hata</th><th className="text-left px-3 py-2">Tahmini token</th><th className="text-left px-3 py-2">Maliyet</th></tr></thead>
              <tbody>
                {aiSources.map(([id, u]) => (
                  <tr key={id} className="border-t border-white/5"><td className="px-3 py-2 font-mono text-gray-300">{id}</td><td className="px-3 py-2">{u.calls || 0}</td><td className="px-3 py-2 text-red-400">{u.failures || 0}</td><td className="px-3 py-2">{u.estimated_tokens || 0}</td><td className="px-3 py-2">${(u.estimated_cost_usd || 0).toFixed(2)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="font-semibold mb-3">Son Audit Olayları</h2>
        <div className="bg-[#0f0f16] border border-white/5 rounded-xl p-4 max-h-80 overflow-y-auto space-y-2">
          {(data.recent_audit || []).map((a: any) => (
            <div key={a.id} className="text-xs border-b border-white/5 pb-2"><span className="text-gray-500">{new Date(a.at).toLocaleString("tr-TR")}</span> <span className="text-amber-300 font-mono">{a.action}</span> <span className="text-gray-400">[{a.actor}]</span> <span className="text-gray-500 break-all">{JSON.stringify(a.details)}</span></div>
          ))}
        </div>
      </section>
    </div>
  )
}
