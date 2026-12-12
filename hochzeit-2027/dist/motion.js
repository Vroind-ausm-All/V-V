/* Interaktive Einladung
   1. Hero: Beim Scrollen bricht das rote V&V-Wachssiegel auf, das quer
      liegende Band löst sich und gibt die Namen frei.
   2. Danach rollt sich ein Seidenband aus dem Siegel ab und schwebt durch
      die ganze Seite bis zum Siegel am Ende. Es wird auf der Canvas als
      verdrehter Streifen (Ribbon-Mesh) gezeichnet und reagiert auf
      Scrolltempo und Wischbewegungen: schneller = mehr Schwung & Drehung. */
(function(){
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  if (reduce) root.classList.add('reduce');

  const cvs = document.getElementById('ribbon');
  const pageCtx = cvs.getContext('2d');
  const hcvs = document.getElementById('heroRibbon');
  const heroCtx = hcvs.getContext('2d');
  let ctx = pageCtx;
  const hero = document.getElementById('hero');
  const sticky = hero.querySelector('.hero-sticky');
  const outlines = [...document.querySelectorAll('.lk-out')];
  const seal = document.getElementById('seal');
  const sealL = seal.querySelector('.seal-l');
  const sealR = seal.querySelector('.seal-r');
  const sealShadow = seal.querySelector('.seal-shadow');
  const photo = document.getElementById('heroPhoto');
  const hint = document.getElementById('scrollHint');
  const outroSeal = document.querySelector('.outro-seal');
  const fills = [...document.querySelectorAll('.lk-fill')];
  const steps = [...document.querySelectorAll('.reveal-step')];

  const clamp = (v, a=0, b=1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ── Maße ── */
  let vw = 0, vh = 0, dpr = 1, heroTop = 0, heroH = 0, endDoc = 0;
  function measure(){
    vw = innerWidth; vh = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    cvs.width = hcvs.width = Math.round(vw * dpr);
    cvs.height = Math.round(vh * dpr);
    hcvs.height = Math.round(sticky.offsetHeight * dpr);
    heroTop = hero.offsetTop; heroH = hero.offsetHeight;
    const r = outroSeal.getBoundingClientRect();
    endDoc = r.top + scrollY + r.height * .5;
  }

  /* ── Scroll- & Wischtempo ── */
  let lastY = scrollY, lastT = performance.now();
  let vel = 0, energy = reduce ? 0 : .25, flow = 0, twist = 0;
  function kick(amount){ energy = Math.min(1.8, energy + amount); }
  let touchY = null;
  addEventListener('touchstart', e => { touchY = e.touches[0].clientY; }, {passive:true});
  addEventListener('touchmove', e => {
    if (touchY == null) return;
    const y = e.touches[0].clientY, dy = touchY - y; touchY = y;
    kick(Math.min(.25, Math.abs(dy) / 260));
    flow += dy * .0012;
  }, {passive:true});
  addEventListener('touchend', () => { touchY = null; }, {passive:true});
  addEventListener('wheel', e => { kick(Math.min(.2, Math.abs(e.deltaY) / 900)); }, {passive:true});
  addEventListener('rsvp:ja', () => kick(1.4));

  seal.addEventListener('click', () => {
    scrollTo({top: heroTop + (heroH - vh) * .62, behavior: reduce ? 'auto' : 'smooth'});
  });

  /* ── Farben der Seide ── */
  const FRONT = [168, 184, 154], BACK = [128, 148, 118], SHEEN = [250, 248, 236];
  function silk(c, cosT, s){
    const light = .52 + .48 * Math.pow(Math.abs(cosT), .7);
    const sheen = Math.pow(Math.max(0, Math.sin(s)), 8) * .62;
    const r = c[0] * light * (1 - sheen) + SHEEN[0] * sheen;
    const g = c[1] * light * (1 - sheen) + SHEEN[1] * sheen;
    const b = c[2] * light * (1 - sheen) + SHEEN[2] * sheen;
    return `rgb(${r|0},${g|0},${b|0})`;
  }

  /* Zeichnet einen Streifen entlang pts = [{x,y,t}] (t = Drehwinkel).
     Breite schrumpft mit cos(t) → sichtbare Verdrehung, Vorder-/Rückseite
     wechseln die Farbe, ein Glanzlicht wandert über den Satin. */
  function strip(pts, W, opts){
    const n = pts.length; if (n < 2) return;
    const L = [], R = [];
    for (let i = 0; i < n; i++){
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let tx = b.x - a.x, ty = b.y - a.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const c = Math.cos(pts[i].t);
      const hw = W * .5 * (Math.abs(c) < .06 ? .06 * Math.sign(c || 1) : c);
      const p = pts[i];
      L.push([p.x - ty * hw, p.y + tx * hw, tx, ty]);
      R.push([p.x + ty * hw, p.y - tx * hw, tx, ty]);
    }
    // weicher Schatten auf dem Papier
    ctx.fillStyle = 'rgba(70,58,36,.075)';
    ctx.beginPath();
    for (let i = 0; i < n; i++) ctx.lineTo(L[i][0] + 7, L[i][1] + 11);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i][0] + 7, R[i][1] + 11);
    ctx.fill();
    // Seide, Segment für Segment
    ctx.lineWidth = 1;
    for (let i = 0; i < n - 1; i++){
      const tm = (pts[i].t + pts[i + 1].t) * .5, c = Math.cos(tm);
      const col = silk(c >= 0 ? FRONT : BACK, c, tm * 2 + .9);
      ctx.fillStyle = ctx.strokeStyle = col;
      ctx.beginPath();
      ctx.moveTo(L[i][0], L[i][1]); ctx.lineTo(L[i + 1][0], L[i + 1][1]);
      ctx.lineTo(R[i + 1][0], R[i + 1][1]); ctx.lineTo(R[i][0], R[i][1]);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // feine Webkante
    ctx.strokeStyle = 'rgba(78,98,72,.35)'; ctx.lineWidth = .8;
    ctx.beginPath(); L.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
    ctx.beginPath(); R.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
    // Schwalbenschwanz-Enden
    if (opts && opts.tailStart) tail(pts[0], L[0], R[0], -1);
    if (opts && opts.tailEnd) tail(pts[n - 1], L[n - 1], R[n - 1], 1);
  }
  function tail(p, l, r, dir){
    const tx = l[2] * dir, ty = l[3] * dir, len = 18;
    const c = Math.cos(p.t);
    ctx.fillStyle = silk(c >= 0 ? FRONT : BACK, c, p.t + .9);
    ctx.beginPath();
    ctx.moveTo(l[0], l[1]);
    ctx.lineTo(l[0] + tx * len, l[1] + ty * len);
    ctx.lineTo(p.x + tx * len * .25, p.y + ty * len * .25);
    ctx.lineTo(r[0] + tx * len, r[1] + ty * len);
    ctx.lineTo(r[0], r[1]);
    ctx.closePath(); ctx.fill();
  }

  /* ── Hauptband: Kurve abhängig von der Länge d ab dem Siegel ── */
  function ribbonX(d, total, cx, amp){
    const env = smooth(0, 380, d) * (1 - smooth(total - 520, total, d));
    const k1 = Math.PI * 2 / Math.max(900, vh * 1.35), k2 = Math.PI * 2 / 470;
    return cx + env * (amp * Math.sin(k1 * d + flow) + amp * .26 * (1 + energy * .8) * Math.sin(k2 * d - flow * 1.7 + 1.3));
  }

  /* ── Hero-Zustand ── */
  function heroProgress(){
    const budget = Math.max(1, heroH - vh);
    return reduce ? 1 : clamp((scrollY - heroTop) / budget);
  }
  function heroDom(p){
    const o = smooth(.06, .4, p);               // Siegel bricht
    const fade = 1 - smooth(.3, .5, p);
    const sx = o * 62, rot = o * 26, dy = o * o * 55;
    sealL.style.transform = `translate(${-sx}%, ${dy}%) rotate(${-rot}deg)`;
    sealR.style.transform = `translate(${sx}%, ${dy * 1.15}%) rotate(${rot}deg)`;
    sealL.style.opacity = sealR.style.opacity = fade;
    sealShadow.style.opacity = 1 - o;
    seal.style.pointerEvents = p > .3 ? 'none' : 'auto';
    seal.classList.toggle('idle', p < .01 && !reduce);
    hint.style.opacity = 1 - smooth(.01, .08, p);
    photo.style.transform = `scale(${1.08 - .08 * smooth(0, .9, p)})`;
    outlines.forEach(el => { el.style.opacity = smooth(.32, .5, p); });
    fills.forEach(el => {
      const f = smooth(+el.dataset.from, +el.dataset.to, p);
      el.style.clipPath = `inset(0 ${(1 - f) * 100}% 0 0)`;
    });
    steps.forEach(el => {
      const f = smooth(+el.dataset.from, +el.dataset.to, p);
      el.style.opacity = f; el.style.transform = `translateY(${(1 - f) * 18}px)`;
    });
  }

  /* ── Frame ── */
  let time = 0, heroDirty = true;
  function frame(now){
    const dt = Math.min(64, now - lastT); lastT = now;
    const y = scrollY, dy = y - lastY; lastY = y;
    const v = dy / Math.max(dt, 1) * 16;          // px pro 60fps-Frame
    vel = lerp(vel, v, .18);
    if (!reduce){
      kick(Math.min(.12, Math.abs(v) / 420));
      energy = lerp(energy, .22, .025);           // beruhigt sich langsam
      time += dt;
      flow += vel * .0028 + dt * .00018 * (1 + energy * 2.4);
      twist += vel * .0045 + dt * .00035 * (1 + energy * 3);
    }

    const p = heroProgress();
    heroDom(p);

    const W = clamp(vw * .032, 18, 38);
    const cx = vw * .5, cy = vh * .5;
    const heroVisible = y < heroTop + heroH;
    const stickyTop = heroVisible ? sticky.getBoundingClientRect().top : 0;

    /* 1) Querband unter dem Siegel – löst sich nach links und rechts */
    const band = [];
    const o = reduce ? 1 : smooth(.06, .5, p);
    if (o < 1 && heroVisible){
      for (const side of [-1, 1]){
        const pts = [], shift = o * o * (cx + 260), span = cx + 90;
        for (let s = 0; s <= span; s += 9){
          const f = s / span;                     // 0 = am Siegel, 1 = Bildrand
          const x = cx + side * (s + shift);
          const droop = o * (1 - f) * (1 - f) * vh * .28;
          const wave = Math.sin(s * .013 + time * .0016 * (1 + energy) + side) * (3 + o * 26 + energy * 6) * (1 - f * .6);
          pts.push({x, y: cy + stickyTop + wave + droop, t: .35 * Math.sin(s * .008 + time * .001) + o * (1 - f) * 5.5 * side + twist * .2});
        }
        if (side < 0) pts.reverse();
        band.push([pts, side < 0 ? {tailEnd: o > .02} : {tailStart: o > .02}]);
      }
    }

    /* 2) Hauptband vom Siegel durch die ganze Seite */
    let main = null;
    const heroEndDoc = heroTop + heroH - vh * .5;
    const anchor = Math.min(y + cy, heroEndDoc);  // Siegelmitte in Dokument-Koordinaten
    const total = Math.max(0, endDoc - anchor);
    const grow = reduce ? total : (p < 1 ? smooth(.3, 1, p) * vh * .42 : y + vh * .92 - anchor);
    const shown = Math.min(total, grow);
    if (shown > 4){
      const amp = Math.min(vw * .3, 380) * (1 + energy * .32);
      const from = Math.max(0, y - anchor - 60), to = Math.min(shown, y + vh - anchor + 60);
      if (to > from){
        const pts = [], step = 5;
        for (let d = from; d < to; d += step){
          pts.push({x: ribbonX(d, total, cx, amp), y: anchor + d - y, t: d * .0072 + twist});
        }
        pts.push({x: ribbonX(to, total, cx, amp), y: anchor + to - y, t: to * .0072 + twist});
        main = [pts, {tailStart: from === 0, tailEnd: shown < total && to === shown}];
      }
    }

    // Seitenebene (hinter dem Inhalt)
    ctx = pageCtx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    if (main) strip(main[0], W, main[1]);

    // Hero-Ebene (über dem Foto, unter Siegel und Schrift)
    if (heroVisible || heroDirty){
      ctx = heroCtx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, -stickyTop * dpr);
      ctx.clearRect(0, stickyTop, vw, hcvs.height / dpr);
      band.forEach(b => strip(b[0], W * 1.05, b[1]));
      if (main && heroVisible) strip(main[0], W, main[1]);
      heroDirty = heroVisible;
    }

    requestAnimationFrame(frame);
  }

  measure();
  addEventListener('resize', measure);
  addEventListener('load', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
  requestAnimationFrame(frame);
})();
