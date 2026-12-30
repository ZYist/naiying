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
cues="renders/naiying-$left-$scene/cues.tsv"
cmp "$cues" "renders/naihua-$right-$scene/cues.tsv"
i=0
while read -r name start end pose; do
  i=$((i+1))
  filter+=",drawtext=fontfile=$font:text='$(printf '%02d' "$i")   /   $name':fontsize=40:fontcolor=0xffeac9:x=(w-tw)/2:y=21:enable='between(n,$start,$end)'"
done < "$cues"
ffmpeg -loglevel error -y -i "renders/naiying-$left-$scene/demo.mp4" -i "renders/naihua-$right-$scene/demo.mp4" -filter_complex "$filter" -c:v libx264 -crf 17 -movflags +faststart renders/compare.mp4
# Two examples from each new category. Full poses are in the action guide.
poses=$(awk 'NR==1||NR==6||NR==8||NR==11||NR==17||NR==21 {printf "%seq(n,%d)",sep,$4;sep="+"}' "$cues")
ffmpeg -loglevel error -y -i renders/compare.mp4 -vf "select='$poses',scale=860:-2,tile=2x3:padding=10:color=0x211311" -frames:v 1 -q:v 2 renders/comparison.jpg
