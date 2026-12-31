#!/usr/bin/env bash
# Gabung bingkai dan suara jadi video, sampul mengganti 2 gambar pertama tanpa menggeser suara (aturan 15 & 18).
#   SIMPAN=<folder cadangan> alat_render/gabung.sh <Komposisi> suara.wav jadi.mp4 sampul.png
# Suara dipakai apa adanya (campuran sudah -10..-11 LUFS, puncak -1 dBTP), dikodekan AAC 320k.
set -euo pipefail
. "$(dirname "$0")/_umum.sh"
KOMP="${1:?Komposisi}"; SUARA="${2:?suara.wav}"; JADI="${3:?jadi.mp4}"; SAMPUL="${4:-}"
DIR="${SIMPAN:?isi SIMPAN}/$KOMP/bingkai"
POLA=$(ls "$DIR" | grep -E '^b_[0-9]+\.jpeg$' | head -1 | sed -E 's/^b_([0-9]+)\.jpeg$/\1/')
LEBAR=${#POLA}
MASUK=(-framerate 30 -start_number 0 -i "$DIR/b_%0${LEBAR}d.jpeg" -i "$SUARA")
if [ -n "$SAMPUL" ]; then
  MASUK+=(-loop 1 -i "$SAMPUL")
  SARING="[2:v]scale=1080:1920,setsar=1[s];[0:v][s]overlay=enable='lt(n\,2)':shortest=1,format=yuv420p[v]"
else
  SARING="[0:v]format=yuv420p[v]"
fi
ffmpeg -v error -y "${MASUK[@]}" -filter_complex "$SARING" -map "[v]" -map 1:a \
  -c:v libx264 -preset slow -crf 16 -r 30 -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$JADI"
echo "Jadi: $JADI"
ffmpeg -hide_banner -nostats -i "$JADI" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
echo "Berikutnya: periksa_total.sh lalu boleh_kirim.py. Jangan kirim sebelum BOLEH DIKIRIM."
