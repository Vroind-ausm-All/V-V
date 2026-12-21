#!/usr/bin/env python3
"""Feste Schriftschnitte für die Druckvorlagen (druck/fonts/).

Die Webschriften in dist/fonts sind variable Schriften. Chromium bettet sie
in PDFs als Type-3-Schriften ein, und die bemängeln viele Druckereien bei
der Datenprüfung. Feste Schnitte werden als normale TrueType-Schriften eingebettet.

    pip install fonttools brotli
    python3 tools/druckschriften.py

Cormorant Garamond und Jost stehen unter der SIL Open Font License.
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

root = Path(__file__).resolve().parent.parent
quelle, ziel = root / 'dist/fonts', root / 'druck/fonts'
ziel.mkdir(exist_ok=True)

# (Quelldatei, Gewicht, Familie, Schnitt, PostScript-Name, Zieldatei)
schnitte = [
    ('cormorant-normal', 400, 'Cormorant Garamond', 'Regular', 'CormorantGaramond-Regular', 'cormorant-400'),
    ('cormorant-italic', 400, 'Cormorant Garamond', 'Italic', 'CormorantGaramond-Italic', 'cormorant-400-italic'),
    ('jost-normal', 300, 'Jost Light', 'Regular', 'Jost-Light', 'jost-300'),
    ('jost-normal', 400, 'Jost', 'Regular', 'Jost-Regular', 'jost-400'),
]
for src, wght, familie, schnitt, ps, datei in schnitte:
    for teil in ('latin', 'latin-ext'):
        font = instantiateVariableFont(TTFont(quelle / f'{src}-{teil}.woff2'), {'wght': wght})
        name = font['name']
        for nid, wert in ((1, familie), (2, schnitt), (4, f'{familie} {schnitt}'), (6, ps), (16, familie), (17, schnitt)):
            name.setName(wert, nid, 3, 1, 0x409)
        font['OS/2'].usWeightClass = wght
        font.flavor = 'woff2'
        font.save(ziel / f'{datei}-{teil}.woff2')
        print(f'{datei}-{teil}.woff2')
