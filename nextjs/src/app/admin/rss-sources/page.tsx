"use client"

import { useEffect, useState } from "react"
import { CATEGORIES, DISTRICTS } from "@/lib/newsConstants"

type Source = {
  id: string; name: string; source_url: string; feed_url?: string | null; list_urls?: string[];
  source_type: string; district?: string | null; category: string; trust_level: string;
  fetch_method: string; parser?: string | null; fetch_interval: number;
  copyright_policy_url?: string | null; permission_status: string; image_permission: string;
  publish_mode: string; scope?: string; enabled: boolean; last_success?: string | null;
  last_error?: string | null; notes?: string | null; link_regex?: string | null;
  runtime?: any;
}

const TYPES = [
  ["official_government", "Resmî kurum"], ["municipality", "Belediye"], ["university", "Üniversite"],
  ["public_service", "Kamu hizmeti"], ["local_press", "Yerel basın"], ["news_agency", "Haber ajansı"], ["other", "Diğer"],
]
const MODES = [["link_only", "Link only"], ["factual_summary", "Kısa olgusal özet"], ["licensed_fulltext", "Lisanslı tam metin"], ["manual_review", "Manuel onay"], ["blocked", "Engelli"]]
const TRUST = [["high", "Yüksek"], ["medium", "Orta"], ["low", "Düşük"]]
const IMG = [["none", "İzin yok / kullanma"], ["permitted", "Açık izin var"], ["unknown", "Belirsiz"]]
const METHODS = [["rss", "RSS/Atom"], ["html", "HTML"], ["manual", "Manuel"]]

const emptyForm = () => ({
  name: "", source_url: "", feed_url: "", list_urls: "", source_type: "official_government",
  district: "Merkez", category: "resmi-duyurular", trust_level: "high", fetch_method: "html",
  parser: "", fetch_interval: 60, copyright_policy_url: "", permission_status: "unknown",
  image_permission: "none", publish_mode: "factual_summary", scope: "local", enabled: true,
  notes: "", link_regex: "",
})

function fmt(value?: string | null) {
  if (!value) return "—"
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString("tr-TR")
}

