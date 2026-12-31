# Tokoh TOKEKK VERSE

Aturan tokoh lengkap ada di `docs/aturan.md` bagian 6-8 dan bagian Revisi.

## Revisi Bagas 31 Des 2026: tokohnya adalah gambar referensi
Lima gambar di `docs/referensi_karakter/ref_karakter_1-5.jpg` **adalah** tokohnya, tinggal dianimasikan.
**Jangan membuat tokoh baru.** Di kode: `TOKOH_REFERENSI` dan `<TokohRef nomor={1..5} />` di
`remotion3d/src/tokoh/Pemain.tsx`. Lembar banding (referensi di kiri, render di kanan) dibuat dari
komposisi `Pratinjau` adegan 11-15.

| No | Gambar | Yang ditiru | Yang diganti (syarat tetap) |
| --- | --- | --- | --- |
| 1 | ref_karakter_1 | rambut hitam acak, kacamata kotak, kulit terang, jaket hitam bergaris putih di lengan, celana hitam bermotif, sepatu hitam | logo merek di dada dihapus; tiga garis merek jadi dua garis; motif kartun berlisensi di celana jadi bintang merah muda dan putih |
| 2 | ref_karakter_2 | rambut putih acak, kacamata bulat, kemeja seragam putih berkerah, dasi biru, celana putih | emblem sekolah, jepit dan motif salib dihapus |
| 3 | ref_karakter_3 | cewek, rambut hitam panjang, pita hitam besar, jepit putih, kacamata bulat, pipi merah, kulit putih, kaos hitam, sepatu bot hitam | tulisan di kaos dihapus; rok pendek jadi **rok panjang**, kaki tertutup stoking hitam |
| 4 | ref_karakter_4 | rambut abu-perak acak, mata biru setengah terpejam, kemeja hitam terbuka, lengan digulung, celana hitam robek, rantai perak, sepatu putih tebal | kemeja terbuka diberi **baju dalam putih**; tato dan aksesori salib/tanduk di kepala dihapus |
| 5 | ref_karakter_5 | rambut hitam acak lebat, kacamata kotak, rompi abu terbuka di atas kaos gelap, lengan hitam, kalung perak, celana kotak-kotak, sepatu putih | gambar di kaos diganti polos |

Semua tokoh tetap: badan kotak tinggi 1,3 satuan, tangan capit huruf C tanpa jari, rambut helai bergerak.

## Belum diputuskan
- Referensi mana yang jadi "aku" dan mana yang Bagas (aturan 6 masih menulis "aku" dengan jepit bintang
  oranye dan kaos logo tokek). Preset lama `BAJU_AKU` dan `BAJU_BAGAS_CONTOH` belum diubah sampai Bagas menjawab.
- Maskot Tokek ditunda Bagas; tidak ditampilkan.

## Figuran
`<Warga>` dan `<Sekitar>` tetap dipakai untuk latar ramai (aturan 1 dan 6). Mereka bukan tokoh cerita.
