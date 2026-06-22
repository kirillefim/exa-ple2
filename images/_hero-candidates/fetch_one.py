import json
import os
import socket
import urllib.request
from io import BytesIO

from PIL import Image

socket.setdefaulttimeout(90)

OUT = r"c:\project\images\_hero-candidates"
URL = "https://api.openverse.org/v1/images/?q=modern+house+architecture&license=cc0&page_size=20"

req = urllib.request.Request(URL, headers={"User-Agent": "FasadMix/1.0"})
with urllib.request.urlopen(req, timeout=90) as resp:
    data = json.loads(resp.read())

for i, item in enumerate(data.get("results", [])):
    img_url = item.get("url")
    width = item.get("width")
    height = item.get("height")
    title = (item.get("title") or "")[:50]
    path = os.path.join(OUT, f"arch{i}.jpg")
    print(f"\n{i} meta {width}x{height} {title}")
    try:
        req2 = urllib.request.Request(img_url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req2, timeout=90) as resp2:
            raw = resp2.read()
        with open(path, "wb") as fh:
            fh.write(raw)
        im = Image.open(BytesIO(raw))
        print(" saved", im.size, len(raw) // 1024, "KB")
    except Exception as exc:
        print(" fail", exc)
