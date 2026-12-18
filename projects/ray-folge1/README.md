# Ray – Folge 1: Vom letzten Euro zum ersten Business

TikTok-Serie (Deutsch, 9:16, 60,4 s), komplett mit Code gebaut: Three.js-Spielzeugfiguren, GSAP-Overlays, ElevenLabs-Voice-Over und eine per Code synthetisierte Musik.

## Aufbau

- `index.html`: Root-Komposition (Szenen-Hosts, Voice-Over, Musik, Soundeffekte)
- `compositions/world.html`: 3D-Welt (Ray, Mutter, Käufer, Wohnung, Küche, Straße, Autoplatz) mit Shot-Liste
- `compositions/ui.html`: Tags, Karten, Stempel, Endcard
- `compositions/hud.html`: HUD „Rays Kapital“ und „Miete fällig in“
- `compositions/captions.html`: Untertitel (generiert mit `tools/caps.py`)

## Werkzeuge (`tools/`)

- `lines.json`: Skript als Sprecher/Text-Zeilen (n = Erzähler, r = Ray, m = Mutter, b = Käufer)
- `tts.py`: Voice-Over-Zeilen mit Zeitstempeln über ElevenLabs erzeugen
- `build.py`: Zeilen schneiden, beschleunigen, zu `vo.wav` montieren und `timing.json` schreiben
- `caps.py`: Untertitel aus `timing.json` erzeugen (aus dem Projektordner starten)
- `synth.py`: Musik-Track per Code synthetisieren
- `sfx.py`: Soundeffekte über ElevenLabs erzeugen

## Rendern

```bash
npx --yes hyperframes@0.10.46 check
npx --yes hyperframes@0.10.46 render --output renders/ray-folge1.mp4
```
