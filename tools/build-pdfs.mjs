// Erzeugt alle Druck-PDFs nach hochzeit-2027/output/pdf/
//   npm run pdf
// Voraussetzung: Playwright mit Chromium (npm i -D playwright && npx playwright install chromium)
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { marked } from 'marked';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'hochzeit-2027', 'dist');
const out = path.join(root, 'hochzeit-2027', 'output', 'pdf');
mkdirSync(out, { recursive: true });

// Planung: Markdown → druckfertiges HTML (vier Abschnitte = vier Seiten)
const md = readFileSync(path.join(root, 'planung.md'), 'utf8');
const html = marked.parse(md).replace(/<li><input[^>]*type="checkbox"[^>]*>\s*/g, '<li class="todo">');
const planHtml = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8">
<link rel="stylesheet" href="fonts/fonts.css">
<style>
  @page{size:A4;margin:15mm 18mm 15mm}
  body{font-family:'Jost',sans-serif;font-weight:300;font-size:9.4pt;line-height:1.45;color:#2e3229;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  h1{font-family:'Cormorant Garamond',serif;font-weight:400;font-size:26pt;line-height:1.05;margin-bottom:4mm}
  h1+p{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:13pt;border-bottom:.3mm solid #b48f55;padding-bottom:3mm;margin-bottom:4mm}
  h2{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:21pt;margin:0 0 4mm;color:#5b6e56;break-before:page}
  h2:first-of-type{break-before:auto;margin-top:5mm}
  h3{font-size:7.6pt;letter-spacing:.22em;text-transform:uppercase;font-weight:400;color:#5e6257;margin:3.5mm 0 1.5mm}
  p{margin:0 0 3mm}
  ul{list-style:none;margin:0 0 3mm}
  li{padding:.75mm 0 .75mm 7mm;position:relative;border-bottom:.15mm solid #e6dfd0}
  li::before{content:'–';position:absolute;left:1mm;color:#b48f55}
  li.todo::before{content:"";left:0;top:1.9mm;width:3.2mm;height:3.2mm;border:.3mm solid #8ea489}
  table{width:100%;border-collapse:collapse;margin:2mm 0 5mm}
  th{font-size:7.5pt;letter-spacing:.18em;text-transform:uppercase;font-weight:400;color:#5e6257;text-align:left;border-bottom:.4mm solid #8ea489;padding:2mm 2mm}
  td{padding:2.2mm 2mm;border-bottom:.15mm solid #e6dfd0;vertical-align:top}
  td:last-child,th:last-child{white-space:nowrap}
  strong{font-weight:500}
</style></head><body>${html}</body></html>`;
const planFile = path.join(dist, '_planung-druck.html');
writeFileSync(planFile, planHtml);

const jobs = [
  ['einladung.html?variante=schlicht', 'Hochzeit-Einladung-A6-schlicht.pdf'],
  ['einladung.html?variante=schlicht&bogen=a4', 'Hochzeit-Einladung-A4-zwei-Karten.pdf'],
  ['einladung.html?variante=motiv', 'Hochzeit-Einladung-Higgsfield-A6.pdf'],
  ['einladung.html?variante=motiv&bogen=a4', 'Hochzeit-Einladung-Higgsfield-A4.pdf'],
  ['_planung-druck.html', 'Hochzeit-Planung-und-Budget.pdf'],
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [src, name] of jobs) {
  await page.goto(pathToFileURL(path.join(dist, src.split('?')[0])).href + (src.includes('?') ? '?' + src.split('?')[1] : ''), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: path.join(out, name), preferCSSPageSize: true, printBackground: true });
  await page.emulateMedia({ media: 'screen' });
  console.log('✓', name);
}
await browser.close();
import('node:fs').then(fs => fs.rmSync(planFile));
