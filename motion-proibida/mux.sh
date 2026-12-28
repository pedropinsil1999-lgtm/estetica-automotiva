#!/bin/bash
set -e; cd "$(dirname "$0")"
ffmpeg -y -v error -i out/video.mp4 -i out/score_m.wav -c:v libx264 -preset medium -crf 19 -maxrate 24M -bufsize 48M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -movflags +faststart -shortest out/PROIBIDA_1080p60.mp4
