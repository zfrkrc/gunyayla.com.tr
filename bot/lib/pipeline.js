import { normalizeSource, copyrightGate, validateSourceConfig } from "./copyright.js"
import { cleanTitle, canonicalizeUrl, contentHash, classifyCategory, detectDistrict, makeSlug, titleSimilarity, isYozgatRelated, truncateText } from "./text.js"
import { findDuplicate, normalizeIndexEntry, mergeRelatedSources, shouldPreferNewSource } from "./dedupe.js"
import { fetchSourceItems, parseDate } from "./fetchers.js"
import { summarizeWithOllama } from "./ai.js"
import { createGhostClient } from "./ghost.js"
import {
  loadSourceState, updateSourceState, loadProcessed, saveProcessed,
  loadNewsIndex, saveNewsIndex, loadNewsMeta, saveNewsMeta, upsertNewsMeta,
  loadReviewQueue, enqueueReview, loadBlocklist, appendAudit, recordAiUsage,
} from "./storage.js"

export function shouldRunSource(source, state = {}, now = new Date(), force = false) {
  if (force) return true
  if (!source.enabled) return false
  if (!state.last_fetch) return true
  const last = Date.parse(state.last_fetch)
  if (!Number.isFinite(last)) return true
  const intervalMs = Math.max(15, Number(source.fetch_interval) || 60) * 60000
  return (now.getTime() - last) >= intervalMs
}

export function isOfficialSource(source) {
  const s = normalizeSource(source)
  return s.trust_level === "high" && ["official_government", "municipality", "university", "public_service"].includes(s.source_type)
}

export function normalizeRawItem(raw = {}, source = {}) {
  const src = normalizeSource(source)
  const url = raw.url || raw.link || ""
  const originalTitle = cleanTitle(raw.title || raw.original_title || "")
  const content = truncateText(raw.content || "", 4000)
  const canonical = canonicalizeUrl(raw.canonical_url || url)
  const publishedAt = raw.source_published_at || raw.published_at || parseDate(raw.pubDate || raw.isoDate) || null
  return {
    ...raw,
    guid: raw.guid || canonical || url,
    url,
    canonical_url: canonical,
    original_title: originalTitle,
    title: originalTitle,
    content,
    rawSummary: truncateText(raw.rawSummary || "", 500),
    source_published_at: publishedAt,
    content_hash: contentHash(originalTitle, content || raw.rawSummary || ""),
    source_id: src.id,
    source_name: src.name,
    source_type: src.source_type,
    trust_level: src.trust_level,
    is_official: isOfficialSource(src),
  }
}

export function incomingSourceRef(source, item) {
  return {
    source_id: source.id,
    source_name: source.name,
    source_url: source.source_url,
    canonical_url: item.canonical_url,
    text_url: item.url,
    trust_level: source.trust_level,
    source_published_at: item.source_published_at,
  }
}

export function linkOnlyExcerpt(sourceName) {
  return `Kaynak: ${sourceName}`
}

