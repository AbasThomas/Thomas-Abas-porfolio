"""Turns the six letters of the name into SVG paths (Newsreader, OFL-1.1).
   python3 tools/letters.py  ->  src/world/letters.json"""
import json, glob
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
f = TTFont(glob.glob('node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2')[0])
f = instantiateVariableFont(f, {'wght': 430})
gs, cmap, k = f.getGlyphSet(), f.getBestCmap(), 1000 / f['head'].unitsPerEm
out = {}
for ch in 'Thomas':
    g = gs[cmap[ord(ch)]]
    b = BoundsPen(gs); g.draw(TransformPen(b, (k,0,0,-k,0,0)))
    x0, y0, x1, y1 = b.bounds
    p = SVGPathPen(gs, ntos=lambda v: ('%.1f' % v).rstrip('0').rstrip('.'))
    g.draw(TransformPen(p, (k,0,0,-k,-x0,0)))          # origin: left edge, baseline
    out[ch] = {'d': p.getCommands(), 'w': round(x1-x0), 'top': round(-y0), 'bottom': round(y1)}
json.dump(out, open('src/world/letters.json','w'))
print({c:(v['w'],v['top'],v['bottom'],len(v['d'])) for c,v in out.items()})
