"""
Pravi podskupove fontova za sajt (samo znakovi koje sajt koristi).

1. Preuzmite originale sa github.com/google/fonts (folder ofl/):
   fraunces/Fraunces[SOFT,WONK,opsz,wght].ttf      -> fraunces.ttf
   fraunces/Fraunces-Italic[SOFT,WONK,opsz,wght].ttf -> fraunces-italic.ttf
   manrope/Manrope[wght].ttf                        -> manrope.ttf
   ibmplexmono/IBMPlexMono-Regular.ttf              -> plexmono.ttf
2. pip install fonttools brotli
3. python tools/subset-fonts.py <folder_sa_originalima> assets/fonts

Ako na sajt dodate nove znakove, dopunite UNICODES ispod.
"""
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

src, out = sys.argv[1], sys.argv[2]
UNICODES = "U+0020-007E,U+00A0-00FF,U+0106-0107,U+010C-010D,U+0110-0111,U+0160-0161,U+017D-017E,U+2013-2014,U+2018-201E,U+2022,U+2026,U+2032-2033,U+2190-2199,U+2212,U+2122"
jobs = [
    ("fraunces.ttf", "fraunces.woff2", {"SOFT": 50, "WONK": 0, "wght": (300, 400), "opsz": (9, 144)}),
    ("fraunces-italic.ttf", "fraunces-italic.woff2", {"SOFT": 50, "WONK": 0, "wght": (300, 400), "opsz": (9, 144)}),
    ("manrope.ttf", "manrope.woff2", {"wght": (400, 600)}),
    ("plexmono.ttf", "plex-mono.woff2", None),
]
for name, target, limits in jobs:
    font = TTFont(f"{src}/{name}")
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "tnum", "lnum"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    opts.desubroutinize = True
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=subset.parse_unicodes(UNICODES))
    sub.subset(font)
    if limits:
        axes = {a.axisTag for a in font["fvar"].axes}
        font = instancer.instantiateVariableFont(font, {k: v for k, v in limits.items() if k in axes})
    font.flavor = "woff2"
    font.save(f"{out}/{target}")
    print(target, "ok")