export default function RssSourcesPage() {
  const [sources, setSources] = useState<Source[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState<any>(emptyForm())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [msg, setMsg] = useState("")
  const [busy, setBusy] = useState(false)

  async function load() {
    setLoading(true)
    const res = await fetch("/api/admin/rss-sources")
    if (res.ok) setSources(await res.json())
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function saveSource(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setMsg("")
    const payload = {
      ...form,
      list_urls: String(form.list_urls || "").split(/\n+/).map((s: string) => s.trim()).filter(Boolean),
      feed_url: form.feed_url || null,
      copyright_policy_url: form.copyright_policy_url || null,
      parser: form.parser || null,
      link_regex: form.link_regex || null,
      district: form.district || null,
      fetch_interval: Number(form.fetch_interval) || 60,
    }
    const res = await fetch("/api/admin/rss-sources", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingId ? { id: editingId, ...payload } : payload),
    })
    const data = await res.json()
    if (res.ok) {
      setSources(data.sources)
      setForm(emptyForm()); setEditingId(null); setMsg(editingId ? "✅ Kaynak güncellendi" : "✅ Kaynak eklendi")
    } else setMsg("❌ " + (data.error || "Hata"))
    setBusy(false)
  }

  function edit(s: Source) {
    setEditingId(s.id)
    setForm({
      name: s.name, source_url: s.source_url, feed_url: s.feed_url || "", list_urls: (s.list_urls || []).join("\n"),
      source_type: s.source_type, district: s.district || "", category: s.category, trust_level: s.trust_level,
      fetch_method: s.fetch_method, parser: s.parser || "", fetch_interval: s.fetch_interval,
      copyright_policy_url: s.copyright_policy_url || "", permission_status: s.permission_status,
      image_permission: s.image_permission, publish_mode: s.publish_mode, scope: s.scope || "local",
      enabled: s.enabled, notes: s.notes || "", link_regex: s.link_regex || "",
    })
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  async function toggle(s: Source) {
    const res = await fetch("/api/admin/rss-sources", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: s.id, enabled: !s.enabled }),
    })
    if (res.ok) { const d = await res.json(); setSources(d.sources); setMsg(`✅ ${s.name} ${!s.enabled ? "aktif" : "pasif"} yapıldı`) }
  }

  async function remove(s: Source) {
    if (!confirm(`"${s.name}" kaynağını silmek istediğinize emin misiniz?`)) return
    const res = await fetch("/api/admin/rss-sources", {
      method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: s.id }),
    })
    if (res.ok) { const d = await res.json(); setSources(d.sources); setMsg("✅ Kaynak silindi") }
  }

  async function manualFetch(sourceId?: string) {
    const res = await fetch("/api/admin/pipeline/fetch", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sourceId ? { source_id: sourceId } : {}),
    })
    setMsg(res.ok ? "✅ Tarama sinyali gönderildi (bot 30 sn içinde işler)" : "❌ Sinyal gönderilemedi")
  }

  const inputCls = "w-full rounded-lg border border-white/10 bg-[#050508] px-3 py-2 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
  const labelCls = "block text-xs font-medium text-gray-400 mb-1"

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold">📡 Kaynak Yönetimi</h1>
          <p className="text-xs text-gray-400 mt-1">Telif kapısı, yayın modu, erişim ve parser ayarları. Varsayılan tam metin kapalıdır.</p>
        </div>
        <button onClick={() => manualFetch()} className="bg-green-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-green-700 transition">
          🔄 Tüm Kaynakları Tara
        </button>
      </div>

      {msg && <div className="mb-4 px-4 py-2 rounded-lg text-sm bg-blue-500/10 text-blue-300 border border-blue-500/20">{msg}</div>}

      <form onSubmit={saveSource} className="bg-[#0f0f16] border border-white/5 rounded-xl p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-100">{editingId ? "Kaynağı Düzenle" : "Yeni Kaynak Ekle"}</h2>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm()) }} className="text-xs text-gray-400 hover:text-gray-200">İptal</button>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div><label className={labelCls}>Kaynak Adı *</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Kaynak URL *</label><input required value={form.source_url} onChange={(e) => setForm({ ...form, source_url: e.target.value })} className={inputCls} placeholder="https://..." /></div>
          <div><label className={labelCls}>RSS/Atom URL</label><input value={form.feed_url} onChange={(e) => setForm({ ...form, feed_url: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Kaynak Türü</label><select value={form.source_type} onChange={(e) => setForm({ ...form, source_type: e.target.value })} className={inputCls}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div><label className={labelCls}>Fetch Yöntemi</label><select value={form.fetch_method} onChange={(e) => setForm({ ...form, fetch_method: e.target.value })} className={inputCls}>{METHODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div><label className={labelCls}>Parser</label><input value={form.parser} onChange={(e) => setForm({ ...form, parser: e.target.value })} className={inputCls} placeholder="govcms, belcms, rss..." /></div>
          <div><label className={labelCls}>İlçe</label><select value={form.district || ""} onChange={(e) => setForm({ ...form, district: e.target.value })} className={inputCls}><option value="">—</option><option value="Ulusal">Ulusal</option>{DISTRICTS.map((d) => <option key={d.slug} value={d.name}>{d.name}</option>)}</select></div>
          <div><label className={labelCls}>Kategori</label><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
          <div><label className={labelCls}>Güven Seviyesi</label><select value={form.trust_level} onChange={(e) => setForm({ ...form, trust_level: e.target.value })} className={inputCls}>{TRUST.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div><label className={labelCls}>Yayın Modu</label><select value={form.publish_mode} onChange={(e) => setForm({ ...form, publish_mode: e.target.value })} className={inputCls}>{MODES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div><label className={labelCls}>Görsel İzni</label><select value={form.image_permission} onChange={(e) => setForm({ ...form, image_permission: e.target.value })} className={inputCls}>{IMG.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div><label className={labelCls}>İzin Durumu</label><select value={form.permission_status} onChange={(e) => setForm({ ...form, permission_status: e.target.value })} className={inputCls}><option value="unknown">Bilinmiyor / izin yok</option><option value="permitted">Açık izin var</option><option value="not_permitted">İzin verilmiyor</option></select></div>
          <div><label className={labelCls}>Fetch Aralığı (dk)</label><input type="number" min={15} value={form.fetch_interval} onChange={(e) => setForm({ ...form, fetch_interval: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Kapsam</label><select value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value })} className={inputCls}><option value="local">Yerel</option><option value="national">Ulusal (Yozgat filtresi)</option></select></div>
          <div><label className={labelCls}>Telif / Robots URL</label><input value={form.copyright_policy_url} onChange={(e) => setForm({ ...form, copyright_policy_url: e.target.value })} className={inputCls} /></div>
          <div className="flex items-end pb-2"><label className="flex items-center gap-2 text-sm text-gray-300"><input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} /> Aktif</label></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <div><label className={labelCls}>Liste URL’leri (her satır bir URL)</label><textarea rows={2} value={form.list_urls} onChange={(e) => setForm({ ...form, list_urls: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Not / Doğrulama Notu</label><textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputCls} /></div>
        </div>
        <button disabled={busy} type="submit" className="mt-4 bg-blue-600 text-white rounded-lg px-6 py-2 text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50">
          {editingId ? "Kaydet" : "Kaynak Ekle"}
        </button>
      </form>

      <div className="bg-[#0f0f16] border border-white/5 rounded-xl overflow-x-auto">
        <table className="w-full text-sm min-w-[1100px]">
          <thead>
            <tr className="bg-[#050508] border-b border-white/5 text-gray-400">
              <th className="text-left px-3 py-3 font-medium">Kaynak</th>
              <th className="text-left px-3 py-3 font-medium">Tür / İlçe</th>
              <th className="text-left px-3 py-3 font-medium">Yöntem</th>
              <th className="text-left px-3 py-3 font-medium">Yayın / İzin</th>
              <th className="text-left px-3 py-3 font-medium">Son Başarı / Hata</th>
              <th className="text-left px-3 py-3 font-medium">Haber</th>
              <th className="text-right px-3 py-3 font-medium">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={7} className="text-center py-8 text-gray-400">Yükleniyor…</td></tr>
              : sources.map((s) => (
                <tr key={s.id} className="border-b border-white/5 align-top">
                  <td className="px-3 py-3">
                    <div className="font-medium text-gray-100">{s.name}</div>
                    <div className="text-[11px] text-gray-500 font-mono break-all">{s.id}</div>
                    <a href={s.source_url} target="_blank" rel="noreferrer" className="text-[11px] text-blue-400 hover:underline break-all">{s.source_url}</a>
                  </td>
                  <td className="px-3 py-3 text-xs text-gray-300">{TYPES.find(([v]) => v === s.source_type)?.[1] || s.source_type}<div className="text-gray-500">{s.district || "—"} · {s.category}</div></td>
                  <td className="px-3 py-3 text-xs text-gray-300">{s.fetch_method}{s.parser ? ` / ${s.parser}` : ""}<div className="text-gray-500">{s.fetch_interval} dk{s.scope === "national" ? " · ulusal" : ""}</div></td>
                  <td className="px-3 py-3 text-xs">
                    <span className={`inline-block rounded px-2 py-0.5 ${s.enabled ? "bg-green-600/20 text-green-400" : "bg-red-600/20 text-red-400"}`}>{s.enabled ? "Aktif" : "Pasif"}</span>
                    <div className="text-gray-300 mt-1">{MODES.find(([v]) => v === s.publish_mode)?.[1] || s.publish_mode}</div>
                    <div className="text-gray-500">Görsel: {s.image_permission} · İzin: {s.permission_status}</div>
                    {s.copyright_policy_url && <a href={s.copyright_policy_url} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">Telif/robots</a>}
                  </td>
                  <td className="px-3 py-3 text-xs text-gray-400">
                    <div>✅ {fmt(s.last_success)}</div>
                    {s.last_error && <div className="text-red-400 mt-1">❌ {String(s.last_error).slice(0, 140)}</div>}
                    {s.runtime?.parser_errors?.length > 0 && <div className="text-amber-400 mt-1">Parser hata: {s.runtime.parser_errors.length}</div>}
                  </td>
                  <td className="px-3 py-3 text-xs text-gray-300">
                    <div>{s.runtime?.created_count ?? 0} yeni</div>
                    <div className="text-gray-500">{s.runtime?.updated_count ?? 0} güncelleme</div>
                    <div className="text-gray-500">{s.runtime?.review_count ?? 0} inceleme</div>
                  </td>
                  <td className="px-3 py-3 text-right whitespace-nowrap text-xs">
                    <button onClick={() => manualFetch(s.id)} className="text-green-400 hover:text-green-300 mr-3">Tara</button>
                    <button onClick={() => toggle(s)} className="text-amber-400 hover:text-amber-300 mr-3">{s.enabled ? "Pasif" : "Aktif"}</button>
                    <button onClick={() => edit(s)} className="text-blue-400 hover:text-blue-300 mr-3">Düzenle</button>
                    <button onClick={() => remove(s)} className="text-red-400 hover:text-red-300">Sil</button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
