#!/usr/bin/env python3
"""Blend the component art (engravings on pure black) into the site background.

The site is dark only, with the VuePress default theme's dark background #22272e.
A hard edge appears where the art's black meets that grey, so each image is:

1. screen-blended with the background colour: black becomes #22272e exactly, white
   stays white, and the greys in between lift smoothly (no banding, no halo);
2. feathered at the edges with a soft elliptical vignette onto the same colour, so
   any line art that touches the border fades out instead of being cut;
3. written as WebP at 600, 1200 and 1774 (full) pixels wide.

The originals are never modified. Usage (needs Pillow and cwebp-capable Pillow):

    python3 scripts/blend-component-art.py <originals-dir> src/.vuepress/public/images/components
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


def main(src_dir, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    for name in FILES:
        img = blend(os.path.join(src_dir, name + ".png"))
        for suffix, width in WIDTHS.items():
            height = round(img.height * width / img.width)
            out = img if width == img.width else img.resize((width, height), Image.LANCZOS)
            target = os.path.join(out_dir, f"{name}-{suffix}.webp")
            out.save(target, "WEBP", quality=82, method=6)
            print(f"{target} {out.size[0]}x{out.size[1]} {os.path.getsize(target) // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
