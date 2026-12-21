/* GET /api/gast?k=CODE → Anrede, Name, Personen, Essen ja/nein.
   Unbekannte Codes bekommen nur 404, keine Liste. */
import { gast, json } from '../../lib/gaeste.js';

export function onRequestGet({ request, env }){
  const g = gast(env, new URL(request.url).searchParams.get('k'));
  if (!g) return json({ ok: false }, 404);
  return json({ ok: true, name: g.name || '', anrede: g.anrede || '',
    personen: Math.max(1, Math.min(8, g.personen || 1)), essen: !!g.essen });
}
