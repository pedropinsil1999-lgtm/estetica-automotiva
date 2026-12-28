#!/bin/bash
# Renderiza em 4 processos e concatena. Uso: ./render-all.sh [fps]
set -e; cd "$(dirname "$0")"; FPS=${1:-60}; N=$((FPS*245/2)); K=12; mkdir -p out/seg; rm -f out/seg/*
seq 0 $((K-1)) | xargs -P4 -I{} bash -c 'a=$(({}*'$N'/'$K')); b=$((({}+1)*'$N'/'$K')); node render.mjs '$FPS' $a $b out/seg/$(printf %02d {}).mp4 > out/seg/{}.log 2>&1'
for f in out/seg/*.mp4; do echo "file '$PWD/$f'"; done > out/seg/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i out/seg/list.txt -c copy out/video.mp4; echo OK
