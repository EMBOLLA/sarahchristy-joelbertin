"""
Build every image the site uses from the photographer's originals.

Usage (originals are NOT committed — too heavy):
    python3 scripts/media/build_media.py \
        --hero  path/_DSC1867.webp \
        --masks scripts/media/masks/       # couple.webp, headL.webp, headR.webp (cut-outs from the prototype)
        --save-the-date path/_DSC1879.jpg \
        --story path/_DSC1894.jpg path/_DSC1892.jpg path/_DSC1897.jpg

Outputs:
    public/media/hero/*.webp      layered hero (plate + 3 cut-outs, 2 widths each)
    public/media/*.webp           save-the-date and story photos (2 widths each)
    assets/tickets/face-*.png     faces for the PDF ticket borders

Requires: Pillow, numpy.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public" / "media"
TICKET_ASSETS = ROOT / "assets" / "tickets"

# Layer placement in the original composition, as fractions of the photo width/height
# (measured on the prototype and verified pixel-aligned on the original).
LAYOUT = {
    "couple": (0.2925, 0.319, 0.461),
    "headL": (0.0, 0.0, 0.446),
    "headR": (0.757, 0.28, 0.243),
}
OUTPUT_NAMES = {"couple": "couple", "headL": "head-joel", "headR": "head-sarah"}
# Photographer's watermark, bottom-left of the hero photo (credited in the footer instead).
WATERMARK_BOX = (0.04, 0.72, 0.20, 0.82)


def box_filter(a: np.ndarray, r: int) -> np.ndarray:
    """Mean over a (2r+1)^2 window via integral images (O(1) per pixel)."""
    pad = np.pad(a, ((r + 1, r), (r + 1, r)), mode="edge")
    c = pad.cumsum(0).cumsum(1)
    k = 2 * r + 1
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)


def guided_filter(guide: np.ndarray, src: np.ndarray, r: int, eps: float) -> np.ndarray:
    """He et al. guided filter: snaps an upscaled (blurry) alpha to the photo's real edges."""
    mean_i, mean_p = box_filter(guide, r), box_filter(src, r)
    cov = box_filter(guide * src, r) - mean_i * mean_p
    var = box_filter(guide * guide, r) - mean_i * mean_i
    a = cov / (var + eps)
    b = mean_p - a * mean_i
    return box_filter(a, r) * guide + box_filter(b, r)


def cut_layer(orig: Image.Image, mask_path: Path, layout: tuple[float, float, float]) -> tuple[Image.Image, tuple[int, int]]:
    W, H = orig.size
    lx, ly, lw = layout
    mask_src = Image.open(mask_path).convert("RGBA")
    w = round(lw * W)
    h = round(w * mask_src.height / mask_src.width)
    x, y = round(lx * W), round(ly * H)

    alpha = np.asarray(mask_src.getchannel("A").resize((w, h), Image.LANCZOS)).astype(np.float32) / 255
    # The mask may extend past the photo edge (heads bleed off): crop to the overlap.
    xe, ye = min(w, W - x), min(h, H - y)
    alpha = alpha[:ye, :xe]
    crop = orig.crop((x, y, x + xe, y + ye))
    guide = np.asarray(crop.convert("L")).astype(np.float32) / 255
    refined = np.clip(guided_filter(guide, alpha, r=6, eps=2e-3), 0, 1)
    # Keep the solid interior solid; only edges are refined.
    refined = np.where(alpha > 0.97, 1.0, refined)
    layer = crop.convert("RGBA")
    layer.putalpha(Image.fromarray((refined * 255).astype(np.uint8)))
    return layer, (x, y)


def fit_backdrop(img: np.ndarray, known: np.ndarray, degree: int = 3) -> np.ndarray:
    """
    Model the studio backdrop as a smooth polynomial surface fitted on background pixels only.
    Local inpainting would keep the light halo photographers leave around subjects
    ("ghost" silhouettes); a global fit keeps the original colours and vignette, nothing else.
    """
    h, w = known.shape
    yy, xx = np.mgrid[0:h, 0:w]
    u, v = xx / (w - 1) * 2 - 1, yy / (h - 1) * 2 - 1
    terms = [u ** i * v ** j for i in range(degree + 1) for j in range(degree + 1 - i)]
    design = np.stack([t.ravel() for t in terms], axis=1)
    rows = known.ravel()
    out = np.empty_like(img)
    for ch in range(3):
        coef, *_ = np.linalg.lstsq(design[rows], img[..., ch].ravel()[rows], rcond=None)
        out[..., ch] = (design @ coef).reshape(h, w)
    return out


