---
name: mata-telinga
description: Kontrak wajib "mata & telinga" untuk SETIAP video atau audio (referensi, draf, contoh 15 detik, video jadi). Deterministik, gagal keras kalau input tidak bisa diakses/didekode, menghasilkan frames/, contact_sheets/, motion.json, audio_metrics.json, transcript.json, audit_report.md. Status pas/belum hanya dari angka artefak.
---
# Mata & telinga (kontrak Bagus, 31 Des 2026)

**Jangan pernah bilang sudah "menonton", "mendengar", "menguji", atau "meneruskan" video/audio
kalau skrip ini belum jalan pada berkas itu dan artefaknya belum ada.** Claude tidak bisa memutar
video atau mendengar suara; yang dilihat hanya bingkai dan angka dari skrip ini.

## Jalankan
```bash
.venv/bin/python alat/mata_telinga.py <berkas> --patokan episode        # draf / video jadi
.venv/bin/python alat/mata_telinga.py <berkas> --patokan referensi      # video contoh dari Bagus
# opsi: --keluar <folder> --fps-burst 10 --jendela 0.6 --naskah naskah.txt --durasi 120 --tanpa-audio
echo "kode keluar: $?"
```

## Kontrak
1. Input wajib berkas lokal yang valid (bukan pratinjau). Tidak ada/kosong/bukan media -> keluar 2.
   Seluruh jalur video dan suara didekode penuh (`ffmpeg -xerror`); galat -> keluar 3 (video) / 4 (suara).
   Tidak ada jalur suara -> keluar 4, kecuali `--tanpa-audio` (dicatat di laporan).
2. Visual: pergantian adegan (ffmpeg scene > 0,3) + puncak gerak -> segmen kunci (+-0,6 dtk);
   burst 10 bingkai/dtk HANYA di segmen itu -> `frames/` dan `contact_sheets/segmen_XX_*.jpg`
   (+ satu ikhtisar 1 bingkai/2 dtk). Buka lembar dengan Read.
3. Gerak objektif -> `motion.json`: OpenCV Farneback optical flow 10/dtk: tempo (potongan/menit,
   lama shot), puncak gerak, segmen tahan (< 0,5 % lebar/dtk, >= 0,5 dtk), pan x/y, zoom (%/dtk).
4. Suara -> `audio_metrics.json`: LUFS terpadu, LRA, puncak benar dBTP, RMS, puncak sampel,
   RMS per 100 ms, transien (calon SFX/awal kata), sepi > 1,63 dtk, gelombang & spektrum.
   Whisper -> `transcript.json` (waktu per kata). Gagal -> keluar 5.
5. Tiap run menulis `audit_report.md` + `run.json` (langkah, kode keluar, penilaian).

## Melapor ke Bagus
Untuk tiap berkas sebut: baris ffprobe, kode keluar, jalur artefak + jumlah/ukuran, angka kunci
dari motion.json dan audio_metrics.json, dan langkah yang gagal beserta alasannya. Status **pas/belum**
hanya dari bagian "Penilaian dari angka" di `audit_report.md` (patokan episode). Video referensi tidak
dinilai pas/belum; angkanya dipakai sebagai patokan cara.

Kode keluar: 0 lengkap, 2 input, 3 video, 4 suara, 5 transcript, 6 artefak lain.
