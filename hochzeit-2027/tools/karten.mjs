#!/usr/bin/env node
/* Versandkarten als druckfertige PDFs (aus druck/versandkarte.html).

     node tools/karten.mjs              leere Vorlagen: Sektempfang und mit Essen,
                                        je A6 für die Druckerei und A4 für zuhause
     node tools/karten.mjs --muster     Muster mit Beispielnamen und QR-Codes
     node tools/karten.mjs links.csv    persönliche Karten aus tools/gaeste.mjs:
                                        Anrede, Variante und QR-Code je Haushalt

   Braucht Playwright mit Chromium (npm i -D playwright, dann npx playwright install chromium)
   und pdf-lib (npm install im Hauptordner).
   Ergebnis in output/druck/. Persönliche Karten enthalten Namen und Links:
   Karten-persoenlich-*.pdf steht in .gitignore. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const vorlage = pathToFileURL(join(root, 'druck/versandkarte.html')).href;
const ziel = join(root, 'output/druck');
mkdirSync(ziel, { recursive: true });

const arg = process.argv[2] || '';
const csv = text => {
  const rows = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim()).map(l => l.split(';').map(s => s.trim()));
  const kopf = rows.shift().map(s => s.toLowerCase()), c = n => kopf.indexOf(n);
  if (c('link') < 0) throw new Error('links.csv braucht eine Spalte „Link“ (aus tools/gaeste.mjs)');
  return rows.map(r => ({ anrede: r[c('anrede')] || '', essen: /^(ja|x|1|true)$/i.test(r[c('essen')] || ''), link: r[c('link')] || '' }));
};

// Erfundene Beispiele; einladung.example ist eine reservierte Platzhalter-Adresse
const muster = [
  { anrede: 'Liebe Anna, lieber Ben', essen: true, link: 'https://einladung.example/?k=a7m3qd' },
  { anrede: 'Liebe Oma', essen: false, link: 'https://einladung.example/?k=r4tx9n' }
];

const auftraege = arg === '--muster'
  ? [['Muster-persoenliche-Karten-A6.pdf', 'a6', muster], ['Muster-persoenliche-Karten-A4.pdf', 'a4', muster]]
  : arg
    ? [['Karten-persoenlich-A6.pdf', 'a6', csv(readFileSync(resolve(arg), 'utf8'))], ['Karten-persoenlich-A4.pdf', 'a4', null]]
    : [
        ['Versandkarte-Sektempfang-A6-Druckerei.pdf', 'a6', 'sekt'],
        ['Versandkarte-mit-Essen-A6-Druckerei.pdf', 'a6', 'essen'],
        ['Versandkarte-Sektempfang-A4-zuhause.pdf', 'a4', 'sekt'],
        ['Versandkarte-mit-Essen-A4-zuhause.pdf', 'a4', 'essen']
      ];
if (arg && arg !== '--muster') auftraege[1][2] = auftraege[0][2];

/* Chromium rundet die Seitengröße auf ganze Pixel (± 0,2 mm). pdf-lib setzt sie
   danach exakt und trägt für die Druckerei Endformat (TrimBox) und Beschnitt ein. */
let pdfLib = null;
try { pdfLib = require('pdf-lib'); } catch { console.warn('Hinweis: ohne pdf-lib bleibt die Seitengröße auf ± 0,2 mm genau.'); }
const pt = mm => mm * 72 / 25.4;
async function boxen(bytes, format){
  if (!pdfLib) return bytes;
  const doc = await pdfLib.PDFDocument.load(bytes);
  const [w, h] = format === 'a4' ? [297, 210] : [111, 154];
  for (const p of doc.getPages()){
    const top = p.getMediaBox().height;                    // Inhalt hängt oben links
    p.setMediaBox(0, top - pt(h), pt(w), pt(h));
    p.setCropBox(0, top - pt(h), pt(w), pt(h));
    if (format === 'a6'){
      p.setBleedBox(0, top - pt(h), pt(w), pt(h));
      p.setTrimBox(pt(3), top - pt(h) + pt(3), pt(105), pt(148));
    }
  }
  doc.setTitle('Versandkarte Vasco & Viktoria'); doc.setCreator('druck/versandkarte.html');
  return doc.save();
}

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [datei, format, was] of auftraege){
  const liste = Array.isArray(was) ? was : null;
  await page.goto(`${vorlage}?format=${format}${liste ? '' : '&variante=' + was}`);
  if (liste) await page.evaluate(([d, f]) => window.KARTEN_BAUE(d, f), [liste, format]);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
  const roh = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  writeFileSync(join(ziel, datei), await boxen(roh, format));
  const n = await page.$$eval('.seite', s => s.length);
  console.log(`${datei}: ${n} Seiten`);
}
await browser.close();
