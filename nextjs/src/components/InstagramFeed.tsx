import fs from "fs"
import path from "path"

type FeedItem = {
  code: string
  permalink: string
  image: string | null
  kind: "photo" | "video" | "reel" | string
  caption?: string
  date?: string | null
}

type InstagramFeedData = {
  username: string
  full_name?: string
  biography?: string
  profile_url: string
  updated_at?: string
  items: FeedItem[]
}

function readFeed(): InstagramFeedData | null {
  try {
    const file = path.join(process.cwd(), "public", "instagram", "feed.json")
    const data = JSON.parse(fs.readFileSync(file, "utf8")) as InstagramFeedData
    if (!data || !Array.isArray(data.items) || data.items.length === 0) return null
    return data
  } catch {
    return null
  }
}

function formatDate(value?: string | null) {
  if (!value) return ""
  const date = new Date(`${value}T12:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })
}

function kindLabel(kind: string) {
  if (kind === "reel") return "REELS"
  if (kind === "video") return "VİDEO"
  return "FOTO"
}

export function InstagramFeed() {
  const feed = readFeed()
  if (!feed) return null

  return (
    <section aria-label="Köyden Instagram paylaşımları">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-3">
            <span className="w-1 h-6 bg-primary rounded-full" />
            <h2 className="text-lg font-bold text-gray-100">Köyden Instagram</h2>
          </div>
          <p className="text-sm text-gray-400 mt-1.5">
            {feed.biography || "Günyayla Köyü'nün Instagram paylaşımları"}
          </p>
        </div>
        <a
          href={feed.profile_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-primary hover:opacity-80 transition shrink-0"
        >
          @{feed.username} · Takip et ↗
        </a>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {feed.items.map((item) => (
          <a
            key={item.code}
            href={item.permalink}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-xl overflow-hidden border border-white/5 bg-[#0f0f16] hover:border-white/20 transition flex flex-col shadow-sm"
          >
            <div className="relative aspect-square overflow-hidden bg-black/40">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.caption || "Instagram gönderisi"}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="h-full w-full grid place-items-center text-gray-500 text-xs">Görsel yok</div>
              )}
              <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white backdrop-blur-sm">
                {kindLabel(item.kind)}
              </span>
            </div>
            <div className="p-3 flex flex-col gap-1.5 flex-1">
              <p className="text-xs text-gray-200 leading-relaxed line-clamp-3">
                {item.caption || "Instagram gönderisi"}
              </p>
              {item.date ? (
                <span className="mt-auto text-[10px] text-gray-500">{formatDate(item.date)}</span>
              ) : null}
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
