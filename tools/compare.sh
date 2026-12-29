#!/bin/bash
set -e
cd "$(dirname "$0")/.."
font=/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc
ffmpeg -loglevel error -y -i styles/naiying/demo.mp4 -i styles/naihua/demo.mp4 -filter_complex "[0:v][1:v]hstack,pad=1800:738:0:78:color=0x211512,drawtext=fontfile=$font:text='奶影   v$(cat styles/naiying/VERSION)':fontsize=32:fontcolor=0xffcf84:x=450-tw/2:y=21,drawtext=fontfile=$font:text='奶花   v$(cat styles/naihua/VERSION)':fontsize=32:fontcolor=0xffcf84:x=1350-tw/2:y=21" -c:v libx264 -crf 15 -movflags +faststart compare.mp4
ffmpeg -loglevel error -y -i compare.mp4 -vf "select='eq(n,12)+eq(n,63)+eq(n,150)',scale=1000:-1,tile=1x3" -frames:v 1 comparison.jpg
