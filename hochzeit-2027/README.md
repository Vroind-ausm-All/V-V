# Hochzeit Vasco & Viktoria · 12.02.2027

Online-Einladung und Druckkarten für die standesamtliche Trauung am Freitag, 12. Februar 2027, 11:15–12:00 Uhr, danach Sektempfang für alle Gäste ab 12 Uhr.
Standesamt · Eberhardstraße 6 | 70173 Stuttgart.

Die Einladung gibt es in zwei Fassungen, ihr wählt je Haushalt aus:

- **Trauung & Sektempfang** – für alle Gäste.
- **mit Essen im Cavallino** – dieselbe Einladung, dazu ein eigenes Kapitel „Essen im Cavallino“ und in der Zusage die Frage nach dem Essen.

Die Einladung kommt als Brief: Beim Scrollen schmilzt das V&V-Wachssiegel, der Brief öffnet sich und die Einladungskarte gleitet aus der Tasche heraus. Bilder und Film stammen aus Higgsfield (Seedance 2.0, Seedream 5.5, GPT Image 2.6), siehe `../higgsfield-gestaltung.md`.

## Inhalt

```
dist/                 Statische Webseite, ohne Build direkt hostbar
  index.html          Interaktive Einladung
  einladung.html      Druckkarte A6 quer (ältere Fassung, siehe unten)
  config.js           Namen, Datum, Ort, Rückmeldung: hier alles anpassen
  app.js              Countdown, persönliche Links, Fassung mit Essen, Zusage, Kalender
  motion.js           Brief-Film per Scroll steuern, Karte aus der Tasche ziehen
  geschichte.js       Fotogeschichte „Unsere Geschichte“ mit Großansicht
  momente/            Eure Fotos für die Fotogeschichte (ohne Metadaten)
  essen/abend.html    Teile der Einladung mit Essen, nur mit passendem Link
  style.css           Gestaltung
  404.html            Seite „nicht gefunden“
  _headers, robots.txt  Cloudflare: kein Suchmaschinen-Eintrag, Schutz-Kopfzeilen, Cache
  hochzeit.ics        Kalendereintrag
  assets/             Higgsfield-Bilder (WebP/JPG) und Brief-Film (MP4/WebM)
  fonts/              Cormorant Garamond & Jost, lokal eingebunden (keine Google-Server)
druck/                Druckkarten mit QR-Feld, Aquarell-Zweige
  karte-din-lang.html Einladungskarte DIN lang für die Druckerei
  versandkarte.html   Versandkarte A6
  fonts/              Feste Schriftschnitte für den Druck
output/druck/         Fertige Druckkarten als PDF
output/pdf/           Ältere PDFs (Druckkarte quer, Planung)
functions/            Cloudflare Pages Functions
  _middleware.js      Linkvorschau (WhatsApp, iMessage) mit absoluter Bildadresse
  api/zusage.js       Zusage → E-Mail an euch (über Resend)
  api/gast.js         Persönlicher Link → Anrede, Personen, Essen ja/nein
  essen/_middleware.js  Gibt essen/ nur für Gäste mit Essen heraus
lib/gaeste.js         Gemeinsame Helfer der Funktionen
tools/momente.py      Fotos zuschneiden, Look angleichen, Metadaten entfernen
tools/gaeste.mjs      Gästeliste (CSV) → persönliche Links und Secret GAESTE
tools/karten.mjs      Druckkarten als PDF (DIN lang als PDF/X-3), auch persönlich mit QR-Code
tools/druckschriften.py  Feste Schriftschnitte für die Druck-PDFs
```

## Abschnitte der Webseite

Brief mit Karte → Der Tag (11:15 Trauung, 12:00 Sekt für alle) → Ort mit Route und Kalender → Unsere Geschichte (Fotogeschichte) → Zusage → Gut zu wissen → Abschluss.

In der Fassung **mit Essen** kommt dazu:
- auf der Karte im Brief die Zeile „danach Essen im Cavallino“,
- unter „Der Tag“ der Hinweis „Für euch geht es danach weiter“,
- vor der Zusage das Kapitel „Essen im Cavallino“ mit Kerzenlicht-Tafel, Uhrzeit, Adresse, Route und Kalender,
- in der Zusage die Frage „Zum Essen im Cavallino“ mit Kästchen für Ernährung und Allergien (Liste in `dist/essen/abend.html`) und einem Feld für Hinweise,
- „Der Abend“ in der Navigation.

## So wählt ihr aus

