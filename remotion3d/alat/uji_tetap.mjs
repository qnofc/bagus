#!/usr/bin/env node
// uji_tetap.mjs: uji yang selalu dijalankan supaya cacat lama tidak kembali.
// Pakai: node alat/uji_tetap.mjs
// 1. Angka di src/konfigurasi.ts harus sama dengan docs/aturan.md (tidak boleh melenceng diam-diam).
// 2. Komponen wajib ada (<Pemain> <Warga> <Sekitar> <Lalang> <SiTokek>, KameraNyata).
// 3. Tangan capit huruf C (torus terbuka) dipakai di Badan, bukan jari.
// 4. Rok menutup sampai bawah lutut dan langkah ber-rok dibatasi 0,17.
// Tambahkan uji baru di sini tiap kali cacat baru ditemukan (skill anti-cacat).
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const baca = (p) => fs.readFileSync(path.join(AKAR, p), 'utf8');
const konf = baca('src/konfigurasi.ts');
let gagal = 0;
const uji = (nama, ok) => {
  console.log(`${ok ? 'lulus' : 'GAGAL'}  ${nama}`);
  if (!ok) gagal++;
};
const ada = (teks) => konf.includes(teks);

uji('ukuran 1080x1920, 30 fps, 120 dtk', ada('lebar: 1080') && ada('tinggi: 1920') && ada('fps: 30') && ada('durasiDetik: 120'));
uji('tinggi tokoh 1,3', ada('tinggi: 1.3'));
uji('GOYANG 0.3, TEKAN 0.45, pendengar 0.25', ada('GOYANG: 0.3') && ada('TEKAN: 0.45') && ada('tekanPendengar: 0.25'));
uji('kuat gestur 0,45-0,85', ada('gesturTenang: 0.45') && ada('gesturHeboh: 0.85'));
uji('langkah dewasa 0,42, ber-rok 0,17, telapak 0,17', ada('langkahDewasa: 0.42') && ada('langkahRok: 0.17') && ada('jarakTelapakMaksRok: 0.17'));
uji('lansia 0,34 m/dtk, bungkuk 13°', ada('jalan: 0.34') && ada('bungkukDerajat: 13'));
uji('tokek 310 px 1,15 dtk; reaksi utama 390 px 1,8 dtk', ada('kepalaMinPx: 310') && ada('tahanMinDetik: 1.15') && ada('kepalaPx: 390') && ada('tahanDetik: 1.8'));
uji('cahaya siang', ada("matahari: '#fff0d6', kekuatan: 4.1, langit: 1.75, kabut: '#c3d9ea', kabutKerapatan: 0.0032, pajanan: 0.95"));
uji('cahaya pagi', ada("matahari: '#ffe2b4', kekuatan: 4.7, langit: 1.6, kabut: '#f0e4d2', kabutKerapatan: 0.006, pajanan: 0.93"));
uji('cahaya sore', ada("matahari: '#ffc98a', kekuatan: 5.2, langit: 1.6, kabut: '#f0cfa8', kabutKerapatan: 0.0034, pajanan: 0.88"));
uji('cahaya malam', ada("matahari: '#b4c8ff', kekuatan: 2.1, langit: 2.6, kabut: '#33467e', kabutKerapatan: 0.0075, pajanan: 1.12"));
uji('grading', ada('bayangan: [0.66, 0.88, 1.06]') && ada('angkatHitam: [0, 0.01, 0.026]') && ada('terang: [1.035, 1.0, 0.935]') && ada('kontrasS: 0.42') && ada('vignette: 0.16'));
uji('warna dasar', ada('kontrasDasar: 1.08') && ada('hangatDasar: [1.035, 1.0, 0.95]') && ada('filmik: 0.7') && ada('celah: 0.85') && ada('bloom: 0.07'));
uji('subtitle 86/54 px, #ff9a4a, 400 px, 0,14 dtk', ada('ukuranPx: 86') && ada('ukuranPx: 54') && ada("'#ff9a4a'") && ada('dariBawahPx: 400') && ada('minTampilDetik: 0.14'));
uji('watermark 300 / 150 / 36', ada('lebarPx: 300') && ada('atasPx: 150') && ada('kiriPx: 36'));
uji('audio SFX -10,4/-4,4, backsound -18/-13,2, tempat -19,6/-14,5', ada('saatBicara: -10.4') && ada('saatDiam: -4.4') && ada('saatBicara: -18') && ada('saatDiam: -13.2') && ada('saatBicara: -19.6') && ada('saatDiam: -14.5'));
uji('pekerja render maks 4', ada('pekerjaMaks: 4'));
for (const f of ['Pemain', 'Warga', 'Sekitar', 'Lalang', 'SiTokek']) uji(`komponen <${f}> ada`, fs.existsSync(path.join(AKAR, `src/tokoh/${f}.tsx`)));
const dunia = baca('src/r3/DuniaBaru.tsx');
uji('KameraNyata di src/r3/DuniaBaru.tsx', dunia.includes('export const KameraNyata'));
const badan = baca('src/tokoh/Badan.tsx');
uji('tangan capit C (torus terbuka), tanpa jari', badan.includes('torusGeometry') && badan.includes('Math.PI * 1.45') && !/jari\s*=/.test(badan));
uji('rok silinder menutup & langkah lewat langkahAman()', badan.includes('cylinderGeometry args={[0.2, 0.27') && badan.includes('langkahAman('));
uji('mulut hanya bergerak saat tokoh bicara', badan.includes('const buka = lagiBicara ?'));
process.exit(gagal ? 1 : 0);
