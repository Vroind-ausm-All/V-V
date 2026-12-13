(function(){
  'use strict';
  const C = window.HOCHZEIT || {};
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];

  /* ── Angaben aus config.js einsetzen ── */
  const ort = C.ort || {};
  if (ort.name){
    $$('[data-ort-name]').forEach(el => { el.firstChild.nodeValue = ort.name; });
    $$('[data-ort-name-plain]').forEach(el => { el.textContent = ort.name; });
    $('#heroOrt').textContent = ort.name;
  }
  if (ort.adresse) $$('[data-ort-adresse]').forEach(el => { el.textContent = ort.adresse; });
  if (ort.karte || ort.adresse){
    const r = $('#routeBtn');
    r.href = ort.karte || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ort.adresse);
    r.hidden = false;
  }
  const rs = C.rueckmeldung || {};
  if (rs.bis) $$('[data-rsvp-bis]').forEach(el => { el.textContent = rs.bis; });

  /* ── Google-Kalender-Link ── */
  const gcalFmt = iso => new Date(iso).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const gq = new URLSearchParams({
    action:'TEMPLATE',
    text:'Hochzeit Vasco & Viktoria',
    dates: gcalFmt(C.beginn) + '/' + gcalFmt(C.empfangEnde),
    details:'Standesamtliche Trauung 11:15–12:00 Uhr, anschließend Sektempfang.',
    location:[ort.name, ort.adresse].filter(Boolean).join(', ')
  });
  $('#gcal').href = 'https://calendar.google.com/calendar/render?' + gq.toString();

  /* In eingebetteten Ansichten (z. B. geteilter Vorschaulink) sind Downloads
     und das Teilen-Menü gesperrt → dort nur Google Kalender anbieten. */
  const embedded = (() => { try { return window.top !== window; } catch(_){ return true; } })();
  if (embedded) $$('[data-dl]').forEach(a => a.remove());

  /* ── Navigation ── */
  const burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });
  $$('a', nav).forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); burger.classList.remove('open'); burger.setAttribute('aria-expanded', false);
  }));
  const header = $('header');
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    header.classList.toggle('hide', y > lastY && y > innerHeight * 3 && !nav.classList.contains('open'));
    lastY = y;
  }, {passive:true});

  // aktiver Abschnitt
  const secs = $$('a', nav).map(a => $(a.getAttribute('href'))).filter(Boolean);
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('a', nav).forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), {rootMargin:'-45% 0px -50% 0px'});
  secs.forEach(s => so.observe(s));

  /* ── Reveal ── */
  const ro = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting){ e.target.classList.add('in'); ro.unobserve(e.target); }
  }), {threshold:.12});
  $$('.reveal').forEach(el => ro.observe(el));

  /* ── Countdown ── */
  const target = new Date(C.beginn).getTime();
  const pad = n => String(n).padStart(2,'0');
  function tick(){
    let s = Math.max(0, Math.floor((target - Date.now())/1000));
    if (s === 0){
      $('#countdown').innerHTML = '<span class="cd-val" style="font-style:italic">Heute sagen wir Ja.</span>';
      return;
    }
    const d = Math.floor(s/86400); s -= d*86400;
    const h = Math.floor(s/3600); s -= h*3600;
    const m = Math.floor(s/60); s -= m*60;
    $('#cd-d').textContent = d; $('#cd-h').textContent = pad(h);
    $('#cd-m').textContent = pad(m); $('#cd-s').textContent = pad(s);
    setTimeout(tick, 1000);
  }
  tick();

  /* ── Rückmeldung ── */
  const form = $('#rsvp'), out = $('#rsvp-response');
  const fA = $('#field-anzahl'), fS = $('#field-sekt'), num = $('#rsvp-anzahl');
  form.addEventListener('change', () => {
    const k = form.kommt.value;
    fA.hidden = fS.hidden = k !== 'ja';
  });
  $$('.stepper button', form).forEach(b => b.addEventListener('click', () => {
    const v = Math.min(8, Math.max(1, (parseInt(num.value,10)||1) + +b.dataset.step));
    num.value = v;
  }));
  const esc = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = form.name.value.trim();
    const kommt = form.kommt.value;
    if (!name || !kommt){
      out.innerHTML = '<p class="err">Bitte gebt euren Namen an und ob ihr kommt.</p>';
      return;
    }
    const lines = [
      'Rückmeldung zur Hochzeit von Vasco & Viktoria (12.02.2027)',
      '',
      'Name: ' + name,
      'Kommt: ' + (kommt === 'ja' ? 'Ja' : 'Leider nicht')
    ];
    if (kommt === 'ja'){
      lines.push('Personen: ' + (parseInt(num.value,10) || 1));
      if (form.alkoholfrei.checked) lines.push('Bitte auch etwas Alkoholfreies');
    }
    const msg = form.nachricht.value.trim();
    if (msg) lines.push('Nachricht: ' + msg);
    const text = lines.join('\n');
    const subject = 'Rückmeldung Hochzeit – ' + name;

    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch(_){}

    const actions = [];
    if (rs.whatsapp) actions.push(`<a class="btn btn-ghost" href="https://wa.me/${encodeURIComponent(rs.whatsapp)}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener"><span>Per WhatsApp senden</span></a>`);
    if (rs.email) actions.push(`<a class="btn btn-ghost" href="mailto:${encodeURIComponent(rs.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}"><span>Per E-Mail senden</span></a>`);
    if (navigator.share && !embedded) actions.push('<button type="button" class="btn btn-ghost" id="rsvp-share"><span>Teilen …</span></button>');
    actions.push('<button type="button" class="btn btn-ghost" id="rsvp-copy"><span>Text kopieren</span></button>');

    const head = kommt === 'ja'
      ? '<strong>Wie schön – wir freuen uns auf euch!</strong>'
      : '<strong>Schade – danke, dass ihr Bescheid gebt.</strong>';
    out.innerHTML = `<div class="resp-box">${head}
      <p>${copied ? 'Eure Rückmeldung ist kopiert. ' : ''}Schickt sie uns ${rs.email || rs.whatsapp ? 'direkt über einen der Knöpfe' : 'einfach als Nachricht'}:</p>
      <pre>${esc(text)}</pre>
      <div class="resp-actions">${actions.join('')}</div></div>`;

    const cp = $('#rsvp-copy');
    cp && cp.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(text); cp.querySelector('span').textContent = 'Kopiert ✓'; }
      catch(_){ cp.querySelector('span').textContent = 'Bitte markieren & kopieren'; }
    });
    const sh = $('#rsvp-share');
    sh && sh.addEventListener('click', () => navigator.share({title:subject, text}).catch(()=>{}));
    if (kommt === 'ja') window.dispatchEvent(new CustomEvent('rsvp:ja'));
  });
})();
