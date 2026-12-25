export const tagColors: Record<string, string> = {
  news: "bg-red-600",
  gundem: "bg-red-600",
  spor: "bg-green-600",
  ekonomi: "bg-blue-600",
  teknoloji: "bg-purple-600",
  kültür: "bg-orange-600",
  kultur: "bg-orange-600",
  "kultur-sanat": "bg-orange-600",
  sanat: "bg-pink-600",
  sağlık: "bg-teal-600",
  saglik: "bg-teal-600",
  eğitim: "bg-indigo-600",
  egitim: "bg-indigo-600",
  duyuru: "bg-amber-600",
  ajans: "bg-cyan-700",
  ilceler: "bg-sky-700",
  koy: "bg-lime-700",
  "belediye-hizmetleri": "bg-amber-700",
  "tarim-hayvancilik": "bg-green-700",
  "is-ilanlari": "bg-slate-600",
  ulasim: "bg-cyan-600",
  "hava-durumu": "bg-blue-500",
  "elektrik-su-kesintileri": "bg-yellow-600",
  "resmi-duyurular": "bg-amber-600",
  "afet-acil-durum": "bg-red-800",
  "resmi-kaynak": "bg-emerald-700",
  "link-only": "bg-gray-600",
}

export function tagColor(slug: string): string {
  return tagColors[slug] || "bg-gray-700"
}
