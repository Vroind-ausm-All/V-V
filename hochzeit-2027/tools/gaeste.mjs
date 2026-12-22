#!/usr/bin/env node
/* Gästeliste → persönliche Links.

     node tools/gaeste.mjs gaeste.csv https://euer-projekt.pages.dev

   gaeste.csv (Semikolon, eine Zeile je Haushalt, erste Zeile Überschriften):
     Name;Anrede;Personen;Essen;Code
     Anna und Ben;Liebe Anna, lieber Ben;2;ja;
     Oma Inge;Liebe Oma;1;nein;

   „Essen: ja“ heißt: Diese Gäste bekommen die Einladung mit Essen im Cavallino.
   Alle anderen sehen nur Trauung und Sektempfang.

   Leere Codes werden zufällig vergeben und in die CSV zurückgeschrieben,
   damit Links gleich bleiben. Ergebnis:
     gaeste.json  → Inhalt als Secret GAESTE in Cloudflare eintragen
     links.csv    → Name, Anrede, Variante und persönlicher Link je Haushalt,
                    daraus macht tools/karten.mjs die Druckkarten mit QR-Code
   Diese Dateien enthalten Namen: nicht ins Repo (stehen in .gitignore). */
import { readFileSync, writeFileSync } from 'node:fs';
import { randomInt } from 'node:crypto';

const [file = 'gaeste.csv', base = 'https://einladung.example'] = process.argv.slice(2);
if (!process.argv[3]) console.warn('Hinweis: Ohne Adresse zeigen die Links auf den Platzhalter einladung.example.');
const rows = readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim());
const kopf = rows.shift().split(';').map(s => s.trim());
const head = kopf.map(s => s.toLowerCase());
const col = n => head.indexOf(n);
if (col('name') < 0) throw new Error('Spalte „Name“ fehlt');
if (col('code') < 0){ head.push('code'); kopf.push('Code'); }

const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
const used = new Set();
const neu = () => { let c; do { c = Array.from({ length: 6 }, () => abc[randomInt(abc.length)]).join(''); } while (used.has(c)); return c; };

const gaeste = {}, links = [['Name', 'Anrede', 'Personen', 'Essen', 'Code', 'Link']], out = [kopf];
for (const line of rows){
  const f = line.split(';').map(s => s.trim());
  while (f.length < head.length) f.push('');
  let code = (f[col('code')] || '').toLowerCase();
  if (!code || used.has(code)) code = neu();
  used.add(code); f[col('code')] = code;
  const essen = /^(ja|x|1|true)$/i.test(f[col('essen')] || '');
  const personen = Math.max(1, parseInt(f[col('personen')], 10) || 1);
  gaeste[code] = { name: f[col('name')], anrede: f[col('anrede')] || '', personen, essen };
  links.push([f[col('name')], f[col('anrede')] || '', personen, essen ? 'ja' : 'nein', code, `${base.replace(/\/$/, '')}/?k=${code}`]);
  out.push(f);
}
writeFileSync(file, out.map(r => r.join(';')).join('\n') + '\n');
const json = JSON.stringify(gaeste);
writeFileSync('gaeste.json', json + '\n');
writeFileSync('links.csv', links.map(r => r.join(';')).join('\n') + '\n');
console.log(`${Object.keys(gaeste).length} Haushalte, davon ${Object.values(gaeste).filter(g => g.essen).length} zum Essen.`);
console.log(`gaeste.json: ${json.length} Zeichen${json.length > 5000 ? ' – zu lang für ein Secret, bitte KV nutzen' : ''}. links.csv geschrieben.`);
