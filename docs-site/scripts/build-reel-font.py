"""Rebuild the Immersive word and route subset. No font tooling is needed at runtime.

    uv run --with 'fonttools[woff]==4.65.0' docs-site/scripts/build-reel-font.py
"""

import json
import math
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.misc.bezierTools import splitQuadraticAtT
from fontTools.pens.basePen import decomposeQuadraticSegment
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables.TupleVariation import TupleVariation

FONTS = Path(__file__).resolve().parents[1] / "public" / "fonts"
OUTLINES = Path(__file__).resolve().parents[1] / "app/cosmos/reel/outlines.json"
LETTERS = sorted(set("CosmosDelhiGoa"))
WEIGHTS = (400, 700, 800)
# The Heavy file uses a later Lato drawing. Start its contours at the
# corresponding Regular/Bold landmarks, including the counters of a and e.
HEAVY_STARTS = {"a": (21, 8), "e": (35, 5), "h": (21,), "G": (39,)}


def contours(glyph, letter, weight):
    starts = HEAVY_STARTS.get(letter, ()) if weight == 800 else ()
    first = 0
    loops = {}
    for end in glyph.endPtsOfContours:
        i = next((s for s in starts if first <= s <= end), first)
        indices = list(range(i, end + 1)) + list(range(first, i))
        points = [(glyph.coordinates[k], glyph.flags[k] & 1) for k in indices]
        if letter == "G" and weight == 800:
            # G's rounded terminal has an implicit midpoint in Heavy.
            j = indices.index(23)
            a, b = points[j - 1][0], points[j][0]
            points.insert(j, (tuple((x + y) / 2 for x, y in zip(a, b)), 1))
        knots = [k for k, (_, on) in enumerate(points) if on]
        assert knots[0] == 0
        points.append(points[0])
        loops[i] = [
            [p for p, _ in points[a:b + 1]]
            for a, b in zip(knots, knots[1:] + [len(points) - 1])
        ]
        first = end + 1
    return [loops[i] for i in starts] if starts else list(loops.values())


def quadratics(points, count):
    """Split curves without changing their shapes, keeping matching point counts."""
    curves = []
    start = points[0]
    for control, end in decomposeQuadraticSegment(points[1:]):
        curves.append((start, control, end))
        start = end
    while len(curves) < count:
        longest = max(range(len(curves)), key=lambda i: sum(
            (a - b) ** 2 for a, b in zip(curves[i][0], curves[i][-1])
        ))
        curves[longest:longest + 1] = splitQuadraticAtT(*curves[longest], 0.5)
    return curves


def masters(fonts, letter):
    pens = [TTGlyphPen(None) for _ in fonts]
    shapes = [
        contours(font["glyf"][letter], letter, w)
        for font, w in zip(fonts, WEIGHTS)
    ]
    for loops in zip(*shapes, strict=True):
        for pen, loop in zip(pens, loops):
            pen.moveTo(loop[0][0])
        for segments in zip(*loops, strict=True):
            count = max(map(len, segments)) - 2
            for pen, points in zip(pens, segments):
                if count == 0:
                    pen.lineTo(points[-1])
                else:
                    for _, control, end in quadratics(points, count):
                        pen.qCurveTo(control, end)
        for pen in pens:
            pen.closePath()
    return [pen.glyph() for pen in pens]


def outline(glyph, letter):
    """Flatten Regular once, within one font unit of each quadratic (0.2px at 400px)."""
    result = []
    for loop in contours(glyph, letter, 400):
        points = []
        for segment in loop:
            if len(segment) == 2:
                points.append(tuple(segment[0]))
                continue
            for a, b, c in quadratics(segment, 1):
                curvature = math.hypot(*(x - 2*y + z for x, y, z in zip(a, b, c)))
                count = max(1, math.ceil(math.sqrt(curvature / 4)))
                for i in range(count):
                    t = i / count
                    points.append(tuple(round((1-t)**2*x + 2*t*(1-t)*y + t*t*z)
                                        for x, y, z in zip(a, b, c)))
        # The pen plan expects clockwise contours in screen coordinates,
        # including both rings of the o. Font coordinates point upwards.
        if sum(x*v - y*u for (x, y), (u, v) in zip(points, points[1:] + points[:1])) > 0:
            points.reverse()
        result.append(points)
    return result


def build():
    fonts = [TTFont(FONTS / f"lato-{w}.woff2") for w in WEIGHTS]
    glyphs = {".notdef": TTGlyphPen(None).glyph(), "space": TTGlyphPen(None).glyph()}
    variations = {}
    # Relative to 400, the 700 master peaks at 75% of the weight axis.
    # The last quarter blends the two heavier masters.
    for letter in LETTERS:
        base, bold, heavy = masters(fonts, letter)
        glyphs[letter] = base
        variations[letter] = []
        for target, font, support in zip((bold, heavy), fonts[1:], ((0, .75, 1), (.75, 1, 1))):
            assert base.flags == target.flags
            deltas = list(target.coordinates - base.coordinates)
            width = font["hmtx"][letter][0] - fonts[0]["hmtx"][letter][0]
            deltas += [(0, 0), (width, 0), (0, 0), (0, 0)]  # phantom metric points
            variations[letter].append(TupleVariation({"wght": support}, deltas))

    outlines = {c: outline(glyphs[c], c) for c in sorted(set("Cosmos"))}
    OUTLINES.write_text(json.dumps(outlines, separators=(",", ":")) + "\n")
    fb = FontBuilder(2000, isTTF=True)
    fb.setupGlyphOrder(list(glyphs))
    fb.setupCharacterMap({32: "space", **{ord(c): c for c in LETTERS}})
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics({c: fonts[0]["hmtx"][c] for c in glyphs})
    fb.setupHorizontalHeader(ascent=1974, descent=-426)
    fb.setupOS2(sTypoAscender=1610, sTypoDescender=-390, sTypoLineGap=400,
                usWinAscent=1974, usWinDescent=426, fsSelection=64)
    fb.setupNameTable({
        "familyName": "Cosmos Reel", "styleName": "Regular",
        "fullName": "Cosmos Reel Regular", "psName": "CosmosReel-Regular",
        "uniqueFontIdentifier": "1.000;CosmosReel-Regular", "version": "Version 1.000",
        "copyright": "\n".join(fonts[i]["name"].getDebugName(0) for i in (0, 2)),
        "description": "Variable subset of Lato Regular, Bold and Heavy for the Cosmos reel.",
        "licenseDescription": "SIL Open Font License, Version 1.1",
        "licenseInfoURL": "https://openfontlicense.org/",
    })
    fb.setupPost()
    fb.setupFvar([("wght", 400, 400, 800, "Weight")], [
        {"location": {"wght": w}, "stylename": style}
        for w, style in zip(WEIGHTS, ("Regular", "Bold", "Heavy"))
    ])
    fb.setupGvar(variations)
    fb.setupStat([{"tag": "wght", "name": "Weight"}])
    fb.font["head"].created = fb.font["head"].modified = fonts[-1]["head"].modified
    fb.font.recalcTimestamp = False
    fb.font.flavor = "woff2"
    fb.save(FONTS / "cosmos-reel.woff2")


if __name__ == "__main__":
    build()
