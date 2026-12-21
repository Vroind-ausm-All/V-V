/* Essen im Cavallino – nur für ausgewählte Gäste.
   Offene Angaben bleiben null und erscheinen als „folgt“. */
const ESSEN = {
  ort: 'Cavallino',
  adresse: null,          // z. B. 'Musterstraße 1 | 70173 Stuttgart'
  beginn: null,           // z. B. '2027-02-12T13:30:00+01:00'
  ende: null,             // z. B. '2027-02-12T17:00:00+01:00'
  karte: null,            // Link zu Google/Apple Maps, sonst aus der Adresse
  weg: 'Gemeinsam vom Sektempfang aus',
  bis: '10. Januar 2027'
};

(function(){
  'use strict';
  const E = ESSEN;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const set = (k, v) => $$(`[data-e="${k}"]`).forEach(el => { el.textContent = v; });
  const code = (new URLSearchParams(location.search).get('k') || '').trim().toLowerCase();
  if (code) $$('[data-heim]').forEach(a => { a.href = '../?k=' + encodeURIComponent(code); });

  /* Angaben */
  set('ort', E.ort); set('weg', E.weg); set('bis', E.bis);
  if (E.adresse) set('adresse', E.adresse);
  const uhr = iso => new Date(iso).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' });
  if (E.beginn) set('zeit', 'ab ' + uhr(E.beginn) + ' Uhr');
  const wo = [E.ort, (E.adresse || '').replace(' | ', ', ')].filter(Boolean).join(', ');
  if (E.adresse || E.karte){
    const r = $('#eRoute'); r.hidden = false;
    r.href = E.karte || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(wo);
  }
  if (E.beginn){
    const g = iso => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const c = $('#eCal'); c.hidden = false;
    c.href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
      action: 'TEMPLATE', text: 'Essen im ' + E.ort + ' – Hochzeit Vasco & Viktoria',
      dates: g(E.beginn) + '/' + g(E.ende || new Date(new Date(E.beginn).getTime() + 3 * 36e5).toISOString()),
      location: wo
    });
  }

  /* Kopfzeile: hell über dem Bild, dunkel auf Papier */
  const head = $('header');
  const onScroll = () => head.classList.toggle('scrolled', scrollY > innerHeight * .85);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Einblenden */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));

  /* Zusage */
  const form = $('#rsvp'), out = $('#rsvp-response'), num = $('#rsvp-anzahl');
  let maxP = 8;
  if (code){
    fetch('/api/gast?k=' + encodeURIComponent(code)).then(r => r.ok ? r.json() : null).then(g => {
      if (!g || !g.ok) return;
      if (g.anrede){ const a = $('#anrede'); a.textContent = g.anrede; a.hidden = false; }
      if (g.name && !form.name.value) form.name.value = g.name;
      maxP = Math.max(1, Math.min(8, g.personen || 1)); num.max = maxP;
    }).catch(() => {});
  }
  form.addEventListener('change', () => {
    const ja = form.kommt.value === 'ja';
    $('#field-anzahl').hidden = !ja; $('#field-hinweise').hidden = !ja;
  });
  $$('.stepper button', form).forEach(b => b.addEventListener('click', () => {
    num.value = Math.min(maxP, Math.max(1, (parseInt(num.value, 10) || 1) + +b.dataset.step));
  }));
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = form.name.value.trim(), kommt = form.kommt.value;
    if (!name || !kommt){ out.innerHTML = '<p class="err">Bitte Namen eintragen und Ja oder Nein wählen.</p>'; return; }
    const ja = kommt === 'ja';
    const data = { art: 'essen', k: code, name, kommt, personen: ja ? (parseInt(num.value, 10) || 1) : 0,
      hinweise: ja ? form.hinweise.value.trim() : '', nachricht: form.nachricht.value.trim(), website: form.website.value };
    const btn = form.querySelector('[type=submit]');
    btn.disabled = true; btn.textContent = 'Wird gesendet …';
    const sent = await fetch('/api/zusage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(r => r.ok ? r.json() : null).then(j => !!(j && j.ok)).catch(() => false);
    btn.disabled = false; btn.textContent = 'Antworten';
    if (sent){
      out.innerHTML = `<strong>${ja ? 'Wir freuen uns!' : 'Schade – danke euch.'}</strong><p>Eure Antwort ist bei uns angekommen.</p>`;
      return;
    }
    // Ohne Server (Vorschau): Antwort kopieren
    const lines = ['Zusage Essen im ' + E.ort, '', 'Name: ' + name, 'Essen: ' + (ja ? 'Ja' : 'Leider nicht')];
    if (ja) lines.push('Personen: ' + data.personen);
    if (data.hinweise) lines.push('Essen/Hinweise: ' + data.hinweise);
    if (data.nachricht) lines.push('Nachricht: ' + data.nachricht);
    const text = lines.join('\n');
    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch(_){}
    out.innerHTML = `<strong>${ja ? 'Wir freuen uns!' : 'Schade – danke euch.'}</strong>
      <p>${copied ? 'Eure Antwort ist kopiert. ' : ''}Schickt sie uns einfach als Nachricht:</p><pre>${esc(text)}</pre>`;
  });
})();
