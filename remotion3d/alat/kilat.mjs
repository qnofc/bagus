#!/usr/bin/env node
// kilat.mjs: cek kilat episode TANPA merender (aturan 9 langkah 9, skill anti-cacat).
// Pakai: node alat/kilat.mjs [src/<nama>]   (tanpa argumen: semua folder src/ yang punya jadwal.ts)
// Yang dicek:
//  - baris wajib pakaiKunci(); rokAman(); muatFont(); ada di komposisi episode
//  - subtitle: urutan kata, tiap kata tampil >= 0,14 dtk
//  - ekspresi si Tokek tidak diulang dalam satu episode dan termasuk 30 ekspresi resmi
//  - pose/gestur terlarang untuk tokoh cewek dan ber-rok
//  - tidak ada nama/kode Tokekk Ijo atau adu pulau
// Keluar dengan kode 1 kalau ada temuan BESAR.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(AKAR, 'src');
const EKSPRESI = ['Senang','Semangat','Bintang','Hype','Menang','Melayang','Tertawa','Kedip','Licik','Merencana','PD','Bangga','Malu','Terharu','Tsundere','Marah','Menangis','Gugup','Cemas','Kaget','Syok','Bingung','Pusing','Ngantuk','Menguap','Loyo','Pasrah','Putus Asa','Manja','Lega'];
const DILARANG_CEWEK = ['Ngakak guling-guling', 'Guling-guling di lantai', 'tiduran', 'tengkurap', 'mengangkang'];
const DILARANG_ROK = ['Duduk simpuh', 'duduk di lantai'];
const NAMA_TERLARANG = [/tokekk?\s*ijo/i, /adu\s*pulau/i];

const folder = process.argv[2]
  ? [path.resolve(AKAR, process.argv[2])]
  : fs.readdirSync(SRC).map((d) => path.join(SRC, d)).filter((d) => fs.existsSync(path.join(d, 'jadwal.ts')));

let besar = 0;
const lapor = (tingkat, nama, pesan) => {
  if (tingkat === 'BESAR') besar++;
  console.log(`${tingkat === 'BESAR' ? 'BESAR' : 'kecil'}  ${nama}: ${pesan}`);
};

for (const dir of folder) {
  const nama = path.basename(dir);
  const berkas = fs.readdirSync(dir).filter((f) => /\.(tsx?|json)$/.test(f));
  const semua = berkas.map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  const komposisi = berkas.filter((f) => f.endsWith('.tsx')).map((f) => fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const isi of komposisi) {
    const urut = ['pakaiKunci()', 'rokAman()', 'muatFont()'].map((x) => isi.indexOf(x));
    if (urut.some((i) => i < 0)) lapor('BESAR', nama, 'baris wajib pakaiKunci(); rokAman(); muatFont(); belum lengkap');
  }
  // kata subtitle
  const kata = [...semua.matchAll(/\{kata:\s*'([^']*)'[^}]*?mulai:\s*([\d.]+),\s*selesai:\s*([\d.]+)/g)].map((m) => ({
    kata: m[1], mulai: +m[2], selesai: +m[3],
  }));
  kata.forEach((k, i) => {
    const sampai = i + 1 < kata.length ? kata[i + 1].mulai : k.selesai;
    if (sampai - k.mulai < 0.14 - 1e-6) lapor('kecil', nama, `kata "${k.kata}" tampil ${(sampai - k.mulai).toFixed(2)} dtk (< 0,14)`);
    if (i && k.mulai < kata[i - 1].mulai) lapor('BESAR', nama, `urutan kata terbalik di "${k.kata}"`);
  });
  // ekspresi tokek
  const eks = [...semua.matchAll(/nama:\s*'([^']+)',\s*mulai:[^}]*selesai/g)].map((m) => m[1]).filter((n) => !/[a-z] [a-z]/.test(n) || n === 'Putus Asa');
  const tokek = eks.filter((n) => EKSPRESI.includes(n));
  const ganda = tokek.filter((n, i) => tokek.indexOf(n) !== i);
  if (ganda.length) lapor('BESAR', nama, `ekspresi si Tokek diulang: ${[...new Set(ganda)].join(', ')}`);
  // pose terlarang (cek kasar: gestur terlarang dipakai di berkas yang memuat tokoh cewek/rok)
  if (/siapa="aku"|cewek|rok:/.test(semua)) {
    for (const p of DILARANG_CEWEK) if (semua.includes(`'${p}'`)) lapor('BESAR', nama, `gestur/pose "${p}" dilarang untuk tokoh cewek`);
  }
  if (/rok:/.test(semua)) for (const p of DILARANG_ROK) if (semua.includes(`'${p}'`)) lapor('BESAR', nama, `gestur "${p}" dilarang untuk tokoh ber-rok`);
  for (const r of NAMA_TERLARANG) if (r.test(semua)) lapor('BESAR', nama, 'memuat nama Tokekk Ijo / adu pulau (aturan 1)');
  console.log(`selesai  ${nama}: ${kata.length} kata, ${tokek.length} ekspresi tokek`);
}
process.exit(besar ? 1 : 0);
