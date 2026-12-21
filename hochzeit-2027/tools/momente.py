#!/usr/bin/env python3
"""Fotos für den Abschnitt „Unsere Momente“ aufbereiten.

    python3 tools/momente.py auswahl.json dist/momente

auswahl.json ist eine Liste, ein Eintrag je Foto, in der gewünschten Reihenfolge:
  { "src": "/pfad/zum/foto.jpg",   Originaldatei
    "d":   "Dezember 2023",        Datum über der Zeile
    "z":   "Mitten in der Nacht.", kurze Zeile zum Bild
    "j":   "2023",                 Jahr für die Zeitleiste, sonst aus "d"
    "alt": "Kuss in der Unterführung",
    "t":   "p",                    p = hochkant (4:5), w = quer (8:5)
    "fy":  0.45, "fx": 0.5,        Bildmitte für den Zuschnitt, optional
    "box": [x0, y0, x1, y1] }      Vorab-Ausschnitt in Pixeln, optional

Ergebnis: je Foto NN.webp (Vorschau, zugeschnitten) und NN-gross.webp
(ganzes Bild), dazu liste.js. Alle Metadaten (EXIF, GPS) werden entfernt,
die Farben bekommen einen einheitlichen, leicht warmen Filmlook.
Die Fotos gehören nicht ins öffentliche Repo: dist/momente/ steht in .gitignore.
"""
import json, re, sys, pathlib
from PIL import Image, ImageOps, ImageEnhance

RATIO = {'p': 4 / 5, 'w': 8 / 5}
WIDTH = {'p': 1000, 'w': 1400}
GROSS = 1800

# Tonkurve: Schwarz leicht angehoben, Lichter weicher, Hauch Wärme
LUT = []
for ch, (lo, hi) in enumerate([(14, 247), (12, 244), (12, 236)]):
    LUT += [round(lo + (hi - lo) * (i / 255) ** 1.0) for i in range(256)]


def look(im):
    im = ImageEnhance.Color(im).enhance(.9)
    im = ImageEnhance.Contrast(im).enhance(1.04)
    return im.point(LUT)


def crop(im, ratio, fx=.5, fy=.5):
    w, h = im.size
    if w / h > ratio:
        nw = round(h * ratio)
        x = min(max(round(fx * w - nw / 2), 0), w - nw)
        return im.crop((x, 0, x + nw, h))
    nh = round(w / ratio)
    y = min(max(round(fy * h - nh / 2), 0), h - nh)
    return im.crop((0, y, w, y + nh))


def main(cfg, out):
    out = pathlib.Path(out)
    out.mkdir(parents=True, exist_ok=True)
    liste = []
    for i, e in enumerate(json.load(open(cfg)), 1):
        n = f'{i:02d}'
        im = ImageOps.exif_transpose(Image.open(e['src'])).convert('RGB')
        if e.get('box'):
            im = im.crop(tuple(e['box']))
        im = look(im)
        t = e.get('t', 'p')
        k = crop(im, RATIO[t], e.get('fx', .5), e.get('fy', .5))
        k = k.resize((WIDTH[t], round(WIDTH[t] / RATIO[t])), Image.LANCZOS)
        k.save(out / f'{n}.webp', 'WEBP', quality=80, method=6)
        g = im.copy()
        g.thumbnail((GROSS, GROSS), Image.LANCZOS)
        g.save(out / f'{n}-gross.webp', 'WEBP', quality=82, method=6)
        j = e.get('j') or (re.findall(r'\d{4}', e['d']) or [''])[-1]
        liste.append({'n': n, 'd': e['d'], 'z': e.get('z', ''), 'j': j,
                      'alt': e.get('alt', ''), 't': t, 'w': g.width, 'h': g.height})
    (out / 'liste.js').write_text(
        '/* Erzeugt von tools/momente.py */\nwindow.MOMENTE = '
        + json.dumps(liste, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
    print(f'{len(liste)} Fotos → {out}')


if __name__ == '__main__':
    main(*sys.argv[1:3])
