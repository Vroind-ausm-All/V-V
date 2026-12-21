/* /essen/ nur mit persönlichem Link (?k=CODE) eines zum Essen eingeladenen Gastes.
   Der Code wird als Cookie gemerkt, damit die Seite auch ohne ?k= wieder aufgeht. */
import { gast, cookie } from '../../lib/gaeste.js';

export async function onRequest({ request, env, next }){
  const url = new URL(request.url);
  const g = gast(env, url.searchParams.get('k') || cookie(request, 'k'));
  if (!g || !g.essen) return Response.redirect(url.origin + '/', 302);
  const res = await next();
  const out = new Response(res.body, res);
  out.headers.set('Cache-Control', 'private, no-store');
  out.headers.append('Set-Cookie', `k=${g.code}; Path=/; Max-Age=15552000; Secure; HttpOnly; SameSite=Lax`);
  return out;
}
