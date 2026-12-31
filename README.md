# TOKEKK VERSE: mesin animasi 3D (Animasi Bagas)

Short animasi 3D tegak 1080x1920, 30 fps, 2 menit. Remotion + three.js, suara ElevenLabs,
waktu kata dari whisper, dirakit ffmpeg.

- Panduan kerja Claude: [`CLAUDE.md`](CLAUDE.md)
- Aturan produksi lengkap: [`docs/aturan.md`](docs/aturan.md)
- Gaya tokoh: [`docs/karakter.md`](docs/karakter.md) · Referensi gerak: [`docs/referensi_gerak.md`](docs/referensi_gerak.md)
- Yang belum jadi: [`docs/belum_jadi.md`](docs/belum_jadi.md)

## Mulai (sekali per mesin)
```bash
bash alat/pasang_skill.sh --whisper
bash remotion3d/alat_render/siap.sh      # render gambar uji ke remotion3d/out/siap.png
```

## Coba komposisi contoh
```bash
cd remotion3d
npx remotion studio src/index.ts          # pratinjau
npx remotion render src/index.ts Contoh out/contoh.mp4
```

Video, bingkai render, dan `.env` tidak masuk repo.