def save_webp(img: Image.Image, path: Path, widths: tuple[int, ...], quality: int) -> dict[str, list[int]]:
    path.parent.mkdir(parents=True, exist_ok=True)
    sizes = []
    for width in widths:
        width = min(width, img.width)
        out = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
        out.save(path.with_name(f"{path.stem}-{width}.webp"), "WEBP", quality=quality, method=6)
        sizes.append(width)
    return {"widths": sizes, "aspect": [img.width, img.height]}


def build_hero(hero_path: Path, masks_dir: Path, manifest: dict) -> None:
    orig = Image.open(hero_path).convert("RGB")
    W, H = orig.size
    union = np.zeros((H, W), np.float32)
    faces: dict[str, Image.Image] = {}

    for key, layout in LAYOUT.items():
        layer, (x, y) = cut_layer(orig, masks_dir / f"{key}.webp", layout)
        a = np.asarray(layer.getchannel("A")).astype(np.float32) / 255
        union[y:y + a.shape[0], x:x + a.shape[1]] = np.maximum(union[y:y + a.shape[0], x:x + a.shape[1]], a)
        name = OUTPUT_NAMES[key]
        widths = (1400, 760) if key == "couple" else (1200, 640) if key == "headL" else (760, 420)
        manifest[f"hero/{name}"] = save_webp(layer, PUBLIC / "hero" / f"{name}.webp", widths, 82)
        manifest[f"hero/{name}"]["box"] = [x / W, y / H, layer.width / W, layer.height / H]
        if key != "couple":
            faces[name] = layer

    # Plate: original backdrop with people and watermark removed (far from subjects only).
    known = union < 0.02
    known = np.asarray(Image.fromarray(known.astype(np.uint8) * 255).filter(ImageFilter.MinFilter(9))) > 127
    wx0, wy0, wx1, wy1 = WATERMARK_BOX
    known[round(wy0 * H):round(wy1 * H), round(wx0 * W):round(wx1 * W)] = False
    sw, sh = W // 16, H // 16  # smooth surface: low resolution is plenty
    o_small = np.asarray(orig.resize((sw, sh), Image.LANCZOS)).astype(np.float32)
    k_small = np.asarray(Image.fromarray(known.astype(np.uint8) * 255).resize((sw, sh), Image.BOX)) > 250
    # Stay clear of the subjects' light halo.
    k_small = np.asarray(Image.fromarray(k_small.astype(np.uint8) * 255).filter(ImageFilter.MinFilter(15))) > 127
    surface = fit_backdrop(o_small, k_small)
    plate = Image.fromarray(np.clip(surface, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
    manifest["hero/plate"] = save_webp(plate, PUBLIC / "hero" / "plate.webp", (1200, 600), 80)
    edge = np.asarray(plate).astype(np.float32)
    manifest["hero/plate"]["colors"] = {
        "top": "#%02x%02x%02x" % tuple(edge[: H // 20].reshape(-1, 3).mean(0).astype(int)),
        "bottom": "#%02x%02x%02x" % tuple(edge[-H // 20:].reshape(-1, 3).mean(0).astype(int)),
    }

    # PDF ticket borders: modest resolution keeps the PDF light.
    TICKET_ASSETS.mkdir(parents=True, exist_ok=True)
    for name, face in faces.items():
        face.thumbnail((520, 520), Image.LANCZOS)
        face.save(TICKET_ASSETS / f"face-{name.removeprefix('head-')}.png", optimize=True)


def build_photo(src: Path, name: str, manifest: dict, widths: tuple[int, ...]) -> None:
    img = Image.open(src).convert("RGB")
    manifest[name] = save_webp(img, PUBLIC / f"{name}.webp", widths, 76)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--hero", type=Path, required=True)
    parser.add_argument("--masks", type=Path, required=True)
    parser.add_argument("--save-the-date", type=Path, required=True)
    parser.add_argument("--story", type=Path, nargs=3, required=True)
    args = parser.parse_args()

    manifest: dict = {}
    build_hero(args.hero, args.masks, manifest)
    build_photo(args.save_the_date, "save-the-date", manifest, (2400, 1200))
    for index, path in enumerate(args.story, start=1):
        build_photo(path, f"story-{index}", manifest, (1600, 900))

    (ROOT / "src" / "config" / "media.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
