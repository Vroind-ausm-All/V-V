/* Gemeinsame Helfer für die Cloudflare-Funktionen.
   Die Gästeliste steht NICHT im Repo, sondern als Secret GAESTE in Cloudflare:
   { "code": { "name": "Anna und Ben", "anrede": "Liebe Anna, lieber Ben",
               "personen": 2, "essen": true }, … }
   Erzeugen lässt sie sich mit tools/gaeste.mjs. */

export function liste(env){
  try { return JSON.parse(env.GAESTE || '{}'); } catch { return {}; }
}

export function gast(env, code){
  const k = String(code || '').trim().toLowerCase();
  if (!/^[a-z0-9-]{3,32}$/.test(k)) return null;
  const alle = liste(env), g = Object.hasOwn(alle, k) ? alle[k] : null;
  return g ? { code: k, ...g } : null;
}

export function cookie(request, name){
  const m = (request.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : '';
}

export function json(data, status = 200){
  return new Response(JSON.stringify(data), {
    status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}
