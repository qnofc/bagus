---
name: anti-cacat
description: Mencegah dan mengukur cacat gerak sebelum render (tembus, melayang, sentakan, mematung, rok/aurat). Dipakai saat membuat atau mengubah adegan bagus-animation.
---
# Anti-cacat

1. **Pasang pengunci**: baris pertama komposisi `pakaiKunci(); rokAman(); muatFont();`.
   Sentuhan (duduk, naik, pegang, telepon) lewat `src/kunci/` (`dudukDi`, `TITIK`), jangan mengira angka.
   Langkah ber-rok lewat `langkahAman()`; pose dicek `cekPose()`.
2. **Cek kilat tanpa render**: `cd remotion3d && node alat/kilat.mjs src/<nama> && node alat/uji_tetap.mjs && npx tsc --noEmit`.
3. **Lihat cepat**: `npx remotion still src/index.ts <Komposisi> out/cek.png --frame=<n> --scale=0.5`, buka dengan Read.
4. **6 sudut** untuk duduk/naik/pegang/telepon/peluk: `python3 alat/sudut.py <Komposisi> <detik>`.
5. **Betulkan**, lalu render ulang yang berubah saja (`alat_render/ulang.sh` untuk render penuh).
6. **Buat uji untuk cacat baru** di `remotion3d/alat/uji_tetap.mjs` supaya tidak kembali.

Cacat besar wajib bersih: tembus kelihatan, muka tertutup, orang/benda hilang mendadak,
layar berkedip, gambar tidak pas narasi, suara salah. Aurat dan rok tidak pernah sepele.
