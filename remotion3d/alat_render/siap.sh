#!/usr/bin/env bash
# Siapkan mesin render dan buktikan bisa merender (Tahap 0, sesudah alat/pasang_skill.sh).
# - pastikan paket Node ada
# - pastikan browser render (Chrome Headless Shell) ada
# - pilih penggambar WebGL yang jalan di mesin ini (angle -> egl/Mesa -> vulkan -> swangle)
# - render gambar uji komposisi "Contoh" ke out/siap.png
# Pilihan disimpan di remotion3d/.render.env dan dibaca skrip render lain.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d node_modules ] || npm install --no-audit --no-fund

CHROME="${CHROME:-}"
if [ -z "$CHROME" ]; then
  if ! OUT=$(npx remotion browser ensure 2>&1); then
    echo "$OUT" | tail -3
    VER=$(echo "$OUT" | grep -o 'chromium-headless-shell-linux-x64-[0-9.]*' | head -1 | sed 's/.*x64-//; s/\.$//')
    if [ -n "$VER" ]; then
      echo "Unduhan bawaan Remotion gagal; coba Chrome for Testing resmi versi $VER"
      TUJUAN="$HOME/.cache/bagus-animation/chrome-headless-shell-$VER"
      if [ ! -x "$TUJUAN/chrome-headless-shell-linux64/chrome-headless-shell" ]; then
        mkdir -p "$TUJUAN"
        curl -fSL -o "$TUJUAN/chs.zip" "https://storage.googleapis.com/chrome-for-testing-public/$VER/linux64/chrome-headless-shell-linux64.zip"
        (cd "$TUJUAN" && unzip -q -o chs.zip && rm chs.zip)
      fi
      CHROME="$TUJUAN/chrome-headless-shell-linux64/chrome-headless-shell"
    else
      echo "Browser render belum bisa disiapkan. Set CHROME=/jalur/ke/chrome-headless-shell lalu ulangi."; exit 1
    fi
  fi
fi
ARG_CHROME=(); [ -n "$CHROME" ] && ARG_CHROME=(--browser-executable="$CHROME")

mkdir -p out
PILIH=""
for GL in ${REMOTION_GL:-} angle egl vulkan swangle; do
  echo "coba penggambar: $GL"
  if timeout 300 npx remotion still src/index.ts Contoh out/siap.png --frame=60 --gl="$GL" "${ARG_CHROME[@]}" >/tmp/siap_$GL.log 2>&1; then
    PILIH="$GL"; break
  fi
done
[ -n "$PILIH" ] || { echo "Semua penggambar gagal. Lihat /tmp/siap_*.log"; exit 1; }
{ echo "REMOTION_GL=$PILIH"; [ -n "$CHROME" ] && echo "CHROME=$CHROME"; } > .render.env
echo "SIAP. Penggambar: $PILIH. Gambar uji: remotion3d/out/siap.png (buka dan lihat)."