Jeder Haushalt bekommt einen persönlichen Link, zum Beispiel `https://euer-projekt.pages.dev/?k=2mcux9`. In der Gästeliste entscheidet die Spalte **Essen** (ja/nein), welche Fassung der Haushalt sieht.

- Die Karte im Brief begrüßt mit eurer Anrede („Liebe Anna, lieber Ben“), Name und Personenzahl sind in der Zusage schon eingetragen.
- Wer „Essen: nein“ hat, sieht nur Trauung und Sektempfang – nichts deutet auf den Abend hin. Die Teile zum Essen liegen in `dist/essen/abend.html`, und der Server gibt sie nur mit einem Link heraus, der zum Essen gehört.
- Eine Antwort umfasst alles: Trauung und Sekt, bei Gästen mit Essen auch das Essen. Sie kommt als E-Mail bei euch an, zum Beispiel „Zusage Hochzeit + Essen: Anna und Ben (2)“. Wer noch einmal antwortet, überschreibt im Speicher die alte Antwort.
- Der allgemeine Link ohne `?k=` zeigt die Fassung Trauung & Sektempfang, ohne Anrede.
- Eine allgemeine Einladung mit Essen (ohne Namen) geht auch: in der Gästeliste eine Zeile ohne Namen mit „Essen: ja“ anlegen.

### Gästeliste

`gaeste.csv` anlegen (Semikolon, eine Zeile je Haushalt):

```
Name;Anrede;Personen;Essen;Code
Anna und Ben;Liebe Anna, lieber Ben;2;ja;
Oma Inge;Liebe Oma;1;nein;
```

```bash
node tools/gaeste.mjs gaeste.csv https://euer-projekt.pages.dev
```

Das erzeugt `links.csv` (Links zum Verschicken, mit Anrede und Fassung) und `gaeste.json` (Inhalt für das Secret `GAESTE`). Codes bleiben beim erneuten Ausführen gleich. Diese Dateien stehen in `.gitignore`.

## Einladungskarte DIN lang für die Druckerei

DIN lang hoch, Endformat 99 × 210 mm (passt in einen DL-Umschlag 110 × 220 mm). Vorne Aquarell-Zweige, Namen und Datum. Hinten Anrede, Ablauf, Adresse und ein Feld für den QR-Code. Die Fassung mit Essen hat die Zeile „danach · Essen im Cavallino“.

Fertig in `output/druck/`:

| Datei | Wofür |
|---|---|
| `DIN-lang-Sektempfang-Druckerei.pdf` | Druckerei: Seite 1 vorne, Seite 2 hinten, QR-Feld frei |
| `DIN-lang-mit-Essen-Druckerei.pdf` | dasselbe mit Essen |
| `Muster-persoenliche-Karten-DIN-lang.pdf` | So sieht es persönlich aus (Beispielnamen, Platzhalter-Link) |
| `Muster-Eindruck-DIN-lang.pdf` | Beispiel: nur QR-Code und Link zum Nachdrucken |

Druckdaten:
- Datenformat 105 × 216 mm: 3 mm Beschnitt rundum (so verlangt es z. B. WIRmachenDRUCK), keine Schnittmarken. Endformat und Beschnitt sind als TrimBox und BleedBox eingetragen.
- Alle Texte halten mindestens 11 mm Abstand zur Schnittkante. Die Zweige laufen in den Beschnitt.
- PDF/X-3 in CMYK, Profil ISO Coated v2 300 % (ECI), FOGRA39, das Standardprofil vieler Online-Druckereien (z. B. Flyeralarm). Höchster Farbauftrag 285 %.
- Schrift und QR-Code drucken nur mit Schwarz (K), nicht vierfarbig gemischt. Das hält kleine Schrift scharf.
- Adresse und Antwortfrist kommen aus `dist/config.js`. Nach einer Änderung dort die PDFs neu erzeugen. Bei Haushalten mit einer Person steht der Text in der Du-Form.
- Weiß bleibt unbedruckt, die Karte bekommt also die Farbe des Papiers.
- Bilder verlustfrei mit 380–520 ppi. Schriften als TrueType eingebettet.

Bestellen: 4/4-farbig (beidseitig), z. B. 350 g/m² Naturpapier oder Bilderdruck matt. Vor dem Hochladen das Datenformat im Datenblatt der Druckerei prüfen. Verlangt sie einen anderen Beschnitt (manche wollen 1 oder 2 mm), die Dateien damit neu erzeugen:

