#!/usr/bin/env python3
"""boleh_kirim.py: penjaga terakhir. Hanya video yang dijawab BOLEH DIKIRIM yang dikirim ke Bagus.

Pakai:
  python3 alat/boleh_kirim.py VIDEO --episode episode/<nama>

Syarat (aturan 13-17):
 1. 1080x1920, 30 fps, durasi 1:55-2:05, suara AAC >= 300 kbps.
 2. Keras -11..-10 LUFS, puncak <= -1 dBTP.
 3. Laporan lihat-dengar dibuat pada berkas PERSIS ini (sidik sama), rapat >= 8 bingkai/dtk, bersih.
 4. Laporan gerak.py untuk berkas ini ada dan tanpa temuan BESAR.
 5. episode/<nama>/periksa/sinkron.json putusannya PAS.
 6. episode/<nama>/daftar_periksa.md: semua kotak dicentang [x], termasuk aurat dan rok.
Jawaban: BOLEH DIKIRIM, atau TIDAK BOLEH DIKIRIM beserta alasannya. Kode keluar 0 hanya untuk BOLEH.
"Bersih" artinya bersih menurut alat; enak atau tidaknya tetap penilaian Bagus.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _umum import cek_ffmpeg, info_video, sidik  # noqa: E402
from lihat_dengar import keras_ebur128  # noqa: E402


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", type=Path)
    ap.add_argument("--episode", type=Path, required=True)
    ap.add_argument("--durasi-min", type=float, default=115)
    ap.add_argument("--durasi-maks", type=float, default=125)
    a = ap.parse_args()
    cek_ffmpeg()
    alasan: list[str] = []
    info = info_video(a.video)
    if (info.get("lebar"), info.get("tinggi")) != (1080, 1920):
        alasan.append(f"ukuran {info.get('lebar')}x{info.get('tinggi')}, harus 1080x1920")
    if abs(info.get("fps", 0) - 30) > 0.01:
        alasan.append(f"{info.get('fps')} fps, harus 30")
    if not a.durasi_min <= info["durasi"] <= a.durasi_maks:
        alasan.append(f"durasi {info['durasi']:.1f} dtk, harus sekitar 2 menit")
    if info.get("audio_codec") != "aac" or (info.get("audio_kbps") or 0) < 300:
        alasan.append(f"suara {info.get('audio_codec')} {info.get('audio_kbps')} kbps, harus AAC 320k")
    k = keras_ebur128(a.video)
    if k["lufs_terpadu"] is None or not -11.0 <= k["lufs_terpadu"] <= -10.0:
        alasan.append(f"keras {k['lufs_terpadu']} LUFS, harus -11..-10")
    if k["puncak_dbtp"] is None or k["puncak_dbtp"] > -1.0:
        alasan.append(f"puncak {k['puncak_dbtp']} dBTP, paling tinggi -1")
    sha = sidik(a.video)
    ld = a.video.parent / "lihat_dengar_out" / a.video.stem / "laporan.json"
    if not ld.exists():
        alasan.append("lihat-dengar belum dijalankan pada berkas ini")
    else:
        d = json.loads(ld.read_text())
        if d.get("sidik_sha256") != sha:
            alasan.append("laporan lihat-dengar untuk berkas lain (berkas berubah sesudah dicek)")
        if d.get("lihat", {}).get("fps_lihat", 0) < 8:
            alasan.append("lihat-dengar kurang rapat, minimal 8 bingkai/dtk")
        if not d.get("bersih"):
            alasan.append("lihat-dengar masih ada temuan besar")
    gr = a.video.parent / "gerak_out" / a.video.stem / "gerak.json"
    if not gr.exists():
        alasan.append("pemeriksa gerak (gerak.py) belum dijalankan pada berkas ini")
    elif any(t.startswith("BESAR") for t in json.loads(gr.read_text()).get("temuan", [])):
        alasan.append("pemeriksa gerak masih ada temuan besar")
    sk = a.episode / "periksa" / "sinkron.json"
    if not sk.exists():
        alasan.append("cek sinkron (sinkron.py) belum dijalankan")
    elif json.loads(sk.read_text()).get("putusan") != "PAS":
        alasan.append("cek sinkron belum PAS")
    dp = a.episode / "daftar_periksa.md"
    if not dp.exists():
        alasan.append("daftar_periksa.md belum ada (salin dari docs/daftar_periksa.md)")
    else:
        teks = dp.read_text()
        kosong = re.findall(r"- \[ \] (.+)", teks)
        if kosong:
            alasan.append(f"{len(kosong)} butir daftar periksa belum dicentang, mis. '{kosong[0]}'")
        if not re.search(r"- \[x\].*aurat", teks, re.I) or not re.search(r"- \[x\].*rok", teks, re.I):
            alasan.append("butir aurat dan rok wajib dicentang (syarat kirim)")
    if alasan:
        print("TIDAK BOLEH DIKIRIM")
        for x in alasan:
            print(f"- {x}")
        sys.exit(1)
    print("BOLEH DIKIRIM")


if __name__ == "__main__":
    main()
