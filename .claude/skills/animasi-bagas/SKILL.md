---
name: animasi-bagas
description: Pintu masuk tiap kali Bagas minta video animasi TOKEKK VERSE (episode baru, lanjut episode, revisi). Baca urutan produksi, CLAUDE.md, docs/aturan.md, lalu muat skill produksi.
---
# Animasi Bagas (pintu masuk)

1. Baca `CLAUDE.md`, lalu `docs/aturan.md` (aturan lengkap) dan `docs/karakter.md`.
2. Cek bagian **Revisi** di `docs/aturan.md`: revisi terbaru Bagas menang atas yang lama.
3. Tentukan tahap sekarang (0-8) dari isi `episode/<nama>/` dan percakapan:
   - belum ada ide terpilih -> Tahap 1 ide; belum ada naskah disetujui -> Tahap 1 naskah;
   - belum ada rekaman terpilih -> Tahap 2; dst.
4. Muat skill `produksi` dan ikuti tahapnya. Patuhi titik **BERHENTI**: kirim, lalu tunggu jawaban Bagas.
5. Mesin baru? Tahap 0 dulu: `bash alat/pasang_skill.sh --whisper` lalu `bash remotion3d/alat_render/siap.sh`.
6. Kerja di branch `episode/<nama>`, bukan main.

Larangan tetap: tanpa kode/aset/nama Tokekk Ijo dan adu pulau; tanpa generate ElevenLabs atau
apa pun yang memakai kredit sebelum Bagas mengizinkan (sebut kalimat/bunyi, alasan, biaya kredit).
