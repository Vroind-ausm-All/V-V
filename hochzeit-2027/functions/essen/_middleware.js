/* /essen/… nur mit dem persönlichen Link (?k=CODE) eines Gastes, der in der
   Gästeliste „Essen: ja“ hat. Hier liegen die Teile der Einladung mit Essen
   (essen/abend.html); app.js lädt sie nur für diese Gäste nach.
   Alle anderen bekommen nichts zu sehen, nicht einmal, dass es den Abend gibt. */
import { gast } from '../../lib/gaeste.js';

export async function onRequest({ request, env, next }){
  const url = new URL(request.url);
  const g = gast(env, url.searchParams.get('k'));
  const ok = !!(g && g.essen);

  // Wer /essen/ direkt aufruft, landet bei der Einladung (mit Essen, falls eingeladen)
  if (/^\/essen\/?$/.test(url.pathname))
    return Response.redirect(url.origin + '/' + (ok ? `?k=${g.code}#abend` : ''), 302);
  if (!ok) return new Response('Nicht gefunden', { status: 404, headers: { 'Cache-Control': 'no-store' } });

  const res = await next();
  const out = new Response(res.body, res);
  out.headers.set('Cache-Control', 'private, no-store');
  out.headers.set('X-Robots-Tag', 'noindex');
  return out;
}
