#!/usr/bin/env python3
"""Blend the component art (engravings on pure black) into the site background.

The site is dark only, with the VuePress default theme's dark background #22272e.
A hard edge appears where the art's black meets that grey, so each image is:

1. screen-blended with the background colour: black becomes #22272e exactly, white
   stays white, and the greys in between lift smoothly (no banding, no halo);
2. feathered at the edges with a soft elliptical vignette onto the same colour, so
   any line art that touches the border fades out instead of being cut;
3. written as WebP at 600, 1200 and 1774 (full) pixels wide, plus a 1200x630 JPEG
   (<name>-og.jpg) for Open Graph and Twitter cards.

With a third argument (the home hero PNG), it also writes og-home.jpg: the hero
centred on the background at 1200x630.

The originals are never modified. Usage (needs Pillow and cwebp-capable Pillow):

    python3 scripts/blend-component-art.py <originals-dir> src/.vuepress/public/images/components \
        [src/.vuepress/public/sas_logo_two.png]
"""
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter

BG = (0x22, 0x27, 0x2E)
WIDTHS = {"sm": 600, "md": 1200, "lg": 1774}
FILES = [
    "plugin-host", "audio-core", "musical-time", "audio-platform", "audio-graph",
    "audio-dsp", "audio-media", "session-model", "timeline-engine", "daw-engine",
    "plugin-sdk", "audio-ui",
]


def feather_mask(size):
    """White centre, fading to black over the outer edge (rounded, very soft)."""
    w, h = size
    mask = Image.new("L", size, 0)
    inset_x, inset_y = int(w * 0.06), int(h * 0.08)
    ImageDraw.Draw(mask).rounded_rectangle(
        (inset_x, inset_y, w - inset_x, h - inset_y), radius=int(h * 0.25), fill=255
    )
    return mask.filter(ImageFilter.GaussianBlur(radius=h * 0.06))


def blend(path):
    art = Image.open(path).convert("RGB")
    bg = Image.new("RGB", art.size, BG)
    lifted = ImageChops.screen(art, bg)
    return Image.composite(lifted, bg, feather_mask(art.size))


OG_SIZE = (1200, 630)


def og_canvas(img):
    """Fit an image inside 1200x630 on the background colour, centred."""
    canvas = Image.new("RGB", OG_SIZE, BG)
    fitted = img.copy()
    fitted.thumbnail(OG_SIZE, Image.LANCZOS)
    canvas.paste(fitted, ((OG_SIZE[0] - fitted.width) // 2, (OG_SIZE[1] - fitted.height) // 2))
    return canvas


def save_og(img, target):
    og_canvas(img).save(target, "JPEG", quality=85, optimize=True, progressive=True)
    print(f"{target} {OG_SIZE[0]}x{OG_SIZE[1]} {os.path.getsize(target) // 1024} KB")


def main(src_dir, out_dir, hero=None):
    os.makedirs(out_dir, exist_ok=True)
    if hero:
        save_og(Image.open(hero).convert("RGB"), os.path.join(out_dir, "og-home.jpg"))
    for name in FILES:
        img = blend(os.path.join(src_dir, name + ".png"))
        save_og(img, os.path.join(out_dir, f"{name}-og.jpg"))
        for suffix, width in WIDTHS.items():
            height = round(img.height * width / img.width)
            out = img if width == img.width else img.resize((width, height), Image.LANCZOS)
            target = os.path.join(out_dir, f"{name}-{suffix}.webp")
            out.save(target, "WEBP", quality=82, method=6)
            print(f"{target} {out.size[0]}x{out.size[1]} {os.path.getsize(target) // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) not in (3, 4):
        sys.exit(__doc__)
    main(*sys.argv[1:])
