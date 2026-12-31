---
name: animasi-bagus
description: Pintu masuk tiap kali Bagus minta video animasi bagus-animation (episode baru, lanjut episode, revisi). Baca urutan produksi, CLAUDE.md, docs/aturan.md, lalu muat skill produksi.
---
# Animasi Bagus (pintu masuk)

1. Baca `CLAUDE.md`, lalu `docs/aturan.md` (aturan lengkap) dan `docs/karakter.md`.
2. Cek bagian **Revisi** di `docs/aturan.md`: revisi terbaru Bagus menang atas yang lama.
3. Tentukan tahap sekarang (0-8) dari isi `episode/<nama>/` dan percakapan:
   - belum ada ide terpilih -> Tahap 1 ide; belum ada naskah disetujui -> Tahap 1 naskah;
   - belum ada rekaman terpilih -> Tahap 2; dst.
4. Muat skill `produksi` dan ikuti tahapnya. Patuhi titik **BERHENTI**: kirim, lalu tunggu jawaban Bagus.
5. Mesin baru? Tahap 0 dulu: `bash alat/pasang_skill.sh --whisper` lalu `bash remotion3d/alat_render/siap.sh`.
6. Kerja di branch `episode/<nama>`, bukan main.

Larangan tetap: tanpa kode/aset/nama Tokekk Ijo dan adu pulau; tanpa generate ElevenLabs atau
apa pun yang memakai kredit sebelum Bagus mengizinkan (sebut kalimat/bunyi, alasan, biaya kredit).
