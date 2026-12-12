#!/usr/bin/env python3
"""Make the web-sized copies of a travel photo used on index.html.

    python3 _tools/make_web_images.py gallery/NewPlace.jpg [more photos...]

writes gallery/web/NewPlace-900.webp (grid) and gallery/web/NewPlace-2000.webp
(lightbox). Location data (EXIF/GPS) is not copied. Then add one line to the
photo grid in index.html, for example:

  <figure class="photo"><button type="button" data-lightbox="photos"
    data-full="gallery/web/NewPlace-2000.webp" data-original="gallery/NewPlace.jpg"
    data-caption="New Place, Country"><img src="gallery/web/NewPlace-900.webp"
    alt="New Place, Country" loading="lazy" decoding="async"></button>
    <figcaption>New Place, Country</figcaption></figure>

Needs Pillow:  pip install pillow
(Folders starting with "_" are not published by GitHub Pages.)
"""
import os
import sys

from PIL import Image, ImageOps


def save(im, path, long_edge, quality):
    w, h = im.size
    s = min(1.0, long_edge / max(w, h))
    out = im.resize((round(w * s), round(h * s)), Image.LANCZOS) if s < 1 else im
    out.save(path, "WEBP", quality=quality, method=5)
    return os.path.getsize(path)


def main(paths):
    if not paths:
        print(__doc__)
        return 1
    for p in paths:
        folder = os.path.join(os.path.dirname(p) or ".", "web")
        os.makedirs(folder, exist_ok=True)
        stem = os.path.splitext(os.path.basename(p))[0]
        im = ImageOps.exif_transpose(Image.open(p)).convert("RGB")
        a = save(im, os.path.join(folder, stem + "-900.webp"), 900, 78)
        b = save(im, os.path.join(folder, stem + "-2000.webp"), 2000, 80)
        print(f"{p}: {a // 1024} KB grid, {b // 1024} KB large")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
