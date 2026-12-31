---
name: sinkron
description: Cek apakah subtitle, gambar, teks, SFX, gestur, dan ekspresi si Tokek sudah PAS atau BELUM PAS dengan suara. Dipakai sesudah kata.json ada, di tiap draf, dan sebelum render penuh.
---
# Sinkron: sudah pas atau belum

```bash
.venv/bin/python alat/sinkron.py --kata episode/<nama>/kata.json --suara <draf.mp4 atau suara.wav> \
  --kejadian episode/<nama>/kejadian.json --keluar episode/<nama>/periksa
```

`kejadian.json` berisi kejadian penting yang harus jatuh di katanya:
```json
[
  {"jenis": "gambar", "detik": 2.40, "kata": "nyampe", "gambar_baru": true, "catatan": "aku muncul"},
  {"jenis": "sfx", "detik": 2.36, "kata_ke": 6, "catatan": "whoosh"},
  {"jenis": "tokek", "detik": 3.42, "kata": "nyampe", "catatan": "Kaget"}
]
```
(`kata` + opsional `ke` untuk kata yang muncul berkali-kali, atau `kata_ke` = indeks mulai 0.)

Yang diukur:
1. Subtitle tampil >= 0,14 dtk, urutan benar.
2. Subtitle vs suara: tiap kata punya bunyi yang mulai dalam 0,12 dtk. Kalau semuanya bergeser sama,
   alat menyebut geseran yang perlu (mis. "+0,25 dtk").
3. Gambar/teks/tokoh/gestur/SFX: paling cepat 0,1 dtk sebelum kata (0,4 kalau gambar baru), paling lambat kata habis.
4. Ekspresi Tokek: mulai tepat sesudah kata yang menyindir selesai (0 sampai +0,3 dtk).

Putusan **PAS** atau **BELUM PAS** di `periksa/sinkron.md`. BELUM PAS = betulkan jadwal, lalu ulangi.
`boleh_kirim.py` menolak video kalau sinkron belum PAS.
