#!/usr/bin/env python3
"""Günyayla Instagram profilinin son 12 gönderisini siteye uygun JSON + JPEG olarak indirir.

Kullanım:
    python3 tools/instagram_feed.py
    python3 tools/instagram_feed.py --username gunyaylam --limit 12

Not: Instagram giriş yapılmadan tarayıcıya yalnızca son 12 gönderiyi gösterir.
"""

from __future__ import annotations

import argparse
import io
import json
import re
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUTPUT_DIR = ROOT / "nextjs" / "public" / "instagram"
USER_AGENT = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
MONTHS = {
    "January": 1, "February": 2, "March": 3, "April": 4, "May": 5, "June": 6,
    "July": 7, "August": 8, "September": 9, "October": 10, "November": 11, "December": 12,
}


def find_chrome() -> str | None:
    cache = Path.home() / ".cache" / "ms-playwright"
    candidates = sorted(cache.glob("chromium-*/chrome-linux64/chrome"), reverse=True)
    return str(candidates[0]) if candidates else None


def walk_user_data(value):
    if isinstance(value, dict):
        user = value.get("xig_user_by_username")
        if isinstance(user, dict):
            yield user
        for item in value.values():
            yield from walk_user_data(item)
    elif isinstance(value, list):
        for item in value:
            yield from walk_user_data(item)


def extract_user_data(page):
    profile = None
    timeline = None
    scripts = page.eval_on_selector_all(
        'script[type="application/json"]',
        "els => els.map(e => e.textContent || '')",
    )
    for script in scripts:
        if "xig_user_by_username" not in script:
            continue
        try:
            data = json.loads(script)
        except Exception:
            continue
        for user in walk_user_data(data):
            if user.get("biography") is not None and profile is None:
                profile = user
            if isinstance(user.get("polaris_ordered_timeline_connection"), dict):
                timeline = user["polaris_ordered_timeline_connection"]
    return profile or {}, timeline or {}


def parse_date(node: dict) -> str | None:
    text = node.get("accessibility_caption") or ""
    match = re.search(r"\bon ([A-Z][a-z]+ \d{1,2}, \d{4})", text)
    if not match:
        return None
    try:
        parsed = datetime.strptime(match.group(1), "%B %d, %Y")
    except ValueError:
        return None
    return parsed.date().isoformat()


def download_image(url: str, target: Path) -> bool:
    try:
        request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(request, timeout=30) as response:
            content = response.read()
        image = Image.open(io.BytesIO(content)).convert("RGB")
        image.thumbnail((720, 720), Image.LANCZOS)
        target.parent.mkdir(parents=True, exist_ok=True)
        image.save(target, "JPEG", quality=86, optimize=True)
        return True
    except Exception as exc:
        print(f"  ! görsel indirilemedi ({target.name}): {exc}")
        return False


def refresh(username: str, limit: int) -> dict:
    url = f"https://www.instagram.com/{username}/"
    chrome = find_chrome()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            executable_path=chrome,
            args=["--no-sandbox"],
        )
        context = browser.new_context(
            viewport={"width": 1280, "height": 900},
            user_agent=USER_AGENT,
            locale="tr-TR",
        )
        page = context.new_page()
        page.goto(url, wait_until="domcontentloaded", timeout=45000)
        timeline = {}
        for _ in range(20):
            time.sleep(0.5)
            profile, timeline = extract_user_data(page)
            if timeline.get("edges"):
                break
        profile, timeline = extract_user_data(page)
        dom_images = page.eval_on_selector_all(
            'a[href*="/p/"], a[href*="/reel/"]',
            """els => Object.fromEntries(els.map(e => {
                const img = e.querySelector('img');
                return [e.getAttribute('href'), img ? img.src : null];
            }))""",
        )
        browser.close()

    edges = timeline.get("edges") or []
    if not edges:
        raise RuntimeError("Instagram gönderileri okunamadı (giriş duvarı veya sayfa değişikliği).")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    items = []
    for edge in edges[:limit]:
        node = edge.get("node") or {}
        code = node.get("code")
        if not code:
            continue
        is_video = node.get("media_type") == 2
        is_reel = node.get("product_type") == "clips"
        kind = "reel" if is_reel else ("video" if is_video else "photo")
        href_path = f"/{username}/{'reel' if is_reel else 'p'}/{code}/"
        image_url = node.get("display_uri") or dom_images.get(href_path) or dom_images.get(f"{href_path.rstrip('/')}/")
        image_name = f"{code}.jpg"
        image_ok = download_image(image_url, OUTPUT_DIR / image_name) if image_url else False
        caption = ((node.get("caption") or {}).get("text") or "").strip()
        items.append(
            {
                "code": code,
                "permalink": f"https://www.instagram.com/{'reel' if is_reel else 'p'}/{code}/",
                "image": f"/instagram/{image_name}" if image_ok else None,
                "kind": kind,
                "caption": caption,
                "date": parse_date(node),
            }
        )

    keep = {f"{item['code']}.jpg" for item in items if item.get("image")}
    for old in OUTPUT_DIR.glob("*.jpg"):
        if old.name not in keep:
            old.unlink()

    feed = {
        "username": username,
        "full_name": profile.get("full_name") or "Günyaylam",
        "biography": profile.get("biography") or "",
        "profile_url": url,
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "items": items,
    }
    (OUTPUT_DIR / "feed.json").write_text(json.dumps(feed, ensure_ascii=False, indent=2), encoding="utf-8")
    return feed


def main() -> None:
    parser = argparse.ArgumentParser(description="Günyayla Instagram feed yenileyici")
    parser.add_argument("--username", default="gunyaylam")
    parser.add_argument("--limit", type=int, default=12)
    args = parser.parse_args()
    feed = refresh(args.username, args.limit)
    print(f"OK: {len(feed['items'])} gönderi → {OUTPUT_DIR / 'feed.json'}")
    for item in feed["items"]:
        print(f"- {item['date'] or '—'} · {item['kind']:5s} · {item['code']} · {item['caption'][:70].replace(chr(10), ' ')}")


if __name__ == "__main__":
    main()
