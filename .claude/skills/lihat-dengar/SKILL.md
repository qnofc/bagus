---
name: lihat-dengar
description: Supaya Claude bisa MELIHAT dan MENDENGAR video. Mengubah video jadi lembar kontak bingkai rapat (10/dtk) dan angka/gambar suara (LUFS, dBTP, gelombang, spektrum, keras-pelan). Dipakai saat ada video contoh, sebelum contoh 15 detik, dan sebelum video jadi dikirim.
---
# Lihat-dengar

Wajib didahului kontrak `mata-telinga` (`alat/mata_telinga.py`) untuk berkas yang sama.
`lihat_dengar.py` di bawah adalah lembar rapat penuh 10/dtk dan grafik suara tambahan.

```bash
python3 alat/lihat_dengar.py semua <video.mp4> --fps 10 --kata episode/<nama>/kata.json
```
(pakai `.venv/bin/python` kalau sudah menjalankan `alat/pasang_skill.sh`)

Hasil di `<folder video>/lihat_dengar_out/<nama>/`:
- `lembar_XXX.jpg`: 20 bingkai per lembar (2 dtk pada 10/dtk), tiap bingkai berlabel detik dan
  kata yang sedang diucap. **Buka tiap lembar dengan Read** untuk melihat gerak, muka, subtitle,
  watermark, dan apakah gambar pas dengan kata. Label merah: GELAP, BEKU, LONCAT (benda muncul/hilang).
- `keras.png`: keras-pelan per 0,1 dtk dengan garis -10/-20/-40 dB, tanda oranye = awal kata.
- `gelombang.png`, `spektrum.png`: bentuk suara; bunyi yang bocor ke adegan berikut atau sepi kelihatan di sini.
- `laporan.md`: ukuran, fps, codec, LUFS terpadu, puncak dBTP, bagian sepi > 1,63 dtk, temuan.

Cara menilai:
1. Bandingkan lembar dengan lembar "Ditolak" (latar kaya, sudut berganti, warga bereaksi, cahaya hangat).
2. Dengar = baca `laporan.md` + `keras.png`: narasi jelas, SFX tiap gerakan penting, suara tempat selalu ada.
3. Untuk video yang akan dikirim: wajib pada berkas PERSIS itu, minimal 8 bingkai/dtk
   (`boleh_kirim.py` mencocokkan sidik berkas).
4. Lihat hanya 4 detik pertama: `bash remotion3d/alat_render/pembuka.sh <video> <kata.json>`.

"Bersih" = bersih menurut alat. Enak atau tidaknya tetap penilaian Bagus.
