/* Unsere Geschichte
   Fotos liegen wie Abzüge auf einem Leinentisch (Higgsfield). Beim Scrollen
   kommt ein Bild nach dem anderen nach vorn, mit Datum und einer Zeile. Ist
   das nächste da, legt sich das vorige zu den anderen auf den Stapel. Am Ende
   liegen alle Bilder auf dem Tisch, darauf eine Karte: Das nächste Bild
   machen wir mit euch.
   Ein Klick auf ein Bild öffnet es groß (Pfeile, Wischen, Esc).
   Die Liste kommt aus momente/liste.js (tools/momente.py). */
(function(){
  'use strict';
  const M = window.MOMENTE;
  const story = document.getElementById('story');
  if (!story || !Array.isArray(M) || !M.length) return;

  const $ = (s, r = document) => r.querySelector(s);
  const intro = $('#geschichte');
  intro.hidden = story.hidden = false;
  const nav = $('[data-geschichte]');
  if (nav) nav.hidden = false;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = $('.story-stage', story), pile = $('.story-pile', story);
  const capsBox = $('.story-caps', story), yearsBox = $('.story-years', story);
  const table = $('.story-table', story), note = $('.story-note', story);
  const N = M.length;
  const veil = document.createElement('div');
  veil.className = 'story-veil';
  stage.insertBefore(veil, capsBox);
  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const mix = (a, b, t) => a + (b - a) * t;

  /* Abzüge und Zeilen */
  const prints = M.map((m, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'print' + (m.t === 'w' ? ' wide' : '');
    b.setAttribute('aria-label', `${m.d}: ${m.alt || m.z}. Groß ansehen`);
    b.innerHTML = `<img alt="" decoding="async" data-src="momente/${m.n}.webp"><span class="print-cap">${esc(m.d)}<i>${esc(m.z)}</i></span><i class="dim" aria-hidden="true"></i>`;
    b._dim = b.lastChild;
    b.addEventListener('click', () => open(i));
    pile.appendChild(b);
    return b;
  });
  const caps = M.map((m, i) => {
    const d = document.createElement('div');
    d.className = 'cap';
    d.innerHTML = `<p class="cap-d">${esc(m.d)}</p><p class="cap-z">${esc(m.z)}</p><p class="cap-n">${String(i + 1).padStart(2, '0')} — ${String(N).padStart(2, '0')}</p>`;
    capsBox.appendChild(d);
    return d;
  });
  const years = [...new Set(M.map(m => m.j).filter(Boolean))];
  const firstOf = j => M.findIndex(m => m.j === j);
  yearsBox.innerHTML = years.map(j => `<li><button type="button" data-j="${esc(j)}">${esc(j)}</button></li>`).join('');
  const yearBtns = [...yearsBox.querySelectorAll('button')];

  /* Bilder erst laden, wenn die Geschichte näher kommt */
  let loaded = false;
  const loadAll = () => {
    if (loaded) return; loaded = true;
    prints.forEach(p => { const im = p.firstChild; im.src = im.dataset.src; });
  };
  const nah = new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)){ loadAll(); o.disconnect(); } },
    { rootMargin: '150% 0px' });
  nah.observe(intro); nah.observe(story);   // auch wenn die Seite mitten in der Geschichte öffnet (Neu laden)

  if (reduce){ story.classList.add('static'); loadAll(); }

  /* Lage aller Abzüge, neu bei jeder Größenänderung.
     Gemessen wird die Bühne (100svh), nicht das Fenster: Auf dem Handy fährt
     beim Hochscrollen die Adressleiste ein, innerHeight ändert sich – die Bühne
     nicht. Sonst springt die Geschichte dabei um ein, zwei Bilder. */
  let SW = 0, SH = 0;
  const UNIT = () => SH * (SW < 760 ? .46 : .52);   // Scrollweg je Bild
  let L = null;
  function rand(seed){ let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  function layout(){
    if (reduce) return;
    SW = stage.clientWidth; SH = stage.clientHeight;
    const W = SW, H = SH, mob = W < 760;
    story.style.height = (N + .55) * UNIT() + H + 'px';
    const want = W / H < .8 ? 'assets/tisch-hoch.webp' : 'assets/tisch-quer.webp';
    if (!table.src.endsWith(want)) table.src = want;

    // Bild vorn: hochkant 4:5, quer 8:5
    const fh = mob ? Math.min(H * .5, W * .78 * 1.25) : Math.min(H * .64, W * .34 * 1.25);
    const fw = fh * .8;
    const ww = Math.min(mob ? W * .88 : W * .5, fw * 1.9), wh = ww / 1.6;
    const fx = mob ? W / 2 : W * .37, fy = mob ? H * .43 : H * .53;

    // Ruheplätze: lockeres Raster mit Zufall, chronologisch über den Tisch verteilt
    const cols = mob ? 3 : 6, rows = Math.ceil((N + 1) / cols);
    const x0 = W * .05, x1 = W * .95, y0 = H * (mob ? .155 : .15), y1 = H * .97;
    const cw = (x1 - x0) / cols, ch = (y1 - y0) / rows;
    const sc = Math.min(cw / fw, ch / fh) * (mob ? 1.08 : .98);
    const r = rand(20270212), cells = [...Array(cols * rows).keys()];
    for (let i = cells.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    const rest = M.map((m, i) => {
      const c = cells[i], cx = x0 + (c % cols + .5) * cw, cy = y0 + (Math.floor(c / cols) + .5) * ch;
      return { x: cx + (r() - .5) * cw * .28, y: cy + (r() - .5) * ch * .22, r: (r() - .5) * 13, s: sc };
    });
    L = { W, H, mob, fw, fh, ww, wh, fx, fy, rest };
    prints.forEach((p, i) => {
      const w = M[i].t === 'w' ? ww : fw, h = M[i].t === 'w' ? wh : fh;
      p.style.width = w + 'px'; p.style.height = h + 'px';
      p._w = w; p._h = h;
    });
    // Zeilen: rechts neben dem Bild, auf dem Handy darunter
    // dahinter ein heller Schleier, damit die Schrift auf dem Stapel lesbar bleibt
    const C = 'rgba(236,230,219,', g = (x, y, rx, ry) =>
      `radial-gradient(${rx}px ${ry}px at ${x}px ${y}px,${C}.96),${C}.9) 45%,${C}0))`;
    if (mob){
      const top = fy + fh / 2 + H * .035;
      capsBox.style.cssText = `left:8%;right:8%;top:${top}px`;
      veil.style.background = g(W / 2, top + 48, W * .75, 100);
    } else {
      const left = fx + fw / 2 + W * .05;
      capsBox.style.cssText = `left:${left}px;right:6%;top:${fy - 40}px`;
      veil.style.background = g(left + (W * .94 - left) / 2 - 20, fy + 20, (W * .94 - left) * .78, H * .3);
    }
    target = progress(); render(cur = target);
  }

  function progress(){
    const r = story.getBoundingClientRect();
    return clamp(-r.top / UNIT(), -1, N + .55);
  }

  /* Zeichnen. t zählt in Bildern: Bild i kommt bei t = i - .6 … i - .05 nach vorn,
     bleibt bis i + .4 und legt sich bis i + .95 auf den Stapel. */
  const DIM = .58;
  let shown = -1, yearOn = '';
  // Nur schreiben, was sich ändert, und nur Lage (transform) und Deckkraft
  // (opacity): Das verschiebt der Grafikprozessor, ohne neu zu zeichnen. Der
  // Schleier über einem Abzug ist deshalb eine eigene, einfarbige Ebene (.dim),
  // der Schatten bleibt fest. Sonst zeichnet Chrome auf Android beim Scrollen
  // laufend Kacheln neu und zeigt kurz Lücken in den Fotos.
  const put = (el, k, v) => { if (el['_' + k] !== v){ el['_' + k] = v; el.style[k] = v; } };
  const r3 = v => Math.round(v * 1000) / 1000;
  function render(t){
    if (!L) return;
    const { H, fx, fy, rest } = L;
    const end = clamp((t - (N - .6)) / .55);
    let focus = -1;
    prints.forEach((p, i) => {
      const e = ease(clamp((t - (i - .6)) / .55));
      const l = ease(clamp((t - (i + .4)) / .55));
      const side = i % 2 ? 1 : -1;
      const from = { x: fx + side * L.W * .08, y: H + p._h * .75, r: side * 9, s: 1 };
      const mid = { x: fx, y: fy, r: side * -1.4, s: 1 };
      const a = l > 0 ? mid : from, b = l > 0 ? rest[i] : mid, k = l > 0 ? l : e;
      const x = mix(a.x, b.x, k), y = mix(a.y, b.y, k) - (l > 0 ? Math.sin(l * Math.PI) * 30 : 0);
      const rot = mix(a.r, b.r, k), s = mix(a.s, b.s, k);
      put(p, 'transform', `translate(${r3(x - p._w / 2)}px,${r3(y - p._h / 2)}px) rotate(${r3(rot)}deg) scale(${r3(s)})`);
      put(p, 'visibility', e > 0 ? 'visible' : 'hidden');
      const front = e > 0 && l < 1;
      put(p, 'zIndex', String(front ? 100 + i : i));
      put(p._dim, 'opacity', String(r3((front ? l : (e > 0 ? 1 : 0)) * DIM * (1 - end))));
      const ti = (front && l < .5) || end > .9 ? 0 : -1;
      if (p.tabIndex !== ti) p.tabIndex = ti;
      if (e > .5 && l < .5) focus = i;
      const c = caps[i];
      const o = clamp((t - (i - .25)) / .3) * (1 - clamp((t - (i + .35)) / .25));
      put(c, 'opacity', String(r3(o)));
      put(c, 'transform', `translateY(${r3((1 - Math.min(1, clamp((t - (i - .25)) / .3))) * 14)}px)`);
      put(c, 'visibility', o > 0 ? 'visible' : 'hidden');
    });
    put(veil, 'opacity', String(r3(clamp(t + .6) * (1 - end))));
    const n = clamp((t - (N - .25)) / .4);
    put(note, 'opacity', String(r3(n)));
    put(note, 'transform', `translate(-50%,-50%) translateY(${r3((1 - ease(n)) * 26)}px) rotate(${r3((1 - ease(n)) * 3 - 1)}deg)`);
    put(note, 'visibility', n > 0 ? 'visible' : 'hidden');
    const j = M[clamp(Math.round(t), 0, N - 1)].j;
    if (j !== yearOn){ yearOn = j; yearBtns.forEach(b => b.classList.toggle('on', b.dataset.j === j)); }
    if (focus !== shown) shown = focus;
  }

  let cur = 0, target = 0, raf = 0, near = false;
  function tick(){
    cur += (target - cur) * .14;
    if (Math.abs(target - cur) < .0015) cur = target;
    render(cur);
    raf = cur !== target ? requestAnimationFrame(tick) : 0;
  }
  /* Der Stand wird bei jedem Scrollen mitgeführt, gezeichnet nur in der Nähe.
     Kommt die Geschichte nach einem Sprung ins Bild (Neuladen am Seitenende,
     schnelles Ziehen am Scrollbalken), steht sie sofort richtig, statt alle
     Bilder im Schnelldurchlauf nachzuholen. */
  function onScroll(){
    if (reduce) return;
    const r = story.getBoundingClientRect(), war = near;
    near = r.bottom > -150 && r.top < innerHeight + 150;
    target = clamp(-r.top / UNIT(), -1, N + .55);
    if (!near) return;
    if (!war && Math.abs(target - cur) > .5){
      if (raf){ cancelAnimationFrame(raf); raf = 0; }
      render(cur = target);
      return;
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  if (!reduce){
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('pageshow', onScroll);
    // nur bei echter Größenänderung der Bühne neu legen (nicht bei der Adressleiste)
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => {
      if (stage.clientWidth !== SW || stage.clientHeight !== SH) layout();
    }, 120); });
    layout(); onScroll();
  }

  /* Jahre anspringen */
  yearsBox.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = firstOf(b.dataset.j);
    const top = story.getBoundingClientRect().top + scrollY + i * UNIT() + 2;
    scrollTo({ top, behavior: 'smooth' });
  });

  /* Großansicht */
  const lb = $('#lb'), lbImg = $('#lb-img'), lbD = $('#lb-d'), lbZ = $('#lb-z'), lbN = $('#lb-n');
  let at = 0;
  function show(i){
    at = (i + N) % N;
    const m = M[at];
    lbImg.src = `momente/${m.n}.webp`;
    lbImg.alt = m.alt || m.z || '';
    const big = new Image();
    big.onload = () => { if (M[at] === m) lbImg.src = big.src; };
    big.src = `momente/${m.n}-gross.webp`;
    lbD.textContent = m.d; lbZ.textContent = m.z;
    lbN.textContent = `${at + 1} / ${N}`;
  }
  function open(i){
    show(i);
    if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
    document.documentElement.classList.add('lb-open');
  }
  lb.addEventListener('close', () => document.documentElement.classList.remove('lb-open'));
  lb.addEventListener('click', e => {
    const b = e.target.closest('[data-lb]');
    if (b){ b.dataset.lb === 'x' ? lb.close() : show(at + +b.dataset.lb); return; }
    if (e.target === lb) lb.close();
  });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });
  let sx = null;
  lb.addEventListener('pointerdown', e => { sx = e.clientX; });
  lb.addEventListener('pointerup', e => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
  });
})();
