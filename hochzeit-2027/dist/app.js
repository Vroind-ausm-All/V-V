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
    details: 'Trauung um 11:15 Uhr, ab 12 Uhr Sektempfang für alle.', location: ortText
  });

  /* Kopfzeile: nach dem Brief mit ruhigem Papierhintergrund */
  const kopf = $('header'), brief = $('#hero');
  const fest = () => kopf.classList.toggle('fest', scrollY > brief.offsetTop + brief.offsetHeight - 80);
  addEventListener('scroll', fest, { passive: true }); fest();

  /* Einblenden beim Scrollen */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));

  /* Countdown: nur Tage, ruhig */
  // Kalendertage in Stuttgart, nicht Stunden: am Vortag heißt es immer „Morgen“
  const tag = d => Date.parse(new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }));
  const days = Math.round((tag(C.beginn) - tag(Date.now())) / 864e5);
  $('#count').textContent = days > 1 ? `Noch ${days} Tage` : days === 1 ? 'Morgen ist es so weit' : days === 0 ? 'Heute' : '';

  /* Zusage */
  const form = $('#rsvp'), out = $('#rsvp-response'), num = $('#rsvp-anzahl'), fA = $('#field-anzahl');
  /* Persönlicher Link: ?k=CODE. Der Server (Cloudflare, functions/api/gast.js)
     kennt die Gästeliste; die Seite selbst enthält keine Namen. */
  const code = (new URLSearchParams(location.search).get('k') || '').trim().toLowerCase();
  let maxP = 8, mitEssen = false;
  if (code && /^[a-z0-9-]{3,32}$/.test(code)){
    fetch('/api/gast?k=' + encodeURIComponent(code)).then(r => r.ok ? r.json() : null).then(g => {
      if (!g || !g.ok) return;
      if (g.anrede){ const a = $('#anrede'); a.textContent = g.anrede; a.hidden = false; }
      if (g.name && !form.name.value) form.name.value = g.name;
      maxP = Math.max(1, Math.min(8, g.personen || 1));
      num.max = maxP; num.value = maxP;   // vorbelegt mit allen Eingeladenen
      if (g.essen) abend();
    }).catch(() => {});
  } else if (C.variante === 'essen') abend();   // nur für Vorschauen, siehe config.js

  /* Einladung mit Essen: Die Teile dafür liegen in essen/abend.html und kommen
     nur für Gäste mit Essen dazu. Auf Cloudflare prüft der Server dabei den Code. */
  function abend(){
    fetch('essen/abend.html' + (code ? '?k=' + encodeURIComponent(code) : ''))
      .then(r => r.ok ? r.text() : '').then(html => {
        if (!html.includes('data-slot="abend"') || $('#abend')) return;
        const t = document.createElement('template'); t.innerHTML = html;
        const teil = n => t.content.querySelector(`[data-slot="${n}"]`);
        $('#card').appendChild(teil('karte'));
        $('nav a[href="#zusage"]').before(teil('nav'));
        $('#count').before(teil('tag'));
        const sec = teil('abend');
        $('#zusage').before(sec);
        $('#field-anzahl').after(teil('zusage'));
        mitEssen = true;
        document.documentElement.classList.add('mit-essen');

        // Angaben zum Abend aus den data-Attributen
        const E = sec.dataset, set = (k, v) => { const el = $(`[data-e="${k}"]`, sec); if (el) el.textContent = v; };
        const uhr = iso => new Date(iso).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' });
        if (E.beginn) set('zeit', 'ab ' + uhr(E.beginn) + ' Uhr');
        if (E.adresse) set('adresse', E.adresse);
        const wo = [E.ort, (E.adresse || '').replace(' | ', ', ')].filter(Boolean).join(', ');
        if (E.adresse || E.karte){
          const a = $('[data-e="route"]', sec); a.hidden = false;
          a.href = E.karte || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(wo);
        }
        if (E.beginn){
          const ende = E.ende || new Date(new Date(E.beginn).getTime() + 3 * 36e5).toISOString();
          const a = $('[data-e="kalender"]', sec); a.hidden = false;
          a.href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
            action: 'TEMPLATE', text: 'Essen im ' + E.ort + ' – Hochzeit Vasco & Viktoria',
            dates: g(E.beginn) + '/' + g(ende), location: wo
          });
        }
        $$('.reveal', sec).forEach(el => io.observe(el));
        const bild = $('.abend-bild', sec);
        new IntersectionObserver((es, o) => es.forEach(e => {
          if (e.isIntersecting){ bild.classList.add('in'); o.disconnect(); }
        }), { threshold: .2 }).observe(bild);
        sync();
      }).catch(() => {});
  }

  const sync = () => {
    const ja = form.kommt.value === 'ja';
    fA.hidden = !ja;
    const w = $('.essen-wahl', form);
    if (w){ w.hidden = !ja; $('[data-e="hinweise"]', w).hidden = !(ja && form.essen.value === 'ja'); }
  };
  form.addEventListener('change', sync);
  $$('.stepper button', form).forEach(b => b.addEventListener('click', () => {
    num.value = Math.min(maxP, Math.max(1, (parseInt(num.value, 10) || 1) + +b.dataset.step));
  }));
  // Von Hand eingetippte Zahl auf die Eingeladenen begrenzen
  num.addEventListener('change', () => { num.value = Math.min(maxP, Math.max(1, parseInt(num.value, 10) || 1)); });
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = form.name.value.trim(), kommt = form.kommt.value;
    if (!name || !kommt){ out.innerHTML = '<p class="err">Bitte Namen eintragen und Ja oder Nein wählen.</p>'; (name ? form.kommt[0] : form.name).focus(); return; }
    const essen = mitEssen && kommt === 'ja' ? form.essen.value : '';
    if (mitEssen && kommt === 'ja' && !essen){ out.innerHTML = '<p class="err">Sagt uns bitte noch, ob ihr zum Essen kommt.</p>'; form.essen[0].focus(); return; }
    const personen = kommt === 'ja' ? (parseInt(num.value, 10) || 1) : 0;
    const hinweise = essen === 'ja' ? form.hinweise.value.trim() : '';
    // Angekreuztes zum Menü, nur wenn jemand mitisst
    const haken = n => essen === 'ja' ? $$(`[name="${n}"]:checked`, form).map(i => i.value) : [];
    const ernaehrung = haken('ernaehrung'), allergien = haken('allergien');
    const btn = form.querySelector('[type=submit]');

    /* Direkt verschicken (Cloudflare: functions/api/zusage.js → E-Mail an euch) */
    btn.disabled = true; btn.textContent = 'Wird gesendet …';
    const sent = await fetch('/api/zusage', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ k: code, name, kommt, personen, essen, ernaehrung, allergien, hinweise,
        nachricht: form.nachricht.value.trim(), website: form.website.value })
    }).then(r => r.ok ? r.json() : null).then(j => !!(j && j.ok)).catch(() => false);
    btn.disabled = false; btn.textContent = 'Antworten';
    const dank = kommt === 'ja'
      ? (essen === 'ja' ? 'Wie schön – bis zum Ja und danach im Cavallino!' : 'Wie schön – danke!')
      : 'Schade – danke euch.';
    if (sent){
      out.innerHTML = `<strong>${dank}</strong>
        <p>Eure Antwort ist bei uns angekommen. Ändern könnt ihr sie jederzeit, schickt sie einfach noch einmal.</p>`;
      return;
    }

    /* Ohne Server (z. B. Vorschau): Antwort kopieren und selbst schicken */
    const lines = ['Zusage Hochzeit Vasco & Viktoria', '', 'Name: ' + name, 'Trauung und Sekt: ' + (kommt === 'ja' ? 'Ja' : 'Leider nicht')];
    if (kommt === 'ja') lines.push('Personen: ' + personen);
    if (essen) lines.push('Essen im Cavallino: ' + (essen === 'ja' ? 'Ja' : 'Leider nicht'));
    if (ernaehrung.length) lines.push('Ernährung: ' + ernaehrung.join(', '));
    if (allergien.length) lines.push('Allergien: ' + allergien.join(', '));
    if (hinweise) lines.push('Hinweise zum Essen: ' + hinweise);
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
    out.innerHTML = `<strong>Fast geschafft – eure Antwort ist noch nicht bei uns.</strong>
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
