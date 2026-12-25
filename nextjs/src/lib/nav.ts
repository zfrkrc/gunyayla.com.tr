export type NavItem = { label: string; url: string }

export function normalizeNavigation(navigation: NavItem[] = []): NavItem[] {
  const out: NavItem[] = []
  const seen = new Set<string>()
  const add = (label: string, url: string) => {
    const cleanUrl = (url || "").trim()
    const cleanLabel = (label || "").trim()
    if (!cleanUrl || seen.has(cleanUrl)) return
    seen.add(cleanUrl)
    out.push({ label: cleanLabel || cleanUrl, url: cleanUrl })
  }

  for (const item of navigation || []) {
    const url = String(item?.url || "").trim()
    const label = String(item?.label || "").trim()
    if (!url && !label) continue
    if (/galeri|gallery/i.test(label) || /^\/(?:gallery|galeri)\/?$/i.test(url)) {
      add("Kategoriler", "/kategori")
    } else if (/hakkimizda|hakkımızda/i.test(label) || /^\/hakkimizda\/?$/i.test(url)) {
      add("Hakkımızda", "/hakkimizda")
    } else {
      add(label, url)
    }
  }
  if (!seen.has("/kategori")) add("Kategoriler", "/kategori")
  if (!seen.has("/hakkimizda")) add("Hakkımızda", "/hakkimizda")
  return out
}
