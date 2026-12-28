#!/bin/bash
# Renderiza 12 trechos em 4 processos e concatena.
# Uso: ./render-all.sh [fps] [trechos]   ex.: ./render-all.sh 60 "2 5 9" refaz só esses
set -e; cd "$(dirname "$0")"; export FPS=${1:-60} K=12; export N=$((FPS*245/2)); P=${2:-$(seq 0 11)}; mkdir -p out/seg
echo $P | tr ' ' '\n' | xargs -P5 -I{} bash -c 'node render.mjs $FPS $(({}*N/K)) $((({}+1)*N/K)) out/seg/$(printf %02d {}).mp4 > out/seg/{}.log 2>&1'
for f in out/seg/*.mp4; do echo "file '$PWD/$f'"; done > out/seg/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i out/seg/list.txt -c copy out/video.mp4; echo OK
