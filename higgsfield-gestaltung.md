# Higgsfield-Gestaltung

Idee: Die Einladung kommt als Brief. Beim Scrollen schmilzt das rote V&V-Wachssiegel, das Seidenband löst sich, die Klappe öffnet sich und die echte Einladungskarte gleitet aus der Tasche heraus. Gestaltet in Papierweiß, Salbeigrün, Gold und Siegelrot, ruhig und hochwertig.

Alle Bilder und Filme wurden mit Higgsfield erzeugt.

## Film: Der Brief öffnet sich (Seedance 2.0)

| Datei | Format | Start- und Endbild (Higgsfield-Jobs unten) | Higgsfield-Job |
|---|---|---|---|
| `assets/brief-quer.mp4` / `.webm` | 16:9, 1080p, 8 s, ohne Ton | `brief-quer.webp` → Endbild quer | `1e2601e6-4c46-4e9e-8bc7-30c5a0df0615` |
| `assets/brief-hoch.mp4` / `.webm` | 9:16, 1080p, 8 s, ohne Ton | `brief-hoch.webp` → Endbild hoch | `6e64b773-95b4-44c4-bd78-95962088ae6f` |

Die Filme wurden mit einem Schlüsselbild alle 4 Bilder neu kodiert, damit sie sich beim Scrollen flüssig Bild für Bild ansteuern lassen. Auf der Seite läuft der Film nur bis Sekunde 6: Dann ist die Klappe offen, die Karte im Film steckt noch im Umschlag. MP4 (H.264) ist für Safari und Chrome, WebM (VP9) für Browser ohne H.264.

**Prompt (Seedance 2.0, Start- und Endbild vorgegeben)**
> Locked-off static top-down camera, absolutely no camera movement, no zoom. Photorealistic macro product film of luxury wedding stationery in soft winter daylight. The deep red wax seal with the V&V monogram slowly warms and begins to melt: its glossy surface softens, the embossed letters gently lose their shape, and thick crimson wax flows downward in slow, viscous, realistic drips with soft specular highlights. As the wax gives way, the sage-green silk ribbon slips free and falls loosely to both sides of the envelope in soft curls. Then the triangular paper flap lifts gracefully and folds open upward, revealing the sage-green liner, and a blank ivory card slides smoothly upward out of the envelope. Slow, elegant, physically accurate motion, real paper and wax textures, shallow depth of field, no hands, no text appearing, no people.

## Standbilder (GPT Image 2.6, 2K)

| Datei | Verwendung | Higgsfield-Job |
|---|---|---|
| `assets/brief-quer.webp` | Startbild quer: geschlossener Brief mit Siegel und Band | `49af4801-2850-4daf-9704-a940e4b4e7e6` |
| `assets/brief-hoch.webp` | Startbild hoch | `f8054559-5ca6-4604-9769-3353d801ab39` |
| (nur Vorlage) | Endbild quer für Seedance: Siegel geschmolzen, Klappe offen, Karte halb heraus | `5deeb5d9-3378-4e5c-b3c2-b562ff9d609d` |
| (nur Vorlage) | Endbild hoch für Seedance | `c477e391-0a45-47e3-96a2-72a5549bb35a` |
| `assets/siegel-vv.webp` | Wachssiegel V&V (Referenz für die Briefe, Abschluss, Druckkarte, Favicon) | `b9852a31-04e6-4840-9b66-5349f3a9026d` |
| `assets/motiv-quer-1400.webp`, `druck-streifen.jpg` | Ringe mit Salbeiband: Hintergrund „Ort“, Bildstreifen der Druckkarte | `79236786-c128-4b80-b574-2d8c643ed0c4` |
| `assets/papier.webp` | Papierstruktur als Seitenhintergrund | `ba418e6e-b0f9-4416-b4b8-05d0afe2b633` |

## Leerer Umschlag (Seedream 5.5)

Damit die echte Karte wirklich aus dem Brief kommt, gibt es den geöffneten Umschlag noch einmal ohne Karte. Seedream 5.5 hat dafür aus dem Endbild nur die Karte entfernt; Kamera, Umschlag, Siegel, Band und Licht bleiben gleich, die Geometrie passt also genau zum Film.

| Datei | Verwendung | Higgsfield-Job |
|---|---|---|
| `assets/brief-quer-leer.webp` | Standbild quer: offener, leerer Umschlag (an die Farben des Films angeglichen) | `e5fa44f0-b771-4ff1-8218-2e4332e1a99f` |
| `assets/brief-hoch-leer.webp` | Standbild hoch | `202f0212-748e-498b-930e-c74d2233d092` |
| `assets/brief-quer-tasche.webp`, `brief-hoch-tasche.webp` | Aus dem Standbild ausgeschnitten: Vorderseite der Tasche mit dem geschmolzenen Siegel, freigestellt (Alpha). Liegt über der Karte. | – |

**Prompt (Seedream 5.5, Endbild als Referenz)**
> Remove the blank cream card that sticks out of the envelope. The envelope is now completely empty: where the card was, show the inside back panel of the envelope in the same handmade ivory deckle paper, and the open triangular flap with its sage green liner fully visible above it. Keep everything else exactly identical: camera angle, framing, envelope position and size, front pocket folds, melted red wax seal with drips, sage silk ribbon, background linen, soft winter window light and shadows.

**Startbild (mit dem Siegel als Referenzbild)**
> Photorealistic luxury wedding stationery still life, perfectly top-down overhead view. A single closed envelope made of thick warm ivory cotton paper with a soft deckled edge, shown from the back with its pointed triangular flap closed, placed exactly in the center of the frame. Exactly where the flap tip meets the envelope body sits the deep crimson-red wax seal from the reference image, with the embossed monogram "V&V" clearly legible. A thin sage-green silk ribbon wraps once horizontally around the envelope and runs underneath the wax seal. Seamless soft cream tabletop, soft diffuse winter window light, quiet luxury.

