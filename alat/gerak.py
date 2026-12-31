#!/usr/bin/env python3
"""gerak.py: lembar untuk pemeriksa gerak (pemeriksa kedua) dan ukuran gerak dari video.

Pakai:
  python3 alat/gerak.py VIDEO [--dari D] [--sampai S] [--fps-lembar 10]

Hasil di <folder video>/gerak_out/<nama>/ :
  lembar_XXX.jpg   bingkai berurutan 10/dtk, bingkai mencurigakan ditandai merah
  energi.png       grafik besar gerak per bingkai (beda antar-bingkai) dan sentakan
  temuan.md        temuan alat + tempat pemeriksa kedua menulis temuannya
  gerak.json       angka mentah

Alat menandai: sentakan (gerak tiba-tiba melonjak lalu turun dalam 1-2 bingkai = sendi
menyentak atau benda muncul/hilang), bagian beku lebih dari 1,63 dtk (mematung), dan
kedipan terang. Potongan adegan yang disengaja juga tertandai; pemeriksa memutuskan.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _umum import ambil_bingkai, cek_ffmpeg, info_video, lembar_kontak, tulis_laporan  # noqa: E402


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", type=Path)
    ap.add_argument("--dari", type=float)
    ap.add_argument("--sampai", type=float)
    ap.add_argument("--fps-lembar", type=float, default=10)
    a = ap.parse_args()
    cek_ffmpeg()
    info = info_video(a.video)
    keluar = a.video.parent / "gerak_out" / a.video.stem
    # semua bingkai, kecil, untuk mengukur
    waktu, b = ambil_bingkai(a.video, info["fps"], 135, a.dari, a.sampai)
    f = b.astype(np.int16)
    beda = np.r_[0, np.abs(np.diff(f, axis=0)).mean(axis=(1, 2, 3))]
    terang = f.mean(axis=(1, 2, 3))
    temuan: list[str] = []
    tanda_detik: dict[float, str] = {}
    med = float(np.median(beda[1:])) if len(beda) > 2 else 0.0
    for i in range(2, len(beda) - 1):
        lonjak = beda[i] > max(6.0, med * 5) and beda[i - 1] < beda[i] * 0.35 and beda[i + 1] < beda[i] * 0.35
        if lonjak:
            temuan.append(f"sentakan atau potongan di {waktu[i]:.2f} dtk (beda {beda[i]:.1f}, biasa {med:.1f})")
            tanda_detik[round(waktu[i], 2)] = "SENTAK"
        if abs(terang[i] - terang[i - 1]) > 25 and abs(terang[i + 1] - terang[i]) > 25:
            temuan.append(f"BESAR: kedipan terang di {waktu[i]:.2f} dtk")
            tanda_detik[round(waktu[i], 2)] = "KEDIP"
    # beku
    diam = beda < 0.15
    mulai = None
    for i, d in enumerate(list(diam) + [False]):
        if d and mulai is None:
            mulai = i
        elif not d and mulai is not None:
            if waktu[min(i, len(waktu) - 1)] - waktu[mulai] > 1.63:
                temuan.append(f"BESAR: semua diam {waktu[mulai]:.2f}-{waktu[i - 1]:.2f} dtk (mematung)")
            mulai = None
    # grafik
    w, h = 1600, 300
    img = Image.new("RGB", (w, h), (18, 18, 22))
    d = ImageDraw.Draw(img)
    mx = max(float(beda.max()), 1.0)
    pts = [(int(i / max(1, len(beda) - 1) * (w - 1)), int(h - 10 - v / mx * (h - 30))) for i, v in enumerate(beda)]
    d.line(pts, fill=(240, 240, 240), width=2)
    for t in tanda_detik:
        x = int((t - waktu[0]) / max(1e-6, waktu[-1] - waktu[0]) * (w - 1))
        d.line([(x, 0), (x, h)], fill=(255, 70, 70))
    d.text((6, 6), f"besar gerak per bingkai (median {med:.2f}); merah = ditandai", fill=(200, 200, 200))
    keluar.mkdir(parents=True, exist_ok=True)
    img.save(keluar / "energi.png")
    # lembar 10/dtk untuk pemeriksa kedua
    wl, bl = ambil_bingkai(a.video, a.fps_lembar, 270, a.dari, a.sampai)
    tanda = {}
    for i, t in enumerate(wl):
        for td, teks in tanda_detik.items():
            if abs(t - td) < 0.5 / a.fps_lembar:
                tanda[i] = teks
    lembar = lembar_kontak(wl, bl, keluar, judul=f"gerak {a.video.name}", tanda=tanda)
    data = {"video": str(a.video), "median_beda": med, "beda": [round(float(x), 2) for x in beda],
            "temuan": temuan, "lembar": [str(p) for p in lembar]}
    md = [f"# Lembar pemeriksa gerak: {a.video.name}", "",
          f"Lihat {len(lembar)} lembar kontak dan energi.png. Bingkai merah ditandai alat.", "",
          "## Temuan alat", ""] + ([f"- {t}" for t in temuan] or ["- Tidak ada."]) + [
          "", "## Temuan pemeriksa kedua (isi di sini, lalu bereskan semuanya)", "",
          "- [ ] Tembus (badan, tangan, rambut, baju, benda, kendaraan, si Tokek)",
          "- [ ] Telapak melayang atau tergeser",
          "- [ ] Sendi menyentak",
          "- [ ] Ada yang mematung",
          "- [ ] Benda muncul/hilang/pindah tangan mendadak",
          "- [ ] Kata kerja tidak terbaca tanpa suara",
          "- [ ] Muka nyengir panik (dilarang)",
          "- [ ] Aurat atau rok terbuka (syarat kirim)", ""]
    tulis_laporan(keluar, "gerak", data, "\n".join(md))
    (keluar / "temuan.md").write_text("\n".join(md))
    print("\n".join(md))
    print(f"\nHasil: {keluar}")


if __name__ == "__main__":
    main()
