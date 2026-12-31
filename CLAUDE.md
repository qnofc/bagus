# TOKEKK VERSE (Animasi Bagas): panduan kerja Claude

Repo ini mesin produksi channel TOKEKK VERSE: short animasi 3D tegak 1080x1920, 30 fps,
2 menit, satu video tiap hari. Tokoh kotak gaya Roblox/Minecraft, dibuat dengan
Remotion + three.js, suara ElevenLabs, waktu kata dari whisper, dirakit dengan ffmpeg.

**Aturan lengkap: `docs/aturan.md` (salinan setia dari Bagas). Baca sebelum kerja apa pun.**
File ini hanya ringkasan. Kalau berbeda, `docs/aturan.md` yang berlaku, dan revisi
terbaru dari Bagas selalu menang. Tiap revisi Bagas: tulis jadi aturan umum di
`docs/aturan.md` bagian Revisi hari itu juga, cek semua adegan lain, hapus aturan lama.

Bicara dengan Bagas dalam bahasa Indonesia sehari-hari.

## Larangan tetap
- Jangan pakai kode, aset, nama, atau repo **Tokekk Ijo** dan **adu pulau**.
- Dari channel lain tiru caranya saja (gerak, kamera, tempo), bukan tokoh, nama, logo, lagu, cerita.
- Jangan sarankan memendekkan durasi atau memakai ulang tempat demi hemat.
- Jangan pernah commit kunci ElevenLabs, `.env`, video jadi, atau bingkai render.
- Kerja di branch episode (`episode/<nama>`), bukan di main.

## Urutan kerja (BERHENTI = tunggu jawaban Bagas)
| Tahap | Isi | Berhenti? |
| --- | --- | --- |
| 0 | Sekali per mesin: `bash alat/pasang_skill.sh --whisper`, lalu `bash remotion3d/alat_render/siap.sh` | |
| 1 | Tawarkan 3 ide (aturan kota, masalah tengah, penutup) + 1 saran | **BERHENTI** sampai Bagas memilih |
| 1 | Naskah dari momen paling lucu, R1-R11, 12 cek dengan bukti nomor baris, kirim teks bersih | **BERHENTI** sampai setuju |
| 2 | Minta izin rekam (sebut kalimat, alasan, biaya kredit), rekam 2 versi | **BERHENTI** sampai Bagas memilih |
| 2 | `alat/whisper_kata.py` -> waktu tiap kata -> mulut + subtitle | |
| 3 | Daftar kejadian per kalimat + 8-10 gambar kunci di samping lembar "Ditolak" | **BERHENTI** sampai dijawab |
| 4 | Animasi: gerak, muka, kamera, transisi, subtitle; skill anti-cacat sampai bersih | |
| 5 | SFX, suara tempat, backsound; campur dan periksa | |
| 6 | Draf kecil utuh, lihat-dengar, kirim contoh 15 detik + usage terpakai | **BERHENTI** sampai "pas" |
| 7 | Render penuh SEKALI, cek video jadi, sampul, kirim hanya kalau `boleh_kirim.py` = BOLEH DIKIRIM | |
| 8 | Teks 5 platform + sampul, catat lelucon & lokasi terpakai. Bagas yang mengunggah | |

## Izin (aturan 19)
- **Izin dulu:** generate apa pun di ElevenLabs (suara atau SFX), hal lain yang memakai biaya/kredit,
  tokoh baru, perubahan tokoh yang sudah disetujui.
- **Dijawab dulu:** pilihan ide, naskah, pilihan rekaman, lembar gambar kunci, contoh 15 detik.
- **Tanpa izin:** memperbaiki cacat di hasil video (mis. subtitle menumpuk) begitu ketemu.
- Sebutkan usage terpakai sebelum render penuh; hampir habis -> berhenti dan tanya.

## Syarat kirim yang tidak pernah dianggap sepele
- Aurat cewek tertutup: perut, badan, celana dalam tidak pernah terlihat (sampul juga). Kaki dan paha
  ikut gambar referensi tokohnya (revisi 31 Des: ref 3 rok pendek). Baju sobek / kancing lepas hanya
  laki-laki; tanpa baju dalam hanya kalau begitu di gambar referensinya.
- Tokoh = 5 gambar referensi Bagas, semirip mungkin tanpa diubah (`docs/karakter.md`). Jangan buat tokoh baru.
- Rok tidak pernah terbuka di semua pose, sudut, figuran, sampul. `rokAman()` di baris pertama.
- Pose cewek dihindari: tiduran, tengkurap, mengangkang, membungkuk ke kamera, kamera bawah ke rok.

