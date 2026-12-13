# Higgsfield-Gestaltung

Idee: Die Einladung kommt als Brief. Beim Scrollen schmilzt das rote V&V-Wachssiegel, das Seidenband löst sich, die Klappe öffnet sich und die Karte gleitet heraus. Gestaltet in Papierweiß, Salbeigrün, Gold und Siegelrot, ruhig und hochwertig.

Alle Bilder und Filme wurden mit Higgsfield erzeugt.

## Film: Der Brief öffnet sich (Seedance 2.0)

| Datei | Format | Start- und Endbild | Higgsfield-Job |
|---|---|---|---|
| `assets/brief-quer.mp4` / `.webm` | 16:9, 1080p, 8 s, ohne Ton | `brief-quer.webp` → `brief-quer-offen.webp` | `1e2601e6-4c46-4e9e-8bc7-30c5a0df0615` |
| `assets/brief-hoch.mp4` / `.webm` | 9:16, 1080p, 8 s, ohne Ton | `brief-hoch.webp` → `brief-hoch-offen.webp` | `6e64b773-95b4-44c4-bd78-95962088ae6f` |

Die Filme wurden mit einem Schlüsselbild alle 4 Bilder neu kodiert, damit sie sich beim Scrollen flüssig Bild für Bild ansteuern lassen. MP4 (H.264) ist für Safari und Chrome, WebM (VP9) für Browser ohne H.264.

**Prompt (Seedance 2.0, Start- und Endbild vorgegeben)**
> Locked-off static top-down camera, absolutely no camera movement, no zoom. Photorealistic macro product film of luxury wedding stationery in soft winter daylight. The deep red wax seal with the V&V monogram slowly warms and begins to melt: its glossy surface softens, the embossed letters gently lose their shape, and thick crimson wax flows downward in slow, viscous, realistic drips with soft specular highlights. As the wax gives way, the sage-green silk ribbon slips free and falls loosely to both sides of the envelope in soft curls. Then the triangular paper flap lifts gracefully and folds open upward, revealing the sage-green liner, and a blank ivory card slides smoothly upward out of the envelope. Slow, elegant, physically accurate motion, real paper and wax textures, shallow depth of field, no hands, no text appearing, no people.

## Standbilder (GPT Image 2.6, 2K)

| Datei | Verwendung | Higgsfield-Job |
|---|---|---|
| `assets/brief-quer.webp` | Startbild quer: geschlossener Brief mit Siegel und Band | `49af4801-2850-4daf-9704-a940e4b4e7e6` |
| `assets/brief-hoch.webp` | Startbild hoch | `f8054559-5ca6-4604-9769-3353d801ab39` |
| `assets/brief-quer-offen.webp` | Endbild quer: Siegel geschmolzen, Klappe offen, Karte halb heraus | `5deeb5d9-3378-4e5c-b3c2-b562ff9d609d` |
| `assets/brief-hoch-offen.webp` | Endbild hoch | `c477e391-0a45-47e3-96a2-72a5549bb35a` |
| `assets/siegel-vv.webp` | Wachssiegel V&V (Referenz für die Briefe, Abschluss, Druckkarte, Favicon) | `b9852a31-04e6-4840-9b66-5349f3a9026d` |
| `assets/motiv-quer-1400.webp`, `druck-streifen.jpg` | Ringe mit Salbeiband: Hintergrund „Ort“, Bildstreifen der Druckkarte | `79236786-c128-4b80-b574-2d8c643ed0c4` |
| `assets/papier.webp` | Papierstruktur als Seitenhintergrund | `ba418e6e-b0f9-4416-b4b8-05d0afe2b633` |

**Startbild (mit dem Siegel als Referenzbild)**
> Photorealistic luxury wedding stationery still life, perfectly top-down overhead view. A single closed envelope made of thick warm ivory cotton paper with a soft deckled edge, shown from the back with its pointed triangular flap closed, placed exactly in the center of the frame. Exactly where the flap tip meets the envelope body sits the deep crimson-red wax seal from the reference image, with the embossed monogram "V&V" clearly legible. A thin sage-green silk ribbon wraps once horizontally around the envelope and runs underneath the wax seal. Seamless soft cream tabletop, soft diffuse winter window light, quiet luxury.

**Endbild (mit dem Startbild als Referenz)**
> Exactly the same camera position and envelope. The red wax seal has melted into a soft glossy crimson puddle with a few organic drips, the sage-green ribbon has come loose and lies in soft curls beside the envelope, the flap is fully opened upward revealing a pale sage-green liner, and a blank ivory card with a deckled edge stands two thirds out of the envelope.

## Ablauf auf der Webseite

1. Beim Laden liegt der geschlossene Brief mit V&V-Siegel und Band im Bild.
2. Scrollen oder Wischen spult den Film vor und zurück: Das Siegel schmilzt, das Band fällt ab, die Klappe öffnet sich, die Karte gleitet heraus.
3. Aus der leeren Karte im Film hebt sich die echte Einladungskarte mit den Namen und legt sich groß in die Bildmitte.
4. Mit „Bewegung reduzieren“ im Betriebssystem zeigt die Seite direkt den geöffneten Brief mit der Karte.
