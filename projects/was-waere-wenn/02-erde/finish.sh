#!/bin/sh
# mux picture + sound into the postable file
cd "$(dirname "$0")" && ffmpeg -v error -y -i out/film.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 21 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart -t 61.5 was-waere-wenn-02-erde.mp4
# second file without music, for adding a sound in the app
ffmpeg -v error -y -i was-waere-wenn-02-erde.mp4 -i out/mix-ohne-musik.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -t 61.5 was-waere-wenn-02-erde-ohne-musik.mp4
