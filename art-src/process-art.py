#!/usr/bin/env python3
"""Convert raw storybook paintings into compact webp assets for the PWA."""
from __future__ import annotations

from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

RAW = Path("/workspace/hebrew-kids-app/art-src/raw")
OUT = Path("/workspace/hebrew-kids-app/src/assets/art")
OUT.mkdir(parents=True, exist_ok=True)

def save_webp(im: Image.Image, dest: Path, quality: int, max_w: int, max_h: int | None = None) -> None:
    im = im.convert("RGBA") if im.mode == "RGBA" else im.convert("RGB")
    w, h = im.size
    mh = max_h or 10_000
    scale = min(max_w / w, mh / h, 1.0)
    if scale < 1:
        im = im.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.Resampling.LANCZOS)
    # Drop unused alpha for opaque backgrounds
    if im.mode == "RGBA":
        a = np.array(im.getchannel("A"))
        if a.min() >= 250:
            im = im.convert("RGB")
    dest.parent.mkdir(parents=True, exist_ok=True)
    kw = dict(format="WEBP", quality=quality, method=6)
    if im.mode == "RGBA":
        kw["lossless"] = False
    im.save(dest, **kw)
    print(f"  {dest.name:22} {dest.stat().st_size/1024:6.1f} KB  {im.size[0]}x{im.size[1]} {im.mode}")

def knock_out(im: Image.Image, thresh: float = 32, feather: int = 2) -> Image.Image:
    rgba = im.convert("RGBA")
    arr = np.array(rgba)
    h, w = arr.shape[:2]
    rgb = arr[:, :, :3].astype(np.int16)
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    bg = np.median(border, axis=0)
    dist = np.sqrt(((rgb - bg) ** 2).sum(axis=2))
    near = dist < thresh
    visited = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()
    for x in range(w):
        if near[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if near[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if near[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if near[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))
    while q:
        y, x = q.popleft()
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and near[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))
    alpha = np.where(visited, 0, 255).astype(np.uint8)
    arr[:, :, 3] = alpha
    out = Image.fromarray(arr, "RGBA")
    if feather:
        # Soften only the edge: blur alpha, keep interior solid
        blurred = out.split()[3].filter(ImageFilter.GaussianBlur(feather))
        ba = np.array(blurred)
        # Where original was solid, keep solid; where original was empty stay empty;
        # only the fringe (blurred mid values next to the mask) gets softness.
        solid = alpha == 255
        empty = visited
        mixed = ba.astype(np.int16)
        mixed[solid] = np.maximum(mixed[solid], 255)
        mixed[empty & (ba < 8)] = 0
        out.putalpha(Image.fromarray(mixed.clip(0, 255).astype(np.uint8)))
    return out

def trim(im: Image.Image, pad: int = 8) -> Image.Image:
    a = np.array(im.split()[3])
    ys, xs = np.where(a > 12)
    if len(xs) == 0:
        return im
    l, r = max(0, xs.min() - pad), min(im.width, xs.max() + 1 + pad)
    t, b = max(0, ys.min() - pad), min(im.height, ys.max() + 1 + pad)
    return im.crop((l, t, r, b))

def split_row(im: Image.Image, expected: int) -> list[Image.Image]:
    """Split a knocked-out sheet into left-to-right figures using x-projection gaps."""
    a = np.array(im.split()[3])
    col = (a > 20).any(axis=0)
    # find runs of content
    runs: list[tuple[int, int]] = []
    in_run = False
    start = 0
    for i, v in enumerate(col):
        if v and not in_run:
            in_run = True
            start = i
        elif not v and in_run:
            in_run = False
            runs.append((start, i))
    if in_run:
        runs.append((start, len(col)))
    # merge tiny gaps (whiskers / shadows)
    merged: list[tuple[int, int]] = []
    for s, e in runs:
        if merged and s - merged[-1][1] < max(8, im.width // 80):
            merged[-1] = (merged[-1][0], e)
        elif e - s >= 8:
            merged.append((s, e))
    if len(merged) != expected:
        # fall back to even slices of the content span
        print(f"    warning: found {len(merged)} blobs, expected {expected}; using even slices")
        if not merged:
            return [im] * expected
        lo, hi = merged[0][0], merged[-1][1]
        step = (hi - lo) / expected
        merged = [(int(lo + i * step), int(lo + (i + 1) * step)) for i in range(expected)]
    out = []
    for s, e in merged:
        pad = 6
        crop = im.crop((max(0, s - pad), 0, min(im.width, e + pad), im.height))
        out.append(trim(crop, pad=4))
    return out

def main() -> None:
    print("Backgrounds")
    bgs = {
        "bg-home.jpg": ("bg-home.webp", 72, 720, 1280),
        "bg-garden.jpg": ("bg-garden.webp", 72, 960, 720),
        "bg-sea.jpg": ("bg-sea.webp", 72, 960, 720),
        "bg-room.jpg": ("bg-room.webp", 72, 960, 720),
        "bg-school.jpg": ("bg-school.webp", 72, 960, 720),
        "bg-forest.jpg": ("bg-forest.webp", 72, 960, 720),
        "bg-night.jpg": ("bg-night.webp", 72, 960, 720),
        "bg-rain.jpg": ("bg-rain.webp", 72, 960, 720),
        "bg-moon.jpg": ("bg-moon.webp", 72, 960, 720),
        "bg-prizes.jpg": ("bg-prizes.webp", 72, 960, 720),
    }
    for src, (name, q, mw, mh) in bgs.items():
        save_webp(Image.open(RAW / src), OUT / name, q, mw, mh)

    print("Characters")
    singles = {
        "char-girl.jpg": "girl",
        "char-boy.jpg": "boy",
        "char-elephant.jpg": "elephant",
        "char-turtle.jpg": "turtle",
    }
    for src, name in singles.items():
        cut = trim(knock_out(Image.open(RAW / src)))
        save_webp(cut, OUT / f"char-{name}.webp", 82, 560, 560)

    sheets = [
        ("sheet-family.jpg", ["dad", "mom", "grandpa", "grandma", "teacher"]),
        ("sheet-animals-a.jpg", ["monkey", "dog", "cat", "hedgehog", "rabbit", "mouse", "bird"]),
        ("sheet-animals-b.jpg", ["horse", "camel", "cow", "fish", "butterfly", "alien", "owl"]),
    ]
    for src, names in sheets:
        print(f"  splitting {src}")
        cut = knock_out(Image.open(RAW / src), thresh=30)
        parts = split_row(cut, len(names))
        for name, part in zip(names, parts):
            save_webp(part, OUT / f"char-{name}.webp", 82, 480, 480)

    total = sum(p.stat().st_size for p in OUT.glob("*.webp"))
    print(f"TOTAL {total/1024:.1f} KB in {OUT}")

if __name__ == "__main__":
    main()
