import { wordCount, numbersSupported } from "./text.js"

export const MIN_SUMMARY_WORDS = 40
export const MAX_SUMMARY_WORDS = 130
export const TARGET_SUMMARY_WORDS = "50-100"

export function buildSummaryPrompt({ title, content, sourceName }) {
  return [
    "Aşağıdaki resmî/kamu kaynaklı haberi Türkçe olarak özetle.",
    "Kurallar:",
    "- Hedef 50-100 kelime; en fazla 130 kelime.",
    "- Yalnızca verilen metindeki doğrulanmış bilgilere dayan; bilgi uydurma, yorum katma, iddiaları kesinleştirme.",
    "- Tarih, isim, rakam ve konum bilgilerini değiştirme.",
    "- Kaynak metnin ayırt edici cümlelerini ve anlatımını kopyalama; kendi ifadelerinle olgusal özet yaz.",
    "- Reklam, çağrı veya spekülasyon ekleme.",
    "- Yalnızca özet metnini döndür; başlık, etiket, madde işareti veya açıklama yazma.",
    "",
    `Kaynak: ${sourceName || "Resmî kaynak"}`,
    `Başlık: ${title}`,
    "",
    String(content || "").slice(0, 2200),
  ].join("\n")
}

export function validateSummary(text, sourceText = "") {
  const cleaned = String(text || "").replace(/\s+/g, " ").trim()
  if (!cleaned) return { ok: false, reason: "empty" }
  if (/^(elbette|tabii|tamamdır|işte özet|özet:)/i.test(cleaned)) return { ok: false, reason: "assistant_prefix" }
  if (/üzgünüm|yapamam|metin bulunmuyor|bilgi veremem/i.test(cleaned)) return { ok: false, reason: "refusal" }
  const wc = wordCount(cleaned)
  if (wc < MIN_SUMMARY_WORDS) return { ok: false, reason: "too_short", words: wc }
  if (wc > MAX_SUMMARY_WORDS) return { ok: false, reason: "too_long", words: wc }
  if (sourceText && !numbersSupported(cleaned, sourceText)) return { ok: false, reason: "unsupported_number" }
  return { ok: true, summary: cleaned, words: wc }
}

export async function summarizeWithOllama({ title, content, sourceName, ollamaUrl = process.env.OLLAMA_URL || "http://ollama:11434", model = process.env.OLLAMA_MODEL || "gemma3:1b", fetchImpl = fetch, timeoutMs = Number(process.env.AI_TIMEOUT_MS || 60000) }) {
  const prompt = buildSummaryPrompt({ title, content, sourceName })
  const promptChars = prompt.length
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetchImpl(`${ollamaUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
        options: { num_predict: 240, temperature: 0.2 },
      }),
      signal: controller.signal,
    })
    clearTimeout(timer)
    if (!res.ok) {
      return { ok: false, reason: `ollama_http_${res.status}`, usage: { promptChars, completionChars: 0, estimatedTokens: Math.ceil(promptChars / 4), model } }
    }
    const data = await res.json()
    const raw = data.response || ""
    const completionChars = raw.length
    const usage = { promptChars, completionChars, estimatedTokens: Math.ceil((promptChars + completionChars) / 4), model }
    const valid = validateSummary(raw, `${title}\n${content}`)
    if (!valid.ok) return { ok: false, reason: valid.reason, raw: raw.slice(0, 300), usage }
    return { ok: true, summary: valid.summary, words: valid.words, usage }
  } catch (e) {
    clearTimeout(timer)
    return { ok: false, reason: e?.name === "AbortError" ? "timeout" : (e?.message || "ai_error"), usage: { promptChars, completionChars: 0, estimatedTokens: Math.ceil(promptChars / 4), model } }
  }
}
