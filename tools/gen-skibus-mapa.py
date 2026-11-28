#!/usr/bin/env python3
"""Mapka zastávek skibusu pro průvodce na TV (tv/skibus-mapa.js).

Podklad: OpenStreetMap (© přispěvatelé OSM, ODbL) – ulice, řeka, domy. Mapa je vložená přímo
do stránky jako SVG, takže nepotřebuje žádný mapový server ani internet.

Polohy zastávek (ověřeno 25. 11. 2026):
  - hotel PROM: zastávka v OSM (Svoboda nad Úpou, hotel PROM, IREDO 5213801/2).
  - Měšťanský dům: v OSM jen restaurace; zastávka je u ní na jihovýchodním rohu náměstí
    (Pavel ji 25. 11. vyznačil do náhledu mapky; video youtu.be/ZX8HJqZ1YBQ 1:48).
  - Sokolovna: v OSM chybí. Podle videa (2:52) vede pěšina z konce Tyršovy ulice přímo na Úpskou,
    zastávka směr Pec / Janské Lázně je na straně u řeky. Sedí i pořadí v jízdním řádu
    (Měšťanský dům +1 min, hotel PROM +2 min). Pavel polohu 25. 11. potvrdil.
Pěší cesty podle Pavla: z vily Luční na náměstí, po náměstí k Měšťanskému domu,
na Sokolovnu z rohu náměstí nahoru Tyršovou ulicí.

Použití:  python3 tools/gen-skibus-mapa.py [osm.json]
Bez argumentu stáhne data z Overpass API.
"""
import json, math, sys, urllib.parse, urllib.request, heapq, os

BBOX = (50.6215, 15.8020, 50.6360, 15.8250)          # stahovaná oblast (j, z, s, v)
VIEW = (50.62395, 15.80830, 50.63405, 15.82200)      # zobrazená oblast
SCALE = 0.62                                          # px na metr
LAT0 = (VIEW[0] + VIEW[2]) / 2

VILA = (50.62545, 15.81360)
MD = (50.625746, 15.816925)
TYRSOVA_JIH = (50.62586, 15.81639)    # začátek Tyršovy na náměstí
SOKOL = (50.627929, 15.815890)
PROM = (50.63278, 15.81053)

KX = 111320 * math.cos(math.radians(LAT0)) * SCALE
KY = 110574 * SCALE
W = round((VIEW[3] - VIEW[1]) * KX)
H = round((VIEW[2] - VIEW[0]) * KY)


def xy(lat, lon):
    return ((lon - VIEW[1]) * KX, (VIEW[2] - lat) * KY)


def nacti():
    if len(sys.argv) > 1:
        return json.load(open(sys.argv[1]))
    q = ('[out:json][timeout:90][bbox:%s,%s,%s,%s];(way[highway];way[waterway=river];way[natural=water];way[building];);out geom;'
         % BBOX)
    req = urllib.request.Request('https://overpass-api.de/api/interpreter',
                                 data=urllib.parse.urlencode({'data': q}).encode(),
                                 headers={'User-Agent': 'villa-rudolf-tv-mapa/1.0'})
    return json.load(urllib.request.urlopen(req, timeout=180))


def cesta(g):
    pts = [xy(p['lat'], p['lon']) for p in g]
    return 'M' + 'L'.join('%.1f %.1f' % p for p in pts)


def uvnitr(g, okraj=40):
    return any(-okraj < x < W + okraj and -okraj < y < H + okraj for x, y in (xy(p['lat'], p['lon']) for p in g))


def pesky(d, cile, start=VILA, typy=None):
    """Nejkratší cesta po ulicích ze startu (metry + body cesty); typy = jen tyto druhy silnic."""
    G, P = {}, {}
    for e in d['elements']:
        t = e.get('tags', {})
        if e['type'] != 'way' or 'highway' not in t or t['highway'] in ('track',):
            continue
        if typy and t['highway'] not in typy:
            continue
        for n, p in zip(e['nodes'], e['geometry']):
            P[n] = (p['lat'], p['lon'])
        for a, b in zip(e['nodes'], e['nodes'][1:]):
            L = math.dist(xy(*P[a]), xy(*P[b])) / SCALE
            G.setdefault(a, []).append((b, L)); G.setdefault(b, []).append((a, L))

    def nejbl(ll):
        q = xy(*ll)
        return min(P, key=lambda n: math.dist(xy(*P[n]), q))
    s = nejbl(start); D = {s: 0}; prev = {}; h = [(0, s)]
    while h:
        c, u = heapq.heappop(h)
        if c > D[u]:
            continue
        for v, L in G.get(u, []):
            if c + L < D.get(v, 1e18):
                D[v] = c + L; prev[v] = u; heapq.heappush(h, (c + L, v))
    out = {}
    for k, ll in cile.items():
        n = nejbl(ll); body = [n]
        while body[-1] in prev:
            body.append(prev[body[-1]])
        out[k] = (D[n], [P[b] for b in reversed(body)])
    return out


