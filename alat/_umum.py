"""Fungsi bersama alat bagus-animation: ffmpeg, bingkai, lembar kontak, laporan."""
from __future__ import annotations

import hashlib
import json
import math
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parent.parent


def cek_ffmpeg() -> None:
    for alat in ("ffmpeg", "ffprobe"):
        if not shutil.which(alat):
            sys.exit(f"{alat} belum terpasang. Jalankan alat/pasang_skill.sh dulu.")


def jalan(cmd: list[str], **kw) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def info_video(berkas: Path) -> dict:
    r = jalan(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(berkas)])
    if r.returncode != 0:
        sys.exit(f"Tidak bisa membaca {berkas}: {r.stderr.strip()}")
    d = json.loads(r.stdout)
    v = next((s for s in d["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in d["streams"] if s["codec_type"] == "audio"), None)
    hasil = {"durasi": float(d["format"].get("duration", 0))}
    if v:
        num, den = v.get("r_frame_rate", "0/1").split("/")
        hasil.update(lebar=v["width"], tinggi=v["height"], fps=float(num) / float(den or 1), video_codec=v["codec_name"])
    if a:
        hasil.update(audio_codec=a["codec_name"], audio_kbps=round(int(a.get("bit_rate", 0) or 0) / 1000), audio_hz=int(a.get("sample_rate", 0)))
    return hasil


def sidik(berkas: Path) -> str:
    h = hashlib.sha256()
    with open(berkas, "rb") as f:
        for blok in iter(lambda: f.read(1 << 20), b""):
            h.update(blok)
    return h.hexdigest()


def ambil_bingkai(berkas: Path, fps: float, lebar: int = 270, dari: float | None = None, sampai: float | None = None):
    """Kembalikan (daftar waktu, array bingkai uint8 [n,h,w,3])."""
    info = info_video(berkas)
    tinggi = int(round(info["tinggi"] * lebar / info["lebar"] / 2) * 2)
    cmd = ["ffmpeg", "-v", "error"]
    if dari is not None:
        cmd += ["-ss", str(dari)]
    cmd += ["-i", str(berkas)]
    if sampai is not None:
        cmd += ["-t", str(sampai - (dari or 0))]
    cmd += ["-vf", f"fps={fps},scale={lebar}:{tinggi}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode != 0:
        sys.exit(r.stderr.decode(errors="ignore"))
    data = np.frombuffer(r.stdout, dtype=np.uint8)
    n = data.size // (lebar * tinggi * 3)
    bingkai = data[: n * lebar * tinggi * 3].reshape(n, tinggi, lebar, 3)
    awal = dari or 0.0
    waktu = [awal + i / fps for i in range(n)]
    return waktu, bingkai


def _font(ukuran: int):
    for p in [
        REPO / "remotion3d/public/font/lilita-one-latin-400-normal.woff2",
        Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
    ]:
        try:
            return ImageFont.truetype(str(p), ukuran)
        except Exception:
            continue
    return ImageFont.load_default()


def lembar_kontak(waktu, bingkai, keluar: Path, kolom: int = 5, baris: int = 4, judul: str = "", tanda=None) -> list[Path]:
    """Susun bingkai jadi lembar kontak berlabel waktu. tanda: dict indeks->teks merah."""
    keluar.mkdir(parents=True, exist_ok=True)
    tanda = tanda or {}
    n, h, w, _ = bingkai.shape
    per = kolom * baris
    font = _font(18)
    hasil = []
    for s in range(0, n, per):
        lembar = Image.new("RGB", (kolom * w, baris * (h + 26) + 30), (20, 20, 24))
        d = ImageDraw.Draw(lembar)
        d.text((8, 6), f"{judul}  {waktu[s]:.2f}-{waktu[min(s + per, n) - 1]:.2f} dtk", fill=(255, 255, 255), font=font)
        for k in range(per):
            i = s + k
            if i >= n:
                break
            x = (k % kolom) * w
            y = 30 + (k // kolom) * (h + 26)
            lembar.paste(Image.fromarray(bingkai[i]), (x, y))
            warna = (255, 80, 80) if i in tanda else (230, 230, 230)
            teks = f"{waktu[i]:.2f}s" + (f" {tanda[i]}" if i in tanda else "")
            d.text((x + 4, y + h + 3), teks, fill=warna, font=font)
        p = keluar / f"lembar_{s // per:03d}.jpg"
        lembar.save(p, quality=85)
        hasil.append(p)
    return hasil


def tulis_laporan(keluar: Path, nama: str, data: dict, md: str) -> None:
    keluar.mkdir(parents=True, exist_ok=True)
    (keluar / f"{nama}.json").write_text(json.dumps(data, indent=2, ensure_ascii=False))
    (keluar / f"{nama}.md").write_text(md)


def baca_kata(berkas: Path) -> list[dict]:
    d = json.loads(Path(berkas).read_text())
    return d["kata"] if isinstance(d, dict) else d


def db(x: float) -> float:
    return 20 * math.log10(max(x, 1e-9))
