#!/usr/bin/env python3
"""sudut.py: lihat satu detik adegan dari 6 sudut untuk cek tembus (aturan 8 dan 17).

Pakai (dari folder repo):
  python3 alat/sudut.py <Komposisi> <detik> [<detik> ...]

Merender gambar diam dari 6 sudut kamera (depan, kanan, belakang, kiri, atas, rendah)
lewat input props {"sudut": 0..5} yang dibaca <Kamera> di src/r3/Kamera.tsx, lalu
menyusunnya jadi satu lembar: remotion3d/out/sudut/<Komposisi>_<detik>.jpg
Dipakai untuk duduk, naik, memegang, menelepon, memeluk.
Sudut "rendah" bukan untuk dipakai di video: kamera dari bawah ke rok dilarang (aturan 6),
di sini hanya untuk memastikan rok menutup.
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw

REPO = Path(__file__).resolve().parent.parent
R3 = REPO / "remotion3d"
NAMA = ["depan", "kanan", "belakang", "kiri", "atas", "rendah"]


def main() -> None:
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    komposisi, detik = sys.argv[1], [float(x) for x in sys.argv[2:]]
    keluar = R3 / "out" / "sudut"
    keluar.mkdir(parents=True, exist_ok=True)
    tambahan = []
    if os.environ.get("CHROME"):
        tambahan.append(f"--browser-executable={os.environ['CHROME']}")
    for d in detik:
        frame = int(round(d * 30))
        gambar = []
        for i, nama in enumerate(NAMA):
            p = keluar / f"_{komposisi}_{frame}_{i}.png"
            r = subprocess.run(["npx", "remotion", "still", "src/index.ts", komposisi, str(p), f"--frame={frame}",
                                f"--props={json.dumps({'sudut': i})}", "--scale=0.25",
                                f"--gl={os.environ.get('REMOTION_GL', 'swangle')}", *tambahan],
                               cwd=R3, capture_output=True, text=True)
            if r.returncode != 0:
                sys.exit(r.stderr[-2000:])
            gambar.append((nama, Image.open(p).convert("RGB")))
        w, h = gambar[0][1].size
        lembar = Image.new("RGB", (w * 3, (h + 24) * 2), (20, 20, 24))
        dr = ImageDraw.Draw(lembar)
        for k, (nama, g) in enumerate(gambar):
            x, y = (k % 3) * w, (k // 3) * (h + 24)
            lembar.paste(g, (x, y))
            dr.text((x + 6, y + h + 4), f"{nama} {d:.2f}s", fill=(255, 255, 255))
        hasil = keluar / f"{komposisi}_{d:.2f}.jpg"
        lembar.save(hasil, quality=88)
        for p in keluar.glob(f"_{komposisi}_{frame}_*.png"):
            p.unlink()
        print(hasil)


if __name__ == "__main__":
    main()
