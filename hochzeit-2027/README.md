# Hochzeit Vasco & Viktoria · 12.02.2027

Online-Einladung und Druckkarten für die standesamtliche Trauung am Freitag, 12. Februar 2027, 11:15–12:00 Uhr, mit anschließendem Sektempfang.
Standesamt · Eberhardstraße 6 | 70173 Stuttgart.

Die Einladung kommt als Brief: Beim Scrollen schmilzt das V&V-Wachssiegel, der Brief öffnet sich und die Einladungskarte gleitet aus der Tasche heraus. Bilder und Film stammen aus Higgsfield (Seedance 2.0, Seedream 5.5), siehe `../higgsfield-gestaltung.md`.

## Inhalt

```
dist/                 Statische Webseite, ohne Build direkt hostbar
  index.html          Interaktive Einladung
  einladung.html      Druckkarte A6 (Varianten siehe unten)
  config.js           Namen, Datum, Ort, Rückmeldung: hier alles anpassen
  app.js              Countdown, Navigation, Rückmeldung, Kalender
  motion.js           Brief-Film per Scroll steuern, Karte aus der Tasche ziehen
  style.css           Gestaltung
  hochzeit.ics        Kalendereintrag
  assets/             Higgsfield-Bilder (WebP/JPG) und Brief-Film (MP4/WebM)
  fonts/              Cormorant Garamond & Jost, lokal eingebunden (keine Google-Server)
output/pdf/           Fertige PDFs
```

## Abschnitte der Webseite

Brief mit Karte → Der Tag (11:15 Trauung, 12:00 Sektempfang) → Ort mit Route und Kalender → Zusage → Gut zu wissen → Abschluss.

## Anpassen

Alle Angaben stehen in `dist/config.js`.

- `ort.name`, `ort.adresse`, `ort.karte`: Standesamt und Adresse, optional ein eigener Kartenlink.
- `rueckmeldung.email` oder `rueckmeldung.whatsapp`: Dann bekommt das Formular Knöpfe zum direkten Senden. Ohne diese Angaben wird die Rückmeldung als Text zum Kopieren und Teilen angezeigt.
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

Die Seite enthält `noindex` und wird so nicht von Suchmaschinen erfasst. Wie besprochen bleibt der Einladungslink vorerst privat. Für die Freigabe an Gäste den `dist/`-Ordner bei einem Hoster eurer Wahl veröffentlichen.
