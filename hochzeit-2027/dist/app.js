(function(){
  'use strict';
  const C = window.HOCHZEIT || {};
  const ort = C.ort || {}, rs = C.rueckmeldung || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* In eingebetteten Ansichten (geteilter Link) sind Downloads und das
     Teilen-Menü gesperrt → dort nur Google Kalender anbieten. */
  const embedded = (() => { try { return window.top !== window; } catch(_){ return true; } })();
  if (embedded) $$('[data-dl]').forEach(a => a.remove());

  /* Ort, Frist, Links */
  if (ort.adresse) $$('[data-ort-adresse]').forEach(el => { el.textContent = ort.adresse; });
  if (rs.bis) $$('[data-rsvp-bis]').forEach(el => { el.textContent = rs.bis; });
  const ortText = [ort.name, (ort.adresse || '').replace(' | ', ', ')].filter(Boolean).join(', ');
  $('#routeBtn').href = ort.karte || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ortText);
  const g = iso => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  $('#gcal').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE', text: 'Hochzeit Vasco & Viktoria',
    dates: g(C.beginn) + '/' + g(C.empfangEnde),
    details: 'Trauung 11:15 Uhr, danach Sektempfang.', location: ortText
  });

  /* Einblenden beim Scrollen */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));

  /* Countdown: nur Tage, ruhig */
  const days = Math.ceil((new Date(C.beginn) - Date.now()) / 864e5);
  $('#count').textContent = days > 1 ? `Noch ${days} Tage` : days === 1 ? 'Morgen ist es so weit' : days === 0 ? 'Heute' : '';

  /* Zusage */
  const form = $('#rsvp'), out = $('#rsvp-response'), num = $('#rsvp-anzahl'), fA = $('#field-anzahl');
  form.addEventListener('change', () => { fA.hidden = form.kommt.value !== 'ja'; });
  $$('.stepper button', form).forEach(b => b.addEventListener('click', () => {
    num.value = Math.min(8, Math.max(1, (parseInt(num.value, 10) || 1) + +b.dataset.step));
  }));
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = form.name.value.trim(), kommt = form.kommt.value;
    if (!name || !kommt){ out.innerHTML = '<p class="err">Bitte Namen eintragen und Ja oder Nein wählen.</p>'; return; }
    const lines = ['Zusage Hochzeit Vasco & Viktoria', '', 'Name: ' + name, 'Kommt: ' + (kommt === 'ja' ? 'Ja' : 'Leider nicht')];
    if (kommt === 'ja') lines.push('Personen: ' + (parseInt(num.value, 10) || 1));
    const msg = form.nachricht.value.trim();
    if (msg) lines.push('Nachricht: ' + msg);
    const text = lines.join('\n'), subject = 'Zusage Hochzeit – ' + name;

    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch(_){}
    const btns = [];
    if (rs.whatsapp) btns.push(`<a class="btn" href="https://wa.me/${encodeURIComponent(rs.whatsapp)}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">WhatsApp</a>`);
    if (rs.email) btns.push(`<a class="btn" href="mailto:${encodeURIComponent(rs.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}">E-Mail</a>`);
    if (navigator.share && !embedded) btns.push('<button type="button" class="btn" id="rsvp-share">Teilen</button>');
    btns.push('<button type="button" class="btn" id="rsvp-copy">Kopieren</button>');
    const direct = rs.email || rs.whatsapp;
    out.innerHTML = `<strong>${kommt === 'ja' ? 'Wie schön.' : 'Schade – danke euch.'}</strong>
      <p>${copied ? 'Eure Antwort ist kopiert. ' : ''}${direct ? 'Schickt sie uns mit einem Klick:' : 'Schickt sie uns einfach als Nachricht:'}</p>
      ${direct ? '' : `<pre>${esc(text)}</pre>`}${rs.email ? `<p>${esc(rs.email)}</p>` : ''}
      <div class="row">${btns.join('')}</div>`;
    const cp = $('#rsvp-copy');
    cp.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(text); cp.textContent = 'Kopiert'; } catch(_){ cp.textContent = 'Bitte markieren'; }
    });
    const sh = $('#rsvp-share');
    if (sh) sh.addEventListener('click', () => navigator.share({ title: subject, text }).catch(() => {}));
  });
})();
