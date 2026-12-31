#!/usr/bin/env bash
# Cek pembuka (aturan 4 & 12): 4 detik pertama rapat 10 gambar/dtk + kalimat pembuka selesai <= 4 dtk.
#   alat_render/pembuka.sh <video.mp4> [../episode/<nama>/kata.json]
set -euo pipefail
cd "$(dirname "$0")/.."
VID="${1:?video}"; KATA="${2:-}"
PY="../.venv/bin/python"; [ -x "$PY" ] || PY=python3
ARG=(); [ -n "$KATA" ] && ARG=(--kata "$KATA")
$PY ../alat/lihat_dengar.py lihat "$VID" --fps 10 --dari 0 --sampai 4.2 "${ARG[@]}" | tail -4
if [ -n "$KATA" ]; then
  $PY - "$KATA" <<'PY'
import json, sys
d = json.load(open(sys.argv[1])); k = d["kata"] if isinstance(d, dict) else d
akhir = next((w for w in k if w["kata"].rstrip().endswith((".", "!", "?"))), k[min(8, len(k) - 1)])
ke = k.index(akhir) + 1
print(f"Kalimat pembuka: {ke} kata, selesai di {akhir['selesai']:.2f} dtk", "OK" if akhir["selesai"] <= 4.0 and ke <= 12 else "BELUM: harus ~9 kata dan selesai <= 4 dtk")
print("Diawali 'Di kota ini':", "YA" if " ".join(w['kata'] for w in k[:3]).lower().startswith("di kota ini") else "TIDAK")
PY
fi
echo "Lihat lembar kontak: pembuka jarak sedang (bukan udara), ada kejadian sejak detik 0, tanpa gambar jauh tanpa narasi."
