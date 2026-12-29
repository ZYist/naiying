#!/bin/bash
set -e
cd "$(dirname "$0")/.."
ffmpeg -loglevel error -y -i "${1:-styles/huaying/demo.mp4}" -i styles/bense/demo.mp4 -filter_complex "[0:v]crop=484:616:208:16[l];[1:v]crop=484:616:208:16[r];[l][r]hstack,pad=968:680:0:64:color=0x1c2124,drawtext=fontfile=/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc:text='奶影·花影 v$(cat styles/huaying/VERSION)':fontsize=23:fontcolor=white:x=145:y=21,drawtext=fontfile=/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc:text='奶影·本色 v$(cat styles/bense/VERSION)':fontsize=23:fontcolor=0xffce7d:x=629:y=21,drawbox=x=483:y=0:w=2:h=680:color=0x1c2124:t=fill" -c:v libx264 -crf 15 -movflags +faststart compare.mp4
ffmpeg -loglevel error -y -i compare.mp4 -vf "select='eq(n,12)+eq(n,63)+eq(n,150)',scale=580:-1,tile=1x3" -frames:v 1 comparison.jpg
