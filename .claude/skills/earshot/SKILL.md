---
name: earshot
description: Membuat dan memeriksa SFX ketika bunyinya belum ada di aset_sfx. Cek "clean", dengarkan, simpan ke aset dan katalog.
---
# Earshot

1. Cari dulu di `aset_sfx/katalog.md` (backsound, badan, benda, hewan, ketawa, nada, suasana, tokek, transisi).
2. Belum ada? Minta izin Bagas (sebut bunyinya, alasan, perkiraan kredit). Generate memakai kredit ElevenLabs.
3. Sesudah diizinkan:
   ```bash
   .venv/bin/python alat/earshot.py make "short wooden door creak, close mic" --detik 1.2 --folder benda --nama pintu_kayu --izin
   ```
   (kunci di `.env`, jangan pernah di-commit)
4. Cek: `.venv/bin/python alat/earshot.py cek aset_sfx/benda/pintu_kayu.mp3` harus menjawab `clean`
   (tanpa clipping, tanpa sunyi di awal, ekor tidak bocor, derau rendah).
5. Dengarkan: lihat `lihat_dengar.py dengar <berkas>` (gelombang & spektrum) dan nilai bunyinya.
6. `earshot.py katalog` memperbarui `aset_sfx/katalog.md`.

SFX ekspresi si Tokek: tiap ekspresi punya SFX sendiri di `aset_sfx/tokek/` (asal ElevenLabs A/B
atau buatan sendiri sesuai aturan 7). Jangan ambil musik/SFX dari video channel lain.
Status: `make` belum pernah dicoba (butuh kunci Bagas); `cek` dan `katalog` sudah teruji.
