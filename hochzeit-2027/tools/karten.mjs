#!/usr/bin/env node
/* Druckkarten als PDFs: Versandkarte A6 (druck/versandkarte.html)
   und Einladungskarte DIN lang (druck/karte-din-lang.html).

     node tools/karten.mjs              leere Vorlagen (freies Feld für den QR-Code):
                                        DIN lang und A6 für die Druckerei, A6 auf A4 für zuhause,
                                        je Sektempfang und mit Essen
     node tools/karten.mjs --muster     Muster mit Beispielnamen und QR-Codes
     node tools/karten.mjs links.csv    persönliche Karten aus tools/gaeste.mjs:
                                        Anrede, Variante und QR-Code je Haushalt

   Optionen:
     --link https://…    ein QR-Code und Link für alle Karten (statt freiem Feld)
     --beschnitt 3       Beschnitt der DIN-lang-Karte in mm je Seite (0 bis 5), Standard 3

   Die Druckerei-Dateien der DIN-lang-Karte werden in CMYK umgerechnet und als
   PDF/X-3 gespeichert (Profil ISO Coated v2 300 % ECI, FOGRA39), wenn Ghostscript
   und das Profil da sind (Ubuntu: apt install ghostscript icc-profiles; eigenes
   Profil über die Umgebungsvariable ICC_PROFIL). Sonst bleiben sie RGB, das nehmen
   die meisten Druckereien auch an.

   Braucht Playwright mit Chromium (npm i -D playwright, dann npx playwright install chromium)
   und pdf-lib (npm install im Hauptordner).
   Ergebnis in output/druck/. Persönliche Karten enthalten Namen und Links:
   Karten-persoenlich-*.pdf und Eindruck-persoenlich-*.pdf stehen in .gitignore. */
import { readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const vorlagen = {
  a6: pathToFileURL(join(root, 'druck/versandkarte.html')).href,
  lang: pathToFileURL(join(root, 'druck/karte-din-lang.html')).href
};
const ziel = join(root, 'output/druck');
mkdirSync(ziel, { recursive: true });

// Aufruf lesen
const opt = { muster: false, csv: '', link: '', beschnitt: 3 };
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++){
  const a = args[i];
  if (a === '--muster') opt.muster = true;
  else if (a === '--link') opt.link = args[++i] || '';
  else if (a === '--beschnitt') opt.beschnitt = Number(args[++i]);
  else if (a.startsWith('--')) throw new Error(`Unbekannte Option ${a}`);
  else opt.csv = a;
}
if (!Number.isFinite(opt.beschnitt) || opt.beschnitt < 0 || opt.beschnitt > 5) throw new Error('--beschnitt: 0 bis 5 (mm)');
if (opt.link && !/^https?:\/\//.test(opt.link)) throw new Error('--link braucht eine vollständige Adresse mit https://');

const csv = text => {
  const rows = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim()).map(l => l.split(';').map(s => s.trim()));
  const kopf = rows.shift().map(s => s.toLowerCase()), c = n => kopf.indexOf(n);
  if (c('link') < 0) throw new Error('links.csv braucht eine Spalte „Link“ (aus tools/gaeste.mjs)');
  return rows.map(r => ({ anrede: r[c('anrede')] || '', essen: /^(ja|x|1|true)$/i.test(r[c('essen')] || ''), link: r[c('link')] || '', personen: parseInt(r[c('personen')], 10) || 0 }));
};

// Erfundene Beispiele; einladung.example ist eine reservierte Platzhalter-Adresse
const muster = [
  { anrede: 'Liebe Anna, lieber Ben', essen: true, personen: 2, link: 'https://einladung.example/?k=a7m3qd' },
  { anrede: 'Liebe Oma', essen: false, personen: 1, link: 'https://einladung.example/?k=r4tx9n' }
];

/* Aufträge: vorlage a6 (format a6 | a4) oder lang (modus karte | eindruck).
   liste: persönliche Karten, sonst variante. cmyk: als PDF/X-3 für die Druckerei. */
