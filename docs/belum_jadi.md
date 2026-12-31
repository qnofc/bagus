# Yang belum jadi (jujur)

Fondasi repo jalan (render uji 1080x1920 30 fps berhasil di mesin cloud), tapi ini belum:

## Butuh aset atau kunci dari Bagus
- Logo watermark biru bagus-animation -> `remotion3d/public/watermark_bagus-animation.png` (sekarang tulisan pengganti).
- Episode patokan "Ditolak dapat uang" dan "Cuma Ibu" (video/kode) untuk dibandingkan.
- Kunci ElevenLabs di `.env` (tidak pernah di-commit). `earshot.py make` belum pernah dicoba.
- Musik di `aset/musik/`.

## Belum dibuat
- Model Whisper belum dicoba di mesin cloud (unduhan model diblokir di sana). Kode `whisper_kata.py` siap;
  coba sekali di mesinmu: `bash alat/pasang_skill.sh --whisper`.
- `takar.py`: alat hitung ada, perekam jejak posisi per frame belum.
- `kilat.mjs`: cek statis (baris wajib, kata, pose terlarang). Belum mengukur tembus 3D tanpa render.
- `eyes` dan `earshot` asli tidak ditemukan di internet; yang ada versi buatan sendiri dengan perintah yang sama.
- Pustaka gestur: baru 6 dari 101 gestur (`src/tokoh/gestur.ts`).
- Muka: baru biasa, senang, kaget, sedih, licik. Muka "teriak mata terpejam + tanda seru" belum.
- `KameraNyata`: buram latar (DOF) dan buram gerak belum; AO memakai SSAO bawaan postprocessing.
- Preset keluarga "aku" dan keluarga Bagus belum dibuat.
- Benda Blender via `bpy`: belum ada alat impornya.
