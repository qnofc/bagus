#!/usr/bin/env python3
"""whisper_kata.py: baca waktu mulai dan selesai tiap kata dari rekaman (skill whisper).

Pakai:
  python3 alat/whisper_kata.py SUARA.wav --keluar episode/<nama>/kata.json [--model small] [--naskah naskah.txt]
  python3 alat/whisper_kata.py --dari-json kata.json --ts remotion3d/src/<nama>/kata.ts

- Memakai faster-whisper kalau ada, kalau tidak openai-whisper. Bahasa Indonesia.
- --naskah: teks bersih yang disetujui Bagus. Kata hasil whisper diganti ejaan naskah
  (urutan kata disejajarkan), waktunya tetap dari rekaman.
- Subtitle per kata: tampil minimal 0,14 dtk (aturan 13). Kata yang lebih pendek ditandai
  "pendek": true supaya sinkron.py dan kilat.mjs memeriksanya; waktu asli TIDAK digeser.
- --ts menulis berkas TypeScript `export const KATA: Kata[]` untuk <Subtitle>, kolom
  `inggris` dikosongkan untuk diisi arti Inggris per kata.

Rekaman dipasang apa adanya: alat ini hanya membaca, tidak mengubah nada atau tempo.
"""
from __future__ import annotations

import argparse
import difflib
import json
import re
import sys
from pathlib import Path

MIN_TAMPIL = 0.14


def transkrip(berkas: Path, model: str) -> list[dict]:
    try:
        from faster_whisper import WhisperModel  # type: ignore

        m = WhisperModel(model, device="cpu", compute_type="int8")
        segs, _ = m.transcribe(str(berkas), language="id", word_timestamps=True, vad_filter=False)
        return [{"kata": w.word.strip(), "mulai": round(w.start, 3), "selesai": round(w.end, 3)}
                for s in segs for w in (s.words or [])]
    except ImportError:
        pass
    try:
        import whisper  # type: ignore
    except ImportError:
        sys.exit("Whisper belum terpasang. Jalankan: alat/pasang_skill.sh --whisper")
    m = whisper.load_model(model)
    r = m.transcribe(str(berkas), language="id", word_timestamps=True)
    return [{"kata": w["word"].strip(), "mulai": round(w["start"], 3), "selesai": round(w["end"], 3)}
            for s in r["segments"] for w in s.get("words", [])]


def bersih(k: str) -> str:
    return re.sub(r"[^\w]", "", k.lower())


def sejajarkan(kata: list[dict], naskah: str) -> list[dict]:
    """Ganti ejaan kata whisper dengan kata naskah; kata naskah yang tak terdengar diberi waktu sisipan."""
    target = naskah.split()
    a = [bersih(k["kata"]) for k in kata]
    b = [bersih(t) for t in target]
    hasil: list[dict] = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(a=a, b=b, autojunk=False).get_opcodes():
        if op == "equal" or (op == "replace" and i2 - i1 == j2 - j1):
            for di, dj in zip(range(i1, i2), range(j1, j2)):
                hasil.append({**kata[di], "kata": target[dj]})
        elif op in ("replace", "insert"):
            mulai = kata[i1]["mulai"] if i1 < len(kata) else (hasil[-1]["selesai"] if hasil else 0)
            selesai = kata[i2 - 1]["selesai"] if i2 > i1 else mulai + 0.2 * (j2 - j1)
            lang = (selesai - mulai) / max(1, j2 - j1)
            for n, dj in enumerate(range(j1, j2)):
                hasil.append({"kata": target[dj], "mulai": round(mulai + n * lang, 3),
                              "selesai": round(mulai + (n + 1) * lang, 3), "disisipkan": True})
        # "delete": kata yang terdengar tapi tidak ada di naskah dibuang dari subtitle
    return hasil


def tandai(kata: list[dict]) -> list[dict]:
    for k in kata:
        k["pendek"] = (k["selesai"] - k["mulai"]) < MIN_TAMPIL
    return kata


def tulis_ts(kata: list[dict], keluar: Path) -> None:
    baris = ["// Dibuat oleh alat/whisper_kata.py. Waktu dari rekaman; isi kolom inggris per kata.",
             "import type {Kata} from '../ui/Subtitle';", "", "export const KATA: Kata[] = ["]
    for k in kata:
        baris.append(f"  {{kata: {json.dumps(k['kata'])}, inggris: {json.dumps(k.get('inggris', ''))}, "
                     f"mulai: {k['mulai']}, selesai: {k['selesai']}}},")
    baris += ["];", ""]
    keluar.parent.mkdir(parents=True, exist_ok=True)
    keluar.write_text("\n".join(baris))


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("suara", nargs="?", type=Path)
    ap.add_argument("--keluar", type=Path)
    ap.add_argument("--model", default="small")
    ap.add_argument("--naskah", type=Path)
    ap.add_argument("--dari-json", type=Path)
    ap.add_argument("--ts", type=Path)
    a = ap.parse_args()
    if a.dari_json:
        d = json.loads(a.dari_json.read_text())
        kata = d["kata"] if isinstance(d, dict) else d
    else:
        if not a.suara:
            ap.error("butuh berkas suara atau --dari-json")
        kata = transkrip(a.suara, a.model)
        if a.naskah:
            kata = sejajarkan(kata, a.naskah.read_text())
    kata = tandai(kata)
    if a.keluar:
        a.keluar.parent.mkdir(parents=True, exist_ok=True)
        a.keluar.write_text(json.dumps({"sumber": str(a.suara or a.dari_json), "kata": kata}, indent=1, ensure_ascii=False))
        print(f"{len(kata)} kata -> {a.keluar}")
    if a.ts:
        tulis_ts(kata, a.ts)
        print(f"TypeScript -> {a.ts}")
    pendek = [k for k in kata if k["pendek"]]
    if pendek:
        print(f"Perhatian: {len(pendek)} kata lebih pendek dari {MIN_TAMPIL} dtk: " + ", ".join(k["kata"] for k in pendek[:10]))


if __name__ == "__main__":
    main()
