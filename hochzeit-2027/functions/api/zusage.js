/* POST /api/zusage → E-Mail an das Paar (über Resend) und, falls eingerichtet,
   eine Kopie im KV-Speicher ZUSAGEN.
   Einstellungen in Cloudflare (Settings → Variables and Secrets):
     RESEND_API_KEY  Secret: API-Key von resend.com
     ZUSAGE_AN       Empfänger, eure E-Mail-Adresse
     ZUSAGE_VON      optional: Absender, Standard onboarding@resend.dev
     GAESTE          Secret: Gästeliste (siehe lib/gaeste.js), optional */
import { gast, cookie, json } from '../../lib/gaeste.js';

const clean = (v, n) => String(v || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);

export async function onRequestPost({ request, env }){
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ ok: false }, 403);

  let d;
  try { d = await request.json(); } catch { return json({ ok: false, fehler: 'format' }, 400); }
  if (d.website) return json({ ok: true });                       // Honigtopf gegen Spam

  const art = d.art === 'essen' ? 'essen' : 'trauung';
  const g = gast(env, d.k || cookie(request, 'k'));
  const name = clean(d.name, 120) || (g && g.name) || '';
  const kommt = d.kommt === 'ja' ? 'ja' : d.kommt === 'nein' ? 'nein' : '';
  if (!name || !kommt) return json({ ok: false, fehler: 'angaben' }, 400);
  if (art === 'essen' && !(g && g.essen)) return json({ ok: false, fehler: 'code' }, 403);

  const max = g ? Math.max(1, Math.min(8, g.personen || 1)) : 8;
  const personen = kommt === 'ja' ? Math.max(1, Math.min(max, parseInt(d.personen, 10) || 1)) : 0;
  const hinweise = clean(d.hinweise, 1000), nachricht = clean(d.nachricht, 2000);

  const was = art === 'essen' ? 'Essen im Cavallino' : 'Trauung und Sektempfang';
  const betreff = `${kommt === 'ja' ? 'Zusage' : 'Absage'} ${art === 'essen' ? 'Essen' : 'Hochzeit'}: ${name}${personen > 1 ? ` (${personen})` : ''}`;
  const text = [was, '', ...[
    `Name: ${name}`,
    g ? `Gästeliste: ${g.name || g.code} (Code ${g.code}${g.essen ? ', auch zum Essen eingeladen' : ''})` : 'Gästeliste: ohne persönlichen Link',
    `Antwort: ${kommt === 'ja' ? 'Ja, kommt' : 'Kommt leider nicht'}`,
    kommt === 'ja' ? `Personen: ${personen}` : '',
    hinweise ? `Essen/Hinweise: ${hinweise}` : '',
    nachricht ? `Nachricht: ${nachricht}` : ''
  ].filter(Boolean), '', `Eingegangen: ${new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })}`].join('\n');

  // Kopie speichern (neueste Antwort je Gast und Art überschreibt die alte)
  if (env.ZUSAGEN){
    const key = `${art}:${g ? g.code : 'ohne-code:' + Date.now()}`;
    await env.ZUSAGEN.put(key, JSON.stringify({ art, code: g && g.code, name, kommt, personen, hinweise, nachricht, zeit: new Date().toISOString() }));
  }

  if (!env.RESEND_API_KEY || !env.ZUSAGE_AN) return json({ ok: false, fehler: 'nicht-eingerichtet' }, 503);
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.ZUSAGE_VON || 'Hochzeit V&V <onboarding@resend.dev>',
      to: [env.ZUSAGE_AN], subject: betreff, text
    })
  });
  if (!r.ok) return json({ ok: false, fehler: 'versand' }, 502);
  return json({ ok: true });
}
