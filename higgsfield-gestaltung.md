# Higgsfield-Gestaltung

Bildrichtung: zwei goldene Ringe auf cremefarbenem Papier, ein salbeigrünes Seidenband und weiches Winterlicht, dazu ein tiefrotes Wachssiegel mit „V&V“. Schlicht, hell und hochwertig.

Alle Motive wurden mit Higgsfield erzeugt (Modell: GPT Image 2.6, Qualität „high“, 2K).

| Datei | Verwendung | Format | Higgsfield-Job |
|---|---|---|---|
| `hochzeit-2027/dist/assets/motiv-quer-2400.webp`, `motiv-quer-1400.webp` | Hero der Webseite (Desktop), Hintergrund „Ort“ | 16:9 | `79236786-c128-4b80-b574-2d8c643ed0c4` |
| `hochzeit-2027/dist/assets/druck-streifen.jpg` | Bildstreifen der Druckkarte | Ausschnitt aus 16:9 | `79236786-c128-4b80-b574-2d8c643ed0c4` |
| `hochzeit-2027/dist/assets/motiv-hoch-1080.webp` | Hero der Webseite (Handy) | 9:16 | `a7a041e6-cd97-446e-a1a7-e20d220c4e01` |
| `hochzeit-2027/dist/assets/siegel-vv.webp` | Wachssiegel (Hero, Abschluss, Druckkarte, Favicon) | 1:1, transparent | `b9852a31-04e6-4840-9b66-5349f3a9026d` |
| `hochzeit-2027/dist/assets/papier.webp` | Papierstruktur als Seitenhintergrund (gespiegelt gekachelt) | 1:1 | `ba418e6e-b0f9-4416-b4b8-05d0afe2b633` |

## Prompts

**Hero quer**
> Fine-art editorial still life for a minimalist winter wedding invitation. Two simple polished yellow-gold wedding bands lying together on thick warm ivory cotton paper with a soft deckled edge, a loose flowing sage-green silk ribbon curling gracefully across the frame, soft diffuse winter window light from the upper right, very gentle shadows, shallow depth of field, calm and elegant, muted palette of ivory, cream, sage green and warm gold. Composition: rings and ribbon in the right third, generous empty paper negative space on the left for typography. No text, no flowers, no hands, no people. Photographic, high-end, quiet luxury.

**Hero hoch**: wie oben, im Hochformat. Ringe und Band im unteren Drittel, darüber viel freie Fläche für die Schrift.

**Wachssiegel**
> A single round deep crimson-red sealing wax seal, photographed straight from above, isolated on a fully transparent background. The seal has an organic irregular poured wax edge with soft glossy highlights and subtle depth. In the center an elegant embossed serif monogram reading exactly "V&V" (capital V, ampersand, capital V), crisp and legible, debossed into the wax with a thin decorative ring border. Realistic, luxurious wedding stationery detail, soft studio light. No paper, no ribbon, no shadow on background, nothing else in frame.

**Papier**
> Seamless flat top-down texture of warm ivory handmade cotton rag paper, very subtle fibers and gentle tooth, evenly lit with soft diffuse light, no shadows, no vignette, no objects, no text, uniform tone suitable as a tileable website background texture.

## Interaktion

Das Seidenband auf der Webseite ist kein Video. Es wird live auf einer Canvas gezeichnet (`motion.js`), damit es auf Scrolltempo und Wischbewegungen reagieren kann. Farben und Glanz sind auf das Band im Higgsfield-Motiv abgestimmt.

1. Beim Laden liegt das V&V-Siegel auf einem quer gespannten Band über dem Motiv.
2. Beim Scrollen oder Wischen bricht das Siegel entlang einer gezackten Kante. Die Hälften fallen auseinander, das Band löst sich nach links und rechts.
3. Die Namen füllen sich, und aus dem Siegel rollt ein Band, das sich durch die ganze Seite zieht und am Siegel im Abschluss endet.
4. Schnelles Scrollen oder Wischen gibt dem Band mehr Schwung und Drehung, danach beruhigt es sich wieder. Eine Zusage lässt es kurz aufflattern.
5. Mit „Bewegung reduzieren“ im Betriebssystem zeigt die Seite den geöffneten Zustand ohne Animation.