```bash
npm run karten -- --beschnitt 1
```

QR-Code auf die Karte:

1. **Persönlich, von der Druckerei**: Nach `tools/gaeste.mjs` erzeugt `npm run karten -- links.csv` die Datei `Karten-persoenlich-DIN-lang.pdf`. Darin hat jede Karte Anrede, Fassung und eigenen QR-Code, auch als PDF/X-3. Das geht bei Druckereien mit Digitaldruck, die mehrseitige PDFs mit unterschiedlichen Karten annehmen (personalisierter Druck).
2. **Ein Code für alle**: `npm run karten -- --link https://euer-projekt.pages.dev` setzt denselben QR-Code auf alle Karten. Das passt für die Sektempfang-Karten, weil Gäste ohne persönlichen Link ihren Namen in der Zusage selbst eintragen. Für die Karten mit Essen braucht es persönliche Links, denn die Seite zum Essen öffnet sich nur damit.
3. **Freies Feld, Code selbst nachdrucken**: Die leeren Karten drucken lassen und mit `Eindruck-persoenlich-DIN-lang.pdf` (aus Weg 1) den QR-Code zuhause auf die Rückseite drucken. Das Blatt ist 99 × 210 mm, der Code sitzt genau im Feld. Erst auf Normalpapier testen und gegen das Licht halten. Oder Aufkleber bis 25 × 25 mm verwenden.

Im Browser ansehen und ausprobieren: `druck/karte-din-lang.html`, oben Fassung, Beschnitt und Link wählen. Die festen Druckschriften in `druck/fonts/` macht `tools/druckschriften.py`.

## Versandkarten mit QR-Code

Die Versandkarte ist A6 hoch (105 × 148 mm, passt in einen C6-Umschlag). Vorne Aquarell-Zweige (Higgsfield), Namen und Datum. Hinten Anrede, Ablauf, Adresse und ein Feld für den QR-Code mit dem Link zur Einladung. Die Fassung mit Essen hat hinten die zusätzliche Zeile „danach · Essen im Cavallino“.

Fertig in `output/druck/`:

| Datei | Wofür |
|---|---|
| `Versandkarte-Sektempfang-A6-Druckerei.pdf` | Druckerei: Seite 1 vorne, Seite 2 hinten, 3 mm Beschnitt, QR-Feld frei |
| `Versandkarte-mit-Essen-A6-Druckerei.pdf` | dasselbe mit Essen |
| `Versandkarte-Sektempfang-A4-zuhause.pdf` | Zuhause: zwei Karten auf A4 quer mit Schnittmarken, QR-Feld frei |
| `Versandkarte-mit-Essen-A4-zuhause.pdf` | dasselbe mit Essen |
| `Muster-persoenliche-Karten-*.pdf` | So sieht es persönlich aus (Beispielnamen, Platzhalter-Link) |

Drei Wege zum QR-Code:

1. **Alles auf einmal, persönlich**: Nach `tools/gaeste.mjs` die Karten erzeugen – jede Karte mit Anrede, richtiger Fassung und eigenem QR-Code:
   ```bash
   npm run karten -- links.csv
   ```
   Ergebnis: `output/druck/Karten-persoenlich-A6.pdf` und `-A4.pdf` (stehen in `.gitignore`).
2. **Im Browser**: `druck/versandkarte.html` öffnen, oben Fassung und Format wählen, `links.csv` laden oder einen Link für alle eintragen, drucken.
3. **Freies Feld**: Die leeren Vorlagen drucken lassen und den QR-Code als Aufkleber (bis 29 × 29 mm) aufkleben oder den Link von Hand eintragen.

Drucken: tatsächliche Größe (100 %), ohne Ränder. A4 beidseitig, an der kurzen Kante wenden – vorher eine Probeseite. Papier: Naturpapier oder Baumwollpapier in Creme oder Weiß, 300–350 g/m². Die A6-PDFs sind in RGB; Online-Druckereien wandeln das selbst um. Endformat (TrimBox) und Beschnitt (BleedBox) sind in den A6-PDFs eingetragen.

Neu erzeugen (Playwright mit Chromium und `npm install` im Hauptordner; für PDF/X-3 zusätzlich Ghostscript und das Profil, unter Ubuntu `apt install ghostscript icc-profiles`):

```bash
npm run karten              # leere Vorlagen, DIN lang und A6
npm run karten -- --muster  # Muster
```

## Zusagen per E-Mail: Cloudflare Pages

