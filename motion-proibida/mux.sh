#!/bin/bash
# Master 1080p60 e versão leve 1080p30 para redes
set -e; cd "$(dirname "$0")"; C="-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -movflags +faststart -shortest"
ffmpeg -y -v error -i out/video.mp4 -i out/score_m.wav -c:v libx264 -preset fast -crf 19 -maxrate 14M -bufsize 28M $C -b:a 256k out/PROIBIDA_1080p60.mp4
ffmpeg -y -v error -i out/video.mp4 -i out/score_m.wav -vf "fps=30,hqdn3d=1.5:1.5:3:3" -c:v libx264 -preset medium -crf 23 -maxrate 3000k -bufsize 6M $C -b:a 160k out/PROIBIDA_redes.mp4