def main():
    d = nacti()
    budovy, ulice, hlavni, reka, voda = [], [], [], [], []
    for e in d['elements']:
        if e['type'] != 'way' or not e.get('geometry') or not uvnitr(e['geometry']):
            continue
        t = e['tags']; g = e['geometry']
        if 'building' in t:
            budovy.append(cesta(g) + 'Z')
        elif t.get('waterway') == 'river':
            reka.append(cesta(g))
        elif t.get('natural') == 'water':
            voda.append(cesta(g) + 'Z')
        elif t.get('highway') in ('secondary', 'primary', 'tertiary'):
            hlavni.append(cesta(g))
        elif t.get('highway') in ('residential', 'living_street', 'pedestrian', 'service', 'unclassified', 'footway', 'steps'):
            ulice.append(cesta(g))

    pc = pesky(d, {'md': MD, 'tyrsova': TYRSOVA_JIH, 'prom': PROM})
    # na Sokolovnu: k Tyršově a pak celou Tyršovou na sever (cesta podle Pavla, ne nejkratší přes Starou alej)
    tyrs = sorted({(p['lat'], p['lon']) for e in d['elements'] if e.get('tags', {}).get('name') == 'Tyršova'
                   for p in e.get('geometry', [])}, key=lambda b: b[0])
    body = pc['tyrsova'][1] + [b for b in tyrs if b[0] > TYRSOVA_JIH[0]] + [SOKOL]
    pc['sokol'] = (sum(math.dist(xy(*a), xy(*b)) for a, b in zip(body, body[1:])) / SCALE, body)
    del pc['tyrsova']
    for k, (m, _) in pc.items():
        print('pěšky z vily na %s: %d m, %.1f min (4,5 km/h)' % (k, m, m / 75), file=sys.stderr)

    # trasa linky 3: od Měšťanského domu po hlavních silnicích k hotelu PROM
    linka3 = [MD] + pesky(d, {'prom': PROM}, start=MD, typy=('secondary', 'tertiary', 'primary'))['prom'][1] + [PROM]

    def mark(ll, r, cls):
        x, y = xy(*ll)
        return '<circle cx="%.1f" cy="%.1f" r="%d" class="%s"/>' % (x, y, r, cls)

    def bus(ll, barva):
        x, y = xy(*ll)
        return ('<g transform="translate(%.1f %.1f)"><circle r="17" fill="%s" stroke="#16241f" stroke-width="4"/>'
                '<path d="M-7 -8h14a2 2 0 0 1 2 2v11h-18v-11a2 2 0 0 1 2-2zM-9 -1h18M-5 5v3M5 5v3" fill="none" stroke="#1b1a12" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
                '<circle cx="-4.5" cy="2" r="1.4" fill="#1b1a12"/><circle cx="4.5" cy="2" r="1.4" fill="#1b1a12"/></g>') % (x, y, barva)

    def popis(ll, text, dx, dy, anchor='start', cls='lb'):
        x, y = xy(*ll)
        return '<text x="%.1f" y="%.1f" text-anchor="%s" class="%s">%s</text>' % (x + dx, y + dy, anchor, cls, text)

    vx, vy = xy(*VILA)
    svg = [
        '<svg class="sbmapa-svg" viewBox="0 0 %d %d" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mapa zastávek skibusu u Villa Rudolf">' % (W, H),
        '<style>.b{fill:rgba(255,253,246,.09)}.u{fill:none;stroke:rgba(255,253,246,.30);stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}'
        '.h{fill:none;stroke:rgba(255,253,246,.55);stroke-width:6;stroke-linecap:round;stroke-linejoin:round}'
        '.r{fill:none;stroke:#3f86b8;stroke-width:7;stroke-linecap:round;stroke-linejoin:round}.w{fill:#3f86b8}'
        '.l3{fill:none;stroke:#F2D200;stroke-width:9;stroke-linecap:round;stroke-linejoin:round;opacity:.9}'
        '.pe{fill:none;stroke:#FFFDF6;stroke-width:4.5;stroke-dasharray:1 10;stroke-linecap:round;stroke-linejoin:round}'
        '.lb{font:700 25px Figtree,Helvetica,Arial,sans-serif;fill:#FFFDF6;paint-order:stroke;stroke:#16241f;stroke-width:7px;stroke-linejoin:round}'
        '.lv{font:800 27px Figtree,Helvetica,Arial,sans-serif;fill:#E9B949;paint-order:stroke;stroke:#16241f;stroke-width:7px;stroke-linejoin:round}'
        '.ls{font:600 17px Figtree,Helvetica,Arial,sans-serif;fill:rgba(255,253,246,.72);paint-order:stroke;stroke:#16241f;stroke-width:6px;stroke-linejoin:round}'
        '.lr{font:italic 600 19px Figtree,Helvetica,Arial,sans-serif;fill:#6fb0dd;paint-order:stroke;stroke:#16241f;stroke-width:6px}'
        '.os{font:500 13px Figtree,Helvetica,Arial,sans-serif;fill:rgba(255,253,246,.5)}</style>',
        '<g>' + ''.join('<path class="b" d="%s"/>' % p for p in budovy) + '</g>',
        '<g>' + ''.join('<path class="w" d="%s"/>' % p for p in voda) + ''.join('<path class="r" d="%s"/>' % p for p in reka) + '</g>',
        '<g>' + ''.join('<path class="u" d="%s"/>' % p for p in ulice) + ''.join('<path class="h" d="%s"/>' % p for p in hlavni) + '</g>',
        '<path class="l3" d="%s"/>' % cesta([{'lat': a, 'lon': b} for a, b in linka3]),
        '<path class="pe" d="%s"/>' % cesta([{'lat': a, 'lon': b} for a, b in [VILA] + pc['sokol'][1]]),
        '<path class="pe" d="%s"/>' % cesta([{'lat': a, 'lon': b} for a, b in pc['md'][1] + [MD]]),
        bus(PROM, '#E0234E'), bus(SOKOL, '#F2D200'), bus(MD, '#F2D200'),
        # vila: zlatý domeček
        ('<g transform="translate(%.1f %.1f)"><circle r="21" fill="#E9B949" stroke="#16241f" stroke-width="4"/>'
         '<path d="M-10 1L0 -9L10 1M-7 -2v10h14v-10" fill="none" stroke="#1b1a12" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></g>') % (vx, vy),
        popis(VILA, 'Villa Rudolf', -28, 9, 'end', 'lv'),
        popis(MD, 'Měšťanský dům', 22, 40, 'start'),
        popis(SOKOL, 'Sokolovna', -26, 4, 'end'),
        popis(PROM, 'hotel PROM', 24, -10, 'start'),
        '<text x="%.1f" y="%.1f" class="lr" transform="rotate(-62 %.1f %.1f)">Úpa</text>' % ((lambda p: (p[0], p[1], p[0], p[1]))(xy(50.6296, 15.8155))),
        # sever + směr
        '<g transform="translate(%d 34)"><path d="M0 -18L9 8L0 3L-9 8Z" fill="rgba(255,253,246,.8)"/></g>' % (W - 30),
        popis((50.6338, 15.8112), '↑ Janské Lázně · Pec', -4, 2, 'start', 'ls'),
        '<text x="%d" y="%d" text-anchor="end" class="os">© OpenStreetMap</text>' % (W - 10, H - 10),
        '</svg>',
    ]
    s = ''.join(svg)
    cil = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tv', 'skibus-mapa.js')
    with open(cil, 'w') as f:
        f.write('/* Mapka zastávek skibusu – generuje tools/gen-skibus-mapa.py, needitovat ručně.\n'
                '   Podklad © přispěvatelé OpenStreetMap (ODbL). */\n')
        f.write('window.SKIBUS_MAPA = ' + json.dumps(s, ensure_ascii=False) + ';\n')
        f.write('window.SKIBUS_PESKY = ' + json.dumps({k: round(v[0]) for k, v in pc.items()}) + ';\n')
    print('%s: %d×%d px, %d kB, %d budov' % (cil, W, H, len(s) // 1024, len(budovy)), file=sys.stderr)


main()
