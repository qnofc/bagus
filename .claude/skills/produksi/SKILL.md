---
name: produksi
description: Alur lengkap satu episode TOKEKK VERSE dari ide, naskah, suara, gambar kunci, animasi, SFX, draf, contoh 15 detik, render penuh, sampai teks unggah. Dipakai tiap sesi produksi.
---
# Produksi episode

Angka dan rumus lengkap ada di `docs/aturan.md`. Ringkasan langkah:

## Tahap 1: ide (aturan 3)
1. Kumpulkan ~10 kejadian sehari-hari gen Z/gen alpha (rumah, sekolah, chat, jajan, keluarga, komentar, topik ramai, channel acuan).
2. Ubah jadi aturan kota: "Di kota ini, tiap [kebiasaan], [akibat aneh yang kelihatan]".
3. Tentukan momen paling lucu + kalimat penutup SEKARANG. Tak ada punchline yang lucu = buang ide.
4. Balikan di tengah: aturan yang sama mengenai "aku" atau Bagas. Tak ada balikan = belum cerita.
5. Saring (tidak melulu percintaan, tempat baru, aman TikTok) dan cek mirip (YouTube, TikTok, channel acuan, "Ditolak", episode lama). Belum bisa dicek = bilang belum dicek.
6. Kirim 3 ide (aturan kota, masalah tengah, penutup) + 1 saran + 1 alasan. **BERHENTI.**

## Tahap 1: naskah (aturan 4)
- Tulis momen paling lucu di kepala naskah, lalu tempat & tokoh, R1-R11, tabel naskah (narasi, arti Inggris, gambar; tandai drone, one shot, ekspresi Tokek, "tok kek"), rencana suara & transisi.
- Pembuka "Di kota ini, ..." ~9 kata, selesai <= 4 dtk. 260-285 kata. Kalimat 5-12 kata. Tanpa ajakan.
- Jawab 12 cek dengan bukti nomor baris. Kirim teks bersih siap tempel. **BERHENTI.**

## Tahap 2: suara (aturan 5)
- Narator & "aku": Kak Ceria (voice d15jrIAARvF899pDoC6T, eleven_v4, tanpa petunjuk nada).
- Bagas: Fikry (voice 9FTRiYGus1Go14CGxTDt, eleven_v4, dengan petunjuk nada).
- Minta izin (kalimat, alasan, biaya kredit) -> rekam 2 versi -> **BERHENTI** sampai dipilih.
- Rekaman dipasang apa adanya. Lalu skill `whisper` -> `kata.json` + `kata.ts`.
- "Tok kek" hanya `episode/ditolak_dapat_uang/suara/tokek_asli_sekali.wav` (aset Bagas).

## Tahap 3: gambar kunci (aturan 9 langkah 1-2)
- Daftar kejadian per kalimat (detik, 1 kejadian, 1 perubahan muka, siapa utuh di layar).
- `remotion3d/src/<nama>/jadwal.ts` + `episode/<nama>/kejadian.json`.
- 8-10 gambar kunci (`npx remotion still`) disusun di samping lembar "Ditolak". **BERHENTI.**

## Tahap 4-5: animasi dan suara efek
- Komponen: `<Pemain>`, `<Warga>`, `<Sekitar>`, `<Lalang>`, `<SiTokek>`; latar di `src/latar/`; `KameraNyata` untuk grading.
- Semua angka dari `src/konfigurasi.ts`. Skill `anti-cacat` selama membangun.
- SFX: cari di `aset_sfx/katalog.md` dulu; yang belum ada lewat skill `earshot` (izin kredit).
- Campur sesuai patokan volume (SFX -10,4/-4,4; backsound -18/-13,2; suara tempat -19,6/-14,5; akhir -10..-11 LUFS, -1 dBTP).

## Tahap 6: draf dan contoh 15 detik
- Draf kecil 10-15 fps bersuara -> `alat_render/periksa_total.sh` -> `alat/sudut.py` -> `alat_render/pembuka.sh` -> skill `pemeriksa-gerak` -> `docs/daftar_periksa.md` -> contoh 15 detik.
- Kirim contoh 15 detik bergerak + bersuara + usage terpakai. **BERHENTI** sampai "pas".

## Tahap 7: render penuh (aturan 15)
- `EPISODE=../episode/<nama> SIMPAN=<cadangan> alat_render/potong_banyak.sh <Komposisi> <gambar terakhir> 4 45`
- `alat_render/gabung.sh <Komposisi> suara.wav jadi.mp4 sampul.png`
- `periksa_total.sh` pada video jadi (lihat-dengar >= 8 gambar/dtk), lalu `alat_render/taruh_jadi.sh`. Kirim hanya kalau BOLEH DIKIRIM.

## Tahap 8: unggah (aturan 18)
- Teks 5 platform (YouTube, TikTok, Instagram, Facebook, Snack Video): judul, deskripsi, tag, kredit musik.
- Wajib di deskripsi: "Tokekk verse (tokek verse) - animasi 3D Indonesia" dan "#tokekverse #tokekkverse".
- Thumbnail: tulis prompt Gemini dengan tokoh sendiri. Bagas yang mengunggah.
- Catat lelucon Tokek dan lokasi terpakai di `episode/terpakai.md`.
