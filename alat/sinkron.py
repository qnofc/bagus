#!/usr/bin/env python3
"""sinkron.py: cek apakah subtitle, gambar, SFX, dan ekspresi si Tokek pas dengan suara.

Pakai:
  python3 alat/sinkron.py --kata episode/<nama>/kata.json --suara VIDEO_ATAU_WAV \
      [--kejadian episode/<nama>/kejadian.json] [--keluar episode/<nama>/periksa]

Yang dicek (patokan docs/aturan.md bagian 9, 13, 7):
 1. Subtitle: satu kata tiap kali, tampil minimal 0,14 dtk, tidak menumpuk.
 2. Subtitle vs suara: tiap kata harus punya bunyi yang mulai dekat waktu mulainya
    (toleransi 0,12 dtk). Kalau semua kata bergeser sama, alat menyarankan geseran.
 3. Kejadian (kejadian.json), tiap baris: {"jenis": "gambar|teks|tokoh|sfx|gestur|tokek",
    "detik": 3.20, "kata_ke": 12 (atau "kata": "nyampe"), "gambar_baru": false, "catatan": "..."}
    - gambar/teks/tokoh/gestur/sfx: paling cepat 0,1 dtk sebelum kata (0,4 kalau gambar_baru),
      paling lambat sampai kata habis.
    - tokek: ekspresi mulai tepat sesudah kata yang menyindir selesai (0 sampai +0,3 dtk).
Hasil: laporan sinkron.md/json dengan putusan PAS atau BELUM PAS.
"""
from __future__ import annotations

import argparse
import json
import statistics
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _umum import baca_kata, cek_ffmpeg, tulis_laporan  # noqa: E402
from lihat_dengar import awal_bunyi  # noqa: E402

MIN_TAMPIL = 0.14
TOL_SUARA = 0.12
SEBELUM = 0.1
SEBELUM_BARU = 0.4
TOKEK_TELAT = 0.3


