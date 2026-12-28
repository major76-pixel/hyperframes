# Was wäre, wenn du im Eis einbrichst?

German 9:16 "Was wäre, wenn" short. Everything on screen is code (three.js, headless Chromium); voice and sound effects come from ElevenLabs, the score is synthesized in `mix.py`.

- `script.json`, `timeline.json`: lines and timing, shared by picture and sound
- `src/`: `world.js` (lake, ice, forest), `figure.js` (people, POV hands), `main.js` (camera, choreography, post, text)
- `tts.py`, `sfx.py`: regenerate audio (costs credits), `mix.py`: soundtrack
- `build.sh`, then `render.cjs still|video`; needs three, @fontsource/gelasio, @fontsource/inter and esbuild on `NODE_PATH`
- `beschreibungen.md`: captions for TikTok, Instagram and YouTube
