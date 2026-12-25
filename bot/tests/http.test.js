import test from "node:test"
import assert from "node:assert/strict"
import { fetchWithRetry, FetchError, resetRateLimiter } from "../lib/http.js"

function resp(status, body = "", headers = {}) {
  return {
    status, ok: status >= 200 && status < 300, url: "https://example.com/feed",
    headers: { get: (k) => headers[k.toLowerCase()] || null },
    text: async () => body,
  }
}

test("geçici 500 hatasında exponential backoff ile tekrar dener", async () => {
  resetRateLimiter()
  let calls = 0
  const sleeps = []
  const fetchImpl = async () => { calls++; return calls < 3 ? resp(500) : resp(200, "<rss/>", { etag: "e1" }) }
  const res = await fetchWithRetry("https://example.com/feed", { fetchImpl, sleepImpl: async (ms) => sleeps.push(ms), rateLimitImpl: async () => {}, retries: 2, backoffBaseMs: 100 })
  assert.equal(calls, 3)
  assert.equal(res.status, 200)
  assert.equal(res.etag, "e1")
  assert.deepEqual(sleeps, [100, 200])
})

test("ETag ile 304 notModified döner", async () => {
  resetRateLimiter()
  let seenHeader = null
  const fetchImpl = async (_url, opts) => { seenHeader = opts.headers["If-None-Match"]; return resp(304) }
  const res = await fetchWithRetry("https://example.com/feed", { fetchImpl, etag: "abc", rateLimitImpl: async () => {} })
  assert.equal(res.notModified, true)
  assert.equal(seenHeader, "abc")
})

test("404 kalıcı hatada tekrar denemez", async () => {
  resetRateLimiter()
  let calls = 0
  const fetchImpl = async () => { calls++; return resp(404) }
  await assert.rejects(() => fetchWithRetry("https://example.com/feed", { fetchImpl, rateLimitImpl: async () => {}, retries: 2 }), FetchError)
  assert.equal(calls, 1)
})

test("429 Retry-After ile bekler", async () => {
  resetRateLimiter()
  let calls = 0
  const sleeps = []
  const fetchImpl = async () => { calls++; return calls === 1 ? resp(429, "", { "retry-after": "1" }) : resp(200, "ok") }
  const res = await fetchWithRetry("https://example.com/feed", { fetchImpl, sleepImpl: async (ms) => sleeps.push(ms), rateLimitImpl: async () => {}, retries: 1 })
  assert.equal(res.status, 200)
  assert.deepEqual(sleeps, [1000])
})
