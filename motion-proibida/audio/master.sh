#!/bin/bash
# Uso: audio/master.sh <pasta de efeitos>   -> out/score_m.wav (-14 LUFS)
set -e; cd "$(dirname "$0")/.."; python3 audio/score.py "$1" out/score.wav
ffmpeg -v error -y -i out/score.wav -af "loudnorm=I=-14:TP=-1.2:LRA=11:linear=true" -ar 48000 out/score_m.wav
