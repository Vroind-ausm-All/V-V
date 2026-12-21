# Hochzeit Vasco & Viktoria · 12.02.2027

Online-Einladung und Druckkarten für die standesamtliche Trauung am Freitag, 12. Februar 2027, 11:15–12:00 Uhr, danach Sektempfang für alle Gäste ab 12 Uhr. Für ausgewählte Gäste geht es anschließend zum Essen ins Cavallino (eigene Seite).
Standesamt · Eberhardstraße 6 | 70173 Stuttgart.

Die Einladung kommt als Brief: Beim Scrollen schmilzt das V&V-Wachssiegel, der Brief öffnet sich und die Einladungskarte gleitet aus der Tasche heraus. Bilder und Film stammen aus Higgsfield (Seedance 2.0, Seedream 5.5), siehe `../higgsfield-gestaltung.md`.

## Inhalt

```
dist/                 Statische Webseite, ohne Build direkt hostbar
  index.html          Interaktive Einladung
  einladung.html      Druckkarte A6 (Varianten siehe unten)
  config.js           Namen, Datum, Ort, Rückmeldung: hier alles anpassen
  app.js              Countdown, persönliche Links, Rückmeldung, Kalender
  motion.js           Brief-Film per Scroll steuern, Karte aus der Tasche ziehen
  geschichte.js       Fotogeschichte „Unsere Geschichte“ mit Großansicht
  momente/            Eure Fotos (privat, nicht im Repo, siehe unten)
  essen/              Seite „Essen im Cavallino“, nur mit persönlichem Link
  style.css           Gestaltung
  hochzeit.ics        Kalendereintrag
  assets/             Higgsfield-Bilder (WebP/JPG) und Brief-Film (MP4/WebM)
  fonts/              Cormorant Garamond & Jost, lokal eingebunden (keine Google-Server)
output/pdf/           Fertige PDFs
functions/            Cloudflare Pages Functions
  api/zusage.js       Zusage → E-Mail an euch (über Resend)
  api/gast.js         Persönlicher Link → Anrede, Personen, Essen ja/nein
  essen/_middleware.js  Schützt /essen/: nur für Gäste mit Essen
lib/gaeste.js         Gemeinsame Helfer der Funktionen
tools/momente.py      Fotos zuschneiden, Look angleichen, Metadaten entfernen
tools/gaeste.mjs      Gästeliste (CSV) → persönliche Links und Secret GAESTE
```

## Abschnitte der Webseite

Brief mit Karte → Der Tag (11:15 Trauung, 12:00 Sekt für alle; mit Essen-Einladung zusätzlich „Für euch geht es danach weiter“) → Ort mit Route und Kalender → Unsere Geschichte (Fotogeschichte) → Zusage → Gut zu wissen → Abschluss.

## So ist es organisiert

Jeder Haushalt bekommt einen persönlichen Link, zum Beispiel `https://eure-seite.pages.dev/?k=2mcux9`.

- Die Karte im Brief begrüßt mit eurer Anrede („Liebe Anna, lieber Ben“), Name und Personenzahl sind in der Zusage schon eingetragen.
- Wer auch zum Essen eingeladen ist, sieht unter „Der Tag“ den Weg zur zweiten Seite und kann dort extra zusagen, mit Platz für vegetarisch, Allergien und Wünsche.
- Alle anderen sehen nur Trauung und Sektempfang. Die Essen-Seite öffnet sich auf dem Server nur mit einem Link, der zum Essen gehört.
- Jede Zu- oder Absage kommt als E-Mail bei euch an. Wer noch einmal antwortet, überschreibt im Speicher die alte Antwort.
- Ein allgemeiner Link ohne `?k=` funktioniert auch: dann ohne Anrede und ohne Essen.

### Gästeliste

`gaeste.csv` anlegen (Semikolon, eine Zeile je Haushalt):

```
Name;Anrede;Personen;Essen;Code
Anna und Ben;Liebe Anna, lieber Ben;2;ja;
Oma Inge;Liebe Oma;1;nein;
```

```bash
node tools/gaeste.mjs gaeste.csv https://eure-seite.pages.dev
```

