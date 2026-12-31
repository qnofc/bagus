// Jadwal contoh (aturan 9 langkah 2). Tiap episode punya src/<nama>/jadwal.ts sendiri:
// detik mulai tiap potongan, transisi, siapa bicara kapan, dan kata subtitle.
// Untuk episode asli, waktu kata diisi dari whisper (alat/whisper_kata.py), bukan dikira-kira.
import type {Kata} from '../ui/Subtitle';

export const DURASI_DETIK = 6;

// Kata contoh (BUKAN naskah episode): pembuka gaya "Di kota ini, ..."
export const KATA: Kata[] = [
  {kata: 'Di', inggris: 'In', mulai: 0.3, selesai: 0.5},
  {kata: 'kota', inggris: 'this', mulai: 0.5, selesai: 0.8},
  {kata: 'ini', inggris: 'town', mulai: 0.8, selesai: 1.1},
  {kata: 'tiap', inggris: 'every time', mulai: 1.15, selesai: 1.45},
  {kata: 'bilang', inggris: 'you say', mulai: 1.45, selesai: 1.8},
  {kata: 'otw', inggris: 'on my way', mulai: 1.8, selesai: 2.3},
  {kata: 'langsung', inggris: 'you instantly', mulai: 2.35, selesai: 2.8},
  {kata: 'nyampe', inggris: 'arrive', mulai: 2.8, selesai: 3.4},
];

// Selang detik "aku" bicara (mulut bergerak). Di contoh ini narator yang bicara, jadi kosong.
export const AKU_BICARA: [number, number][] = [];

export const POTONGAN = [
  {mulai: 0, nama: 'pembuka jarak sedang, kamera mendekat', transisi: 'potong'},
  {mulai: 3.4, nama: 'aku jalan, warga bereaksi', transisi: 'lanjut'},
] as const;
