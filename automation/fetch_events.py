#!/usr/bin/env python3
"""
Real Estate Monitor — Automated RSS & News Ingestion Pipeline (UAE & KSA)
Reads configured RSS feeds, cleans HTML/text, classifies eventType,
calculates impactScore (0-100), and outputs JSON compatible with src/data/events.json.
Uses Python 3 standard library only (zero external runtime dependencies).
"""

from __future__ import annotations

import html
import json
import re
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

OUTPUT_PATH = Path(__file__).resolve().parent.parent / "src" / "data" / "events.json"

RSS_SOURCES = [
    {
        "name": "UAE & KSA Real Estate Watch (Sample RSS)",
        "url": "https://www.zawya.com/en/rss/real-estate",
        "default_country": "UAE",
    }
]

CITY_COORDS: dict[str, tuple[str, str, float, float]] = {
    "dubai": ("UAE", "دبي", 25.2048, 55.2708),
    "abu dhabi": ("UAE", "أبوظبي", 24.4539, 54.3773),
    "riyadh": ("KSA", "الرياض", 24.7136, 46.6753),
    "jeddah": ("KSA", "جدة", 21.4858, 39.1925),
}

BASE_WEIGHTS = {
    "delay_risk": 82,
    "contract_award": 78,
    "handover_start": 74,
    "progress_milestone": 64,
}


def clean_text(raw: str) -> str:
    text = html.unescape(raw or "")
    text = re.sub(r"<[^>]+>", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def classify_event(text: str) -> str:
    lower = text.lower()
    if any(k in lower for k in ("delay", "stall", "halt", "تأخير", "تعثر")):
        return "delay_risk"
    if any(k in lower for k in ("contract", "award", "tender", "ترسية", "عقد")):
        return "contract_award"
    if any(k in lower for k in ("handover", "deliver", "تسليم")):
        return "handover_start"
    return "progress_milestone"


def compute_impact_score(event_type: str, is_official: bool = False) -> int:
    score = BASE_WEIGHTS.get(event_type, 60) + 6
    if is_official:
        score += 5
    return max(0, min(100, score))


def detect_city(text: str) -> tuple[str, str, str, float, float]:
    lower = text.lower()
    for city_en, (country, city_ar, lat, lng) in CITY_COORDS.items():
        if city_en in lower or city_ar in text:
            return country, city_ar, city_en.title(), lat, lng
    return "UAE", "دبي", "Dubai", 25.2048, 55.2708


def fetch_rss(url: str, timeout: int = 12) -> list[dict[str, Any]]:
    req = urllib.request.Request(url, headers={"User-Agent": "RealEstateMonitorBot/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        xml_bytes = resp.read()

    root = ET.fromstring(xml_bytes)
    items: list[dict[str, Any]] = []
    for idx, item in enumerate(root.findall(".//item")[:10]):
        title = clean_text(item.findtext("title", ""))
        desc = clean_text(item.findtext("description", ""))
        link = clean_text(item.findtext("link", ""))
        combined = f"{title} {desc}"

        event_type = classify_event(combined)
        country, city_ar, city_en, lat, lng = detect_city(combined)
        impact = compute_impact_score(event_type)

        items.append(
            {
                "id": f"auto-evt-{idx + 1}",
                "country": country,
                "city": city_ar,
                "cityEn": city_en,
                "lat": lat,
                "lng": lng,
                "developer": "مطور عقاري مرصود",
                "developerEn": "Tracked Developer",
                "project": title[:80],
                "projectEn": title[:80],
                "eventType": event_type,
                "impactScore": impact,
                "summary": desc[:220] or title,
                "summaryEn": desc[:220] or title,
                "sourceName": "RSS Automated Feed",
                "sourceUrl": link,
                "publishedAt": datetime.now(timezone.utc).isoformat(),
            }
        )
    return items


def main(dry_run: bool = True) -> None:
    print(f"[Real Estate Monitor] Automation script ready (dry_run={dry_run}).")
    print(f"Target schema file: {OUTPUT_PATH}")
    if dry_run:
        print("Dry-run mode: skipping network fetch and preserving verified src/data/events.json.")
        return

    collected: list[dict[str, Any]] = []
    for source in RSS_SOURCES:
        try:
            collected.extend(fetch_rss(source["url"]))
        except Exception as exc:
            print(f"[WARN] Failed to fetch {source['name']}: {exc}")

    if collected:
        OUTPUT_PATH.write_text(json.dumps(collected, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Wrote {len(collected)} events to {OUTPUT_PATH}")


if __name__ == "__main__":
    main(dry_run=True)
