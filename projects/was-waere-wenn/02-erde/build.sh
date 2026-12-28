#!/bin/sh
# deps live outside the repo: NODE_PATH must hold three, @fontsource/gelasio, @fontsource/inter, esbuild
cd "$(dirname "$0")" && "$NODE_PATH/.bin/esbuild" src/main.js --bundle --format=iife --loader:.woff2=dataurl --outfile=dist/film.js --log-level=warning && printf '<!doctype html><meta charset=utf-8><body style="margin:0;background:#000"><script src=film.js></script>' > dist/index.html