## Peta repo
```
docs/aturan.md                 aturan lengkap (sumber utama)
docs/karakter.md               gaya tokoh + referensi gambar Bagas (docs/referensi_karakter/)
docs/daftar_periksa.md         daftar periksa sebelum kirim (salin ke episode/<nama>/)
alat/pasang_skill.sh           Tahap 0: pasang semua
alat/mata_telinga.py           KONTRAK mata & telinga: gagal keras + frames/ contact_sheets/ motion.json audio_metrics.json transcript.json audit_report.md
alat/lihat_dengar.py           lihat (lembar kontak 10/dtk) + dengar (LUFS, dBTP, gelombang, spektrum)
alat/whisper_kata.py           waktu tiap kata -> kata.json dan kata.ts untuk subtitle
alat/sinkron.py                subtitle/gambar/SFX/ekspresi Tokek pas dengan suara? -> PAS / BELUM PAS
alat/gerak.py                  lembar pemeriksa gerak + sentakan/beku/kedip
alat/sudut.py                  satu detik dari 6 sudut (cek tembus)
alat/eyes.py                   bedah video contoh: index, dna, compare
alat/earshot.py                cek SFX "clean", make (pakai kredit, wajib izin), katalog
alat/takar.py                  takar gerak cm/dtk (perekam jejak belum ada, lihat isinya)
alat/boleh_kirim.py            penjaga terakhir: BOLEH DIKIRIM / TIDAK
aset_sfx/katalog.md            daftar SFX per folder (cari di sini dulu)
aset/musik/                    lagu yang boleh dipakai (kredit di deskripsi)
episode/<nama>/                naskah, suara, kata.json, kejadian.json, periksa/, daftar_periksa.md
remotion3d/src/konfigurasi.ts  SEMUA angka aturan (ukuran, gerak, cahaya, grading, subtitle, audio)
remotion3d/src/kunci/          pakaiKunci() rokAman() muatFont(), titik sentuh, pose terlarang
remotion3d/src/r3/DuniaBaru.tsx Panggung, Dunia (cahaya per jam), KameraNyata (AO, bloom, tone mapping, grading)
remotion3d/src/r3/Kamera.tsx   jalur kamera + guncang; input props {"sudut":0..5} untuk sudut.py
remotion3d/src/tokoh/          <Pemain> <Warga> <Sekitar> <Lalang> <SiTokek>, Badan, gestur
remotion3d/src/latar/          tanah paving, pohon, rumput, awan, ruko (bahan awal)
remotion3d/src/ui/             <Subtitle> per kata, <Watermark>
remotion3d/src/<nama>/jadwal.ts jadwal episode (potongan, siapa bicara, kata)
remotion3d/alat/kilat.mjs      cek kilat tanpa render
remotion3d/alat/uji_tetap.mjs  uji supaya cacat lama tidak kembali + angka = aturan
remotion3d/alat_render/        siap.sh potong_banyak.sh ulang.sh gabung.sh periksa_total.sh pembuka.sh taruh_jadi.sh
```

## Membuat episode baru (ringkas)
1. `git switch -c episode/<nama>`; buat `episode/<nama>/` dan `remotion3d/src/<nama>/`.
2. Baris pertama komposisi: `pakaiKunci(); rokAman(); muatFont();`
3. Kata dari rekaman: `python3 alat/whisper_kata.py episode/<nama>/suara/narasi.wav --naskah episode/<nama>/naskah.txt --keluar episode/<nama>/kata.json --ts remotion3d/src/<nama>/kata.ts`
4. Kejadian penting (gambar muncul, SFX, ekspresi Tokek) dicatat di `episode/<nama>/kejadian.json` supaya `sinkron.py` bisa mengukurnya.
5. Cek kilat: `node remotion3d/alat/kilat.mjs src/<nama>` dan `node remotion3d/alat/uji_tetap.mjs`.
6. Draf kecil: `npx remotion render src/index.ts <Komposisi> out/draf.mp4 --scale=0.5 --every-nth-frame=2` (10-15 fps), gabung suara, lalu `alat_render/periksa_total.sh`.
7. Contoh 15 detik -> kirim ke Bagas -> BERHENTI.
8. Render penuh: `EPISODE=../episode/<nama> SIMPAN=<cadangan> alat_render/potong_banyak.sh <Komposisi> <gambar terakhir> 4 45`, lalu `gabung.sh`, `periksa_total.sh`, `boleh_kirim.py`, `taruh_jadi.sh`.

## Skill (di `.claude/skills/`)
`animasi-bagas` (pintu masuk), `mata-telinga` (wajib untuk tiap video/audio), `produksi`, `anti-cacat`, `lihat-dengar`, `whisper`,
`sinkron`, `eyes`, `earshot`, `pemeriksa-gerak`. Tiap minta video animasi: muat `animasi-bagas` dulu.

## Mata & telinga (kontrak wajib)
Claude tidak bisa memutar video atau mendengar suara. Setiap video/audio (referensi, draf, contoh
15 detik, video jadi) WAJIB lewat `alat/mata_telinga.py` dulu. Jangan klaim sudah menonton, menguji,
atau meneruskan sebelum skrip itu jalan dan artefaknya ada. Laporan selalu memuat baris ffprobe,
kode keluar, artefak, dan angka. Status pas/belum hanya dari angka artefak.

## Jujur soal batas alat
"Bersih" artinya bersih menurut alat. Enak atau tidaknya tetap penilaian Bagas.
Yang belum jadi ditulis terang di `docs/belum_jadi.md`.
