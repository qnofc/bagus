#!/usr/bin/env bash
# Cek draf atau video jadi sekaligus (aturan 17, urutan cek nomor 2).
#   alat_render/periksa_total.sh ../episode/<nama> <video.mp4>
set -uo pipefail
cd "$(dirname "$0")/.."
EP="${1:?folder episode}"; VID="${2:?video}"
PY="../.venv/bin/python"; [ -x "$PY" ] || PY=python3
HASIL=0
echo "== uji tetap ==";      node alat/uji_tetap.mjs || HASIL=1
echo "== kilat ==";          node alat/kilat.mjs || HASIL=1
if [ -f "$EP/kata.json" ]; then
  echo "== sinkron =="
  KJ=(); [ -f "$EP/kejadian.json" ] && KJ=(--kejadian "$EP/kejadian.json")
  $PY ../alat/sinkron.py --kata "$EP/kata.json" --suara "$VID" "${KJ[@]}" --keluar "$EP/periksa" || HASIL=1
else
  echo "(lewati sinkron: $EP/kata.json belum ada)"
fi
echo "== lihat-dengar =="; KT=(); [ -f "$EP/kata.json" ] && KT=(--kata "$EP/kata.json")
$PY ../alat/lihat_dengar.py semua "$VID" --fps 10 "${KT[@]}" || HASIL=1
echo "== gerak ==";         $PY ../alat/gerak.py "$VID" || HASIL=1
echo; [ "$HASIL" = 0 ] && echo "periksa_total: tidak ada kegagalan alat (baca temuan di atas)" || echo "periksa_total: ADA yang gagal, bereskan dulu"
exit $HASIL
