#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
scene=${1:-garden}
node tools/catalog.cjs "$scene"
font=/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc
version(){ node -p 'require("./characters/catalog.json").find(c=>c.id===process.argv[1]).version' "$1"; }
left=$(version naiying)
right=$(version naihua)
filter="[0:v][1:v]hstack,pad=1800:752:0:92:color=0x211311,drawtext=fontfile=$font:text='奶影   v$left':fontsize=35:fontcolor=0xffce82:x=62:y=24,drawtext=fontfile=$font:text='奶花   v$right':fontsize=35:fontcolor=0xffce82:x=w-tw-62:y=24"
labels=(走路 转身 跳跃 摔倒 抱拳 说话)
bounds=(0 144 222 288 387 471 561)
for i in "${!labels[@]}"; do
  filter+=",drawtext=fontfile=$font:text='0$((i+1))   /   ${labels[i]}':fontsize=40:fontcolor=0xffeac9:x=(w-tw)/2:y=21:enable='between(n,${bounds[i]},$((bounds[i+1]-1)))'"
done
ffmpeg -loglevel error -y -i "renders/naiying-$left-$scene/demo.mp4" -i "renders/naihua-$right-$scene/demo.mp4" -filter_complex "$filter" -c:v libx264 -crf 17 -movflags +faststart compare.mp4
ffmpeg -loglevel error -y -i compare.mp4 -vf "select='eq(n,24)+eq(n,183)+eq(n,250)+eq(n,329)+eq(n,428)+eq(n,516)',scale=860:-2,tile=2x3:padding=10:color=0x211311" -frames:v 1 -q:v 2 comparison.jpg
