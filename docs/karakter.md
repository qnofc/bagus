# Tokoh bagus-animation

Aturan tokoh lengkap ada di `docs/aturan.md` bagian 6-8 dan bagian Revisi.

## Revisi terbaru Bagus 31 Des 2026: persis gambar referensi
Lima gambar di `docs/referensi_karakter/ref_karakter_1-5.jpg` **adalah** tokohnya, dibuat
**semirip mungkin 100% tanpa diubah**. Jangan membuat tokoh baru.
Satu-satunya yang diganti: logo merek dagang asli dan tokoh kartun berlisensi, diganti bentuk umum paling mirip.
Tetap: tangan capit huruf C, rok tidak pernah tersingkap, celana dalam tidak pernah terlihat, pose terlarang untuk cewek.

Kode: `TOKOH_REFERENSI` dan `<TokohRef nomor={1..5} />` di `remotion3d/src/tokoh/Pemain.tsx`.
Lembar banding (referensi kiri, render kanan): komposisi `Pratinjau` adegan 11-15.

| No | Peran | Isi (ikut gambar) | Yang diganti |
| --- | --- | --- | --- |
| 3 | **"aku"** (kata Bagus) | cewek, rambut hitam panjang, pita hitam besar, jepit X putih, kacamata bulat, pipi merah, kulit putih, kaos hitam lengan pendek bertulisan putih, kalung pendek, sarung tangan hitam satu sisi, rok lipit hitam pendek, kaki putih lutut merah muda, sepatu bot hitam tebal | tidak ada. Tulisan kaos hanya huruf yang terbaca di gambar ("MA" / "DU"); sisanya tertutup rambut di gambar |
| 4 | belum ditentukan | rambut abu-perak acak, halo emas tipis, hiasan salib dan panah hitam di kepala kanan, mata biru pucat setengah terpejam, kemeja hitam terbuka dengan dada bertato garis, lengan bawah kulit, tato lengan bawah, gelang putih, sabuk hitam lebar, celana hitam robek, rantai perak, sepatu putih tebal, kaleng emas berkaki di bahu | tulisan pada kaleng tidak ditiru (terlalu kecil, bisa jadi merek) |
| 5 | belum ditentukan | rambut hitam acak lebat, kacamata kotak, rompi abu terbuka di atas kaos abu tua bergambar bentuk bulat putih bermata satu + bintang putih, lengan hitam menggembung, kalung perak, celana kotak-kotak, sepatu putih | tidak ada |
| 1 | belum ditentukan | versi sebelumnya: rambut hitam acak, kacamata kotak, jaket hitam, celana hitam bermotif | logo merek di dada dihapus, tiga garis jadi dua, motif kartun berlisensi jadi bintang. Belum disamakan dengan revisi terbaru |
| 2 | **Bagus** (kata Bagus, 31 Des) | versi sebelumnya: rambut putih acak, kacamata bulat, kemeja seragam putih, dasi biru, celana putih | emblem, jepit dan motif salib belum dipasang. Belum disamakan dengan revisi terbaru |

## Belum diputuskan
- Sudah dijawab Bagus 31 Des: "aku" = ref 3 (cewek), Bagus = ref 2 (cowok rambut putih). Preset lama `BAJU_AKU` dan `BAJU_BAGUS_CONTOH` belum diganti di kode; ref 2 juga belum disamakan dengan revisi "persis gambar".
- Hewan pendamping belum dipilih Bagus; tidak ditampilkan.

## Figuran
`<Warga>` dan `<Sekitar>` tetap dipakai untuk latar ramai (aturan 1 dan 6). Mereka bukan tokoh cerita.
