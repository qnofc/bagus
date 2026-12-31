# Catatan dari 2 video referensi gerak (31 Des 2026)

Bagus mengirim 2 video dan minta "jadikan referensi dan tonton biar animasinya ga kaku".
Videonya tidak disimpan di repo (salah satunya milik kreator TikTok lain). Yang disimpan hanya
catatan cara, sesuai aturan 1: tiru caranya saja, bukan tokoh, nama, logo, lagu, atau cerita.

**Cara dipelajari:** Claude tidak bisa memutar video atau mendengar suara. Kedua berkas dibedah
dengan skrip `alat/mata_telinga.py` (kontrak "mata & telinga"): OpenCV optical flow 10 bingkai/dtk,
deteksi adegan ffmpeg, burst 10 bingkai/dtk di segmen kunci, EBU R128 untuk suara. Angka di bawah dari
`motion.json` dan `audio_metrics.json` run 31 Des 2026 (06:00 WIB+7). Transcript Whisper GAGAL di mesin
cloud (unduhan model diblokir, kode keluar 5), jadi isi ucapan di video belum dibaca.

Koreksi: catatan versi pertama menulis kamera "hampir selalu bergeser < 1% lebar layar per detik".
Itu dari ukuran kasar (geser piksel bulat di gambar 160 px) yang tidak bisa menangkap gerak pelan.
Angka optical flow di bawah menggantikannya.

| Angka (motion.json) | Video 1 (warung malam) | Video 2 (skuter sore) |
| --- | --- | --- |
| ffprobe | 56,68 dtk, 360x640, 30 fps, ada suara | 55,49 dtk, 576x1024, 24 fps, ada suara |
| Potongan keras (ffmpeg scene) | 3 (3,2/menit) | 2 (2,2/menit) |
| Gerak kamera median (% lebar/dtk) | 2,91 | 0,93 |
| Gerak p90 / maks | 25,6 / 116 | 23,2 / 51,8 |
| Porsi waktu diam (< 0,5 %/dtk) | 4,4% | 22,6% |
| Tahan >= 0,5 dtk | 3, terlama 0,7 dtk | 4, terlama 3,2 dtk (3 di atas 1,63) |
| Puncak gerak | 11, tidak berirama | 13, jarak 2,3-3,1 dtk (16,9 21,5 23,9 27,0 29,7 32,1 34,4 36,8 39,5) |
| Zoom median | +0,86 %/dtk (terus mendorong masuk pelan) | +0,94 %/dtk |
| Suara (EBU R128) | -13,5 LUFS, puncak -2,6 dBTP | -14,1 LUFS, puncak -0,1 dBTP |

## Isi videonya
Dua-duanya bukan animasi tokoh. Keduanya video pamer "bikin realistis": satu adegan 3D yang sama
dinyalakan lapis demi lapis sambil kamera bergerak.
- Video 1 (warung malam, hujan, 56 dtk): PBR materials, wet surface reflections, ripple simulation,
  volumetric light, global illumination, depth of field.
- Video 2 (skuter di teras sore, 55 dtk): procedural noise, bump mapping, roughness map,
  ambient occlusion ("kok ngambang?" -> "nah, nempel"), directional shadow, subsurface scattering (daun
  tembus cahaya), planar reflection, Fresnel rim, distance fog, emissive bloom, ACES tone mapping.

Jadi pelajaran "biar ga kaku" dari sini ada di **kamera** dan **dunia yang hidup**, bukan gestur tokoh.
Untuk gestur tetap pakai patokan "Cuma Ibu" versi 3 (aturan 8).

## Pola kamera yang ditiru (dari angka di atas + lembar burst)
- **Kamera hampir tidak pernah benar-benar diam.** Di antara gerakan besar, kamera terus mendorong
  masuk pelan (zoom median sekitar +0,9 %/dtk) dan bergeser tipis (0,9-2,9 % lebar/dtk). Ini yang
  membuat gambar tidak kaku walau benda di layar diam. Di kode: titik kamera `gaya: 'halus'` dengan
  jarak antartitik kecil.
- **Gerak cepat berirama** (video 2): pindah cepat tiap 2,3-3,1 dtk, puncak 15-50 % lebar/dtk, lalu
  mendarat pelan. Di lembar burst, pindah cepat makan sekitar 0,3-0,5 dtk dengan buram gerak.
  Di kode: `gaya: 'hentak'` (ease-out), angka di `KAMERA_REF`.
- **Dorong masuk ke detail** (push-in sampai makro) untuk menunjuk satu hal: cocok untuk reaksi dan
  benda penting (aturan 12).
- **Garis sapu sebelum/sesudah** sekitar 0,4 dtk: cocok jadi transisi "lain" (aturan 12).
- **Bedanya dengan aturan Bagus (aturan tetap menang):** video 2 menahan gambar sampai 3,2 dtk; kita
  tidak boleh ada bagian sepi > 1,63 dtk. Referensi memakai ACES; aturan kita tone mapping Neutral.
- Pembanding video uji repo (Contoh 6 dtk): gerak median 8,1 %/dtk, tidak ada tahan. Lebih gelisah
  dari referensi; untuk adegan bercerita turunkan ke kisaran 1-3 %/dtk.

## Dunia hidup (supaya tidak kaku walau tokoh diam)
Yang terlihat terus bergerak di referensi: uap naik dari gelas, garis hujan, riak di genangan,
cahaya lampu berbentuk kerucut di udara, daun kering di paving, daun tanaman bergoyang.
Pakai sesuai aturan 10 (basah, genangan, neon hanya malam atau habis hujan).

## Daftar tampilan dan status di repo
| Teknik | Status di repo |
| --- | --- |
| Ambient occlusion (benda "nempel", tidak ngambang) | ada: SSAO di `KameraNyata`, celah 0.85 |
| Bayangan searah matahari | ada: `Dunia` matahari rendah + bayangan |
| Kabut jauh | ada: kabut per jam cerita |
| Bloom lampu | ada: bloom 0.07 |
| Tone mapping | ada: Neutral (aturan), bukan ACES |
| Procedural noise / bump / roughness | sebagian: tekstur paving prosedural; bump & roughness map belum |
| Depth of field (latar buram) | belum (TODO di `KameraNyata`) |
| Buram gerak saat kamera pindah cepat | belum (TODO) |
| Pantulan basah, riak, genangan | belum; hanya untuk malam/habis hujan |
| Cahaya volumetrik (kerucut lampu) | belum |
| Subsurface scattering daun, Fresnel rim | belum |
| Uap, hujan, daun jatuh | belum |