def cari_kata(kata: list[dict], k: dict) -> int | None:
    if "kata_ke" in k:
        return int(k["kata_ke"])
    if "kata" in k:
        cocok = [i for i, w in enumerate(kata) if w["kata"].lower().strip(".,!?") == k["kata"].lower()]
        ke = int(k.get("ke", 1)) - 1
        return cocok[ke] if len(cocok) > ke else None
    return None


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--kata", type=Path, required=True)
    ap.add_argument("--suara", type=Path)
    ap.add_argument("--kejadian", type=Path)
    ap.add_argument("--keluar", type=Path)
    a = ap.parse_args()
    kata = baca_kata(a.kata)
    keluar = a.keluar or a.kata.parent / "periksa"
    temuan: list[str] = []

    # 1. subtitle
    for i, w in enumerate(kata):
        tampil = (kata[i + 1]["mulai"] if i + 1 < len(kata) else w["selesai"]) - w["mulai"]
        if tampil < MIN_TAMPIL - 1e-6:
            temuan.append(f"subtitle '{w['kata']}' ({w['mulai']:.2f}) hanya tampil {tampil:.2f} dtk, minimal 0,14")
        if i and w["mulai"] < kata[i - 1]["mulai"]:
            temuan.append(f"BESAR: urutan kata terbalik di '{w['kata']}' ({w['mulai']:.2f})")

    # 2. subtitle vs suara
    ringkas_suara = None
    if a.suara:
        cek_ffmpeg()
        onset = awal_bunyi(a.suara)
        selisih = []
        meleset = []
        for w in kata:
            if w.get("disisipkan"):
                continue
            if not onset:
                break
            d = min(onset, key=lambda o: abs(o - w["mulai"])) - w["mulai"]
            selisih.append(d)
            if abs(d) > TOL_SUARA:
                meleset.append((w, d))
        if not onset:
            temuan.append("BESAR: tidak terdengar bunyi apa pun di berkas suara")
        elif selisih:
            pas = sum(abs(d) <= TOL_SUARA for d in selisih)
            med = statistics.median(selisih)
            ringkas_suara = {"kata_dicek": len(selisih), "pas": pas, "median_selisih": round(med, 3)}
            # cari geseran menyeluruh terbaik (-0,5..+0,5 dtk) supaya geseran rata ketahuan
            mulai_kata = [w["mulai"] for w in kata if not w.get("disisipkan")]
            def cocok(off: float) -> int:
                return sum(any(abs(o - (m + off)) <= 0.05 for o in onset) for m in mulai_kata)
            def sisa(off: float) -> float:
                return sum(min(abs(o - (m + off)) for o in onset) for m in mulai_kata)
            terbaik = max((round(o * 0.01, 2) for o in range(-50, 51)), key=lambda off: (cocok(off), -sisa(off)))
            ringkas_suara["geser_terbaik"] = terbaik
            if abs(terbaik) > 0.06 and cocok(terbaik) >= cocok(0.0) + max(2, len(mulai_kata) // 4):
                temuan.append(f"BESAR: subtitle bergeser rata dari suara; geser semua waktu kata {terbaik:+.2f} dtk "
                              f"({cocok(terbaik)}/{len(mulai_kata)} kata pas sesudah digeser, {cocok(0.0)} sebelum)")
            for w, d in meleset[:30]:
                arah = "lebih dulu dari" if d > 0 else "telat dari"
                temuan.append(f"kata '{w['kata']}' {w['mulai']:.2f} dtk: subtitle {arah} bunyinya {abs(d):.2f} dtk")
            if len(meleset) > len(selisih) * 0.2:
                temuan.append(f"BESAR: {len(meleset)} dari {len(selisih)} kata tidak pas dengan suara (toleransi 0,12 dtk)")

    # 3. kejadian
    kejadian = json.loads(a.kejadian.read_text()) if a.kejadian else []
    for k in kejadian:
        i = cari_kata(kata, k)
        nama = f"{k.get('jenis', '?')} '{k.get('catatan', k.get('kata', ''))}' {k['detik']:.2f} dtk"
        if i is None or i >= len(kata):
            temuan.append(f"{nama}: kata acuannya tidak ditemukan")
            continue
        w = kata[i]
        if k.get("jenis") == "tokek":
            if k["detik"] < w["selesai"] - 0.02:
                temuan.append(f"BESAR: {nama} mulai sebelum kata '{w['kata']}' selesai ({w['selesai']:.2f})")
            elif k["detik"] > w["selesai"] + TOKEK_TELAT:
                temuan.append(f"{nama} telat {k['detik'] - w['selesai']:.2f} dtk sesudah '{w['kata']}'")
            continue
        awal = w["mulai"] - (SEBELUM_BARU if k.get("gambar_baru") else SEBELUM)
        if k["detik"] < awal - 1e-6:
            temuan.append(f"BESAR: {nama} muncul {w['mulai'] - k['detik']:.2f} dtk sebelum kata '{w['kata']}' ({w['mulai']:.2f})")
        elif k["detik"] > w["selesai"] + 1e-6:
            temuan.append(f"BESAR: {nama} telat, kata '{w['kata']}' sudah habis di {w['selesai']:.2f}")

    besar = [t for t in temuan if t.startswith("BESAR")]
    putusan = "PAS" if not besar else "BELUM PAS"
    data = {"putusan": putusan, "kata": len(kata), "kejadian": len(kejadian), "suara": ringkas_suara, "temuan": temuan}
    md = [f"# Cek sinkron: {putusan}", "", f"- {len(kata)} kata, {len(kejadian)} kejadian"]
    if ringkas_suara:
        md.append(f"- Subtitle vs suara: {ringkas_suara['pas']}/{ringkas_suara['kata_dicek']} kata pas, "
                  f"selisih median {ringkas_suara['median_selisih']:+.3f} dtk")
    md += ["", "## Temuan", ""] + ([f"- {t}" for t in temuan] or ["- Tidak ada temuan."])
    tulis_laporan(keluar, "sinkron", data, "\n".join(md) + "\n")
    print("\n".join(md))
    sys.exit(0 if putusan == "PAS" else 1)


if __name__ == "__main__":
    main()
