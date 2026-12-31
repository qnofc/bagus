# Gaya tokoh TOKEKK VERSE

Aturan tokoh lengkap ada di `docs/aturan.md` bagian 6-8. File ini menambahkan acuan gaya dari
5 gambar referensi yang Bagas kirim 31 Des 2026 (`docs/referensi_karakter/ref_karakter_1-5.jpg`).

## Yang diambil dari referensi (gaya saja)
- Avatar kotak gaya Roblox bertepi sedikit halus, kepala besar.
- Rambut **helai berlapis yang mengembang** (acak/berantakan, jambul di atas), poni tidak menutup mata.
  Di kode: `gayaRambut: 'acak' | 'panjang' | 'pendek'` di `<Badan>`.
- **Kacamata bulat bingkai tipis** sering dipakai. Di kode: `kacamata`.
- Muka lembut ala anime: mata gelap besar dengan titik kilau, mulut kecil, **pipi semu merah**
  (`pipiMerah`, default hidup).
- Pakaian streetwear dominan hitam, putih, abu: jaket, kemeja, celana lebar, celana kotak-kotak,
  sepatu putih tebal, rantai. Palet warga di `Warga.tsx` sebagian besar hitam/putih/abu.

## Yang TIDAK diambil (aturan Bagas lebih ketat)
- **Logo merek dan gambar berlisensi** (logo olahraga, motif kartun berlisensi, emblem sekolah): tidak
  ditiru. Pakai motif sendiri.
- **Rok pendek dan paha terbuka** (gambar 3): tokoh cewek tetap pakai celana panjang atau rok panjang,
  aurat tertutup, `rokAman()` (syarat kirim).
- **Kemeja terbuka** (gambar 4): hanya untuk tokoh laki-laki dan harus ada baju dalam.
- **Tangan kotak tanpa capit** di referensi: semua tokoh TETAP tangan capit huruf C (aturan 6).
- Tato, aksesori salib/tanduk: tidak dipakai kecuali Bagas minta.
- **"Aku" tidak berubah**: rambut hitam panjang, jepit bintang oranye, kaos hitam logo tokek, lengan
  garis-garis, celana jin, sepatu biru putih. Kacamata atau gaya lain untuk "aku" hanya kalau Bagas
  menyetujui perubahan tokoh (aturan 19).

## Penerapan sekarang
- `BAJU_BAGAS_CONTOH`: jaket hitam lengan garis, celana abu, sepatu putih, kacamata, rambut acak.
  Baju Bagas tetap ganti tiap episode.
- Warga: rambut acak/pendek, sebagian berkacamata, palet monokrom + sedikit warna supaya kota ramai.
- Keluarga "aku" (oranye + garis hitam putih) dan keluarga Bagas (dongker, marun, emas, kerudung,
  blangkon, kebaya) mengikuti aturan 6, belum dibuat sebagai preset.
