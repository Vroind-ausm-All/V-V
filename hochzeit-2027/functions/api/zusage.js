/* POST /api/zusage → E-Mail an das Paar (über Resend) und, falls eingerichtet,
   eine Kopie im KV-Speicher ZUSAGEN.
   Eine Antwort umfasst Trauung und Sektempfang und, bei Gästen mit Essen,
   auch das Essen im Cavallino.
   Einstellungen in Cloudflare (Settings → Variables and Secrets):
     RESEND_API_KEY  Secret: API-Key von resend.com
     ZUSAGE_AN       Empfänger, eure E-Mail-Adresse
     ZUSAGE_VON      optional: Absender, Standard onboarding@resend.dev
     GAESTE          Secret: Gästeliste (siehe lib/gaeste.js), optional */
import { gast, json } from '../../lib/gaeste.js';

const clean = (v, n) => String(v || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);
// Angekreuztes zum Menü: höchstens 20 kurze Einträge
const auswahl = v => (Array.isArray(v) ? v : []).slice(0, 20).map(x => clean(x, 40).replace(/\s+/g, ' ')).filter(Boolean);
const jaNein = v => v === 'ja' ? 'ja' : v === 'nein' ? 'nein' : '';

export async function onRequestPost({ request, env }){
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json({ ok: false }, 403);

  let d;
  try { d = await request.json(); } catch { return json({ ok: false, fehler: 'format' }, 400); }
  if (!d || typeof d !== 'object') return json({ ok: false, fehler: 'format' }, 400);
  if (d.website) return json({ ok: true });                       // Honigtopf gegen Spam

  const g = gast(env, d.k);
  const name = clean(d.name, 120).replace(/\s+/g, ' ') || (g && g.name) || '';
  const kommt = jaNein(d.kommt);
  if (!name || !kommt) return json({ ok: false, fehler: 'angaben' }, 400);

  // Essen nur für Gäste, die dazu eingeladen sind
  const mitEssen = !!(g && g.essen);
  if (jaNein(d.essen) && !mitEssen) return json({ ok: false, fehler: 'code' }, 403);
  const essen = mitEssen ? (kommt === 'ja' ? jaNein(d.essen) || 'offen' : 'nein') : '';

  const max = g ? Math.max(1, Math.min(8, g.personen || 1)) : 8;
  const personen = kommt === 'ja' ? Math.max(1, Math.min(max, parseInt(d.personen, 10) || 1)) : 0;
  const ernaehrung = essen === 'ja' ? auswahl(d.ernaehrung) : [];
  const allergien = essen === 'ja' ? auswahl(d.allergien) : [];
  const hinweise = essen === 'ja' ? clean(d.hinweise, 1000) : '';
  const nachricht = clean(d.nachricht, 2000);

  const zusatz = essen === 'ja' ? ' + Essen' : essen === 'nein' && kommt === 'ja' ? ', ohne Essen' : '';
  const betreff = `${kommt === 'ja' ? 'Zusage' : 'Absage'} Hochzeit${zusatz}: ${name}${personen > 1 ? ` (${personen})` : ''}`;
  const antwort = [
    `Trauung und Sektempfang: ${kommt === 'ja' ? `Ja, ${personen} ${personen === 1 ? 'Person' : 'Personen'}` : 'Kommt leider nicht'}`,
    essen ? `Essen im Cavallino: ${{ ja: 'Ja', nein: 'Nein', offen: 'keine Angabe' }[essen]}` : '',
    ernaehrung.length ? `Ernährung: ${ernaehrung.join(', ')}` : '',
    allergien.length ? `Allergien und Unverträglichkeiten: ${allergien.join(', ')}` : '',
    hinweise ? `Hinweise zum Essen: ${hinweise}` : '',
    nachricht ? `Nachricht: ${nachricht}` : ''
  ].filter(Boolean);
  const text = [
    `Antwort von ${name}`, '', ...antwort, '',
    g ? `Gästeliste: ${g.name || 'ohne Namen'} (Code ${g.code}, eingeladen ${mitEssen ? 'mit' : 'ohne'} Essen)` : 'Gästeliste: ohne persönlichen Link',
    `Eingegangen: ${new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })}`
  ].join('\n');

  // Kopie speichern (die neueste Antwort je Gast überschreibt die alte)
  if (env.ZUSAGEN){
    const key = `antwort:${g ? g.code : 'ohne-code:' + Date.now()}`;
    // Ein Fehler im Speicher darf die E-Mail nicht verhindern
    try { await env.ZUSAGEN.put(key, JSON.stringify({ code: g && g.code, name, kommt, personen, essen, ernaehrung, allergien, hinweise, nachricht, zeit: new Date().toISOString() })); }
    catch (e){ console.error('Speicher', e); }
  }

  if (!env.RESEND_API_KEY || !env.ZUSAGE_AN) return json({ ok: false, fehler: 'nicht-eingerichtet' }, 503);
  let r;
  try { r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.ZUSAGE_VON || 'Hochzeit V&V <onboarding@resend.dev>',
      to: [env.ZUSAGE_AN], subject: betreff, text
    })
  }); } catch (e){ console.error('Resend', e); }
  if (!r || !r.ok) return json({ ok: false, fehler: 'versand' }, 502);
  return json({ ok: true });
}
