const DEFAULT_UA = "Mozilla/5.0 (compatible; GunyaylaBot/1.0; +https://gunyayla.com.tr)"
const hostLastRequest = new Map()

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function resetRateLimiter() {
  hostLastRequest.clear()
}

export function hostOf(url) {
  try { return new URL(url).hostname.toLowerCase() } catch { return "" }
}

export async function rateLimit(url, { minIntervalMs = Number(process.env.HOST_MIN_INTERVAL_MS || 1200), now = Date.now(), sleepImpl = sleep } = {}) {
  const host = hostOf(url)
  if (!host) return
  const last = hostLastRequest.get(host) || 0
  const wait = minIntervalMs - (now - last)
  if (wait > 0) await sleepImpl(wait)
  hostLastRequest.set(host, Date.now())
}

export class FetchError extends Error {
  constructor(message, status = 0, url = "") {
    super(message)
    this.name = "FetchError"
    this.status = status
    this.url = url
  }
}

export async function fetchWithRetry(url, options = {}) {
  const {
    etag = null,
    lastModified = null,
    timeoutMs = Number(process.env.FETCH_TIMEOUT_MS || 15000),
    retries = Number(process.env.FETCH_RETRIES || 2),
    backoffBaseMs = Number(process.env.FETCH_BACKOFF_BASE_MS || 800),
    headers = {},
    fetchImpl = fetch,
    sleepImpl = sleep,
    rateLimitImpl = rateLimit,
    accept = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  } = options

  await rateLimitImpl(url)
  const reqHeaders = {
    "User-Agent": process.env.BOT_USER_AGENT || DEFAULT_UA,
    "Accept": accept,
    "Accept-Language": "tr-TR,tr;q=0.9,en;q=0.5",
    ...headers,
  }
  if (etag) reqHeaders["If-None-Match"] = etag
  if (lastModified) reqHeaders["If-Modified-Since"] = lastModified

  let lastError = null
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const res = await fetchImpl(url, { headers: reqHeaders, redirect: "follow", signal: controller.signal })
      clearTimeout(timer)
      if (res.status === 304) {
        return { status: 304, notModified: true, url, etag, lastModified, body: "", contentType: res.headers?.get?.("content-type") || "" }
      }
      if (res.status === 429 || res.status >= 500) {
        lastError = new FetchError(`HTTP ${res.status}`, res.status, url)
        if (attempt < retries) {
          const retryAfter = Number(res.headers?.get?.("retry-after") || 0)
          const delay = retryAfter > 0 ? Math.min(retryAfter * 1000, 10000) : backoffBaseMs * Math.pow(2, attempt)
          await sleepImpl(delay)
          continue
        }
        throw lastError
      }
      if (!res.ok) {
        throw new FetchError(`HTTP ${res.status}`, res.status, url)
      }
      const body = await res.text()
      return {
        status: res.status,
        notModified: false,
        url: res.url || url,
        etag: res.headers?.get?.("etag") || null,
        lastModified: res.headers?.get?.("last-modified") || null,
        contentType: res.headers?.get?.("content-type") || "",
        body,
      }
    } catch (e) {
      clearTimeout(timer)
      if (e instanceof FetchError && e.status >= 400 && e.status < 500 && e.status !== 429) throw e
      lastError = e instanceof FetchError ? e : new FetchError(e?.name === "AbortError" ? "timeout" : (e?.message || "network_error"), 0, url)
      if (attempt < retries) {
        await sleepImpl(backoffBaseMs * Math.pow(2, attempt))
        continue
      }
    }
  }
  throw lastError || new FetchError("fetch_failed", 0, url)
}