1. **Resend** (Versand der E-Mails): Auf resend.com ein Konto mit der Adresse anlegen, an die die Zusagen gehen sollen. Unter „API Keys“ einen Schlüssel mit Sendeberechtigung erstellen. Ohne eigene Domain verschickt Resend nur an diese eine Adresse, genau das wird hier gebraucht.
2. **Cloudflare**: Workers & Pages → Create → Pages → Connect to Git → Repository `V-V`. Framework: None, Build command: leer, Build output directory: `dist`, Root directory: `hochzeit-2027`.
3. **Settings → Variables and Secrets** (Production):
   - `ZUSAGE_AN`: eure E-Mail-Adresse
   - `RESEND_API_KEY`: der Schlüssel aus Schritt 1, als Secret
   - `GAESTE`: Inhalt von `gaeste.json`, als Secret
4. Optional **Settings → Bindings → KV namespace** mit dem Namen `ZUSAGEN`: Dann liegt jede Antwort zusätzlich in Cloudflare.
5. Neu bereitstellen und mit einem eigenen Link testen (einmal mit und einmal ohne Essen).

Ohne Server (lokal mit `npm start` oder im Ansichtslink) zeigt das Formular die Antwort zum Kopieren an, statt sie zu senden. Lokal mit allen Funktionen testen: `npx wrangler pages dev dist --binding GAESTE="$(cat gaeste.json)"`.

## Fotos

Die Fotos für „Unsere Geschichte“ liegen in `dist/momente/`. Erzeugt werden sie mit:

```bash
python3 tools/momente.py auswahl.json dist/momente
```

`auswahl.json` listet je Foto Datei, Datum, eine kurze Zeile und den Zuschnitt (siehe Kopf von `tools/momente.py`). Das Skript schneidet zu, gleicht die Farben leicht an und entfernt alle Metadaten (auch GPS). Ohne `dist/momente/` bleibt der Abschnitt einfach unsichtbar.

Die 17 Fotos liegen im Repo, damit Cloudflare sie mit ausliefert. Solange das Repo öffentlich ist, kann sie jede:r sehen, der es findet. Auf GitHub unter Settings → General → Danger Zone → Change visibility lässt es sich auf **Private** stellen; Cloudflare Pages arbeitet auch mit privaten Repos.

## Anpassen

Alle Angaben stehen in `dist/config.js`.

- `ort.name`, `ort.adresse`, `ort.karte`: Standesamt und Adresse, optional ein eigener Kartenlink.
- `rueckmeldung.email` oder `rueckmeldung.whatsapp`: Nur für die Fassung ohne Server, dann gibt es Knöpfe zum direkten Senden. Auf Cloudflare geht die Zusage automatisch per E-Mail raus.
- `rueckmeldung.bis`: Frist, derzeit 17. Januar 2027.
- `variante`: nur für Vorschauen ohne Server (`'essen'` zeigt die Fassung mit Essen). Auf der echten Seite `null` lassen.
- Essen im Cavallino: Uhrzeit, Adresse und Kartenlink oben in `dist/essen/abend.html` (`data-beginn`, `data-ende`, `data-adresse`, `data-karte`). Solange sie leer sind, steht dort „folgt“.

Nach Änderungen am Ort bitte auch `LOCATION` in `dist/hochzeit.ics` anpassen und die PDFs neu erzeugen. Die Seite braucht einen Webserver (zum Beispiel `npm start`), weil der Brief-Film nachgeladen wird.

## Ansehen

```bash
npm start
```

Danach http://localhost:8080 öffnen. Die ältere Druckkarte A6 quer liegt unter `einladung.html` (`?variante=schlicht` ohne Foto, `&bogen=a4` zwei Karten auf A4); ihre PDFs werden mit `npm run pdf` erzeugt.

## Linkvorschau

Wer den Link in WhatsApp, iMessage oder Signal schickt, sieht den versiegelten Brief (`assets/vorschau.jpg`) mit „Vasco & Viktoria heiraten“ und Datum. Der persönliche Code bleibt dabei im Link, die Vorschau ist für alle gleich.

## Privat

Die Seite enthält `noindex`, `robots.txt` sperrt Suchmaschinen aus, und `_headers` schickt dasselbe als Kopfzeile mit. Links nach außen (Route, Kalender) geben den persönlichen Code nicht weiter. Namen, E-Mail-Adresse und Gästeliste stehen nicht im Code, sondern nur in den Cloudflare-Einstellungen.