const b = opt.beschnitt;
const leer = v => ({ variante: v, link: opt.link });
let auftraege;
if (opt.muster){
  auftraege = [
    { datei: 'Muster-persoenliche-Karten-DIN-lang.pdf', vorlage: 'lang', modus: 'karte', liste: muster },
    { datei: 'Muster-Eindruck-DIN-lang.pdf', vorlage: 'lang', modus: 'eindruck', liste: muster },
    { datei: 'Muster-persoenliche-Karten-A6.pdf', vorlage: 'a6', format: 'a6', liste: muster },
    { datei: 'Muster-persoenliche-Karten-A4.pdf', vorlage: 'a6', format: 'a4', liste: muster }
  ];
} else if (opt.csv){
  const liste = csv(readFileSync(resolve(opt.csv), 'utf8'));
  auftraege = [
    { datei: 'Karten-persoenlich-DIN-lang.pdf', vorlage: 'lang', modus: 'karte', liste, cmyk: true },
    { datei: 'Eindruck-persoenlich-DIN-lang.pdf', vorlage: 'lang', modus: 'eindruck', liste },
    { datei: 'Karten-persoenlich-A6.pdf', vorlage: 'a6', format: 'a6', liste },
    { datei: 'Karten-persoenlich-A4.pdf', vorlage: 'a6', format: 'a4', liste }
  ];
} else {
  auftraege = [
    { datei: 'DIN-lang-Sektempfang-Druckerei.pdf', vorlage: 'lang', modus: 'karte', ...leer('sekt'), cmyk: true },
    { datei: 'DIN-lang-mit-Essen-Druckerei.pdf', vorlage: 'lang', modus: 'karte', ...leer('essen'), cmyk: true },
    { datei: 'Versandkarte-Sektempfang-A6-Druckerei.pdf', vorlage: 'a6', format: 'a6', ...leer('sekt') },
    { datei: 'Versandkarte-mit-Essen-A6-Druckerei.pdf', vorlage: 'a6', format: 'a6', ...leer('essen') },
    { datei: 'Versandkarte-Sektempfang-A4-zuhause.pdf', vorlage: 'a6', format: 'a4', ...leer('sekt') },
    { datei: 'Versandkarte-mit-Essen-A4-zuhause.pdf', vorlage: 'a6', format: 'a4', ...leer('essen') }
  ];
}

/* Seitenmaße in mm: [Breite, Höhe, Beschnitt] */
function masse(a){
  if (a.vorlage === 'lang') return a.modus === 'eindruck' ? [99, 210, 0] : [99 + 2 * b, 210 + 2 * b, b];
  return a.format === 'a4' ? [297, 210, 0] : [111, 154, 3];
}

/* Chromium rundet die Seitengröße auf ganze Pixel (± 0,2 mm). pdf-lib setzt sie
   danach exakt und trägt für die Druckerei Endformat (TrimBox) und Beschnitt ein. */
let pdfLib = null;
try { pdfLib = require('pdf-lib'); } catch { console.warn('Hinweis: ohne pdf-lib bleibt die Seitengröße auf ± 0,2 mm genau.'); }
const pt = mm => mm * 72 / 25.4;
async function boxen(bytes, a, oben = true){
  if (!pdfLib) return bytes;
  const doc = await pdfLib.PDFDocument.load(bytes);
  const [w, h, r] = masse(a);
  for (const p of doc.getPages()){
    const mb = p.getMediaBox();
    const y0 = oben ? mb.y + mb.height - pt(h) : mb.y;     // Chromium: Inhalt hängt oben links
    p.setMediaBox(mb.x, y0, pt(w), pt(h));
    p.setCropBox(mb.x, y0, pt(w), pt(h));
    p.setBleedBox(mb.x, y0, pt(w), pt(h));
    p.setTrimBox(mb.x + pt(r), y0 + pt(r), pt(w - 2 * r), pt(h - 2 * r));
  }
  doc.setTitle(a.vorlage === 'lang' ? 'Einladungskarte DIN lang · Vasco & Viktoria' : 'Versandkarte · Vasco & Viktoria');
  doc.setCreator(a.vorlage === 'lang' ? 'druck/karte-din-lang.html' : 'druck/versandkarte.html');
  return doc.save({ useObjectStreams: false });
}

/* Schrift und QR-Code nur mit Schwarz drucken statt aus vier Farben gemischt:
   So bleiben feine Linien scharf, auch wenn die Druckplatten minimal versetzt sind.
   Die RGB-Farben der Vorlage werden zu Graustufen, Ghostscript macht daraus reines K. */
const nurSchwarz = { '2b2e27': '0', '1f221c': '0', '5d6058': '.35' };
async function schwarz(bytes){
  if (!pdfLib) return bytes;
  const { PDFDocument, PDFRawStream, PDFName, decodePDFRawStream } = pdfLib;
  const doc = await PDFDocument.load(bytes);
  let n = 0;
  for (const [ref, o] of doc.context.enumerateIndirectObjects()){
    if (!(o instanceof PDFRawStream)) continue;
    const typ = o.dict.get(PDFName.of('Subtype'));
    if ((typ && typ !== PDFName.of('Form')) || o.dict.has(PDFName.of('Length1'))) continue;
    let alt;
    try { alt = Buffer.from(decodePDFRawStream(o).decode()).toString('latin1'); } catch { continue; }
    const neu = alt.replace(/([\d.]+) ([\d.]+) ([\d.]+) (rg|RG)\b/g, (m, r, g, bl, op) => {
      const hex = [r, g, bl].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
      if (!(hex in nurSchwarz)) return m;
      n++; return `${nurSchwarz[hex]} ${op === 'rg' ? 'g' : 'G'}`;
    });
    if (neu !== alt) doc.context.assign(ref, doc.context.flateStream(Buffer.from(neu, 'latin1'),
      Object.fromEntries(o.dict.entries().map(([k, v]) => [k.decodeText(), v]).filter(([k]) => !['Length', 'Filter', 'DecodeParms'].includes(k)))));
  }
  if (!n) console.warn('Hinweis: keine Schriftfarbe gefunden, der Text bleibt vierfarbig.');
  return doc.save({ useObjectStreams: false });
}

