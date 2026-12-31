#!/usr/bin/env bash
# Render ulang hanya gambar yang berubah, lalu tampilkan kedua sambungannya (aturan 15).
#   SIMPAN=<folder cadangan> alat_render/ulang.sh <Komposisi> <dari> <sampai>
set -euo pipefail
. "$(dirname "$0")/_umum.sh"
KOMP="${1:?Komposisi}"; A="${2:?dari}"; Z="${3:?sampai}"
SIMPAN="${SIMPAN:?isi SIMPAN}"; DIR="$SIMPAN/$KOMP/bingkai"
ada_render_lain && { echo "Ada render lain yang masih jalan."; exit 1; }
npx remotion render src/index.ts "$KOMP" "$DIR" --sequence --image-sequence-pattern='b_[frame].[ext]' \
  --frames="$A-$Z" --concurrency="$MAKS_PEKERJA" --gl="$REMOTION_GL" "${ARG_CHROME[@]}" --log=error
# lembar sambungan: 2 gambar sebelum, awal, akhir, 2 sesudah
mkdir -p out/sambungan
LIST=()
for n in $((A-2)) $((A-1)) "$A" "$Z" $((Z+1)) $((Z+2)); do
  f=$(ls "$DIR"/b_*"$n".jpeg 2>/dev/null | awk -F'[_.]' -v n="$n" '($(NF-1)+0)==n' | head -1)
  [ -n "$f" ] && LIST+=(-i "$f")
done
ffmpeg -v error -y "${LIST[@]}" -filter_complex "hstack=inputs=$((${#LIST[@]} / 2)),scale=1620:-1" "out/sambungan/${KOMP}_${A}_${Z}.jpg"
echo "Lihat kedua sambungan: remotion3d/out/sambungan/${KOMP}_${A}_${Z}.jpg"
