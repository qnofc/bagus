#!/usr/bin/env python3
"""mata_telinga.py: kontrak skill "mata & telinga" bagus-animation. Deterministik, gagal keras.

Pakai:
  .venv/bin/python alat/mata_telinga.py VIDEO_ATAU_AUDIO [--keluar FOLDER] [--patokan episode|referensi]
        [--fps-burst 10] [--jendela 0.6] [--model small] [--naskah naskah.txt] [--tanpa-audio] [--durasi 120]

Kontrak (dari Bagus, 31 Des 2026):
 1. Input wajib file lokal yang valid. Tidak ada / kosong / tidak bisa didekode -> keluar non-zero.
 2. Visual: deteksi pergantian adegan (ffmpeg scene) + burst bingkai rapat (default 10/dtk) HANYA di
    segmen kunci (pergantian adegan dan puncak gerak), lalu lembar kontak (grid).
 3. Gerak objektif: OpenCV optical flow (Farneback) + beda bingkai -> motion.json
    (tempo, puncak gerak, lama tahan/hold, perkiraan geser/pan dan zoom).
 4. Suara: ffprobe + ffmpeg (EBU R128) + Whisper -> audio_metrics.json (LUFS, RMS, puncak, transien SFX)
    dan transcript.json (waktu per kata).
 5. Artefak wajib per run: frames/, contact_sheets/, motion.json, audio_metrics.json, transcript.json,
    audit_report.md (+ run.json). Status "pas/belum" hanya dari angka di artefak itu.

Kode keluar:
  0 semua artefak wajib jadi        2 input tidak ada / kosong / bukan media
  3 video gagal didekode             4 suara tidak ada atau gagal didekode (kecuali --tanpa-audio)
  5 transcript gagal (Whisper/model) 6 artefak lain gagal dibuat
Kalau satu langkah gagal, langkah lain tetap dijalankan dan audit_report.md menulis kegagalannya.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import time
import traceback
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _umum import lembar_kontak, sidik  # noqa: E402

KELUAR_INPUT, KELUAR_VIDEO, KELUAR_AUDIO, KELUAR_TRANSKRIP, KELUAR_LAIN = 2, 3, 4, 5, 6
FPS_ANALISIS = 10
LEBAR_ANALISIS = 240
HOLD_AMBANG = 0.5  # % lebar layar per detik; di bawah ini dianggap tahan/diam
HOLD_MIN = 0.5  # detik
SEPI_MAKS = 1.63


def sh(cmd: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True)


def gagal(kode: int, pesan: str):
    print(f"GAGAL ({kode}): {pesan}", file=sys.stderr)
    sys.exit(kode)


# ------------------------------------------------------------------ 1. input
def periksa_input(berkas: Path) -> dict:
    if not berkas.exists():
        gagal(KELUAR_INPUT, f"berkas tidak ada: {berkas}")
    if not berkas.is_file() or berkas.stat().st_size == 0:
        gagal(KELUAR_INPUT, f"berkas kosong atau bukan berkas: {berkas}")
    r = sh(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(berkas)])
    if r.returncode != 0:
        gagal(KELUAR_INPUT, f"ffprobe tidak bisa membaca berkas: {r.stderr.strip()[:300]}")
    d = json.loads(r.stdout)
    v = next((s for s in d.get("streams", []) if s["codec_type"] == "video" and s.get("disposition", {}).get("attached_pic", 0) == 0), None)
    a = next((s for s in d.get("streams", []) if s["codec_type"] == "audio"), None)
    if not v and not a:
        gagal(KELUAR_INPUT, "berkas tidak punya jalur video maupun suara")
    info = {"berkas": str(berkas.resolve()), "ukuran_byte": berkas.stat().st_size, "sha256": sidik(berkas),
            "durasi": float(d["format"].get("duration", 0) or 0), "ada_video": bool(v), "ada_audio": bool(a)}
    if v:
        n, dd = v.get("r_frame_rate", "0/1").split("/")
        info.update(lebar=v["width"], tinggi=v["height"], fps=round(float(n) / float(dd or 1), 3), codec_video=v["codec_name"])
    if a:
        info.update(codec_audio=a["codec_name"], audio_hz=int(a.get("sample_rate", 0) or 0), audio_kanal=a.get("channels"),
                    audio_kbps=round(int(a.get("bit_rate", 0) or 0) / 1000))
    info["ffprobe_baris"] = (
        f"durasi={info['durasi']:.3f}s"
        + (f" {info['lebar']}x{info['tinggi']} {info['fps']}fps {info['codec_video']}" if v else " tanpa-video")
        + (f" audio={info['codec_audio']} {info['audio_hz']}Hz" if a else " audio=TIDAK-ADA")
    )
    return info


def dekode_penuh(berkas: Path, jalur: str) -> str | None:
    """Dekode seluruh berkas (v atau a). Kembalikan pesan galat atau None kalau bersih."""
    peta = ["-map", "0:v:0"] if jalur == "v" else ["-map", "0:a:0"]
    r = sh(["ffmpeg", "-v", "error", "-xerror", "-i", str(berkas), *peta, "-f", "null", "-"])
    if r.returncode != 0 or r.stderr.strip():
        return (r.stderr.strip() or f"ffmpeg keluar {r.returncode}")[:500]
    return None


# ------------------------------------------------------------------ 2-3. visual & gerak
def baca_abu(berkas: Path, fps: float, lebar: int, info: dict) -> np.ndarray:
    tinggi = int(round(info["tinggi"] * lebar / info["lebar"] / 2) * 2)
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(berkas), "-vf", f"fps={fps},scale={lebar}:{tinggi}",
                        "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True)
    if r.returncode != 0:
        raise RuntimeError(r.stderr.decode(errors="ignore")[:300])
    data = np.frombuffer(r.stdout, dtype=np.uint8)
    n = data.size // (lebar * tinggi)
    return data[: n * lebar * tinggi].reshape(n, tinggi, lebar)


def pergantian_adegan(berkas: Path, ambang: float = 0.3) -> list[dict]:
    r = sh(["ffmpeg", "-v", "info", "-i", str(berkas), "-map", "0:v:0", "-vf",
            f"select='gt(scene,{ambang})',metadata=print:file=-", "-an", "-f", "null", "-"])
    hasil = []
    for m in re.finditer(r"pts_time:([\d.]+)\s*\n\s*lavfi\.scene_score=([\d.]+)", r.stdout):
        hasil.append({"detik": round(float(m.group(1)), 3), "skor": round(float(m.group(2)), 3)})
    return hasil


def runs(mask: np.ndarray, dt: float, minimal: float) -> list[tuple[float, float]]:
    out, mulai = [], None
    for i, m in enumerate(list(mask) + [False]):
        if m and mulai is None:
            mulai = i
        elif not m and mulai is not None:
            if (i - mulai) * dt >= minimal:
                out.append((round(mulai * dt, 2), round(i * dt, 2)))
            mulai = None
    return out


def analisis_gerak(berkas: Path, info: dict) -> dict:
    import cv2

    g = baca_abu(berkas, FPS_ANALISIS, LEBAR_ANALISIS, info)
    if len(g) < 2:
        raise RuntimeError("kurang dari 2 bingkai terbaca")
    h, w = g.shape[1:]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cx, cy = (w - 1) / 2, (h - 1) / 2
    rx, ry = xx - cx, yy - cy
    r2 = float((rx ** 2 + ry ** 2).sum())
    mag, pan_x, pan_y, zoom, beda = [], [], [], [], []
    for i in range(1, len(g)):
        f = cv2.calcOpticalFlowFarneback(g[i - 1], g[i], None, 0.5, 3, 15, 3, 5, 1.2, 0)
        u, v = f[..., 0], f[..., 1]
        mag.append(float(np.hypot(u, v).mean()))
        pan_x.append(float(np.median(u)))
        pan_y.append(float(np.median(v)))
        zoom.append(float(((rx * u) + (ry * v)).sum() / r2))  # >0 membesar (zoom in / dorong masuk)
        beda.append(float(np.abs(g[i].astype(np.int16) - g[i - 1]).mean()))
    dt = 1 / FPS_ANALISIS
    ke_persen = lambda px: px * FPS_ANALISIS / w * 100  # px/bingkai -> % lebar per detik  # noqa: E731
    gerak = np.array([ke_persen(m) for m in mag])
    panx = np.array([ke_persen(p) for p in pan_x])
    pany = np.array([ke_persen(p) for p in pan_y])
    zoom_dtk = np.array(zoom) * FPS_ANALISIS * 100  # % skala per detik
    # puncak gerak: maksimum lokal > max(p90, 2x median), jarak >= 0,5 dtk
    ambang = max(float(np.percentile(gerak, 90)), 2 * float(np.median(gerak)), 1.0)
    puncak = []
    for i in range(1, len(gerak) - 1):
        if gerak[i] >= ambang and gerak[i] >= gerak[i - 1] and gerak[i] >= gerak[i + 1]:
            t = round((i + 1) * dt, 2)
            if not puncak or t - puncak[-1]["detik"] >= 0.5:
                puncak.append({"detik": t, "gerak_persen_lebar_per_dtk": round(float(gerak[i]), 2)})
            elif gerak[i] > puncak[-1]["gerak_persen_lebar_per_dtk"]:
                puncak[-1] = {"detik": t, "gerak_persen_lebar_per_dtk": round(float(gerak[i]), 2)}
    tahan = runs(gerak < HOLD_AMBANG, dt, HOLD_MIN)
    lama_tahan = [round(b - a, 2) for a, b in tahan]
    adegan = pergantian_adegan(berkas)
    batas = [0.0] + [a["detik"] for a in adegan] + [info["durasi"]]
    lama_shot = [round(b - a, 2) for a, b in zip(batas, batas[1:]) if b - a > 0.05]
    per_detik = [round(float(gerak[int(s * FPS_ANALISIS):int((s + 1) * FPS_ANALISIS)].mean()), 2)
                 for s in range(int(len(gerak) * dt))]
    return {
        "metode": f"OpenCV {cv2.__version__} Farneback optical flow + beda bingkai, {FPS_ANALISIS} bingkai/dtk, lebar {w}px; adegan: ffmpeg scene>0.3",
        "satuan": "gerak & pan = % lebar layar per detik; zoom = % skala per detik (+ masuk, - keluar)",
        "tempo": {
            "pergantian_adegan": adegan,
            "jumlah_potongan": len(lama_shot),
            "potongan_per_menit": round(len(lama_shot) / max(info["durasi"], 1e-6) * 60, 2),
            "lama_shot_rata": round(float(np.mean(lama_shot)), 2) if lama_shot else None,
            "lama_shot_median": round(float(np.median(lama_shot)), 2) if lama_shot else None,
        },
        "gerak": {
            "median": round(float(np.median(gerak)), 3),
            "p90": round(float(np.percentile(gerak, 90)), 3),
            "maks": round(float(gerak.max()), 3),
            "porsi_waktu_diam": round(float((gerak < HOLD_AMBANG).mean()), 3),
            "per_detik": per_detik,
        },
        "puncak_gerak": puncak,
        "tahan": {
            "ambang_persen_lebar_per_dtk": HOLD_AMBANG,
            "segmen": [{"dari": a, "sampai": b, "lama": round(b - a, 2)} for a, b in tahan],
            "jumlah": len(tahan),
            "lama_median": round(float(np.median(lama_tahan)), 2) if lama_tahan else 0,
            "lama_maks": max(lama_tahan) if lama_tahan else 0,
            "lebih_dari_1_63": sum(x > SEPI_MAKS for x in lama_tahan),
        },
        "pan_zoom": {
            "pan_x_median": round(float(np.median(panx)), 3),
            "pan_y_median": round(float(np.median(pany)), 3),
            "pan_maks": round(float(np.hypot(panx, pany).max()), 3),
            "zoom_median": round(float(np.median(zoom_dtk)), 3),
            "zoom_maks_masuk": round(float(zoom_dtk.max()), 3),
            "zoom_maks_keluar": round(float(zoom_dtk.min()), 3),
            "detik_zoom_masuk_kuat": [round((i + 1) * dt, 2) for i in np.where(zoom_dtk > 5)[0][:50]],
        },
        "beda_bingkai_median": round(float(np.median(beda)), 3),
    }


def segmen_kunci(motion: dict, durasi: float, jendela: float, maks: int) -> list[tuple[float, float, str]]:
    titik = [(a["detik"], "adegan") for a in motion["tempo"]["pergantian_adegan"]]
    puncak = sorted(motion["puncak_gerak"], key=lambda p: -p["gerak_persen_lebar_per_dtk"])[:maks]
    titik += [(p["detik"], "puncak") for p in puncak]
    titik.sort()
    seg: list[list] = []
    for t, jenis in titik:
        a, b = max(0.0, t - jendela), min(durasi, t + jendela)
        if seg and a <= seg[-1][1]:
            seg[-1][1] = max(seg[-1][1], b)
            if jenis not in seg[-1][2]:
                seg[-1][2] += "+" + jenis
        else:
            seg.append([a, b, jenis])
    if not seg:  # tanpa titik kunci: ambil awal, tengah, akhir
        seg = [[0, min(durasi, 2 * jendela), "awal"], [durasi / 2 - jendela, durasi / 2 + jendela, "tengah"],
               [max(0, durasi - 2 * jendela), durasi, "akhir"]]
    return [(round(a, 2), round(b, 2), j) for a, b, j in seg[: maks * 2]]


def burst(berkas: Path, info: dict, segmen, fps: float, keluar: Path) -> dict:
    from PIL import Image

    fr = keluar / "frames"
    cs = keluar / "contact_sheets"
    fr.mkdir(parents=True, exist_ok=True)
    cs.mkdir(parents=True, exist_ok=True)
    lebar = 270
    tinggi = int(round(info["tinggi"] * lebar / info["lebar"] / 2) * 2)
    total = 0
    lembar = []
    for k, (a, b, jenis) in enumerate(segmen):
        r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{a}", "-i", str(berkas), "-t", f"{b - a}", "-vf",
                            f"fps={fps},scale={lebar}:{tinggi}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True)
        if r.returncode != 0:
            raise RuntimeError(r.stderr.decode(errors="ignore")[:300])
        d = np.frombuffer(r.stdout, dtype=np.uint8)
        n = d.size // (lebar * tinggi * 3)
        bb = d[: n * lebar * tinggi * 3].reshape(n, tinggi, lebar, 3)
        waktu = [round(a + i / fps, 3) for i in range(n)]
        for t, x in zip(waktu, bb):
            Image.fromarray(x).save(fr / f"t_{t:08.3f}.jpg", quality=85)
        total += n
        sub = cs / f"_seg{k:02d}"
        hasil = lembar_kontak(waktu, bb, sub, kolom=6, baris=4, judul=f"segmen {k} {jenis} {a:.2f}-{b:.2f}s {fps:g}/dtk")
        for j, p in enumerate(hasil):
            tujuan = cs / f"segmen_{k:02d}_{j}.jpg"
            p.rename(tujuan)
            lembar.append(str(tujuan))
        sub.rmdir()
    # satu lembar ikhtisar jarang (1 bingkai / 2 dtk) supaya konteks utuh tetap terlihat
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(berkas), "-vf", f"fps=0.5,scale=180:{int(round(info['tinggi'] * 180 / info['lebar'] / 2) * 2)}",
                        "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True)
    th = int(round(info["tinggi"] * 180 / info["lebar"] / 2) * 2)
    d = np.frombuffer(r.stdout, dtype=np.uint8)
    n = d.size // (180 * th * 3)
    if n:
        ik = lembar_kontak([i * 2.0 for i in range(n)], d[: n * 180 * th * 3].reshape(n, th, 180, 3), cs / "_ik",
                           kolom=10, baris=4, judul="ikhtisar 1 bingkai/2 dtk")
        for j, p in enumerate(ik):
            tujuan = cs / f"ikhtisar_{j}.jpg"
            p.rename(tujuan)
            lembar.append(str(tujuan))
        (cs / "_ik").rmdir()
    return {"bingkai": total, "lembar": lembar}


# ------------------------------------------------------------------ 4. suara
def analisis_suara(berkas: Path, keluar: Path) -> dict:
    hz = 48000
    r = subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", str(berkas), "-map", "0:a:0", "-ac", "1", "-ar", str(hz),
                        "-f", "f32le", "-"], capture_output=True)
    if r.returncode != 0 or not r.stdout:
        raise RuntimeError("suara gagal didekode: " + r.stderr.decode(errors="ignore")[:300])
    x = np.frombuffer(r.stdout, dtype=np.float32)
    e = sh(["ffmpeg", "-hide_banner", "-nostats", "-i", str(berkas), "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    def ambil(p):
        m = re.findall(p, e)
        return float(m[-1]) if m and m[-1] != "-inf" else None
    win = int(0.1 * hz)
    n = x.size // win
    rms = np.sqrt((x[: n * win].reshape(n, win) ** 2).mean(axis=1) + 1e-12)
    rms_db = 20 * np.log10(rms)
    # transien (calon SFX/awal kata): kenaikan energi 10 ms
    w2 = int(0.01 * hz)
    m2 = x.size // w2
    en = 20 * np.log10(np.sqrt((x[: m2 * w2].reshape(m2, w2) ** 2).mean(axis=1) + 1e-12))
    lantai = float(np.percentile(en, 20))
    trans = []
    for i in range(4, m2):
        naik = en[i] - en[i - 4:i].mean()
        if naik > 10 and en[i] > lantai + 15 and (not trans or i * 0.01 - trans[-1]["detik"] > 0.08):
            trans.append({"detik": round(i * 0.01, 2), "naik_db": round(float(naik), 1), "level_db": round(float(en[i]), 1)})
    sepi = runs(rms_db < -45, 0.1, SEPI_MAKS)
    sh(["ffmpeg", "-v", "error", "-y", "-i", str(berkas), "-filter_complex", "showwavespic=s=1600x300:colors=white",
        "-frames:v", "1", str(keluar / "gelombang.png")])
    sh(["ffmpeg", "-v", "error", "-y", "-i", str(berkas), "-lavfi", "showspectrumpic=s=1600x500:legend=1:scale=log",
        str(keluar / "spektrum.png")])
    return {
        "metode": "ffmpeg ebur128 (peak=true) + RMS 100 ms + transien dari kenaikan energi 10 ms",
        "lufs_terpadu": ambil(r"I:\s+(-?[\d.]+|-inf) LUFS"),
        "lra_lu": ambil(r"LRA:\s+(-?[\d.]+) LU"),
        "puncak_benar_dbtp": ambil(r"Peak:\s+(-?[\d.]+|-inf) dBFS"),
        "rms_dbfs": round(float(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)), 2),
        "puncak_sampel_dbfs": round(float(20 * np.log10(np.abs(x).max() + 1e-12)), 2),
        "rms_100ms_db": [round(float(v), 1) for v in rms_db],
        "transien": trans,
        "jumlah_transien": len(trans),
        "sepi_lebih_1_63": [{"dari": a, "sampai": b} for a, b in sepi],
        "gambar": ["gelombang.png", "spektrum.png"],
    }


# ------------------------------------------------------------------ 5. laporan
def nilai(info: dict, motion: dict | None, audio: dict | None, transkrip_ok: bool, patokan: str, durasi: float, bisu: bool = False) -> list[tuple[str, bool, str]]:
    cek = []
    if patokan != "episode":
        return cek
    if info.get("ada_video"):
        cek.append(("ukuran 1080x1920", (info["lebar"], info["tinggi"]) == (1080, 1920), f"{info['lebar']}x{info['tinggi']}"))
        cek.append(("30 fps", abs(info["fps"] - 30) < 0.01, f"{info['fps']}"))
    cek.append((f"durasi ~{durasi:g} dtk", abs(info["durasi"] - durasi) <= 5, f"{info['durasi']:.2f}"))
    if motion:
        cek.append(("tidak ada tahan/diam > 1,63 dtk", motion["tahan"]["lebih_dari_1_63"] == 0,
                    f"{motion['tahan']['lebih_dari_1_63']} segmen, terlama {motion['tahan']['lama_maks']} dtk"))
    if audio:
        l, p = audio["lufs_terpadu"], audio["puncak_benar_dbtp"]
        cek.append(("keras -11..-10 LUFS", l is not None and -11 <= l <= -10, f"{l}"))
        cek.append(("puncak <= -1 dBTP", p is not None and p <= -1, f"{p}"))
        cek.append(("suara tidak sepi > 1,63 dtk", not audio["sepi_lebih_1_63"], f"{len(audio['sepi_lebih_1_63'])} segmen"))
    if not bisu:
        cek.append(("transcript per kata ada", transkrip_ok, "ada" if transkrip_ok else "tidak ada"))
    return cek


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("berkas", type=Path)
    ap.add_argument("--keluar", type=Path)
    ap.add_argument("--patokan", choices=["episode", "referensi"], default="episode")
    ap.add_argument("--fps-burst", type=float, default=10)
    ap.add_argument("--jendela", type=float, default=0.6)
    ap.add_argument("--maks-segmen", type=int, default=8)
    ap.add_argument("--model", default="small")
    ap.add_argument("--naskah", type=Path)
    ap.add_argument("--tanpa-audio", action="store_true", help="video sengaja tanpa suara (dicatat di laporan)")
    ap.add_argument("--durasi", type=float, default=120)
    a = ap.parse_args()
    mulai = time.time()
    info = periksa_input(a.berkas)
    keluar = a.keluar or (a.berkas.parent / "audit" / f"{a.berkas.stem}_{time.strftime('%Y%m%d_%H%M%S')}")
    keluar.mkdir(parents=True, exist_ok=True)
    langkah: dict[str, dict] = {}
    kode = 0

    def catat(nama, ok, pesan="", kode_gagal=KELUAR_LAIN):
        nonlocal kode
        langkah[nama] = {"ok": ok, "pesan": pesan}
        if not ok and (kode == 0 or kode_gagal < kode):
            kode = kode_gagal

    # dekode penuh
    motion = audio = None
    transkrip_ok = False
    if info["ada_video"]:
        err = dekode_penuh(a.berkas, "v")
        catat("dekode_video", err is None, err or "seluruh jalur video terdekode tanpa galat", KELUAR_VIDEO)
    if info["ada_audio"]:
        err = dekode_penuh(a.berkas, "a")
        catat("dekode_audio", err is None, err or "seluruh jalur suara terdekode tanpa galat", KELUAR_AUDIO)
    elif not a.tanpa_audio:
        catat("dekode_audio", False, "berkas tidak punya jalur suara (pakai --tanpa-audio kalau memang sengaja bisu)", KELUAR_AUDIO)
    else:
        langkah["dekode_audio"] = {"ok": True, "pesan": "dilewati: --tanpa-audio (video sengaja bisu)"}

    # gerak + burst
    if info["ada_video"] and langkah.get("dekode_video", {}).get("ok"):
        try:
            motion = analisis_gerak(a.berkas, info)
            seg = segmen_kunci(motion, info["durasi"], a.jendela, a.maks_segmen)
            motion["segmen_kunci"] = [{"dari": x, "sampai": y, "alasan": j} for x, y, j in seg]
            (keluar / "motion.json").write_text(json.dumps(motion, indent=1, ensure_ascii=False))
            catat("motion.json", True, f"{len(motion['puncak_gerak'])} puncak, {motion['tahan']['jumlah']} tahan, {motion['tempo']['jumlah_potongan']} potongan")
            b = burst(a.berkas, info, seg, a.fps_burst, keluar)
            catat("frames+contact_sheets", b["bingkai"] > 0, f"{b['bingkai']} bingkai di {len(seg)} segmen kunci, {len(b['lembar'])} lembar")
        except Exception as ex:  # noqa: BLE001
            catat("motion.json", False, f"{ex}\n{traceback.format_exc(limit=2)}")
    elif info["ada_video"]:
        catat("motion.json", False, "dilewati karena video gagal didekode", KELUAR_VIDEO)

    # suara
    if info["ada_audio"] and langkah.get("dekode_audio", {}).get("ok"):
        try:
            audio = analisis_suara(a.berkas, keluar)
            (keluar / "audio_metrics.json").write_text(json.dumps(audio, indent=1))
            catat("audio_metrics.json", True, f"{audio['lufs_terpadu']} LUFS, puncak {audio['puncak_benar_dbtp']} dBTP, {audio['jumlah_transien']} transien")
        except Exception as ex:  # noqa: BLE001
            catat("audio_metrics.json", False, str(ex), KELUAR_AUDIO)
        # transcript
        try:
            from whisper_kata import sejajarkan, tandai, transkrip

            wav = keluar / "_suara16k.wav"
            sh(["ffmpeg", "-v", "error", "-y", "-i", str(a.berkas), "-map", "0:a:0", "-ac", "1", "-ar", "16000", str(wav)])
            kata = transkrip(wav, a.model)
            if a.naskah:
                kata = sejajarkan(kata, a.naskah.read_text())
            wav.unlink(missing_ok=True)
            (keluar / "transcript.json").write_text(json.dumps({"model": a.model, "kata": tandai(kata)}, indent=1, ensure_ascii=False))
            transkrip_ok = True
            catat("transcript.json", True, f"{len(kata)} kata")
        except SystemExit as ex:
            catat("transcript.json", False, f"Whisper belum terpasang: {ex}", KELUAR_TRANSKRIP)
        except Exception as ex:  # noqa: BLE001
            catat("transcript.json", False, f"{type(ex).__name__}: {str(ex)[:400]}", KELUAR_TRANSKRIP)
        finally:
            (keluar / "_suara16k.wav").unlink(missing_ok=True)
    elif a.tanpa_audio:
        langkah["audio_metrics.json"] = {"ok": True, "pesan": "dilewati: --tanpa-audio"}
        langkah["transcript.json"] = {"ok": True, "pesan": "dilewati: --tanpa-audio"}

    # laporan
    cek = nilai(info, motion, audio, transkrip_ok, a.patokan, a.durasi, bisu=a.tanpa_audio and not info['ada_audio'])
    status = "tidak dinilai (video referensi)" if a.patokan == "referensi" else ("PAS" if cek and all(c[1] for c in cek) and kode == 0 else "BELUM")
    berkas_art = {}
    for nama in ["motion.json", "audio_metrics.json", "transcript.json"]:
        p = keluar / nama
        berkas_art[nama] = p.stat().st_size if p.exists() else None
    n_fr = len(list((keluar / "frames").glob("*.jpg"))) if (keluar / "frames").exists() else 0
    n_cs = len(list((keluar / "contact_sheets").glob("*.jpg"))) if (keluar / "contact_sheets").exists() else 0
    md = [f"# Audit mata & telinga: {a.berkas.name}", "",
          f"- Waktu: {time.strftime('%Y-%m-%d %H:%M:%S %Z')}, lama {time.time() - mulai:.1f} dtk",
          f"- ffprobe: `{info['ffprobe_baris']}`",
          f"- sha256: `{info['sha256'][:16]}...`, {info['ukuran_byte']} byte",
          f"- Kode keluar: **{kode}**", f"- Status pas/belum: **{status}**", "", "## Langkah", ""]
    md += [f"- {'OK   ' if v['ok'] else 'GAGAL'} {k}: {v['pesan'].splitlines()[0] if v['pesan'] else ''}" for k, v in langkah.items()]
    md += ["", "## Artefak", "", f"- frames/: {n_fr} berkas", f"- contact_sheets/: {n_cs} berkas"]
    md += [f"- {k}: {f'{v} byte' if v is not None else 'TIDAK ADA'}" for k, v in berkas_art.items()]
    if motion:
        t, g, h, pz = motion["tempo"], motion["gerak"], motion["tahan"], motion["pan_zoom"]
        md += ["", "## Angka gerak (motion.json)", "",
               f"- Potongan: {t['jumlah_potongan']} ({t['potongan_per_menit']}/menit), shot rata {t['lama_shot_rata']} dtk, median {t['lama_shot_median']} dtk",
               f"- Gerak (% lebar/dtk): median {g['median']}, p90 {g['p90']}, maks {g['maks']}, porsi diam {g['porsi_waktu_diam']}",
               f"- Puncak gerak: {len(motion['puncak_gerak'])} ({', '.join(str(p['detik']) for p in motion['puncak_gerak'][:12])}{' ...' if len(motion['puncak_gerak']) > 12 else ''})",
               f"- Tahan >= {HOLD_MIN} dtk: {h['jumlah']} segmen, median {h['lama_median']} dtk, terlama {h['lama_maks']} dtk, > 1,63 dtk: {h['lebih_dari_1_63']}",
               f"- Pan median x {pz['pan_x_median']} y {pz['pan_y_median']}, pan maks {pz['pan_maks']}; zoom median {pz['zoom_median']}%/dtk, maks masuk {pz['zoom_maks_masuk']}, maks keluar {pz['zoom_maks_keluar']}",
               f"- Segmen kunci (burst {a.fps_burst:g}/dtk): " + "; ".join(f"{s['dari']}-{s['sampai']} ({s['alasan']})" for s in motion["segmen_kunci"])]
    if audio:
        md += ["", "## Angka suara (audio_metrics.json)", "",
               f"- Keras terpadu {audio['lufs_terpadu']} LUFS, LRA {audio['lra_lu']} LU, puncak benar {audio['puncak_benar_dbtp']} dBTP",
               f"- RMS {audio['rms_dbfs']} dBFS, puncak sampel {audio['puncak_sampel_dbfs']} dBFS",
               f"- Transien: {audio['jumlah_transien']}; sepi > 1,63 dtk: {len(audio['sepi_lebih_1_63'])}"]
    if cek:
        md += ["", "## Penilaian dari angka (patokan episode)", ""] + [f"- {'pas  ' if ok else 'BELUM'} {n}: {v}" for n, ok, v in cek]
    md += ["", "Catatan: status hanya dari angka di artefak di atas. Enak atau tidaknya tetap penilaian Bagus."]
    (keluar / "audit_report.md").write_text("\n".join(md) + "\n")
    (keluar / "run.json").write_text(json.dumps({"input": info, "langkah": langkah, "kode_keluar": kode, "status": status,
                                                 "penilaian": [{"cek": n, "pas": ok, "nilai": v} for n, ok, v in cek]}, indent=1, ensure_ascii=False))
    print("\n".join(md))
    print(f"\nArtefak: {keluar}")
    sys.exit(kode)


if __name__ == "__main__":
    main()
