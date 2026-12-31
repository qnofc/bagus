// Semua angka tetap dari aturan produksi bagus-animation (docs/aturan.md).
// Kalau Bagus merevisi, ubah DI SINI (satu sumber), lalu catat di docs/aturan.md.

// ---- 1. Dasar (aturan bagian 1) ----
export const VIDEO = {
  lebar: 1080,
  tinggi: 1920,
  fps: 30,
  durasiDetik: 120, // 2 menit; jangan dipendekkan demi hemat
} as const;

// ---- 6. Tokoh (bagian 6) ----
export const TOKOH = {
  tinggi: 1.3, // satuan dunia 3D
  langkahDewasa: 0.42,
  langkahRok: 0.17, // kode terbaru; contoh disetujui 0.13
  jarakTelapakMaksRok: 0.17, // meter, pengaman langkah ber-rok
  lansia: {jalan: 0.34, bungkukDerajat: 13},
} as const;

// ---- 8. Gerak (bagian 8, patokan "Cuma Ibu" v3) ----
export const GERAK = {
  GOYANG: 0.3,
  TEKAN: 0.45,
  tekanPendengar: 0.25, // dikali TEKAN
  gesturTenang: 0.45,
  gesturHeboh: 0.85,
  tahanGesturDetik: 1.0,
  tahanMukaMinDetik: 0.6,
  // hasil yang diukur takar.py (nilai tengah)
  badanCmPerDetik: 5,
  tanganCmPerDetik: 7,
} as const;

// ---- 7. Si Tokek (bagian 7) ----
export const TOKEK = {
  kepalaMinPx: 310,
  tahanMinDetik: 1.15,
  reaksiUtama: {kepalaPx: 390, tahanDetik: 1.8},
} as const;

export const EKSPRESI_TOKEK = {
  kabarBaik: ['Senang', 'Semangat', 'Bintang', 'Hype', 'Menang', 'Melayang'],
  orangLainSial: ['Tertawa', 'Kedip', 'Licik', 'Merencana'],
  dipuji: ['PD', 'Bangga', 'Malu', 'Terharu'],
  dihina: ['Tsundere', 'Marah', 'Menangis'],
  dituduh: ['Gugup', 'Cemas'],
  kabarMendadak: ['Kaget', 'Syok', 'Bingung', 'Pusing'],
  disuruhBosan: ['Ngantuk', 'Menguap', 'Loyo', 'Pasrah', 'Putus Asa'],
  dimanjaSelesai: ['Manja', 'Lega'],
} as const;
export type EkspresiTokek =
  (typeof EKSPRESI_TOKEK)[keyof typeof EKSPRESI_TOKEK][number];

// ---- 10. Cahaya (bagian 10) ----
export type JamCerita = 'pagi' | 'siang' | 'sore' | 'malam';
export const CAHAYA: Record<
  JamCerita,
  {
    matahari: string;
    kekuatan: number;
    langit: number;
    kabut: string;
    kabutKerapatan: number;
    pajanan: number;
  }
> = {
  siang: {matahari: '#fff0d6', kekuatan: 4.1, langit: 1.75, kabut: '#c3d9ea', kabutKerapatan: 0.0032, pajanan: 0.95},
  pagi: {matahari: '#ffe2b4', kekuatan: 4.7, langit: 1.6, kabut: '#f0e4d2', kabutKerapatan: 0.006, pajanan: 0.93},
  sore: {matahari: '#ffc98a', kekuatan: 5.2, langit: 1.6, kabut: '#f0cfa8', kabutKerapatan: 0.0034, pajanan: 0.88},
  // malam: tambah lampu hangat di adegan, jangan biru ungu rata
  malam: {matahari: '#b4c8ff', kekuatan: 2.1, langit: 2.6, kabut: '#33467e', kabutKerapatan: 0.0075, pajanan: 1.12},
};

// ---- 11. Color grading (bagian 11) ----
export const GRADING = {
  padu: 1, // uPadu
  bayangan: [0.66, 0.88, 1.06] as [number, number, number],
  angkatHitam: [0, 0.01, 0.026] as [number, number, number],
  terang: [1.035, 1.0, 0.935] as [number, number, number],
  kontrasS: 0.42,
  vignette: 0.16,
  // warna dasar sebelum grading
  saturasi: 1.0,
  kontrasDasar: 1.08,
  hangatDasar: [1.035, 1.0, 0.95] as [number, number, number],
  filmik: 0.7,
  // lapisan kamera
  celah: 0.85, // kekuatan ambient occlusion
  bloom: 0.07,
  toneMapping: 'Neutral' as const,
};

// ---- 13. Subtitle & watermark (bagian 13) ----
export const SUBTITLE = {
  minTampilDetik: 0.14,
  font: 'Lilita One',
  atas: {ukuranPx: 86, warna: '#ffffff', hurufBesar: true},
  bawah: {ukuranPx: 54, warna: '#ff9a4a'},
  tepi: '#3b1f0e', // coklat tua
  dariBawahPx: 400,
} as const;

export const WATERMARK = {
  lebarPx: 300,
  atasPx: 150,
  kiriPx: 36,
  berkas: 'watermark_bagus-animation.png', // taruh di remotion3d/public/
} as const;

// ---- 9 & 12. Waktu gambar & kamera ----
export const WAKTU = {
  gambarSebelumKataDetik: 0.1,
  gambarSebelumKataGantiDetik: 0.4,
  sepiMaksDetik: 1.63,
} as const;

// ---- Pola kamera dari video referensi gerak Bagus (docs/referensi_gerak.md) ----
// Aturan Bagus tetap menang: tidak ada bagian sepi > 1,63 dtk, satu gerak bermakna per gambar.
export const KAMERA_REF = {
  tahanDetik: [1.0, 2.0] as [number, number], // tahan sebelum/sesudah gerak
  gerakCepatDetik: [0.3, 0.5] as [number, number], // pindah cepat (push-in, geser) lalu mendarat
  sapuanDetik: 0.4, // garis sapu sebelum/sesudah
  // dari motion.json (OpenCV optical flow) kedua video referensi:
  drift_persen_lebar_per_dtk: [0.9, 2.9] as [number, number], // kamera tetap bergerak pelan saat "diam"
  zoom_masuk_persen_per_dtk: 0.9, // dorong masuk pelan terus-menerus
  jarak_gerak_cepat_dtk: [2.3, 3.1] as [number, number], // irama pindah cepat (video 2)
} as const;

// ---- 14. Audio (bagian 14) ----
export const AUDIO = {
  sfx: {saatBicara: -10.4, saatDiam: -4.4},
  backsound: {saatBicara: -18, saatDiam: -13.2, fadeAkhirDetik: 1.5},
  suaraTempat: {saatBicara: -19.6, saatDiam: -14.5},
  akhirLufs: [-11, -10] as [number, number],
  puncakDbtp: -1,
  aacKbps: 320,
  tokek: {jedaSisipMaks: 0.15, terdengarMaks: 0.35},
} as const;

// ---- 15. Render ----
export const RENDER = {
  pekerjaMaks: 4, // lebih dari 4: memori habis, gambar gelap
} as const;
