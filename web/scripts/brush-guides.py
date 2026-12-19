"""Brush guides: each kanji as a real brush calligraphy glyph (Yuji Syuku, 楷書, SIL OFL 1.1), one SVG path in KanjiVG's
109 x 109 box, for the Brush mode's background guide (Jay 12-18 18:58: "the background guide image must be from actual
calligraphy set. The current one has the Harai ends looking like Tome").

Usage: python3 scripts/brush-guides.py <YujiSyuku-Regular.ttf> [--out data/kanji/brush-guides.json.gz]
Font: https://github.com/google/fonts/tree/main/ofl/yujisyuku (Copyright 2021 The Yuji Project Authors).
Run from web/. Reads the kanji the site knows (data/kanji/n1..n5.json, extra.json); writes {literal: path}, gzipped (about 12 MB of JSON unpacked; the server reads it once).
"""
import argparse
import gzip
import json
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

BOX = 109.0

ap = argparse.ArgumentParser()
ap.add_argument("font")
ap.add_argument("--out", default="data/kanji/brush-guides.json.gz")
args = ap.parse_args()

font = TTFont(args.font)
upm = font["head"].unitsPerEm
top = font["OS/2"].sTypoAscender           # 880: the em box runs from descender to ascender
scale = BOX / upm
cmap = font.getBestCmap()
glyphs = font.getGlyphSet()

literals = []
for name in ["n5", "n4", "n3", "n2", "n1", "extra"]:
    literals += [k["literal"] for k in json.loads(Path(f"data/kanji/{name}.json").read_text(encoding="utf-8"))]

guides, missing = {}, []
for literal in dict.fromkeys(literals):
    glyph_name = cmap.get(ord(literal))
    if not glyph_name:
        missing.append(literal)
        continue
    pen = SVGPathPen(glyphs, ntos=lambda v: f"{round(v, 1):g}")
    # Font units (y up) -> 109 box (y down), the em square onto the box.
    glyphs[glyph_name].draw(TransformPen(pen, (scale, 0, 0, -scale, 0, top * scale)))
    guides[literal] = pen.getCommands()

Path(args.out).write_bytes(gzip.compress(json.dumps(guides, ensure_ascii=False, separators=(",", ":")).encode("utf-8"), 9, mtime=0))
print(f"brush-guides: {len(guides)} kanji, {len(missing)} not in the font ({''.join(missing[:40])}), "
      f"{Path(args.out).stat().st_size} bytes -> {args.out}")
