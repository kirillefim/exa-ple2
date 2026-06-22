"""Hero background from CC-licensed Flickr photo."""
from pathlib import Path

from PIL import Image

SRC = Path(r"c:\project\images\_hero-candidates\flickr_victoria.jpg")
OUT_JPG = Path(r"c:\project\images\hero-bg.jpg")
OUT_WEBP = Path(r"c:\project\images\hero-bg.webp")


def save_assets() -> None:
    img = Image.open(SRC).convert("RGB")
    print("source", img.size)
    img.save(OUT_JPG, format="JPEG", quality=95, optimize=True, subsampling=0)
    img.save(OUT_WEBP, format="WEBP", quality=90, method=6)
    print("saved", OUT_JPG, OUT_WEBP)


if __name__ == "__main__":
    save_assets()
