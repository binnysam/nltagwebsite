# Builds public/brand/new-life-tamil-primary-outlined-logo.svg from the approved primary logo: text converted to paths
# (Oswald Variable at wght 700 - Oswald has no 800 - and Inter SemiBold). Needs fonttools + brotli and the font files; paths are from the author session.
import re,sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
SP="/tmp/claude-0/s/324407372436/scratchpad/fonts/"
osw=TTFont(SP+"pkg-fontsource-variable-oswald-5.3.1/files/oswald-latin-wght-normal.woff2")
osw=instantiateVariableFont(osw,{"wght":700})
inter=TTFont("/usr/share/fonts/opentype/inter/Inter-SemiBold.otf")
def outline(font,text,x,y,size,ls,fill):
    gs=font.getGlyphSet(); cmap=font.getBestCmap(); upm=font['head'].unitsPerEm
    s=size/upm; hm=font['hmtx']
    names=[cmap[ord(c)] for c in text]
    adv=[hm[n][0]*s+ls for n in names]
    total=sum(adv)-ls  # trailing spacing not centred
    cx=x-total/2
    d=[]
    for n,a in zip(names,adv):
        pen=SVGPathPen(gs,ntos=lambda v:("%.2f"%v).rstrip("0").rstrip("."))
        gs[n].draw(TransformPen(pen,(s,0,0,-s,cx,y)))
        d.append(pen.getCommands()); cx+=a
    return '<path d="%s" fill="%s" />'%(" ".join(x for x in d if x),fill)
p="public/brand/new-life-tamil-primary-full-color-logo.svg"
src=open(p,encoding="utf-8").read()
def rep(m):
    a=dict(re.findall(r'([\w-]+)="([^"]*)"',m.group(1)))
    f=osw if "Oswald" in a["font-family"] else inter
    path=outline(f,m.group(2),float(a["x"]),float(a["y"]),float(a["font-size"]),float(a["letter-spacing"]),a["fill"])
    return path.replace("<path ",'<path id="%s" '%a["id"],1)
out=re.sub(r'<text ([^>]*)>([^<]*)</text>',rep,src)
assert "<text" not in out
open("public/brand/new-life-tamil-primary-outlined-logo.svg","w",encoding="utf-8").write(out)
