/* Der Brief
   Ein Higgsfield-Film (Seedance 2.0): das V&V-Siegel schmilzt, das Band löst
   sich, die Klappe öffnet sich.
   Der Film wird nicht abgespielt, sondern Bild für Bild der Scrollposition
   (oder dem Wischen) zugeordnet. Er endet, sobald die Klappe offen ist.
   Dann übernimmt ein Higgsfield-Standbild des leeren Umschlags, darüber als
   eigene Ebene die Vorderseite mit dem Siegel: Die echte Einladungskarte
   gleitet dazwischen aus der Tasche, hebt sich heraus und legt sich in die
   Bildmitte. */
(function(){
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.getElementById('hero');
  const film = document.getElementById('film');
  const card = document.getElementById('card');
  const shade = document.getElementById('shade');
  const hint = document.getElementById('hint');
  const stage = hero.querySelector('.stage');

  /* Maße der Bühne (100svh) statt des Fensters: Auf dem Handy ändert die
     Adressleiste beim Scrollen innerHeight, die Bühne bleibt gleich hoch.
     Film und Karte liegen in der Bühne, also wird auch dort gerechnet. */
  let VW = innerWidth, VH = innerHeight;
  function measure(){ VW = stage.clientWidth || innerWidth; VH = stage.clientHeight || innerHeight; }

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const span = (a, b, v) => clamp((v - a) / (b - a));

  /* Zwei Fassungen: quer und hoch. Alle Lagen als Anteil der Bildbreite/-höhe.
     stop: Filmsekunde, in der die Klappe offen ist und die Karte noch im Umschlag liegt.
     card: Lage der Karte im Film in genau diesem Bild (x, y, Breite, Höhe).
     lip:  tiefste Stelle der Taschenkante über den Kartenrändern – erst darüber
           ist die Karte ganz aus dem Umschlag. */
  const CUTS = {
    quer: { src: 'assets/brief-quer', poster: 'assets/brief-quer.webp', name: 'quer', w: 1920, h: 1080, stop: 6.0, card: [.2984, .2546, .3970, .4130], lip: .498 },
    hoch: { src: 'assets/brief-hoch', poster: 'assets/brief-hoch.webp', name: 'hoch', w: 1080, h: 1920, stop: 6.0, card: [.1600, .4115, .6800, .2700], lip: .387 }
  };
  const plate = document.getElementById('leer');
  const pocket = document.getElementById('tasche');
  // H.264 für Safari & Co., sonst VP9 (z. B. Chromium ohne H.264)
  const ext = film.canPlayType('video/mp4; codecs="avc1.640028"') ? '.mp4' : '.webm';
  let cut = null;
  function pickCut(){
    const next = VW / VH < .8 ? CUTS.hoch : CUTS.quer;
    if (next === cut) return;
    cut = next;
    plate.src = `assets/brief-${cut.name}-leer.webp`;
    pocket.src = `assets/brief-${cut.name}-tasche.webp`;
    film.poster = reduce ? plate.src : cut.poster;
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

  /* Bildanteile → Bildschirmpunkte (object-fit: cover) */
  function toScreen([x, y, w, h]){
    const vw = VW, vh = VH;
    const s = Math.max(vw / cut.w, vh / cut.h);
    const dw = cut.w * s, dh = cut.h * s, ox = (vw - dw) / 2, oy = (vh - dh) / 2;
    return { x: ox + x * dw, y: oy + y * dh, w: w * dw, h: h * dh };
  }
  const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t });

  /* Scroll → Fortschritt; weich nachgeführt für ruhige Bewegung */
  let target = 0, shown = 0, seeking = false;
  function progress(){
    const budget = Math.max(1, hero.offsetHeight - VH);
    return clamp((scrollY - hero.offsetTop) / budget);
  }

  function seek(t){
    if (!film.duration || seeking) return;
    if (Math.abs(film.currentTime - t) < 1 / 60) return;
    seeking = true;
    if ('fastSeek' in film && Math.abs(film.currentTime - t) > .5) film.fastSeek(t); else film.currentTime = t;
  }
  // drawn = zuletzt gezeichneter Stand; NaN erzwingt neues Zeichnen
  let drawn = NaN;
  film.addEventListener('seeked', () => { seeking = false; drawn = NaN; });
  film.addEventListener('loadedmetadata', () => { seeking = false; film.pause(); drawn = NaN; });

  /* Ablauf
     0   – .50  Film: Siegel schmilzt, Band löst sich, Klappe öffnet sich
     .48 – .52  Übergang auf das Standbild des leeren Umschlags; die echte
                Karte liegt genau dort, wo die Karte im Film lag
     .52 – .73  die Karte gleitet aus der Tasche nach oben – hinter der
                Vorderseite und dem Siegel
     .73 – .95  frei vom Umschlag kommt sie nach vorn in die Bildmitte */
  function render(p){
    if (!reduce && film.duration) seek(span(0, .50, p) * Math.min(cut.stop, film.duration - .04));
    const swap = reduce ? 1 : span(.48, .52, p);
    plate.style.opacity = swap;
    // die Vorderseite steht sofort: die Karte darf nie durch sie hindurchscheinen
    pocket.style.opacity = Math.min(1, swap * 5);

    const [cx, cy, cw, ch] = cut.card;
    const inside = toScreen(cut.card);
    const out = toScreen([cx, cut.lip - ch - .012, cw, ch]);
    const fin = Math.min(720, VW * .88, VH * .64 * 1.42);
    const center = { w: fin, h: fin / 1.42 };
    center.x = (VW - center.w) / 2; center.y = (VH - center.h) / 2;

    const rise = reduce ? 1 : ease(span(.52, .73, p));
    const come = reduce ? 1 : ease(span(.73, .95, p));
    const r = come > 0 ? mix(out, center, come) : mix(inside, out, rise);
    if (come > 0) r.y -= Math.sin(come * Math.PI) * VH * .04;
    card.classList.toggle('front', reduce || come > 0);

    card.style.width = center.w + 'px';
    card.style.height = center.h + 'px';
    card.style.transform = `translate(${r.x}px, ${r.y}px) scale(${r.w / center.w}, ${r.h / center.h})`;
    card.style.opacity = swap;
    card.style.setProperty('--ink', reduce ? 1 : span(.84, .97, p));
    const lift = Math.max(rise * .35, come);
    card.style.boxShadow = `0 ${2 + 38 * lift}px ${6 + 74 * lift}px rgba(60,48,30,${.06 + .18 * lift})`;
    shade.style.opacity = reduce ? .35 : .45 * come;
    hint.style.opacity = reduce ? 0 : 1 - span(.0, .05, p);
  }

  function frame(){
    target = progress();
    shown += (target - shown) * (reduce ? 1 : .14);
    if (Math.abs(target - shown) < .0005) shown = target;
    // nur zeichnen, wenn sich etwas ändert – sonst ruht der Brief (auch
    // während man weiter unten in der Fotogeschichte ist)
    if (shown !== drawn){ drawn = shown; render(shown); }
    requestAnimationFrame(frame);
  }

  if (reduce) document.documentElement.classList.add('reduce');
  measure(); pickCut();
  addEventListener('resize', () => { measure(); pickCut(); drawn = NaN; });
  requestAnimationFrame(frame);
})();
