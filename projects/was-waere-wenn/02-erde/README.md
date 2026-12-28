# Was wäre, wenn die Erde fünf Sekunden stehen bleibt?

Second German 9:16 "Was wäre, wenn" short, same pipeline as `../01-eis`. Everything on screen is code (three.js, headless Chromium); voice and sound effects come from ElevenLabs, the score is synthesized in `mix.py`.

- `script.json`, `timeline.json`, `words.json`: lines, timing and word times, shared by picture and sound
- `src/`: `world.js` (Berlin, TV tower, globe, coast, North Pole), `engine.js` (renderer, post, text), `main.js` (camera, choreography, overlay), `figure.js`, `land.json` (Natural Earth 110m outlines via world-atlas)
- `tts.py`, `sfx.py`: regenerate audio (costs credits), `mix.py`: soundtrack
- `build.sh`, then `render.cjs still|video`, then `finish.sh`; needs three, @fontsource/gelasio, @fontsource/inter and esbuild on `NODE_PATH`
- `beschreibungen.md`: captions for TikTok, Instagram and YouTube

Physics: 283 m/s eastward at 52.5° N; 5 s of free fall is 122.6 m, so 80 m of the 203 m remain. Flight time is shown in changing slow motion.
