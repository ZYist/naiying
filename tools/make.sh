#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
role=${1:-naiying}
scene=${2:-garden}
version=$(node -p 'require("./characters/catalog.json").find(c=>c.id===process.argv[1]).version' "$role")
node tools/catalog.cjs "$scene"
out="renders/$role-$version-$scene"
mkdir -p "$out"
node tools/render.cjs "$role" "$scene" | ffmpeg -loglevel error -y -f image2pipe -framerate 30 -vcodec mjpeg -i - -pix_fmt yuv420p -c:v libx264 -crf 16 -movflags +faststart "$out/demo.mp4"
