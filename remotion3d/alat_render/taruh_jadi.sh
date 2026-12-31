#!/usr/bin/env bash
# Satu-satunya jalan menaruh video ke folder jadi/ (aturan 17). Menolak kalau penjaga tidak menjawab BOLEH DIKIRIM.
#   alat_render/taruh_jadi.sh <video.mp4> ../episode/<nama>
set -euo pipefail
cd "$(dirname "$0")/.."
VID="${1:?video}"; EP="${2:?folder episode}"
PY="../.venv/bin/python"; [ -x "$PY" ] || PY=python3
if $PY ../alat/boleh_kirim.py "$VID" --episode "$EP"; then
  mkdir -p ../jadi
  T="../jadi/$(basename "$EP")_$(date +%Y%m%d_%H%M).mp4"
  cp "$VID" "$T"; echo "Ditaruh: $T"
else
  echo "Tidak ditaruh. Bereskan alasan di atas dulu."; exit 1
fi
