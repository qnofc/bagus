#!/usr/bin/env bash
# Render penuh cepat, dipotong-potong dan bisa dilanjutkan (aturan 15).
#   EPISODE=../episode/<nama> SIMPAN=<folder cadangan> alat_render/potong_banyak.sh <Komposisi> <gambar terakhir> <pekerja> <bagian>
# contoh: EPISODE=../episode/cuma_ibu SIMPAN=/data/cadangan alat_render/potong_banyak.sh CumaIbu 3599 4 45
# - Bingkai JPEG disimpan di $SIMPAN/<Komposisi>/bingkai (DI LUAR folder proyek, tidak masuk repo).
# - Bagian yang bingkainya sudah lengkap dilewati, jadi kalau berhenti tinggal jalankan lagi.
# - Satu render pada satu waktu, paling banyak 4 pekerja.
# Hanya untuk render penuh SESUDAH draf bersih dan contoh 15 detik disetujui Bagus.
set -euo pipefail
. "$(dirname "$0")/_umum.sh"
KOMP="${1:?Komposisi}"; AKHIR="${2:?nomor gambar terakhir}"; PEKERJA="${3:-4}"; BAGIAN="${4:-45}"
SIMPAN="${SIMPAN:?isi SIMPAN=<folder cadangan di luar proyek>}"
case "$(realpath -m "$SIMPAN")" in "$(realpath ..)"*) echo "SIMPAN harus di luar folder proyek (aturan 15)"; exit 1;; esac
[ "$PEKERJA" -gt "$MAKS_PEKERJA" ] && { echo "pekerja dibatasi $MAKS_PEKERJA"; PEKERJA=$MAKS_PEKERJA; }
ada_render_lain && { echo "Ada render lain yang masih jalan. Satu render pada satu waktu."; exit 1; }
DIR="$SIMPAN/$KOMP/bingkai"; mkdir -p "$DIR"
TOTAL=$((AKHIR + 1)); PER=$(( (TOTAL + BAGIAN - 1) / BAGIAN ))
for ((b = 0; b < BAGIAN; b++)); do
  A=$((b * PER)); Z=$((A + PER - 1)); [ "$Z" -gt "$AKHIR" ] && Z=$AKHIR; [ "$A" -gt "$AKHIR" ] && break
  ADA=$(find "$DIR" -name 'b_*.jpeg' 2>/dev/null | awk -F'[_.]' -v a="$A" -v z="$Z" '{n=$(NF-1)+0; if(n>=a&&n<=z)c++} END{print c+0}')
  if [ "$ADA" -ge $((Z - A + 1)) ]; then echo "bagian $((b+1))/$BAGIAN ($A-$Z) sudah ada, lewati"; continue; fi
  echo "bagian $((b+1))/$BAGIAN: gambar $A-$Z"
  npx remotion render src/index.ts "$KOMP" "$DIR" --sequence --image-sequence-pattern='b_[frame].[ext]' \
    --frames="$A-$Z" --concurrency="$PEKERJA" --gl="$REMOTION_GL" "${ARG_CHROME[@]}" --log=error
done
echo "Bingkai lengkap di $DIR. Lanjut: alat_render/gabung.sh $KOMP <suara.wav> <jadi.mp4> <sampul.png>"