**Endbild (mit dem Startbild als Referenz)**
> Exactly the same camera position and envelope. The red wax seal has melted into a soft glossy crimson puddle with a few organic drips, the sage-green ribbon has come loose and lies in soft curls beside the envelope, the flap is fully opened upward revealing a pale sage-green liner, and a blank ivory card with a deckled edge stands two thirds out of the envelope.

## Fotogeschichte, Sektempfang und Essen (GPT Image 2.6, 2K)

| Datei | Verwendung | Higgsfield-Job |
|---|---|---|
| `assets/tisch-quer.webp` | Leinentisch für „Unsere Geschichte“, quer | `ec82d139-2734-4639-9f23-84f05e691160` |
| `assets/tisch-hoch.webp` | Leinentisch, hoch (Handy) | `2a7f607b-1f4b-4b85-b62a-d9b0199b2a2f` |
| `assets/essen-quer.webp` | Festtafel bei Kerzenlicht, Seite „Essen im Cavallino“ | `391bfad3-8eef-45aa-aece-7a7ff7934d4c` |
| `assets/essen-hoch.webp` | Festtafel, hoch (Handy) | `a8392d30-c9f9-408d-a930-740610824aeb` |
| `assets/sekt-quer.webp` | Zwei Sektschalen im Winterlicht, „Der Tag“ | `81fe4a83-b121-47be-b13d-3d6c6df33ecc` |

Die Festtafel ist eine freie Stimmung, kein Foto des Restaurants.

**Leinentisch**
> Photorealistic luxury wedding stationery flat lay, perfectly top-down overhead view of a seamless warm ivory linen tablecloth with a fine natural weave, soft diffuse winter window light. Only at the far edges a sprig of dried silver-sage eucalyptus with small dried white everlasting flowers and a loose curl of thin sage-green silk ribbon. The center completely empty, generous negative space. No text, no people.

**Festtafel**
> Photorealistic editorial photograph of an intimate wedding dinner table in a warm, elegant Italian trattoria on a winter evening: crisp white linen, ivory taper candles in brass holders, crystal glasses, napkins tied with sage-green silk ribbon and a sprig of eucalyptus, low white winter flowers. No people, no text, no logos.

**Sekt**
> Two vintage crystal champagne coupes with pale golden sparkling wine on warm ivory linen, a sage-green silk ribbon and a sprig of dried eucalyptus, soft winter daylight from a window, glasses in the right third, calm empty space on the left. No text, no people.

Die Fotos in „Unsere Geschichte“ sind eure eigenen Bilder (`dist/momente/`, ohne Metadaten). Sie liegen als Abzüge auf dem Leinentisch: Beim Scrollen kommt eines nach dem anderen nach vorn, mit Datum und einer Zeile, danach legt es sich zu den anderen. Am Ende liegt darauf eine Karte: „Das nächste Bild machen wir mit euch.“

## Ablauf auf der Webseite

1. Beim Laden liegt der geschlossene Brief mit V&V-Siegel und Band im Bild.
2. Scrollen oder Wischen spult den Film vor und zurück: Das Siegel schmilzt, das Band fällt ab, die Klappe öffnet sich.
3. Sobald die Klappe offen ist, übernimmt das Standbild des leeren Umschlags. Drei Ebenen liegen übereinander: leerer Umschlag, echte Einladungskarte, Vorderseite der Tasche mit Siegel.
4. Die Karte gleitet zwischen diesen Ebenen nach oben aus der Tasche, bis sie ganz frei ist. Erst dann kommt sie nach vorn, legt sich groß in die Bildmitte, und die Schrift erscheint.
5. Mit „Bewegung reduzieren“ im Betriebssystem zeigt die Seite direkt den geöffneten Brief mit der Karte davor.

## Versandkarte (GPT Image 2.6, 2K, transparenter Hintergrund)

Aquarell-Zweige für die gedruckte Versandkarte (`hochzeit-2027/druck/`). Freigestellt, auf Druckgröße verkleinert (rund 450 dpi) und als WebP mit Alpha gespeichert.

| Datei | Verwendung | Higgsfield-Job |
|---|---|---|
| `druck/assets/ecke-oben.webp` | Vorderseite, Zweige aus der Ecke oben links (läuft in den Beschnitt) | `2cd3427b-7774-4fb1-89bf-fe6798021ae4` |
| `druck/assets/ecke-unten.webp` | Vorderseite, kleiner Zweig unten rechts | `22161509-3316-47c8-a813-1b0b7a0e6758` |
| `druck/assets/zweig.webp` | Rückseite, Zweig über der Anrede | `31cb5e1b-29d0-4d3d-897b-36b84bd3013c` |

**Prompt (Ecke oben, die anderen sinngemäß)**
> Fine-art watercolor botanical corner arrangement for a luxury winter wedding invitation. Loose, airy, hand-painted sprays of silver-dollar eucalyptus, seeded eucalyptus, slender olive branches and a few small white winter berries, in soft muted sage green, grey-green and pale olive tones, with a handful of tiny delicate gold-leaf accents on a few leaf edges. The arrangement grows from the top-left corner of the image and trails diagonally toward the center, thinning out into single leaves; the bottom-right half of the image stays completely empty. Soft translucent watercolor washes, gentle pigment blooms, visible fine brush texture, elegant and restrained, lots of negative space. Isolated elements on a fully transparent background, no paper texture, no shadow, no frame, no text, no lettering.
