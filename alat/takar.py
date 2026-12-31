#!/usr/bin/env python3
"""takar.py: ukur kecepatan gerak badan dan tangan (patokan: badan ~5 cm/dtk, tangan ~7 cm/dtk).

Pakai:
  python3 alat/takar.py jejak.json

jejak.json: {"fps": 30, "tokoh": {"aku": {"badan": [[x,y,z], ...], "tangan": [[x,y,z], ...]}}}
dalam satuan dunia (tinggi tokoh 1,3 = sekitar 1,3 m, jadi 1 satuan ~ 1 m).

STATUS: alat hitungnya jadi, tapi PEREKAM JEJAK BELUM ADA. Langkah berikut: <Badan> menulis
posisi dada dan tangan tiap frame ke window.__jejak saat render uji, lalu kilat.mjs menyimpannya
jadi jejak.json. Sampai itu dibuat, takaran gerak dinilai dari lembar gerak.py dan mata Bagus.
Saat diam/bicara, nilai tengah (median) yang dibandingkan; langkah kaki tidak dihitung.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np

PATOK = {"badan": 5.0, "tangan": 7.0}


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    d = json.loads(Path(sys.argv[1]).read_text())
    fps = d.get("fps", 30)
    for nama, bag in d["tokoh"].items():
        for bagian, titik in bag.items():
            p = np.array(titik, dtype=float)
            if len(p) < 2:
                continue
            cm = np.linalg.norm(np.diff(p, axis=0), axis=1) * fps * 100
            med = float(np.median(cm))
            pat = PATOK.get(bagian)
            nilai = "" if pat is None else ("BERLEBIHAN" if med > pat * 2 else "KAKU" if med < pat * 0.4 else "pas")
            print(f"{nama:10s} {bagian:7s} median {med:5.1f} cm/dtk  (patokan {pat}) {nilai}")


if __name__ == "__main__":
    main()
