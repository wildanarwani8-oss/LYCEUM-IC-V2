#!/usr/bin/env python3
"""Regression tests for the Pak Guru Aidan 24-PNG export-pack validator.

Run from the repository root:
  python -m unittest tests/test_validate_pak_guru_aidan_png_pack.py
Requires Pillow (the same dependency as the validator).
"""
from __future__ import annotations

import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from PIL import Image

REPO_ROOT = Path(__file__).resolve().parents[1]
VALIDATOR = REPO_ROOT / "scripts" / "validate_pak_guru_aidan_png_pack.py"
EXPECTED = [
    "leg-left.png", "leg-right.png", "torso.png", "shirt.png", "vest.png",
    "jacket-back.png", "arm-left-upper.png", "arm-right-upper.png",
    "arm-left-fore.png", "arm-right-fore.png", "hand-left.png", "hand-right.png",
    "hand-left-open.png", "hand-right-open.png", "hand-right-point.png",
    "neck.png", "head-base.png", "hair.png", "eyebrows.png", "eyes.png",
    "glasses.png", "nose.png", "mouth.png", "facial-hair.png",
]


class PngPackValidatorTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name) / "png"
        self.root.mkdir()
        self.make_valid_pack()

    def make_valid_pack(self) -> None:
        for index, name in enumerate(EXPECTED):
            image = Image.new("RGBA", (900, 1200), (index + 1, 30, 60, 0))
            image.putpixel((index, index), (index + 1, 30, 60, 255))
            image.save(self.root / name)

    def run_validator(self) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [sys.executable, str(VALIDATOR), str(self.root)],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            check=False,
        )

    def test_accepts_24_unique_full_canvas_rgba_exports(self) -> None:
        result = self.run_validator()
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("PASS", result.stdout)
        self.assertIn("24 unique", result.stdout)

    def test_rejects_missing_layer(self) -> None:
        (self.root / EXPECTED[0]).unlink()
        result = self.run_validator()
        self.assertEqual(result.returncode, 1)
        self.assertIn("MISSING:", result.stdout)

    def test_rejects_wrong_dimensions(self) -> None:
        Image.new("RGBA", (899, 1200), (1, 2, 3, 255)).save(self.root / EXPECTED[0])
        result = self.run_validator()
        self.assertEqual(result.returncode, 1)
        self.assertIn("SIZE:", result.stdout)

    def test_rejects_non_rgba_mode(self) -> None:
        Image.new("RGB", (900, 1200), (1, 2, 3)).save(self.root / EXPECTED[0])
        result = self.run_validator()
        self.assertEqual(result.returncode, 1)
        self.assertIn("MODE:", result.stdout)

    def test_rejects_empty_alpha(self) -> None:
        Image.new("RGBA", (900, 1200), (1, 2, 3, 0)).save(self.root / EXPECTED[0])
        result = self.run_validator()
        self.assertEqual(result.returncode, 1)
        self.assertIn("EMPTY:", result.stdout)

    def test_rejects_duplicate_file_content(self) -> None:
        (self.root / EXPECTED[1]).write_bytes((self.root / EXPECTED[0]).read_bytes())
        result = self.run_validator()
        self.assertEqual(result.returncode, 1)
        self.assertIn("DUPLICATE:", result.stdout)

    def test_rejects_unexpected_png(self) -> None:
        Image.new("RGBA", (900, 1200), (1, 2, 3, 255)).save(self.root / "extra.png")
        result = self.run_validator()
        self.assertEqual(result.returncode, 1)
        self.assertIn("UNEXPECTED PNG FILES:", result.stdout)

    def test_rejects_unreadable_layer(self) -> None:
        (self.root / EXPECTED[0]).write_bytes(b"not a png")
        result = self.run_validator()
        self.assertEqual(result.returncode, 1)
        self.assertIn("UNREADABLE:", result.stdout)


if __name__ == "__main__":
    unittest.main()
