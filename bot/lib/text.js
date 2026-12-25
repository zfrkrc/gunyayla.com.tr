import { createHash } from "crypto"
import { CATEGORIES, DISTRICTS, YOZGAT_KEYWORDS, STOP_WORDS, SENSITIVE_KEYWORDS, AGENCY_EXCLUSIVE_PATTERNS } from "./constants.js"

export function decodeEntities(text = "") {
  return String(text)
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, "\"")
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, " ")
    .replace(/&#x27;/gi, "'")
    .replace(/&#x2F;/gi, "/")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
}

export function stripHtml(html = "") {
  const withoutBlocks = String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<(?:br|hr)\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|div|li|h[1-6]|tr|section|article|blockquote)>/gi, "\n")
  return decodeEntities(withoutBlocks.replace(/<[^>]+>/g, " "))
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim()
}

export function stripTagsKeepText(html = "") {
  return decodeEntities(String(html).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim()
}

export function normalizeText(text = "") {
  return String(text)
    .replace(/İ/g, "i")
    .replace(/I/g, "i")
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function cleanTitle(title = "") {
  let t = decodeEntities(String(title)).replace(/\s+/g, " ").trim()
  t = t.replace(/\s*[-|–—]\s*(?:Yozgat\s+Valiliği|Yozgat Belediyesi|Yozgat Bozok Üniversitesi|T\.?C\.? .*|Resmî Gazete|Meteoroloji Genel Müdürlüğü)\s*$/i, "")
  t = t.replace(/^(?:YOZGAT VALİLİĞİ|Yozgat Valiliği)\s*[-–—:]\s*/i, "")
  t = t.replace(/^T\.C\.?\s*[^-–—:]{0,70}(?:Kaymakamlığı|Valiliği|Belediyesi|Belediye Başkanlığı)\s*[-–—:]\s*/i, "")
  t = t.replace(/^[•·\-–—\s]+/, "").replace(/\s+/g, " ").trim()
  if (t.length > 180) t = t.slice(0, 177).replace(/\s+\S*$/, "") + "…"
  return t
}

export function makeSlug(title = "") {
  const ascii = normalizeText(title)
  const tokens = ascii.split(/\s+/).filter(Boolean)
  const keywords = tokens.filter((t) => t.length > 1 && !STOP_WORDS.has(t))
  const chosen = (keywords.length ? keywords : tokens).slice(0, 8)
  return chosen.join("-").slice(0, 90).replace(/-+$/g, "") || "haber"
}

export function tokenize(text = "") {
  return normalizeText(text)
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP_WORDS.has(t))
}

function tokensMatch(a, b) {
  if (a === b) return true
  if (a.length < 5 || b.length < 5) return false
  const prefix = (s) => s.slice(0, 5)
  return prefix(a) === prefix(b)
}

export function titleSimilarity(a = "", b = "") {
  const ta = [...new Set(tokenize(a))]
  const tb = [...new Set(tokenize(b))]
  if (ta.length === 0 || tb.length === 0) return 0
  const used = new Set()
  let intersection = 0
  for (const t of ta) {
    const idx = tb.findIndex((u, i) => !used.has(i) && tokensMatch(t, u))
    if (idx >= 0) { used.add(idx); intersection++ }
  }
  const union = ta.length + tb.length - intersection
  return union > 0 ? intersection / union : 0
}

export function contentHash(title = "", content = "") {
  const normalized = `${normalizeText(title)}\n${normalizeText(String(content).slice(0, 3000))}`
  return createHash("sha256").update(normalized).digest("hex")
}

export function wordCount(text = "") {
  return String(text).trim().split(/\s+/).filter(Boolean).length
}

export function truncateText(text = "", max = 2000) {
  const s = String(text).trim()
  if (s.length <= max) return s
  return s.slice(0, max).replace(/\s+\S*$/, "") + "…"
}

export function canonicalizeUrl(rawUrl = "") {
  try {
    const u = new URL(String(rawUrl).trim())
    u.hash = ""
    const drop = new Set(["ref", "fbclid", "gclid", "mc_cid", "mc_eid", "igshid", "yclid", "msclkid"])
    const keep = []
    for (const [k, v] of u.searchParams.entries()) {
      if (k.toLowerCase().startsWith("utm_") || drop.has(k.toLowerCase())) continue
      keep.push([k, v])
    }
    u.search = ""
    for (const [k, v] of keep) u.searchParams.append(k, v)
    u.protocol = "https:"
    u.hostname = u.hostname.toLowerCase().replace(/^www\./, "")
    if (u.pathname.length > 1) u.pathname = u.pathname.replace(/\/+$/, "")
    return u.toString()
  } catch {
    return String(rawUrl || "").trim()
  }
}

export function isYozgatRelated(text = "") {
  const n = normalizeText(text)
  if (!n) return false
  return YOZGAT_KEYWORDS.some((k) => {
    const nk = normalizeText(k)
    return nk.length >= 4 && n.includes(nk)
  })
}

export function classifyCategory(defaultCategory, title = "", content = "") {
  const text = normalizeText(`${title} ${String(content).slice(0, 800)}`)
  // Strong deterministic overrides
  if (/(elektrik|su)\s+kesinti|kesinti.*(elektrik|su)|planli bakim/.test(text)) return "elektrik-su-kesintileri"
  if (/(deprem|sel|su baskin|yangin|heyelan|afad|acil durum)/.test(text)) return "afet-acil-durum"
  if (/(hava durumu|sicaklik|yagis|kar yag|meteoroloji|firtina)/.test(text)) return "hava-durumu"
  if (/(tarim|hayvancilik|hayvan|çiftçi|ciftci|hasat|ekim|sulama|ipard|tkdk)/.test(text)) return "tarim-hayvancilik"
  if (/(spor|futbol|basketbol|voleybol|yuzme|gures|turnuva|sampiyon|mac\b|takim)/.test(text)) return "spor"
  if (/(egitim|okul|ogrenci|ogretmen|universite|bozok|sinav|staj|burs)/.test(text)) return "egitim"
  if (/(saglik|hastane|doktor|hasta|asi|tedavi|ambulans)/.test(text)) return "saglik"
  if (/(personel alim|sozlesmeli|kura|isci alim|memur alim|is ilan|iskur|basvuru)/.test(text)) return "is-ilanlari"
  if (/(kultur|sanat|tiyatro|sergi|muze|konser|festival|sinema)/.test(text)) return "kultur-sanat"
  if (/(ulasim|karayolu|otobus|trafik|kavsak|asfalt|yol calism)/.test(text)) return "ulasim"
  if (/(belediye|meclis|zabita|itfaiye|altyapi|ihale|imar)/.test(text)) return "belediye-hizmetleri"
  if (/(koy|muhtar|kirsal mahalle)/.test(text)) return "koy"
  if (/(ekonomi|esnaf|ticaret|fiyat|dolar|euro|asgari ucret|vergi|zam|kredi)/.test(text)) return "ekonomi"
  if (defaultCategory) return defaultCategory
  for (const c of CATEGORIES) {
    if (c.keywords.some((k) => text.includes(normalizeText(k)))) return c.slug
  }
  return "gundem"
}

export function detectDistrict(sourceDistrict, text = "") {
  const hay = normalizeText(text)
  let best = null
  let bestIndex = Infinity
  for (const d of DISTRICTS) {
    if (d.slug === "merkez") continue
    for (const alias of d.aliases) {
      const idx = hay.indexOf(normalizeText(alias))
      if (idx >= 0 && idx < bestIndex) {
        best = d.slug
        bestIndex = idx
      }
    }
  }
  if (best) return best
  const fromSource = normalizeText(sourceDistrict || "")
  const match = DISTRICTS.find((d) => d.slug === fromSource || normalizeText(d.name) === fromSource || d.aliases.some((a) => normalizeText(a) === fromSource))
  return match?.slug || "merkez"
}

export function detectSensitive(text = "") {
  const raw = ` ${String(text).toLowerCase()} `
  const hits = []
  for (const k of SENSITIVE_KEYWORDS) {
    if (raw.includes(k.toLowerCase())) hits.push(k)
  }
  if (/\b(?:1[0-7])\s*(?:yaş|yas)/.test(raw)) hits.push("çocuk yaş")
  return hits
}

export function detectAgencyOrExclusive(text = "") {
  const raw = String(text)
  for (const re of AGENCY_EXCLUSIVE_PATTERNS) {
    if (re.test(raw)) return true
  }
  return false
}

export function extractNumbers(text = "") {
  return (String(text).match(/\d+(?:[.,]\d+)*/g) || []).filter((n) => n.length >= 1)
}

export function numbersSupported(summary = "", sourceText = "") {
  const src = String(sourceText).replace(/[.\s]/g, "")
  const nums = extractNumbers(summary)
  for (const n of nums) {
    const clean = n.replace(/\./g, "").replace(/,/g, "")
    if (clean.length <= 1) continue
    if (!src.includes(clean) && !String(sourceText).includes(n)) return false
  }
  return true
}
