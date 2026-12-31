// Pustaka gestur (aturan 8). Tiap gestur: ancang-ancang -> aksi -> mendarat -> memantul -> tahan ~1 dtk.
// Baru beberapa yang dibuat; sisanya dari daftar 101 gestur ditambah per episode di sini,
// dengan nama persis seperti daftar Bagas supaya mudah dicari.
import {GERAK} from '../konfigurasi';

export type NamaGestur =
  | 'Sini sini'
  | 'Kepal menang'
  | 'Tunjuk tegas'
  | 'Angguk mantap'
  | 'Aku?'
  | 'Menoleh panik';

export type PoseGestur = {
  kananX: number;
  kananZ: number;
  kiriX: number;
  kiriZ: number;
  angguk: number;
  toleh: number;
  condong: number;
};

const NOL: PoseGestur = {kananX: 0, kananZ: 0, kiriX: 0, kiriZ: 0, angguk: 0, toleh: 0, condong: 0};

/** Amplop gerak: 0..1 dengan ancang-ancang kecil negatif, pantulan, lalu tahan. */
const amplop = (u: number) => {
  if (u < 0) return 0;
  if (u < 0.12) return -0.15 * Math.sin((u / 0.12) * Math.PI); // ancang-ancang
  if (u < 0.35) {
    const k = (u - 0.12) / 0.23;
    return k * k * (3 - 2 * k) * 1.08; // aksi, sedikit lewat
  }
  if (u < 0.45) return 1.08 - 0.08 * ((u - 0.35) / 0.1); // mendarat & memantul
  if (u < 0.85) return 1; // tahan
  const k = (u - 0.85) / 0.15;
  return 1 - k * k * (3 - 2 * k); // kembali
};

const LAMA = GERAK.tahanGesturDetik + 0.6; // total detik satu gestur

export const gestur = (daftar: {nama: NamaGestur; mulai: number; kuat?: number}[], t: number): PoseGestur => {
  const p = {...NOL};
  for (const g of daftar) {
    const u = (t - g.mulai) / LAMA;
    if (u < 0 || u > 1) continue;
    const a = amplop(u) * (g.kuat ?? GERAK.gesturTenang);
    switch (g.nama) {
      case 'Sini sini':
        p.kananX += -2.2 * a;
        p.kananZ += 0.3 * a + Math.sin(t * 12) * 0.25 * a;
        break;
      case 'Kepal menang':
        p.kananX += -2.6 * a;
        p.kananZ += 0.2 * a;
        p.condong += -0.05 * a;
        break;
      case 'Tunjuk tegas':
        p.kananX += -1.5 * a;
        p.condong += 0.06 * a;
        break;
      case 'Angguk mantap':
        p.angguk += Math.max(0, Math.sin(u * Math.PI * 4)) * 0.35 * a;
        break;
      case 'Aku?':
        p.kananX += -1.1 * a;
        p.kananZ += -0.9 * a;
        p.toleh += 0.15 * a;
        break;
      case 'Menoleh panik':
        p.toleh += Math.sin(t * 10) * 0.6 * a;
        break;
    }
  }
  return p;
};
