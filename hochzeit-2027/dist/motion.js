/* Der Brief
   Ein Higgsfield-Film (Seedance 2.0): das V&V-Siegel schmilzt, das Band löst
   sich, die Klappe öffnet sich und eine leere Karte gleitet heraus.
   Der Film wird nicht abgespielt, sondern Bild für Bild der Scrollposition
   (oder dem Wischen) zugeordnet. Am Ende hebt sich die echte Einladungskarte
   aus der Karte im Film und legt sich in die Bildmitte. */
(function(){
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.getElementById('hero');
  const film = document.getElementById('film');
  const card = document.getElementById('card');
  const shade = document.getElementById('shade');
  const hint = document.getElementById('hint');

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const span = (a, b, v) => clamp((v - a) / (b - a));

  /* Zwei Fassungen: quer und hoch. Lage der Karte im letzten Bild
     als Anteil der Bildbreite/-höhe (x, y, Breite, Höhe). */
  const CUTS = {
    quer: { src: 'assets/brief-quer', poster: 'assets/brief-quer.webp', end: 'assets/brief-quer-offen.webp', w: 1920, h: 1080, card: [.330, .195, .385, .400] },
    hoch: { src: 'assets/brief-hoch', poster: 'assets/brief-hoch.webp', end: 'assets/brief-hoch-offen.webp', w: 1080, h: 1920, card: [.160, .175, .680, .330] }
  };
  // H.264 für Safari & Co., sonst VP9 (z. B. Chromium ohne H.264)
  const ext = film.canPlayType('video/mp4; codecs="avc1.640028"') ? '.mp4' : '.webm';
  let cut = null;
  function pickCut(){
    const next = innerWidth / innerHeight < .8 ? CUTS.hoch : CUTS.quer;
    if (next === cut) return;
    cut = next;
    film.poster = reduce ? cut.end : cut.poster;
    if (!reduce) load(cut);
  }
  /* Den Film ganz laden und als Blob abspielen: so lässt er sich auf jedem
     Server Bild für Bild ansteuern, auch ohne Range-Anfragen. */
  const cache = {};
  function load(c){
    const want = c.src + ext;
    (cache[want] = cache[want] || fetch(want).then(r => { if (!r.ok) throw r.status; return r.blob(); })
      .then(b => URL.createObjectURL(b)))
      .then(url => { if (cut === c){ film.src = url; film.load(); } })
      .catch(() => { if (cut === c){ film.src = want; film.load(); } });
  }

  /* Wo liegt die Karte des Films auf dem Bildschirm? (object-fit: cover) */
  function filmCardRect(){
    const vw = innerWidth, vh = innerHeight;
    const s = Math.max(vw / cut.w, vh / cut.h);
    const dw = cut.w * s, dh = cut.h * s, ox = (vw - dw) / 2, oy = (vh - dh) / 2;
    const [x, y, w, h] = cut.card;
    return { x: ox + x * dw, y: oy + y * dh, w: w * dw, h: h * dh };
  }

  /* Scroll → Fortschritt; weich nachgeführt für ruhige Bewegung */
  let target = 0, shown = 0, seeking = false;
  function progress(){
    const budget = Math.max(1, hero.offsetHeight - innerHeight);
    return clamp((scrollY - hero.offsetTop) / budget);
  }

  function seek(t){
    if (!film.duration || seeking) return;
    if (Math.abs(film.currentTime - t) < 1 / 60) return;
    seeking = true;
    if ('fastSeek' in film && Math.abs(film.currentTime - t) > .5) film.fastSeek(t); else film.currentTime = t;
  }
  film.addEventListener('seeked', () => { seeking = false; });
  film.addEventListener('loadedmetadata', () => { seeking = false; film.pause(); });

  function render(p){
    // 0 – .70: Film · .70 – 1: Karte steigt heraus
    const f = reduce ? 1 : span(0, .70, p);
    if (!reduce && film.duration) seek(f * (film.duration - .04));

    const c = ease(span(.66, .96, p));
    const fin = Math.min(720, innerWidth * .88, innerHeight * .64 * 1.42);
    const from = filmCardRect();
    const to = { w: fin, h: fin / 1.42 };
    to.x = (innerWidth - to.w) / 2; to.y = (innerHeight - to.h) / 2;
    // die Karte wächst aus der Karte im Film
    const w = from.w + (to.w - from.w) * c;
    const h = from.h + (to.h - from.h) * c;
    const x = from.x + (to.x - from.x) * c;
    const y = from.y + (to.y - from.y) * c - Math.sin(c * Math.PI) * innerHeight * .06;
    card.style.width = to.w + 'px';
    card.style.height = to.h + 'px';
    card.style.transform = `translate(${x}px, ${y}px) scale(${w / to.w}, ${h / to.h})`;
    const appear = reduce ? 1 : span(.64, .72, p);
    card.style.opacity = appear;
    card.style.setProperty('--ink', reduce ? 1 : span(.78, .96, p));
    card.style.boxShadow = `0 ${4 + 36 * c}px ${10 + 70 * c}px rgba(60,48,30,${.08 + .16 * c})`;
    shade.style.opacity = reduce ? .35 : .45 * c;
    hint.style.opacity = reduce ? 0 : 1 - span(.0, .05, p);
  }

  function frame(){
    target = progress();
    shown += (target - shown) * (reduce ? 1 : .14);
    if (Math.abs(target - shown) < .0005) shown = target;
    render(shown);
    requestAnimationFrame(frame);
  }

  if (reduce) document.documentElement.classList.add('reduce');
  pickCut();
  addEventListener('resize', pickCut);
  requestAnimationFrame(frame);
})();
