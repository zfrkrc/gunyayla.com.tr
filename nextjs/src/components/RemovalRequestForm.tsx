"use client"

import { useState } from "react"

export function RemovalRequestForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    url: "",
    title: "",
    request_type: "copyright",
    reason: "",
    authority: "",
  })
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle")
  const [message, setMessage] = useState("")

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setStatus("sending")
    setMessage("")
    try {
      const res = await fetch("/api/content-removal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Talep gönderilemedi")
      setStatus("ok")
      setMessage(`Talebiniz alındı. Takip numarası: ${data.id}`)
      setForm({ name: "", email: "", url: "", title: "", request_type: "copyright", reason: "", authority: "" })
    } catch (err: any) {
      setStatus("error")
      setMessage(err.message || "Bağlantı hatası")
    }
  }

  const inputCls = "mt-1 w-full rounded-lg border border-white/10 bg-[#0f0f16] px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-primary"

  return (
    <form onSubmit={submit} className="mt-5 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block text-sm text-gray-300">
          Ad Soyad *
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
        </label>
        <label className="block text-sm text-gray-300">
          E-posta *
          <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
        </label>
      </div>
      <label className="block text-sm text-gray-300">
        İçeriğin URL’si *
        <input required type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://gunyayla.com.tr/haberler/..." className={inputCls} />
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block text-sm text-gray-300">
          Talep Türü *
          <select value={form.request_type} onChange={(e) => setForm({ ...form, request_type: e.target.value })} className={inputCls}>
            <option value="copyright">Telif hakkı ihlali</option>
            <option value="personality">Kişilik hakkı / gerçeğe aykırılık</option>
            <option value="kvkk">KVKK / kişisel veri</option>
            <option value="correction">Düzeltme</option>
            <option value="other">Diğer</option>
          </select>
        </label>
        <label className="block text-sm text-gray-300">
          İçerik Başlığı
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
        </label>
      </div>
      <label className="block text-sm text-gray-300">
        Hak Sahipliği / Yetki Açıklaması
        <input value={form.authority} onChange={(e) => setForm({ ...form, authority: e.target.value })} placeholder="Örn. eser sahibi, mirasçı, yetkili vekil" className={inputCls} />
      </label>
      <label className="block text-sm text-gray-300">
        Gerekçe *
        <textarea required rows={4} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className={inputCls} />
      </label>
      <button type="submit" disabled={status === "sending"} className="rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50">
        {status === "sending" ? "Gönderiliyor…" : "Talebi Gönder"}
      </button>
      {message && (
        <p className={`text-sm ${status === "ok" ? "text-emerald-400" : "text-red-400"}`}>{message}</p>
      )}
      <p className="text-xs text-gray-500">
        Formda ilettiğiniz bilgiler talebinizi değerlendirmek ve audit log oluşturmak için işlenir. Ayrıntılar için{" "}
        <a href="/yasal/kvkk" className="underline hover:text-primary">KVKK Aydınlatma Metni</a>.
      </p>
    </form>
  )
}
