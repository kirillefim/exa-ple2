import json
import os
import socket
import urllib.parse
import urllib.request
from io import BytesIO

from PIL import Image

socket.setdefaulttimeout(60)

QUERIES = [
    "contemporary house architecture exterior",
    "luxury modern home facade",
    "modern villa exterior sunny",
    "beautiful house exterior blue sky",
    "modern residential architecture",
]

OUT = r"c:\project\images\_hero-candidates"
seen: set[str] = set()
candidates: list[tuple[int, int, int, str, str]] = []


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": "FasadMix/1.0"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read())


for query in QUERIES:
    url = (
        "https://api.openverse.org/v1/images/?q="
        + urllib.parse.quote(query)
        + "&license=cc0,by&page_size=20"
    )
    try:
        data = fetch_json(url)
    except Exception as exc:
        print("query fail", query, exc)
        continue

    for item in data.get("results", []):
        img_url = item.get("url")
        width = int(item.get("width") or 0)
        height = int(item.get("height") or 0)
        if not img_url or img_url in seen:
            continue
        seen.add(img_url)
        if width >= 1400 and width >= height:
            candidates.append((width * height, width, height, img_url, query))


candidates.sort(reverse=True)
print("landscape candidates:", len(candidates))

for score, width, height, img_url, query in candidates[:15]:
    name = f"pick_{width}x{height}.jpg"
    path = os.path.join(OUT, name)
    print(f"try {width}x{height} {query}")
    try:
        req = urllib.request.Request(img_url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=60) as resp:
            raw = resp.read()
        with open(path, "wb") as fh:
            fh.write(raw)
        im = Image.open(BytesIO(raw))
        print("  ok", im.size, len(raw) // 1024, "KB", path)
    except Exception as exc:
        print("  fail", exc)
