# Generates the schematic SVG map (viewBox 560x710) for the Gaza-envelope game.
# Usage (from the project root): python3 tools/mapsvg.py > src/assets/map.svg
# The frame must match pinPosition() in src/game.ts. Lat span = lon span * 0.52/0.48 keeps the
# 560x710 aspect (baked into the CSS) and the same km-per-degree ratio as the original design.
LON0, LON_SPAN = 34.23, 0.38
LAT1, LAT_SPAN = 31.54, 0.38 * 0.52 / 0.48
KX, KY = 560/LON_SPAN, 710/LAT_SPAN

def P(lat, lon):
    return ((lon-LON0)*KX, (LAT1-lat)*KY)

def pts(lst):
    return " ".join("%.1f,%.1f" % P(a, b) for a, b in lst)

def path(lst, close=True):
    s = "M" + " L".join("%.1f %.1f" % P(a, b) for a, b in lst)
    return s + (" Z" if close else "")

# coast north of Gaza (from top edge down to Gaza north tip)
north_coast = [(31.69,34.566),(31.66,34.553),(31.63,34.541)]
gaza_coast = [(31.5975,34.528),(31.575,34.503),(31.545,34.470),(31.515,34.435),
              (31.485,34.405),(31.455,34.375),(31.425,34.345),(31.395,34.312),
              (31.365,34.285),(31.335,34.260),(31.310,34.238),(31.290,34.217)]
sinai_coast = [(31.283,34.20)]
egypt_border = [(31.290,34.217),(31.2486,34.2592),(31.2208,34.2706)]
# Gaza / Israel border, north -> south
fence = [(31.5975,34.532),(31.592,34.542),(31.578,34.550),(31.5586,34.5528),
         (31.540,34.560),(31.527,34.565),(31.510,34.545),(31.490,34.517),
         (31.4725,34.485),(31.452,34.4655),(31.428,34.4425),(31.40,34.4205),
         (31.375,34.3925),(31.345,34.3865),(31.315,34.388),(31.285,34.345),
         (31.250,34.300),(31.2208,34.2706)]
isr_egypt = [(31.2208,34.2706),(31.0,34.3745)]

# land = everything east of the coast
land = [(31.69,34.68)] + north_coast + gaza_coast + sinai_coast + [(31.0,34.20),(31.0,34.68)]
gaza = gaza_coast + egypt_border[1:] + fence[::-1][1:]
egypt = [(31.283,34.10),(31.283,34.20),(31.290,34.217)] + egypt_border[1:] + [(31.0,34.3745),(31.0,34.10)]
# fix: egypt polygon starts at left edge coast, goes along border, down to bottom

def build():
    o = []
    o.append('<svg viewBox="0 0 560 710" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="מפה סכמטית של עוטף עזה: הים התיכון ממערב, רצועת עזה במרכז, והיישובים לאורך הגדר">')
    o.append('<defs>'
             '<pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
             '<rect width="8" height="8" fill="#F6DCC8"/><line x1="0" y1="0" x2="0" y2="8" stroke="#E6B995" stroke-width="2.2"/></pattern>'
             '<pattern id="waves" width="46" height="18" patternUnits="userSpaceOnUse">'
             '<path d="M0 9 Q11.5 3 23 9 T46 9" fill="none" stroke="#8FC6DA" stroke-width="1.4"/></pattern>'
             '</defs>')
    o.append('<rect width="560" height="710" fill="#A8D8E8"/>')
    o.append('<rect width="560" height="710" fill="url(#waves)" opacity=".7"/>')
    # shoreline halo + land
    o.append('<path d="%s" fill="none" stroke="#D5EEF4" stroke-width="18" stroke-linejoin="round" opacity=".75"/>' % path(land))
    o.append('<path d="%s" fill="#EFF2CF"/>' % path(land))
    o.append('<path d="%s" fill="#F2DEB0"/>' % path(egypt))
    o.append('<path d="%s" fill="url(#hatch)"/>' % path(gaza))
    o.append('<path d="%s" fill="none" stroke="#A89A78" stroke-width="1.4" stroke-linejoin="round"/>' % path(gaza))
    # israel-egypt border (dotted)
    o.append('<path d="%s" fill="none" stroke="#8E846C" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/>' % path(isr_egypt, False))
    # fence line
    o.append('<path d="%s" fill="none" stroke="#4E4430" stroke-width="2.4" stroke-dasharray="7 4" stroke-linejoin="round"/>' % path(fence, False))
    # labels
    sx, sy = P(31.40, 34.350)
    o.append('<text x="%.0f" y="%.0f" transform="rotate(-50 %.0f %.0f)" text-anchor="middle" direction="rtl" '
             'font-family="Heebo, sans-serif" font-weight="700" font-size="19" letter-spacing="1.5" fill="#54472E">רצועת עזה</text>' % (sx, sy, sx, sy))
    mx, my = P(31.47, 34.30)
    o.append('<text x="%.0f" y="%.0f" text-anchor="middle" direction="rtl" font-family="Frank Ruhl Libre, serif" font-style="italic" font-weight="700" font-size="21" letter-spacing="2" fill="#2F5568">הים התיכון</text>' % (mx, my))
    ex, ey = P(31.16, 34.27)
    o.append('<text x="%.0f" y="%.0f" text-anchor="middle" direction="rtl" font-family="Heebo, sans-serif" font-weight="700" font-size="15" letter-spacing="1" fill="#5A5547">מצרים</text>' % (ex+8, ey))
    ix, iy = P(31.33, 34.56)
    o.append('<text x="%.0f" y="%.0f" text-anchor="middle" direction="rtl" font-family="Frank Ruhl Libre, serif" font-weight="700" font-size="30" letter-spacing="6" fill="#16313F" opacity=".16">ישראל</text>' % (ix-6, iy))
    # north arrow
    o.append('<g transform="translate(40 52)"><path d="M0 -26 L9 6 L0 0 L-9 6 Z" fill="#16313F"/><text y="26" text-anchor="middle" direction="rtl" font-family="Heebo, sans-serif" font-weight="700" font-size="14" fill="#16313F">צפון</text></g>')
    # scale bar (5 km)
    km5 = 5 * KX * (1/(111.32*0.8538))
    x1 = 540 - km5
    o.append('<g transform="translate(0 684)"><path d="M%.1f 0 V-7 H540 V0" fill="none" stroke="#16313F" stroke-width="2"/>'
             '<path d="M%.1f -3.5 H540" stroke="#16313F" stroke-width="2"/>'
             '<text x="%.1f" y="-13" text-anchor="middle" direction="rtl" font-family="Heebo, sans-serif" font-weight="500" font-size="13" fill="#16313F">5 ק״מ</text></g>' % (x1, x1, (x1+540)/2))
    o.append('</svg>')
    return "".join(o)

if __name__ == "__main__":
    print(build())
