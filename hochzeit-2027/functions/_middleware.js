/* Für die Linkvorschau in WhatsApp, iMessage, Signal & Co.: Die Messenger brauchen
   absolute Adressen für Bild und Seite. Die Seite selbst kennt ihre Adresse nicht,
   deshalb setzt der Server sie hier beim Ausliefern der Einladung ein.
   Der persönliche Code (?k=) kommt nicht in og:url, damit er nirgends hängen bleibt. */
export async function onRequest({ request, next }){
  const res = await next();
  const url = new URL(request.url);
  const html = (res.headers.get('Content-Type') || '').includes('text/html');
  if (request.method !== 'GET' || !html || (url.pathname !== '/' && url.pathname !== '/index.html')) return res;

  const abs = new URL('assets/vorschau.jpg', url.origin + '/').href;
  return new HTMLRewriter()
    .on('meta[property="og:image"]', { element(el){ el.setAttribute('content', abs); } })
    .on('head', { element(el){ el.append(`<meta property="og:url" content="${url.origin}/">`, { html: true }); } })
    .transform(res);
}
