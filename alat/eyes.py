#!/usr/bin/env python3
"""eyes.py: bedah video contoh: potongan, tempo, warna (skill eyes).

Pakai:
  python3 alat/eyes.py index   VIDEO            -> daftar potongan adegan + tempo
  python3 alat/eyes.py dna     VIDEO            -> "DNA" gaya: tempo, warna, terang, gerak, lembar potongan
  python3 alat/eyes.py compare DNA_A.json DNA_B.json  -> bandingkan dua video (mis. episode vs "Ditolak")

Catatan: "eyes" di aturan Bagus adalah nama alatnya. Versi asli belum ditemukan di internet,
jadi ini versi buatan sendiri dengan perintah yang sama (index, dna, compare).
Teks di layar belum dibaca otomatis; lihat lembar potongan dengan Read.
Ingat aturan 1: dari channel lain yang ditiru hanya caranya (gerak, kamera, tempo).
"""
from __future__ import annotations

import argparse
import colorsys
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _umum import ambil_bingkai, cek_ffmpeg, info_video, lembar_kontak  # noqa: E402


def potongan(video: Path, fps: float = 15):
    waktu, b = ambil_bingkai(video, fps, 96)
    f = b.astype(np.int16)
    hist = []
    for x in b:
        h, _ = np.histogramdd(x.reshape(-1, 3) // 32, bins=(8, 8, 8), range=((0, 8),) * 3)
        hist.append(h.ravel() / h.sum())
    hist = np.array(hist)
    beda_hist = np.r_[0, np.abs(np.diff(hist, axis=0)).sum(axis=1)]
    beda_pix = np.r_[0, np.abs(np.diff(f, axis=0)).mean(axis=(1, 2, 3))]
    ambang = max(0.45, float(np.percentile(beda_hist, 98)) * 0.8)
    cut = [0]
    for i in range(1, len(waktu)):
        if beda_hist[i] > ambang and beda_pix[i] > 18 and i - cut[-1] > fps * 0.25:
            cut.append(i)
    return waktu, b, beda_pix, cut


def index(video: Path) -> dict:
    info = info_video(video)
    waktu, b, beda, cut = potongan(video)
    mulai = [waktu[i] for i in cut]
    lama = [round(b2 - a2, 2) for a2, b2 in zip(mulai, mulai[1:] + [info["durasi"]])]
    return {
        "video": str(video), "durasi": info["durasi"], "potongan": len(mulai),
        "mulai_potongan": [round(x, 2) for x in mulai], "lama_potongan": lama,
        "potongan_per_menit": round(len(mulai) / max(info["durasi"], 1e-6) * 60, 1),
        "lama_rata": round(float(np.mean(lama)), 2) if lama else 0,
        "gerak_rata": round(float(beda.mean()), 2),
    }


def dna(video: Path) -> dict:
    d = index(video)
    waktu, b = ambil_bingkai(video, 2, 160)
    px = b.reshape(-1, 3).astype(np.float32) / 255
    hsv = np.array([colorsys.rgb_to_hsv(*p) for p in px[:: max(1, len(px) // 40000)]])
    hangat = float(((hsv[:, 0] < 0.17) | (hsv[:, 0] > 0.92)).mean())
    pal = Image.fromarray(b[len(b) // 2]).quantize(6).getpalette()[:18]
    d.update({
        "terang_rata": round(float(px.mean()), 3),
        "kontras": round(float(px.std()), 3),
        "saturasi_rata": round(float(hsv[:, 1].mean()), 3),
        "porsi_hangat": round(hangat, 3),
        "palet_tengah": ["#%02x%02x%02x" % tuple(pal[i:i + 3]) for i in range(0, 18, 3)],
    })
    # lembar: satu bingkai tiap potongan
    w2, b2 = ambil_bingkai(video, 15, 216)
    idx = [min(len(b2) - 1, int(t * 15) + 2) for t in d["mulai_potongan"]]
    keluar = video.parent / "eyes_out" / video.stem
    if idx:
        d["lembar"] = [str(p) for p in lembar_kontak([w2[i] for i in idx], b2[idx], keluar, kolom=6, baris=3, judul="potongan")]
    keluar.mkdir(parents=True, exist_ok=True)
    (keluar / "dna.json").write_text(json.dumps(d, indent=1))
    d["berkas_dna"] = str(keluar / "dna.json")
    return d


def compare(a: dict, b: dict) -> str:
    kunci = ["potongan_per_menit", "lama_rata", "gerak_rata", "terang_rata", "kontras", "saturasi_rata", "porsi_hangat"]
    baris = [f"| ukuran | {Path(a['video']).name} | {Path(b['video']).name} | selisih |", "|---|---|---|---|"]
    for k in kunci:
        va, vb = a.get(k), b.get(k)
        if isinstance(va, (int, float)) and isinstance(vb, (int, float)):
            baris.append(f"| {k} | {va} | {vb} | {vb - va:+.3f} |")
    return "\n".join(baris)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("perintah", choices=["index", "dna", "compare"])
    ap.add_argument("berkas", nargs="+", type=Path)
    a = ap.parse_args()
    cek_ffmpeg()
    if a.perintah == "index":
        print(json.dumps(index(a.berkas[0]), indent=1))
    elif a.perintah == "dna":
        print(json.dumps(dna(a.berkas[0]), indent=1))
    else:
        print(compare(json.loads(a.berkas[0].read_text()), json.loads(a.berkas[1].read_text())))


if __name__ == "__main__":
    main()
