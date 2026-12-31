// Tiga baris wajib di awal tiap episode (aturan 9 langkah 7 dan aturan 6):
//   pakaiKunci(); rokAman(); muatFont();
// Komponen tokoh memeriksa status ini. Episode yang lupa memanggilnya
// akan ditolak oleh kilat.mjs dan memunculkan peringatan saat render.
import {continueRender, delayRender, staticFile} from 'remotion';
import {TOKOH} from '../konfigurasi';

type Status = {kunci: boolean; rok: boolean; font: boolean; peringatan: string[]};

const g = globalThis as unknown as {__bagusAnimation?: Status};
export const status = (): Status => {
  if (!g.__bagusAnimation) g.__bagusAnimation = {kunci: false, rok: false, font: false, peringatan: []};
  return g.__bagusAnimation;
};

export const peringatkan = (pesan: string) => {
  const s = status();
  if (!s.peringatan.includes(pesan)) {
    s.peringatan.push(pesan);
    console.warn('[bagus-animation] ' + pesan);
  }
};

/** Kunci sentuhan: posisi duduk/pegang/telepon dihitung dari titik kunci, bukan dikira-kira. */
export const pakaiKunci = () => {
  status().kunci = true;
};

/** Pengaman rok: rok selalu menutup, langkah ber-rok dibatasi, pose terlarang ditolak. */
export const rokAman = () => {
  status().rok = true;
};

/** Font subtitle Lilita One (aturan 13), dimuat dari public/font (tanpa internet saat render). */
export const muatFont = () => {
  const s = status();
  if (s.font || typeof document === 'undefined') return;
  s.font = true;
  const handle = delayRender('muat font Lilita One');
  const muka = [
    new FontFace('Lilita One', `url(${staticFile('font/lilita-one-latin-400-normal.woff2')}) format('woff2')`, {
      weight: '400',
      unicodeRange: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2212',
    }),
    new FontFace('Lilita One', `url(${staticFile('font/lilita-one-latin-ext-400-normal.woff2')}) format('woff2')`, {
      weight: '400',
      unicodeRange: 'U+0100-024F, U+1E00-1EFF, U+2C60-2C7F, U+A720-A7FF',
    }),
  ];
  Promise.all(muka.map((f) => f.load().then((m) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(m))))
    .then(() => continueRender(handle))
    .catch((e) => {
      peringatkan('Font Lilita One gagal dimuat: ' + String(e));
      continueRender(handle);
    });
};

// ---------- Titik kunci sentuhan ----------
// Semua tokoh tingginya TOKOH.tinggi. Titik di bawah relatif ke telapak (y=0).
const T = TOKOH.tinggi;
export const TITIK = {
  pinggul: T * 0.42,
  bahu: T * 0.72,
  telinga: T * 0.86,
  ubunUbun: T,
  tanganDepan: [0, T * 0.5, 0.18] as const,
};

/**
 * Duduk di benda setinggi `tinggiDudukan`: kembalikan seberapa jauh badan harus
 * turun supaya pinggul tepat di dudukan (bukan tembus, bukan melayang).
 */
export const dudukDi = (tinggiDudukan: number) => {
  if (!status().kunci) peringatkan('dudukDi() dipanggil tanpa pakaiKunci()');
  return tinggiDudukan - TITIK.pinggul;
};

/** Langkah aman: tokoh ber-rok tidak melebihi batas jarak telapak. */
export const langkahAman = (panjang: number, berRok: boolean) => {
  if (!berRok) return panjang;
  if (!status().rok) peringatkan('Tokoh ber-rok dipakai tanpa rokAman()');
  return Math.min(panjang, TOKOH.langkahRok, TOKOH.jarakTelapakMaksRok);
};

/** Pose yang dilarang untuk tokoh cewek (aturan 6 & 8). */
export const POSE_CEWEK_DILARANG = [
  'tiduran',
  'tengkurap',
  'mengangkang',
  'membungkuk ke kamera',
  'kamera bawah ke rok',
  'Ngakak guling-guling',
  'Guling-guling di lantai',
] as const;
export const POSE_ROK_DILARANG = ['Duduk simpuh', 'duduk di lantai'] as const;

export const cekPose = (pose: string, cewek: boolean, berRok: boolean) => {
  if (cewek && (POSE_CEWEK_DILARANG as readonly string[]).includes(pose)) {
    throw new Error(`Pose "${pose}" dilarang untuk tokoh cewek (aturan 6/8).`);
  }
  if (berRok && (POSE_ROK_DILARANG as readonly string[]).includes(pose)) {
    throw new Error(`Pose "${pose}" dilarang untuk tokoh ber-rok (aturan 8).`);
  }
};
