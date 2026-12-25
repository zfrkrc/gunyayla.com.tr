type CoverStyle = { from: string; via: string; to: string; icon: string }

const COVERS: Record<string, CoverStyle> = {
  gundem: { from: "#7f1d1d", via: "#3b0a0a", to: "#050508", icon: "📰" },
  ilceler: { from: "#0c4a6e", via: "#082f49", to: "#050508", icon: "🏙️" },
  koy: { from: "#365314", via: "#1a2e05", to: "#050508", icon: "🌾" },
  "belediye-hizmetleri": { from: "#78350f", via: "#451a03", to: "#050508", icon: "🏛️" },
  "tarim-hayvancilik": { from: "#14532d", via: "#052e16", to: "#050508", icon: "🚜" },
  egitim: { from: "#312e81", via: "#1e1b4b", to: "#050508", icon: "🎓" },
  saglik: { from: "#115e59", via: "#042f2e", to: "#050508", icon: "🩺" },
  ekonomi: { from: "#1e3a8a", via: "#172554", to: "#050508", icon: "📈" },
  "is-ilanlari": { from: "#334155", via: "#1e293b", to: "#050508", icon: "💼" },
  spor: { from: "#166534", via: "#052e16", to: "#050508", icon: "⚽" },
  "kultur-sanat": { from: "#9a3412", via: "#431407", to: "#050508", icon: "🎭" },
  ulasim: { from: "#155e75", via: "#083344", to: "#050508", icon: "🚌" },
  "hava-durumu": { from: "#0369a1", via: "#0c4a6e", to: "#050508", icon: "🌤️" },
  "elektrik-su-kesintileri": { from: "#854d0e", via: "#422006", to: "#050508", icon: "⚡" },
  "resmi-duyurular": { from: "#92400e", via: "#451a03", to: "#050508", icon: "📢" },
  "afet-acil-durum": { from: "#991b1b", via: "#450a0a", to: "#050508", icon: "🚨" },
}

const BY_NAME: Record<string, string> = {
  "Yozgat Gündem": "gundem", "İlçeler": "ilceler", "Köyler": "koy",
  "Belediye Hizmetleri": "belediye-hizmetleri", "Tarım ve Hayvancılık": "tarim-hayvancilik",
  "Eğitim": "egitim", "Sağlık": "saglik", "Ekonomi": "ekonomi", "İş İlanları": "is-ilanlari",
  "Spor": "spor", "Kültür ve Sanat": "kultur-sanat", "Ulaşım": "ulasim",
  "Hava Durumu": "hava-durumu", "Elektrik ve Su Kesintileri": "elektrik-su-kesintileri",
  "Resmî Duyurular": "resmi-duyurular", "Afet ve Acil Durum": "afet-acil-durum",
}

export function CategoryCover({
  category,
  categoryName,
  compact = false,
}: {
  category?: string | null
  categoryName?: string | null
  compact?: boolean
}) {
  const key = (category && COVERS[category] ? category : BY_NAME[categoryName || ""] || "gundem")
  const c = COVERS[key] || COVERS.gundem
  const label = categoryName || key.replace(/-/g, " ")

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ background: `linear-gradient(135deg, ${c.from} 0%, ${c.via} 55%, ${c.to} 100%)` }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: "radial-gradient(circle at 18% 22%, rgba(255,255,255,0.22), transparent 34%), radial-gradient(circle at 82% 78%, rgba(255,255,255,0.12), transparent 36%), linear-gradient(115deg, transparent 40%, rgba(255,255,255,0.06) 50%, transparent 60%)",
        }}
      />
      <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.8) 1px, transparent 1px)", backgroundSize: compact ? "22px 22px" : "34px 34px" }} />
      <div className={`absolute -right-4 -top-5 select-none opacity-20 ${compact ? "text-[7rem]" : "text-[11rem]"}`}>{c.icon}</div>
      <div className={`absolute inset-0 flex flex-col justify-between ${compact ? "p-4" : "p-5 md:p-7"}`}>
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-white/70">
          <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
          GünYayla
        </div>
        <div>
          {!compact && <div className={`mb-1 select-none ${compact ? "text-3xl" : "text-5xl"}`}>{c.icon}</div>}
          <div className={`font-black uppercase tracking-wide text-white drop-shadow-lg ${compact ? "text-sm" : "text-xl md:text-2xl"}`}>
            {label}
          </div>
          <div className="mt-1 h-1 w-10 rounded-full bg-white/60" />
        </div>
      </div>
    </div>
  )
}