Das erzeugt `links.csv` (Links zum Verschicken) und `gaeste.json` (Inhalt für das Secret `GAESTE`). Codes bleiben beim erneuten Ausführen gleich. Diese Dateien stehen in `.gitignore`.

## Zusagen per E-Mail: Cloudflare Pages

1. **Resend** (Versand der E-Mails): Auf resend.com ein Konto mit der Adresse anlegen, an die die Zusagen gehen sollen. Unter „API Keys“ einen Schlüssel mit Sendeberechtigung erstellen. Ohne eigene Domain verschickt Resend nur an diese eine Adresse, genau das wird hier gebraucht.
2. **Cloudflare**: Workers & Pages → Create → Pages → Connect to Git → Repository `V-V`. Framework: None, Build command: leer, Build output directory: `dist`, Root directory: `hochzeit-2027`.
3. **Settings → Variables and Secrets** (Production):
   - `ZUSAGE_AN`: eure E-Mail-Adresse
   - `RESEND_API_KEY`: der Schlüssel aus Schritt 1, als Secret
   - `GAESTE`: Inhalt von `gaeste.json`, als Secret
4. Optional **Settings → Bindings → KV namespace** mit dem Namen `ZUSAGEN`: Dann liegt jede Antwort zusätzlich in Cloudflare.
5. Neu bereitstellen und mit dem eigenen Link testen.

Ohne Server (lokal mit `npm start` oder im Ansichtslink) zeigt das Formular die Antwort zum Kopieren an, statt sie zu senden. Lokal mit allen Funktionen testen: `npx wrangler pages dev dist --binding GAESTE="$(cat gaeste.json)"`.

## Fotos

Die Fotos für „Unsere Geschichte“ liegen in `dist/momente/` und gehören nicht in ein öffentliches Repo. Erzeugt werden sie mit:

```bash
python3 tools/momente.py auswahl.json dist/momente
```

`auswahl.json` listet je Foto Datei, Datum, eine kurze Zeile und den Zuschnitt (siehe Kopf von `tools/momente.py`). Das Skript schneidet zu, gleicht die Farben leicht an und entfernt alle Metadaten (auch GPS). Ohne `dist/momente/` bleibt der Abschnitt einfach unsichtbar.

Damit Cloudflare die Fotos mit ausliefert, müssen sie im Repo liegen: Das Repo dafür auf privat stellen und dann die Zeile `hochzeit-2027/dist/momente/` aus `.gitignore` entfernen.

## Anpassen

Alle Angaben stehen in `dist/config.js`.

- `ort.name`, `ort.adresse`, `ort.karte`: Standesamt und Adresse, optional ein eigener Kartenlink.
- `rueckmeldung.email` oder `rueckmeldung.whatsapp`: Nur für die Fassung ohne Server, dann gibt es Knöpfe zum direkten Senden. Auf Cloudflare geht die Zusage automatisch per E-Mail raus.
- Essen im Cavallino: Uhrzeit, Adresse und Kartenlink oben in `dist/essen/essen.js`.
- `rueckmeldung.bis`: Frist, derzeit der Vorschlag 10. Januar 2027.
- `link`: Öffentlicher Einladungslink, er erscheint dann auf der Druckkarte.

Nach Änderungen am Ort bitte auch `LOCATION` in `dist/hochzeit.ics` anpassen und die PDFs neu erzeugen. Die Seite braucht einen Webserver (zum Beispiel `npm start`), weil der Brief-Film nachgeladen wird.

## Ansehen und drucken

```bash
npm start
```

Danach http://localhost:8080 öffnen.

Druckkarte im Browser:
- `einladung.html`: mit Higgsfield-Motiv, A6 quer
- `einladung.html?variante=schlicht`: ohne Foto, am günstigsten
- `…&bogen=a4`: zwei Karten auf einem A4-Blatt mit Schnittmarken

Beim Drucken „Tatsächliche Größe“ und keine Ränder wählen. Empfohlen ist festes Papier mit 250–300 g/m².

PDFs neu erzeugen (dafür wird Playwright mit Chromium gebraucht):

```bash
npm install && npm run pdf
```

## Privat

Die Seite enthält `noindex` und wird so nicht von Suchmaschinen erfasst. Namen, E-Mail-Adresse und Gästeliste stehen nicht im Code, sondern nur in den Cloudflare-Einstellungen.
