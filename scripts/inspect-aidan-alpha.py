#!/usr/bin/env python3
"""Read-only alpha-channel diagnostics for a single 8-bit RGBA PNG.

This tool never edits the source. It reports whether a checkerboard-looking
background is represented by alpha or is baked into RGB, and emits pixel
statistics for review. It does not create semantic body-part masks.
"""
from __future__ import annotations
import json, struct, sys, zlib
from pathlib import Path

SIG = b"\x89PNG\r\n\x1a\n"

def paeth(a: int, b: int, c: int) -> int:
    p = a + b - c
    pa, pb, pc = abs(p-a), abs(p-b), abs(p-c)
    return a if pa <= pb and pa <= pc else (b if pb <= pc else c)

def inspect(path: Path) -> dict:
    raw = path.read_bytes()
    if not raw.startswith(SIG):
        raise ValueError("not a PNG")
    pos, width, height, depth, color, interlace = 8, 0, 0, 0, 0, 0
    compressed = bytearray()
    while pos < len(raw):
        n = struct.unpack(">I", raw[pos:pos+4])[0]; pos += 4
        kind = raw[pos:pos+4]; pos += 4
        data = raw[pos:pos+n]; pos += n
        crc = struct.unpack(">I", raw[pos:pos+4])[0]; pos += 4
        if zlib.crc32(kind + data) & 0xffffffff != crc:
            raise ValueError(f"CRC mismatch in {kind.decode('ascii')}")
        if kind == b"IHDR":
            width, height, depth, color, comp, filt, interlace = struct.unpack(">IIBBBBB", data)
        elif kind == b"IDAT":
            compressed.extend(data)
        elif kind == b"IEND":
            break
    if depth != 8 or color != 6 or interlace != 0:
        raise ValueError(f"expected non-interlaced 8-bit RGBA; got depth={depth}, color_type={color}, interlace={interlace}")
    stride = width * 4
    decoded = zlib.decompress(compressed)
    if len(decoded) != height * (stride + 1):
        raise ValueError("unexpected decompressed scanline size")
    pixels = bytearray(height * stride)
    for y in range(height):
        off = y * (stride + 1)
        f = decoded[off]
        src = decoded[off+1:off+1+stride]
        row = y * stride
        for x in range(stride):
            left = pixels[row+x-4] if x >= 4 else 0
            up = pixels[row-stride+x] if y else 0
            ul = pixels[row-stride+x-4] if y and x >= 4 else 0
            predictor = 0 if f == 0 else left if f == 1 else up if f == 2 else ((left+up)//2 if f == 3 else paeth(left,up,ul))
            pixels[row+x] = (src[x] + predictor) & 255
    alpha_zero = alpha_partial = alpha_full = 0
    min_x, min_y, max_x, max_y = width, height, -1, -1
    border_alpha_zero = border_alpha_nonzero = 0
    for y in range(height):
        for x in range(width):
            a = pixels[y*stride + x*4 + 3]
            if a == 0: alpha_zero += 1
            elif a == 255: alpha_full += 1
            else: alpha_partial += 1
            if a:
                min_x, min_y = min(min_x,x), min(min_y,y)
                max_x, max_y = max(max_x,x), max(max_y,y)
            if x == 0 or y == 0 or x == width-1 or y == height-1:
                if a == 0: border_alpha_zero += 1
                else: border_alpha_nonzero += 1
    total = width * height
    return {
        "file": str(path), "width": width, "height": height,
        "format": "PNG RGBA 8-bit", "pixels": total,
        "alpha_zero": alpha_zero, "alpha_partial": alpha_partial, "alpha_full": alpha_full,
        "alpha_zero_percent": round(alpha_zero * 100 / total, 4),
        "visible_alpha_bbox": None if max_x < 0 else [min_x,min_y,max_x+1,max_y+1],
        "border_alpha_zero": border_alpha_zero, "border_alpha_nonzero": border_alpha_nonzero,
        "checkerboard_is_proven_transparent": alpha_zero > 0,
        "interpretation": ("alpha channel contains transparent pixels; RGB background still requires visual edge review"
                           if alpha_zero else "NO transparent pixels: checkerboard-looking field is baked into opaque pixels"),
        "limitations": ["does not remove background", "does not certify matte quality",
                        "does not generate semantic body-part masks", "does not alter source"]
    }

if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("usage: python3 scripts/inspect-aidan-alpha.py <source.png>")
    print(json.dumps(inspect(Path(sys.argv[1])), indent=2))
