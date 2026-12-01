#!/usr/bin/env python3
"""Validate the 24 full-canvas transparent PNG exports for Pak Guru Aidan.

Usage:
  python scripts/validate_pak_guru_aidan_png_pack.py public/assets/characters/pak-guru-aidan/png

Requires Pillow: python -m pip install Pillow
This checks export integrity only; it does not certify visual correctness or PSD structure.
"""
from __future__ import annotations

import hashlib
import sys
from pathlib import Path
from PIL import Image

EXPECTED_SIZE = (900, 1200)
EXPECTED = [
    "leg-left.png", "leg-right.png", "torso.png", "shirt.png", "vest.png",
    "jacket-back.png", "arm-left-upper.png", "arm-right-upper.png",
    "arm-left-fore.png", "arm-right-fore.png", "hand-left.png", "hand-right.png",
    "hand-left-open.png", "hand-right-open.png", "hand-right-point.png",
    "neck.png", "head-base.png", "hair.png", "eyebrows.png", "eyes.png",
    "glasses.png", "nose.png", "mouth.png", "facial-hair.png",
]

def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: validate_pak_guru_aidan_png_pack.py <png-directory>")
        return 2
    root = Path(sys.argv[1])
    errors: list[str] = []
    hashes: dict[str, str] = {}
    for name in EXPECTED:
        path = root / name
        if not path.is_file():
            errors.append(f"MISSING: {name}")
            continue
        try:
            with Image.open(path) as source:
                image = source.copy()
            if image.size != EXPECTED_SIZE:
                errors.append(f"SIZE: {name}: {image.size}, expected {EXPECTED_SIZE}")
            if image.mode != "RGBA":
                errors.append(f"MODE: {name}: {image.mode}, expected RGBA")
            if image.mode in ("RGBA", "LA"):
                alpha = image.getchannel("A")
                if alpha.getbbox() is None:
                    errors.append(f"EMPTY: {name}: alpha channel has no visible pixels")
            digest = hashlib.sha256(path.read_bytes()).hexdigest()
            if digest in hashes:
                errors.append(f"DUPLICATE: {name} matches {hashes[digest]}")
            else:
                hashes[digest] = name
        except Exception as exc:
            errors.append(f"UNREADABLE: {name}: {exc}")
    extras = sorted(p.name for p in root.glob("*.png") if p.name not in EXPECTED)
    if extras:
        errors.append("UNEXPECTED PNG FILES: " + ", ".join(extras))
    if errors:
        print("FAIL — PNG export pack is not accepted:")
        for error in errors:
            print(" -", error)
        return 1
    print(f"PASS — {len(EXPECTED)} unique, non-empty, {EXPECTED_SIZE[0]}x{EXPECTED_SIZE[1]} RGBA PNG files.")
    print("Note: this validates file structure only, not layer alignment, visual fidelity, PSD groups or pivots.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
