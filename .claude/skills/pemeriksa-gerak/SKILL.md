---
name: pemeriksa-gerak
description: Pemeriksa kedua yang menilai gerakan dari gambar berurutan pada draf dan video jadi. gerak.py membuat lembarnya, pemeriksa menulis temuan, semua cacat dibereskan.
---
# Pemeriksa gerak (pemeriksa kedua)

1. `.venv/bin/python alat/gerak.py <draf.mp4>` -> `gerak_out/<nama>/`: lembar 10/dtk, `energi.png`, `temuan.md`.
2. Sebaiknya dijalankan oleh sub-agen terpisah (mata kedua) yang hanya diberi lembar dan aturan
   bagian 8, bukan oleh sesi yang membuat animasinya.
3. Pemeriksa membuka semua lembar dengan Read, lalu menulis temuan di bagian
   "Temuan pemeriksa kedua" di `temuan.md`, dengan detik dan bingkainya:
   tembus, telapak melayang/tergeser, sendi menyentak, mematung, benda muncul/hilang/pindah tangan,
   kata kerja tak terbaca tanpa suara, muka nyengir panik (dilarang), aurat/rok.
4. Tanda merah dari alat (SENTAK, KEDIP) dinilai: potongan adegan sengaja = boleh; selain itu cacat.
5. Semua temuan dibereskan, lalu ulangi sampai bersih. Dipakai pada draf DAN video jadi.
