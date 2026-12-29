# In dieser Stadt

German Roblox-style story shorts (9:16), rendered with three.js in headless Chromium.

`licht/` – "In dieser Stadt schwebt über jedem Kopf ein Licht".
- `render/engine.js` characters, sets, lighting, post; `sets.js` locations; `main.js` shots, captions
- `audio/` voice-over, music, sound effects, mix
- Build in `render/`: `npm i`, `npx esbuild main.js --bundle --outfile=bundle.js`, then
  `node render.mjs still 0.1,4.5 outdir` or `node render.mjs video 0 2040 out.mp4`
