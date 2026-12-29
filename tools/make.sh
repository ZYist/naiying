#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../styles/${1:?specify naiying or naihua}"
node ../../tools/build.cjs
args=()
out=.
if [[ -n "${2:-}" ]]; then
  [[ "$2" =~ ^[a-z]+$ ]] || exit 1
  node ../../tools/catalog.cjs "$2"
  args+=("$2")
  out="../../renders/$(basename "$PWD")/$2"
  mkdir -p "$out"
fi
node ../../tools/render.cjs "${args[@]}" | ffmpeg -loglevel error -y -f image2pipe -framerate 30 -vcodec mjpeg -i - -pix_fmt yuv420p -c:v libx264 -crf 16 -movflags +faststart "$out/demo.mp4"