export async function processSource(sourceInput, deps = {}) {
  const source = normalizeSource(sourceInput)
  const log = deps.logger || console
  const now = deps.now ? new Date(deps.now) : new Date()
  const nowIso = now.toISOString()
  const fulltextEnabled = deps.fulltextEnabled ?? (process.env.ALLOW_FULLTEXT === "true")
  const fetchItems = deps.fetchItems || fetchSourceItems
  const summarize = deps.summarize || summarizeWithOllama
  const ghost = deps.ghost || createGhostClient({ fetchImpl: deps.ghostFetch || fetch })
  const shouldWrite = deps.persist !== false

  if (!source.enabled) return { source_id: source.id, skipped: true, reason: "source_disabled" }
  const validationErrors = validateSourceConfig(source)
  if (validationErrors.length) return { source_id: source.id, skipped: true, reason: "invalid_source_config", errors: validationErrors }

  const stateAll = loadSourceState()
  const prevSourceState = stateAll.sources[source.id] || {}
  if (!shouldRunSource(source, prevSourceState, now, !!deps.force)) {
    return { source_id: source.id, skipped: true, reason: "not_due" }
  }

  const processed = loadProcessed()
  const knownUrls = new Set(Object.keys(processed.processed || {}))
  const maxItemAgeDays = Number(process.env.MAX_ITEM_AGE_DAYS || deps.maxItemAgeDays || 60)
  const isFirstRun = !prevSourceState.last_fetch
  let fetched
  try {
    fetched = await fetchItems(source, {
      cache: prevSourceState.http_cache || {},
      knownUrls,
      fetchOptions: deps.fetchOptions,
      maxItems: isFirstRun ? Number(process.env.FIRST_RUN_MAX_ITEMS || deps.firstRunMaxItems || 3) : undefined,
    })
  } catch (e) {
    const msg = e?.message || "fetch_error"
    if (shouldWrite) {
      updateSourceState(source.id, { last_fetch: nowIso, error: msg })
      appendAudit("source_fetch_error", { source_id: source.id, source_name: source.name, error: msg })
    }
    return { source_id: source.id, error: msg }
  }

  const items = fetched.items || []
  const cache = fetched.cache || {}
  if (shouldWrite) {
    const patch = { last_fetch: nowIso, last_success: nowIso, http_cache: cache }
    if (fetched.errors?.length) {
      const ps = loadSourceState().sources[source.id] || {}
      patch.parser_errors = [...(ps.parser_errors || []), ...fetched.errors.map((e) => ({ at: nowIso, url: e.url, message: e.message }))].slice(-20)
    }
    updateSourceState(source.id, patch)
  }

  const index = loadNewsIndex()
  const metaStore = loadNewsMeta()
  const persistMeta = (meta) => {
    const postId = meta.post_id || meta.id
    if (postId) metaStore.posts[postId] = { ...(metaStore.posts[postId] || {}), ...meta, post_id: postId }
    if (meta.slug) metaStore.bySlug[meta.slug] = postId
    if (shouldWrite) upsertNewsMeta(meta)
  }
  const blocklist = loadBlocklist()
  let created = 0, updated = 0, reviewed = 0, skipped = 0, errors = 0, duplicates = 0
  const results = []

  for (const raw of items) {
    try {
      if (raw.already_processed) { skipped++; continue }
      const item = normalizeRawItem(raw, source)
      const key = item.guid || item.canonical_url
      if (!key) { skipped++; continue }
      const prior = processed.processed[key]

      if (raw.fetch_error) {
        errors++
        if (shouldWrite) {
          const st = loadSourceState()
          const ps = st.sources[source.id] || {}
          updateSourceState(source.id, {
            parser_errors: [...(ps.parser_errors || []), { at: nowIso, url: item.url, message: raw.fetch_error }].slice(-20),
            error: `detail_fetch: ${raw.fetch_error}`,
          })
        }
        skipped++
        continue
      }

      // Freshness: eski arşiv/haber sayfalarından otomatik yayın yapma
      if (item.source_published_at) {
        const pubMs = Date.parse(item.source_published_at)
        if (Number.isFinite(pubMs)) {
          const ageDays = (now.getTime() - pubMs) / 86400000
          if (ageDays > maxItemAgeDays || ageDays < -2) {
            if (shouldWrite) processed.processed[key] = { status: "skipped", reason: "stale_item", hash: item.content_hash, at: nowIso }
            skipped++
            continue
          }
        }
      }

      if (prior) {
        if (typeof prior === "string") { skipped++; continue }
        if (prior.status && prior.hash === item.content_hash) { skipped++; continue }
        if (["published", "link_only", "manual_review", "duplicate", "blocked", "rejected"].includes(prior.status)) { skipped++; continue }
      }

      if (source.scope === "national" && !isYozgatRelated(`${item.title}\n${item.content}`)) {
        if (shouldWrite) processed.processed[key] = { status: "skipped", reason: "not_yozgat_related", hash: item.content_hash, at: nowIso }
        skipped++
        continue
      }

      // Deduplicate BEFORE AI and before classification gate (canonical URL, content hash, title similarity)
      const duplicate = findDuplicate(index.items, item)
      if (duplicate) {
        duplicates++
        const related = mergeRelatedSources(duplicate.related_sources, incomingSourceRef(source, item))
        const idx = index.items.findIndex((x) => (x.canonical_url || "") === duplicate.canonical_url && (x.post_id || x.slug || "") === (duplicate.post_id || duplicate.slug || ""))
        if (idx >= 0) index.items[idx] = normalizeIndexEntry({ ...index.items[idx], related_sources: related })
        const existingMeta = duplicate.post_id ? (metaStore.posts[duplicate.post_id] || {}) : {}
        if (duplicate.post_id) {
          persistMeta({ ...existingMeta, post_id: duplicate.post_id, slug: duplicate.slug || existingMeta.slug, related_sources: related })
        }
        const incomingRef = normalizeIndexEntry({ ...incomingSourceRef(source, item), title: item.title, first_published_at: item.source_published_at })
        const gate = copyrightGate({ source, item, blocklist, fulltextEnabled, now })
        let preferred = false
        if (gate.action === "publish" && shouldPreferNewSource(duplicate, incomingRef)) {
          preferred = true
          if (duplicate.post_id) {
            const category = classifyCategory(source.category, item.title, item.content)
            const district = detectDistrict(source.district, `${item.title}\n${item.content}`)
            const existingSummary = existingMeta.summary || ""
            const isLinkOnly = !existingSummary
            await ghost.updatePost(duplicate.post_id, {
              title: item.title,
              paragraphs: existingSummary ? existingSummary.split(/\n+/).filter(Boolean) : [],
              sourceName: source.name,
              sourceUrl: item.url,
              sourcePublishedAt: existingMeta.source_published_at || item.source_published_at,
              author: item.author || null,
              isOfficial: isOfficialSource(source),
              isLinkOnly,
              category: existingMeta.category || category,
              district: existingMeta.district || district,
              imageUrl: gate.imageAllowed && item.image_url ? item.image_url : null,
              excerpt: existingSummary ? truncateText(existingSummary, 280) : linkOnlyExcerpt(source.name),
              metaDescription: existingSummary ? truncateText(existingSummary, 180) : linkOnlyExcerpt(source.name),
            })
            updated++
            persistMeta({
              ...existingMeta,
              post_id: duplicate.post_id,
              slug: duplicate.slug || existingMeta.slug,
              source_id: source.id,
              source_name: source.name,
              source_url: item.url,
              canonical_url: item.canonical_url,
              trust_level: source.trust_level,
              is_official: isOfficialSource(source),
              related_sources: related,
              published_title: item.title,
            })
          }
        }
        if (shouldWrite) processed.processed[key] = { status: "duplicate", duplicate_of: duplicate.post_id || duplicate.slug || duplicate.canonical_url, preferred, hash: item.content_hash, at: nowIso }
        results.push({ action: "duplicate", duplicate_of: duplicate.post_id || duplicate.slug, preferred })
        skipped++
        continue
      }

      // Classify (deterministic) then copyright gate (fail-closed)
      const category = classifyCategory(source.category, item.title, item.content)
      const district = detectDistrict(source.district, `${item.title}\n${item.content}`)
      const gate = copyrightGate({ source, item, blocklist, fulltextEnabled, now })

      if (gate.action === "skip") {
        if (shouldWrite) processed.processed[key] = { status: "blocked", reason: gate.reason, hash: item.content_hash, at: nowIso }
        results.push({ action: "skip", reason: gate.reason })
        skipped++
        continue
      }

      if (gate.action === "manual_review") {
        reviewed++
        if (shouldWrite) {
          enqueueReview({
            id: item.canonical_url || key,
            guid: key,
            source_id: source.id,
            source_name: source.name,
            source_url: item.url,
            canonical_url: item.canonical_url,
            original_title: item.original_title,
            title: item.title,
            content: item.content,
            raw_summary: item.rawSummary,
            source_published_at: item.source_published_at,
            author: item.author || null,
            image_url: item.image_url || null,
            district,
            category,
            category_name: category,
            trust_level: source.trust_level,
            is_official: isOfficialSource(source),
            publish_mode: "manual_review",
            review_status: "pending",
            gate_reason: gate.reason,
            gate_reasons: gate.reasons,
            related_sources: [incomingSourceRef(source, item)],
            content_hash: item.content_hash,
          })
          processed.processed[key] = { status: "manual_review", reason: gate.reason, hash: item.content_hash, at: nowIso }
        }
        results.push({ action: "manual_review", reason: gate.reason })
        continue
      }

      // Publish path: deterministic summary or AI factual summary, fallback to link-only
      let mode = gate.mode
      let summary = ""
      let summaryMethod = "none"
      let aiFallback = null
      if (mode === "factual_summary" && gate.summaryAllowed) {
        if (!item.content || item.content.trim().length < 80) {
          mode = "link_only"
          summaryMethod = "no_content_link_only"
          aiFallback = "insufficient_content"
        } else {
          let ai
          try {
            ai = await summarize({ title: item.title, content: item.content, sourceName: source.name })
          } catch (e) {
            ai = { ok: false, reason: e?.message || "ai_error", usage: { promptChars: 0, completionChars: 0, estimatedTokens: 0 } }
          }
          if (shouldWrite && ai?.usage) {
            recordAiUsage({ sourceId: source.id, ok: !!ai.ok, promptChars: ai.usage.promptChars || 0, completionChars: ai.usage.completionChars || 0, estimatedTokens: ai.usage.estimatedTokens || 0, error: ai.ok ? null : ai.reason })
          }
          if (ai?.ok && ai.summary) {
            summary = ai.summary
            summaryMethod = "ai"
          } else {
            mode = "link_only"
            summaryMethod = "ai_failed_link_only"
            aiFallback = ai?.reason || "ai_unavailable"
          }
        }
      }

      const isLinkOnly = mode === "link_only"
      const publishedTitle = cleanTitle(item.title)
      if (!publishedTitle) { skipped++; continue }
      const isOfficial = isOfficialSource(source)
      let slug = makeSlug(publishedTitle)
      let existingBySlug = null
      try { existingBySlug = await ghost.findPostBySlug(slug) } catch {}
      if (existingBySlug) {
        if (titleSimilarity(existingBySlug.title || "", publishedTitle) >= 0.75) {
          const ref = normalizeIndexEntry({
            canonical_url: item.canonical_url,
            content_hash: item.content_hash,
            title: publishedTitle,
            post_id: existingBySlug.id,
            slug: existingBySlug.slug || slug,
            source_id: source.id,
            source_name: source.name,
            trust_level: source.trust_level,
            source_url: item.url,
            source_published_at: item.source_published_at,
            first_published_at: existingBySlug.published_at || nowIso,
            related_sources: [incomingSourceRef(source, item)],
          })
          index.items.push(ref)
          {
            persistMeta({
              ...ref,
              post_id: existingBySlug.id,
              source_published_at: item.source_published_at,
              first_published_at: existingBySlug.published_at || nowIso,
              updated_at: existingBySlug.updated_at || nowIso,
              original_title: item.original_title,
              published_title: publishedTitle,
              summary,
              district,
              category,
              image_license: gate.imageAllowed && item.image_url ? (source.image_permission === "permitted" ? "source-permitted" : "source-thumbnail") : "none",
              review_status: isLinkOnly ? "auto-link-only" : "auto-published",
              publish_mode: mode,
              is_official: isOfficial,
              is_link_only: isLinkOnly,
              summary_method: summaryMethod,
            })
            processed.processed[key] = { status: "duplicate", duplicate_of: existingBySlug.id, hash: item.content_hash, at: nowIso }
          }
          duplicates++
          skipped++
          results.push({ action: "duplicate", duplicate_of: existingBySlug.id })
          continue
        }
        slug = `${slug}-${item.content_hash.slice(0, 6)}`
      }

      const imageUrl = gate.imageAllowed && item.image_url ? item.image_url : null
      const imageLicense = imageUrl ? (source.image_permission === "permitted" ? "source-permitted" : "source-thumbnail") : "none"
      const paragraphs = summary ? summary.split(/\n+/).map((s) => s.trim()).filter(Boolean) : []
      const excerpt = summary ? truncateText(summary, 280) : linkOnlyExcerpt(source.name)

      const post = await ghost.createPost({
        title: publishedTitle,
        slug,
        paragraphs,
        sourceName: source.name,
        sourceUrl: item.url,
        sourcePublishedAt: item.source_published_at,
        author: item.author || null,
        isOfficial,
        isLinkOnly,
        category,
        district,
        imageUrl,
        excerpt,
        metaDescription: summary ? truncateText(summary, 180) : linkOnlyExcerpt(source.name),
        publishedAt: nowIso,
      })
      if (!post?.id) throw new Error("Ghost post ID döndürmedi")

      const firstPublishedAt = post.published_at || nowIso
      const postUpdatedAt = post.updated_at || firstPublishedAt
      const related = [incomingSourceRef(source, item)]
      const meta = {
        post_id: post.id,
        slug: post.slug || slug,
        canonical_url: item.canonical_url,
        source_id: source.id,
        source_name: source.name,
        source_url: item.url,
        source_published_at: item.source_published_at,
        first_published_at: firstPublishedAt,
        updated_at: postUpdatedAt,
        original_title: item.original_title,
        published_title: publishedTitle,
        summary,
        district,
        category,
        content_hash: item.content_hash,
        image_license: imageLicense,
        review_status: isLinkOnly ? "auto-link-only" : "auto-published",
        related_sources: related,
        publish_mode: mode,
        is_official: isOfficial,
        is_link_only: isLinkOnly,
        trust_level: source.trust_level,
        author: item.author || null,
        summary_method: summaryMethod,
        ai_fallback: aiFallback,
      }
      index.items.push(normalizeIndexEntry({ ...meta, title: publishedTitle }))
      persistMeta(meta)
      if (shouldWrite) {
        processed.processed[key] = { status: isLinkOnly ? "link_only" : "published", post_id: post.id, slug: meta.slug, hash: item.content_hash, at: nowIso }
      }
      created++
      results.push({ action: isLinkOnly ? "link_only" : "published", post_id: post.id, slug: meta.slug, mode, summary_method: summaryMethod, ai_fallback: aiFallback })
      log.log?.(`  ✅ ${isLinkOnly ? "link-only" : "özet"} yayınlandı: ${publishedTitle.slice(0, 70)} [${source.id}]`)
    } catch (e) {
      errors++
      const msg = e?.message || "item_error"
      if (shouldWrite) {
        const st = loadSourceState()
        const ps = st.sources[source.id] || {}
        updateSourceState(source.id, {
          error: msg,
          parser_errors: [...(ps.parser_errors || []), { at: nowIso, message: msg.slice(0, 300) }].slice(-20),
        })
      }
      log.error?.(`  ❌ ${source.id}: ${msg}`)
      results.push({ action: "error", error: msg })
    }
  }

  if (shouldWrite) {
    saveProcessed(processed)
    saveNewsIndex(index)
    const st = loadSourceState()
    const cur = st.sources[source.id] || {}
    updateSourceState(source.id, {
      created_count: (cur.created_count || 0) + created,
      updated_count: (cur.updated_count || 0) + updated,
      review_count: (cur.review_count || 0) + reviewed,
      skipped_count: (cur.skipped_count || 0) + skipped,
      duplicate_count: (cur.duplicate_count || 0) + duplicates,
      last_item_count: items.length,
      last_run: nowIso,
    })
  }

  return { source_id: source.id, fetched: items.length, created, updated, reviewed, skipped, duplicates, errors, results }
}