/* CMYK und PDF/X-3 mit Ghostscript. Bilder verlustfrei (kein JPEG), damit um die
   Zweige keine Artefakte als Hauchfarbe drucken. */
function findeProfil(){
  return [process.env.ICC_PROFIL,
    '/usr/share/color/icc/ISOcoated_v2_300_eci.icc',
    '/usr/share/color/icc/ISOcoated_v2_eci.icc',
    '/Library/ColorSync/Profiles/ISOcoated_v2_300_eci.icc',
    join(process.env.HOME || '', 'Library/ColorSync/Profiles/ISOcoated_v2_300_eci.icc')
  ].find(p => p && existsSync(p)) || '';
}
let gs = '';
for (const name of ['gs', 'gswin64c']){ try { execFileSync(name, ['--version'], { stdio: 'pipe' }); gs = name; break; } catch {} }
const profil = findeProfil();
const psText = s => '(' + s.replace(/[\\()]/g, m => '\\' + m) + ')';

function alsPdfX(bytes, titel){
  const tmp = mkdtempSync(join(tmpdir(), 'karten-'));
  try {
    const ein = join(tmp, 'rgb.pdf'), aus = join(tmp, 'cmyk.pdf'), def = join(tmp, 'pdfx.ps');
    writeFileSync(ein, bytes);
    const name = profil.split(/[\\/]/).pop();
    const fogra = /ISOcoated_v2/i.test(name);
    writeFileSync(def, `%!
/ICCProfile ${psText(profil)} def
[ /GTS_PDFXVersion (PDF/X-3:2002) /Title ${psText(titel)} /Trapped /False /DOCINFO pdfmark
[/_objdef {icc_PDFX} /type /stream /OBJ pdfmark
[{icc_PDFX} << /N 4 >> /PUT pdfmark
[{icc_PDFX} ICCProfile (r) file /PUT pdfmark
[/_objdef {OutputIntent_PDFX} /type /dict /OBJ pdfmark
[{OutputIntent_PDFX} <<
  /Type /OutputIntent /S /GTS_PDFX
  /OutputConditionIdentifier ${fogra ? '(FOGRA39)' : '(Custom)'}
  /OutputCondition ${psText(fogra ? 'ISO Coated v2 (ECI), FOGRA39' : name)}
  /Info ${psText(name)}
  /RegistryName (http://www.color.org)
  /DestOutputProfile {icc_PDFX}
>> /PUT pdfmark
[{Catalog} << /OutputIntents [ {OutputIntent_PDFX} ] >> /PUT pdfmark
`);
    execFileSync(gs, ['-q', '-dBATCH', '-dNOPAUSE', '-sDEVICE=pdfwrite', '-dPDFX=true', '-dCompatibilityLevel=1.4',
      '-sColorConversionStrategy=CMYK', '-sProcessColorModel=DeviceCMYK', `-sOutputICCProfile=${profil}`,
      '-dPDFSETTINGS=/prepress', '-dAutoFilterColorImages=false', '-sColorImageFilter=FlateEncode',
      '-dAutoFilterGrayImages=false', '-sGrayImageFilter=FlateEncode', '-dDownsampleColorImages=false', '-dDownsampleGrayImages=false',
      '-dEmbedAllFonts=true', '-dSubsetFonts=true', `--permit-file-read=${dirname(profil)}/`,
      `-sOutputFile=${aus}`, def, ein], { stdio: ['ignore', 'pipe', 'pipe'] });
    return readFileSync(aus);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

const browser = await chromium.launch();
const page = await browser.newPage();
let ohneCmyk = false;
for (const a of auftraege){
  const qs = new URLSearchParams(a.vorlage === 'lang' ? { modus: a.modus, beschnitt: String(b) } : { format: a.format });
  if (!a.liste){ qs.set('variante', a.variante); if (a.link) qs.set('link', a.link); }
  await page.goto(`${vorlagen[a.vorlage]}?${qs}`);
  if (a.liste) await page.evaluate(([d, f]) => window.KARTEN_BAUE(d, f), [a.liste, a.format]);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
  const n = await page.$$eval('.seite', s => s.length);
  let pdf = await boxen(await page.pdf({ preferCSSPageSize: true, printBackground: true }), a);
  let art = 'RGB';
  if (a.cmyk && gs && profil){
    pdf = alsPdfX(await schwarz(pdf), 'Einladungskarte DIN lang · Vasco & Viktoria');
    art = 'CMYK, PDF/X-3';
  } else if (a.cmyk) ohneCmyk = true;
  writeFileSync(join(ziel, a.datei), pdf);
  const [w, h, r] = masse(a);
  console.log(`${a.datei}: ${n} Seiten, ${w} × ${h} mm${r ? ` mit ${r} mm Beschnitt` : ''}, ${art}`);
}
await browser.close();
if (ohneCmyk) console.warn(`Hinweis: ${gs ? 'Farbprofil ISO Coated v2 nicht gefunden' : 'Ghostscript fehlt'}, die DIN-lang-Dateien sind RGB geblieben.`);
