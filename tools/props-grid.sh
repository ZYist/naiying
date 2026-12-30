#!/bin/sh
# Simultaneous preview. All four performances start at F000.
set -eu
cd "$(dirname "$0")/../renders/props"
ffmpeg -nostdin -loglevel error -y -i fan-show.mp4 -i tea-show.mp4 -i spear-show.mp4 -i ball-show.mp4 \
 -filter_complex '[0:v][1:v]hstack=inputs=2[top];[2:v][3:v]hstack=inputs=2[bottom];[top][bottom]vstack=inputs=2,scale=1920:1080:flags=lanczos,format=yuv420p' \
 -an -threads 3 -c:v libx264 -preset veryfast -crf 16 -movflags +faststart four.mp4
ffmpeg -nostdin -loglevel error -y -i four.mp4 -filter_complex '[0:v]fps=15,scale=960:540:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle' -loop 0 four.gif
