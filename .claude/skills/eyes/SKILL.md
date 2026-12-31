---
name: eyes
description: Membedah video contoh (channel acuan atau episode lama): potongan adegan, tempo, warna, terang, gerak. Dipakai sebelum meniru gaya dan saat membandingkan hasil dengan "Ditolak".
---
# Eyes

```bash
.venv/bin/python alat/eyes.py index   contoh.mp4     # potongan + tempo
.venv/bin/python alat/eyes.py dna     contoh.mp4     # tempo, warna, terang, gerak + lembar potongan
.venv/bin/python alat/eyes.py compare a/dna.json b/dna.json
```
Hasil `dna` di `eyes_out/<nama>/` (dna.json + lembar satu bingkai per potongan, buka dengan Read).

Pakai untuk: potongan per menit, lama rata potongan, gerak rata, terang/kontras/saturasi,
porsi warna hangat. Bandingkan episode baru dengan "Ditolak": tempo dan warna harus setara.

Ingat aturan 1: dari channel lain yang diambil hanya caranya (gerak, kamera, tempo), bukan tokoh,
nama, logo, lagu, atau cerita. Catatan: ini versi buatan sendiri dengan perintah sama seperti
alat "eyes" di aturan; teks di layar belum dibaca otomatis.
