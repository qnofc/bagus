#!/usr/bin/env python3
"""earshot.py: buat dan periksa SFX (skill earshot).

Pakai:
  python3 alat/earshot.py cek BERKAS.wav            -> "clean" atau daftar masalah
  python3 alat/earshot.py make "deskripsi Inggris" --detik 1.2 --folder benda --nama pintu_kayu --izin
  python3 alat/earshot.py katalog                    -> tulis ulang aset_sfx/katalog.md dari isi folder

`make` memakai ElevenLabs (sound generation) dan MEMAKAI KREDIT. Aturan 19: tiap generate
harus izin Bagus dulu (sebut bunyinya, alasannya, perkiraan kreditnya). Tanpa --izin perintah
ini menolak jalan. Kunci dibaca dari ELEVENLABS_API_KEY di .env (jangan pernah di-commit).
Status: `make` belum pernah dicoba dari mesin cloud (butuh kunci Bagus). `cek` sudah teruji.

Catatan: "earshot" di aturan Bagus adalah nama alatnya; versi asli belum ditemukan di internet,
jadi ini versi buatan sendiri dengan perintah yang sama.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import urllib.request
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _umum import REPO, cek_ffmpeg  # noqa: E402

FOLDER = ["backsound", "badan", "benda", "hewan", "ketawa", "nada", "suasana", "tokek", "transisi"]


def baca(berkas: Path, hz=48000) -> np.ndarray:
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(berkas), "-ac", "1", "-ar", str(hz), "-f", "f32le", "-"], capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32)


def cek(berkas: Path) -> dict:
    x = baca(berkas)
    masalah = []
    if x.size == 0:
        return {"clean": False, "masalah": ["berkas kosong atau rusak"]}
    puncak = float(np.abs(x).max())
    potong = float((np.abs(x) > 0.999).mean())
    dc = float(x.mean())
    win = 480
    n = x.size // win
    rms = np.sqrt((x[: n * win].reshape(n, win) ** 2).mean(axis=1) + 1e-12)
    db = 20 * np.log10(rms)
    lantai = float(np.percentile(db, 10))
    aktif = np.where(db > db.max() - 40)[0]
    sunyi_awal = aktif[0] * win / 48000 if aktif.size else 0
    sunyi_akhir = (n - aktif[-1] - 1) * win / 48000 if aktif.size else 0
    if potong > 0.0005:
        masalah.append(f"terpotong (clipping) {potong * 100:.2f}% sampel")
    if abs(dc) > 0.01:
        masalah.append(f"geser DC {dc:+.3f}")
    if sunyi_awal > 0.08:
        masalah.append(f"sunyi di awal {sunyi_awal:.2f} dtk (bunyi harus mulai bersama kejadian)")
    if sunyi_akhir > 0.4:
        masalah.append(f"ekor sunyi {sunyi_akhir:.2f} dtk (bisa bocor ke adegan berikut)")
    if lantai > -50 and db.max() - lantai < 25:
        masalah.append(f"desis/derau tinggi (lantai {lantai:.0f} dB)")
    if puncak < 0.05:
        masalah.append("terlalu pelan")
    return {"berkas": str(berkas), "clean": not masalah, "puncak_db": round(20 * np.log10(max(puncak, 1e-9)), 1),
            "durasi": round(x.size / 48000, 3), "masalah": masalah}


def make(deskripsi: str, detik: float, folder: str, nama: str, izin: bool) -> None:
    if not izin:
        sys.exit("Ditolak: generate SFX memakai kredit ElevenLabs. Minta izin Bagus dulu (aturan 19), lalu ulangi dengan --izin.")
    if folder not in FOLDER:
        sys.exit(f"folder harus salah satu: {', '.join(FOLDER)}")
    kunci = os.environ.get("ELEVENLABS_API_KEY")
    if not kunci and (REPO / ".env").exists():
        for baris in (REPO / ".env").read_text().splitlines():
            if baris.startswith("ELEVENLABS_API_KEY="):
                kunci = baris.split("=", 1)[1].strip()
    if not kunci:
        sys.exit("ELEVENLABS_API_KEY belum diisi di .env")
    req = urllib.request.Request(
        "https://api.elevenlabs.io/v1/sound-generation",
        data=json.dumps({"text": deskripsi, "duration_seconds": detik}).encode(),
        headers={"xi-api-key": kunci, "Content-Type": "application/json"},
    )
    keluar = REPO / "aset_sfx" / folder / f"{nama}.mp3"
    with urllib.request.urlopen(req, timeout=120) as r:
        keluar.write_bytes(r.read())
    hasil = cek(keluar)
    print(json.dumps(hasil, indent=1))
    katalog()
    print(f"Tersimpan: {keluar}. Dengarkan dulu sebelum dipakai.")


def katalog() -> None:
    baris = ["# Katalog SFX bagus-animation", "", "Cari di sini dulu sebelum membuat bunyi baru (aturan 14).",
             "Dibuat ulang oleh `python3 alat/earshot.py katalog`.", ""]
    for f in FOLDER:
        p = REPO / "aset_sfx" / f
        isi = sorted(x.name for x in p.glob("*") if x.suffix.lower() in (".wav", ".mp3", ".ogg", ".flac")) if p.exists() else []
        baris.append(f"## {f} ({len(isi)})")
        baris += [f"- {x}" for x in isi] or ["- (belum ada)"]
        baris.append("")
    (REPO / "aset_sfx" / "katalog.md").write_text("\n".join(baris))


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("perintah", choices=["cek", "make", "katalog"])
    ap.add_argument("arg", nargs="?")
    ap.add_argument("--detik", type=float, default=1.0)
    ap.add_argument("--folder", default="benda")
    ap.add_argument("--nama")
    ap.add_argument("--izin", action="store_true")
    a = ap.parse_args()
    cek_ffmpeg()
    if a.perintah == "cek":
        h = cek(Path(a.arg))
        print("clean" if h["clean"] else "TIDAK clean")
        print(json.dumps(h, indent=1, ensure_ascii=False))
    elif a.perintah == "make":
        make(a.arg, a.detik, a.folder, a.nama or "sfx_baru", a.izin)
    else:
        katalog()
        print("aset_sfx/katalog.md diperbarui")


if __name__ == "__main__":
    main()
