#!/usr/bin/env python3
"""lihat_dengar.py: ubah video jadi gambar dan angka yang bisa dibaca Claude (skill lihat-dengar).

Pakai:
  python3 alat/lihat_dengar.py lihat  VIDEO [--fps 10] [--dari D] [--sampai S]
  python3 alat/lihat_dengar.py dengar VIDEO_ATAU_AUDIO [--kata kata.json]
  python3 alat/lihat_dengar.py semua  VIDEO [--fps 10] [--kata kata.json]

Hasil di <folder video>/lihat_dengar_out/<nama>/ :
  lembar_XXX.jpg   lembar kontak bingkai rapat (default 10/dtk) berlabel detik -> buka dengan Read
  gelombang.png    bentuk gelombang suara
  spektrum.png     spektrogram (frekuensi x waktu)
  keras.png        grafik keras-pelan per 0,1 dtk dengan garis patokan
  laporan.md/json  ringkasan: spesifikasi, LUFS, puncak dBTP, bagian sepi/gelap/beku, temuan

Patokan dari docs/aturan.md: 1080x1920, 30 fps, akhir -10..-11 LUFS, puncak <= -1 dBTP,
AAC 320k, tidak ada bagian sepi > 1,63 dtk, tidak ada layar gelap atau beku.
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _umum import (ambil_bingkai, baca_kata, cek_ffmpeg, info_video, jalan, lembar_kontak, sidik,  # noqa: E402
                   tulis_laporan)

SEPI_MAKS = 1.63
GELAP_LUMA = 14
BEKU_DIFF = 0.25
LUFS_RENTANG = (-11.0, -10.0)
PUNCAK_MAKS = -1.0


def folder_keluar(berkas: Path) -> Path:
    return berkas.parent / "lihat_dengar_out" / berkas.stem


# ---------------------------------------------------------------- lihat
def lihat(berkas: Path, fps: float, dari=None, sampai=None, kata=None) -> dict:
    keluar = folder_keluar(berkas)
    waktu, bingkai = ambil_bingkai(berkas, fps, 270, dari, sampai)
    if len(bingkai) == 0:
        sys.exit("Tidak ada bingkai terbaca.")
    luma = bingkai.astype(np.float32).mean(axis=(1, 2, 3))
    beda = np.r_[np.inf, np.abs(np.diff(bingkai.astype(np.int16), axis=0)).mean(axis=(1, 2, 3))]
    temuan = []
    tanda = {}
    # layar gelap
    for i, l in enumerate(luma):
        if l < GELAP_LUMA:
            tanda[i] = "GELAP"
    gelap = [waktu[i] for i in tanda]
    if gelap:
        temuan.append(f"BESAR: layar gelap di {len(gelap)} bingkai, mulai {gelap[0]:.2f} dtk")
    # beku: tidak ada perubahan lebih dari SEPI_MAKS
    mulai = None
    for i in range(1, len(beda) + 1):
        diam = i < len(beda) and beda[i] < BEKU_DIFF
        if diam and mulai is None:
            mulai = i - 1
        elif not diam and mulai is not None:
            lama = waktu[i - 1] - waktu[mulai]
            if lama > SEPI_MAKS:
                temuan.append(f"BESAR: gambar beku {waktu[mulai]:.2f}-{waktu[i - 1]:.2f} dtk ({lama:.2f} dtk)")
                for k in range(mulai, i):
                    tanda.setdefault(k, "BEKU")
            mulai = None
    # loncatan mendadak (benda muncul/hilang, kedip) yang bukan potongan adegan
    rata = np.median(beda[1:]) if len(beda) > 2 else 0
    for i in range(1, len(beda)):
        if beda[i] > max(25, rata * 8):
            tanda.setdefault(i, "LONCAT")
    # tandai kata yang sedang diucap supaya gambar bisa dicocokkan dengan narasi
    if kata:
        for i, t in enumerate(waktu):
            k = next((k for k in kata if k["mulai"] <= t < max(k["selesai"], k["mulai"] + 0.14)), None)
            if k and i not in tanda:
                tanda[i] = k["kata"]
    lembar = lembar_kontak(waktu, bingkai, keluar, judul=f"{berkas.name} {fps:g}/dtk", tanda=tanda)
    return {
        "fps_lihat": fps,
        "jumlah_bingkai": len(bingkai),
        "lembar": [str(p) for p in lembar],
        "luma_rata": round(float(luma.mean()), 1),
        "temuan": temuan,
        "loncat_di_detik": [round(waktu[i], 2) for i, v in tanda.items() if v == "LONCAT"],
    }


# ---------------------------------------------------------------- dengar
def baca_audio(berkas: Path, hz: int = 16000) -> np.ndarray:
    import subprocess

    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(berkas), "-vn", "-ac", "1", "-ar", str(hz), "-f", "f32le", "-"],
        capture_output=True,
    )
    return np.frombuffer(r.stdout, dtype=np.float32)


def keras_ebur128(berkas: Path) -> dict:
    r = jalan(["ffmpeg", "-hide_banner", "-nostats", "-i", str(berkas), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"])
    teks = r.stderr
    def ambil(pola):
        m = re.findall(pola, teks)
        return float(m[-1]) if m else None
    return {
        "lufs_terpadu": ambil(r"I:\s+(-?[\d.]+|-inf) LUFS"),
        "lra": ambil(r"LRA:\s+(-?[\d.]+) LU"),
        "puncak_dbtp": ambil(r"Peak:\s+(-?[\d.]+|-inf) dBFS"),
    }


def gambar_keras(rms_db: np.ndarray, langkah: float, keluar: Path, kata=None) -> None:
    w, h = 1600, 360
    img = Image.new("RGB", (w, h), (18, 18, 22))
    d = ImageDraw.Draw(img)
    n = len(rms_db)
    if n == 0:
        return
    y = lambda v: int(h - 20 - (max(v, -60) + 60) / 60 * (h - 40))  # noqa: E731
    for patok, warna in [(-10, (90, 200, 90)), (-20, (90, 90, 160)), (-40, (70, 70, 70))]:
        d.line([(0, y(patok)), (w, y(patok))], fill=warna)
        d.text((4, y(patok) - 12), f"{patok} dB", fill=warna)
    if kata:
        total = n * langkah
        for k in kata:
            x = int(k["mulai"] / total * w)
            d.line([(x, h - 18), (x, h - 4)], fill=(255, 160, 60))
    pts = [(int(i / n * w), y(v)) for i, v in enumerate(rms_db)]
    d.line(pts, fill=(240, 240, 240), width=2)
    img.save(keluar)


def bagian_sepi(rms_db: np.ndarray, langkah: float, ambang: float = -45) -> list[tuple[float, float]]:
    hasil, mulai = [], None
    for i, v in enumerate(list(rms_db) + [0]):
        if v < ambang and mulai is None:
            mulai = i
        elif v >= ambang and mulai is not None:
            if (i - mulai) * langkah > SEPI_MAKS:
                hasil.append((round(mulai * langkah, 2), round(i * langkah, 2)))
            mulai = None
    return hasil


def awal_bunyi(berkas: Path, hz: int = 16000) -> list[float]:
    """Detik-detik bunyi mulai (onset), dipakai sinkron.py untuk mencocokkan subtitle dengan suara."""
    x = baca_audio(berkas, hz)
    if x.size == 0:
        return []
    win = int(0.01 * hz)
    n = x.size // win
    e = np.sqrt((x[: n * win].reshape(n, win) ** 2).mean(axis=1) + 1e-12)
    edb = 20 * np.log10(e)
    hasil = []
    lantai = np.percentile(edb, 20)
    for i in range(3, n):
        naik = edb[i] - edb[i - 3 : i].mean()
        if naik > 9 and edb[i] > lantai + 12 and (not hasil or i * 0.01 - hasil[-1] > 0.08):
            hasil.append(round(i * 0.01, 3))
    return hasil


def dengar(berkas: Path, kata=None) -> dict:
    keluar = folder_keluar(berkas)
    keluar.mkdir(parents=True, exist_ok=True)
    info = info_video(berkas)
    if "audio_codec" not in info:
        return {"ada_suara": False, "temuan": ["BESAR: berkas tidak punya jalur suara"]}
    jalan(["ffmpeg", "-v", "error", "-y", "-i", str(berkas), "-filter_complex",
           "showwavespic=s=1600x300:colors=white", "-frames:v", "1", str(keluar / "gelombang.png")])
    jalan(["ffmpeg", "-v", "error", "-y", "-i", str(berkas), "-lavfi",
           "showspectrumpic=s=1600x500:legend=1:scale=log", str(keluar / "spektrum.png")])
    x = baca_audio(berkas)
    langkah = 0.1
    win = int(16000 * langkah)
    n = max(1, x.size // win)
    rms = np.sqrt((x[: n * win].reshape(n, win) ** 2).mean(axis=1) + 1e-12)
    rms_db = 20 * np.log10(rms)
    gambar_keras(rms_db, langkah, keluar / "keras.png", kata)
    k = keras_ebur128(berkas)
    temuan = []
    if k["lufs_terpadu"] is not None and not (LUFS_RENTANG[0] <= k["lufs_terpadu"] <= LUFS_RENTANG[1]):
        temuan.append(f"keras akhir {k['lufs_terpadu']} LUFS, patokan -11..-10 LUFS")
    if k["puncak_dbtp"] is not None and k["puncak_dbtp"] > PUNCAK_MAKS:
        temuan.append(f"BESAR: puncak {k['puncak_dbtp']} dBTP, patokan paling tinggi -1 dBTP")
    sepi = bagian_sepi(rms_db, langkah)
    for a, b in sepi:
        temuan.append(f"bagian sepi {a}-{b} dtk ({b - a:.2f} dtk > 1,63)")
    if info.get("audio_codec") != "aac" or (info.get("audio_kbps") or 0) < 300:
        temuan.append(f"suara {info.get('audio_codec')} {info.get('audio_kbps')} kbps, patokan AAC 320k")
    return {
        "ada_suara": True,
        **k,
        "bagian_sepi": sepi,
        "awal_bunyi": awal_bunyi(berkas),
        "gambar": [str(keluar / g) for g in ("gelombang.png", "spektrum.png", "keras.png")],
        "temuan": temuan,
    }


def spesifikasi(info: dict) -> list[str]:
    t = []
    if (info.get("lebar"), info.get("tinggi")) != (1080, 1920):
        t.append(f"BESAR: ukuran {info.get('lebar')}x{info.get('tinggi')}, patokan 1080x1920")
    if info.get("fps") and abs(info["fps"] - 30) > 0.01:
        t.append(f"BESAR: {info['fps']:.2f} fps, patokan 30")
    return t


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("perintah", choices=["lihat", "dengar", "semua"])
    ap.add_argument("berkas", type=Path)
    ap.add_argument("--fps", type=float, default=10)
    ap.add_argument("--dari", type=float)
    ap.add_argument("--sampai", type=float)
    ap.add_argument("--kata", type=Path, help="kata.json dari whisper_kata.py, untuk menandai kata di lembar")
    a = ap.parse_args()
    cek_ffmpeg()
    kata = baca_kata(a.kata) if a.kata else None
    info = info_video(a.berkas)
    data = {"berkas": str(a.berkas), "sidik_sha256": sidik(a.berkas), "info": info, "temuan": spesifikasi(info)}
    if a.perintah in ("lihat", "semua"):
        data["lihat"] = lihat(a.berkas, a.fps, a.dari, a.sampai, kata)
        data["temuan"] += data["lihat"]["temuan"]
    if a.perintah in ("dengar", "semua"):
        data["dengar"] = dengar(a.berkas, kata)
        data["temuan"] += data["dengar"]["temuan"]
    besar = [t for t in data["temuan"] if t.startswith("BESAR")]
    data["bersih"] = not besar
    md = [f"# Lihat-dengar: {a.berkas.name}", "",
          f"- Ukuran {info.get('lebar')}x{info.get('tinggi')}, {info.get('fps', 0):.2f} fps, {info['durasi']:.2f} dtk",
          f"- Suara: {info.get('audio_codec', 'tidak ada')} {info.get('audio_kbps', '')} kbps"]
    if "dengar" in data and data["dengar"].get("ada_suara"):
        dd = data["dengar"]
        md.append(f"- Keras terpadu {dd['lufs_terpadu']} LUFS, puncak {dd['puncak_dbtp']} dBTP, LRA {dd['lra']}")
        md.append(f"- Gambar suara: {', '.join(Path(g).name for g in dd['gambar'])}")
    if "lihat" in data:
        md.append(f"- {data['lihat']['jumlah_bingkai']} bingkai pada {a.fps:g}/dtk di {len(data['lihat']['lembar'])} lembar kontak")
    md += ["", "## Temuan", ""] + ([f"- {t}" for t in data["temuan"]] or ["- Tidak ada temuan dari alat."])
    md += ["", "Bersih menurut alat: " + ("YA" if data["bersih"] else "TIDAK"),
           "Enak atau tidaknya tetap penilaian Bagus (aturan 17)."]
    keluar = folder_keluar(a.berkas)
    tulis_laporan(keluar, "laporan", data, "\n".join(md) + "\n")
    print("\n".join(md))
    print(f"\nHasil: {keluar}")


if __name__ == "__main__":
    main()
