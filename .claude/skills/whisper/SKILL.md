---
name: whisper
description: Membaca waktu mulai dan selesai tiap kata dari rekaman supaya subtitle per kata, gerak mulut, dan gambar pas di suaranya. Dipakai sesudah rekaman dipilih Bagus dan saat mengecek narasi di campuran akhir.
---
# Whisper: subtitle pas di suara

1. Rekaman terpilih disimpan di `episode/<nama>/suara/` (apa adanya, nada & tempo tidak diubah).
2. Jalankan:
   ```bash
   .venv/bin/python alat/whisper_kata.py episode/<nama>/suara/narasi.wav \
     --naskah episode/<nama>/naskah.txt \
     --keluar episode/<nama>/kata.json \
     --ts remotion3d/src/<nama>/kata.ts
   ```
   - `--naskah` = teks bersih yang disetujui: ejaan subtitle ikut naskah, waktunya dari rekaman.
   - Kata yang tak terdengar diberi waktu sisipan dan ditandai `disisipkan`. Periksa manual.
   - Kata < 0,14 dtk ditandai `pendek`.
3. Isi kolom `inggris` di `kata.ts` (arti Inggris per kata, huruf oranye di bawah).
4. Di komposisi: `<Subtitle kata={KATA} />`; mulut tokoh: `bicara={[[mulai, selesai], ...]}` hanya saat
   tokoh itu sendiri bicara (waktu narator semua mulut diam).
5. Gambar mengikuti kata: muncul paling cepat 0,1 dtk sebelum kata (0,4 kalau gambar baru), paling lambat sampai kata habis.
6. Cek: skill `sinkron` (subtitle vs suara) dan `lihat-dengar`.

Butuh `bash alat/pasang_skill.sh --whisper` (faster-whisper). Model diunduh saat pertama dipakai.
Bisa juga dari JSON yang sudah ada: `whisper_kata.py --dari-json kata.json --ts src/<nama>/kata.ts`.
