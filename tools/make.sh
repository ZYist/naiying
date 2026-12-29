#!/bin/bash
set -eo pipefail
cd "$(dirname "$0")/../styles/${1:?specify a style folder}"
node ../../tools/build.cjs
node ../../tools/render.cjs | ffmpeg -loglevel error -y -f image2pipe -framerate 30 -vcodec mjpeg -i - -pix_fmt yuv420p -c:v libx264 -crf 16 -movflags +faststart demo.mp4
