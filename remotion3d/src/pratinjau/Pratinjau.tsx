// Komposisi PRATINJAU: gambar diam untuk melihat tampilan tokoh dan latar sebelum episode.
// BUKAN episode. Pilih adegan lewat props: npx remotion still src/index.ts Pratinjau out/x.png --props='{"adegan":1}'
// 1 jalan kota (gambar lebar)  2 aku, Bagas, cewek pita di taman  3 warga ramai bereaksi
// 4 muka dekat "aku"  5 muka dekat Bagas  6 kampung  7 dua cowok usulan di taman
// Maskot Tokek sengaja tidak ditampilkan: masih ditunda Bagas (31 Des 2026).
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {CanvasTexture, RepeatWrapping, SRGBColorSpace} from 'three';
import {muatFont, pakaiKunci, rokAman} from '../kunci';
import {Dunia, KameraNyata, Panggung} from '../r3/DuniaBaru';
import {Kamera, TitikKamera} from '../r3/Kamera';
import {Pemain} from '../tokoh/Pemain';
import {Warga} from '../tokoh/Warga';
import {Lalang} from '../tokoh/Lalang';
import {Baju} from '../tokoh/Badan';
import {NamaGestur} from '../tokoh/gestur';
import {Awan, Pohon, Ruko, Rumput, Tanah} from '../latar/Latar';
import {Watermark} from '../ui/Watermark';
import type {JamCerita} from '../konfigurasi';

pakaiKunci();
rokAman();
muatFont();

export type PratinjauProps = {adegan: number};

// ---------- tokoh usulan dari gambar referensi Bagas (gaya saja, tanpa logo/merek) ----------
/** Bagas versi referensi: jaket hitam lengan garis putih, celana kotak abu, sepatu putih. */
const BAJU_BAGAS: Baju = {
  kulit: '#f1d6b8',
  rambut: '#121014',
  kaos: '#18181b',
  lengan: '#e8e8e8',
  celana: '#55555c',
  motifCelana: 'kotak',
  sepatu: '#f2f2f2',
  sepatuSol: '#cfcfcf',
};
/** Cowok rambut putih: kemeja putih, kerah, dasi biru (tanpa emblem dan salib). */
const BAJU_RAMBUT_PUTIH: Baju = {
  kulit: '#f3d4b2',
  rambut: '#eeeeee',
  kaos: '#f4f4f4',
  kerah: '#ffffff',
  dasi: '#3557a8',
  celana: '#e2e2e2',
  sepatu: '#2a2a2a',
  sepatuSol: '#f0f0f0',
};
/** Cowok rambut abu: kemeja hitam terbuka DENGAN baju dalam putih, celana hitam, sepatu putih. */
const BAJU_RAMBUT_ABU: Baju = {
  kulit: '#e9c7a2',
  rambut: '#a9a7ad',
  kaos: '#141416',
  bajuDalam: '#f0f0f0',
  celana: '#1b1b1e',
  sepatu: '#f2f2f2',
  sepatuSol: '#d8d8d8',
};
/** Cewek pita hitam: kaos hitam, ROK PANJANG hitam, kaki tertutup, sepatu bot hitam. */
const BAJU_CEWEK_PITA: Baju = {
  kulit: '#f6e2d4',
  rambut: '#111013',
  kaos: '#1a1a1d',
  celana: '#1a1a1d',
  rok: '#1f1f23',
  sepatu: '#151517',
  pita: '#4a4a55', // sedikit lebih terang dari rambut supaya bentuk pita terbaca
};

// ---------- bahan latar tambahan untuk pratinjau ----------
const useTeksturTanah = () =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d')!;
    x.fillStyle = '#9a7a55';
    x.fillRect(0, 0, 256, 256);
    let seed = 11;
    const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 900; i++) {
      const v = 110 + r() * 60;
      x.fillStyle = `rgba(${v + 20},${v},${v - 30},0.5)`;
      x.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 4);
    }
    const t = new CanvasTexture(c);
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(8, 8);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, []);

const Aspal: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -6]} receiveShadow>
      <planeGeometry args={[4.2, 30]} />
      <meshStandardMaterial color="#8d8c90" roughness={0.95} />
    </mesh>
    {/* garis tengah putus-putus */}
    {Array.from({length: 10}).map((_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 1 - i * 2.6]}>
        <planeGeometry args={[0.1, 1.2]} />
        <meshStandardMaterial color="#e9e4d6" roughness={0.8} />
      </mesh>
    ))}
    {/* zebra cross */}
    {Array.from({length: 7}).map((_, i) => (
      <mesh key={`z${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[-1.65 + i * 0.55, 0.009, -3.2]}>
        <planeGeometry args={[0.32, 1.4]} />
        <meshStandardMaterial color="#f2efe6" roughness={0.8} />
      </mesh>
    ))}
    {/* trotoar bertepi */}
    {([-1, 1] as const).map((s) => (
      <mesh key={s} position={[s * 2.2, 0.06, -6]} receiveShadow castShadow>
        <boxGeometry args={[0.18, 0.12, 30]} />
        <meshStandardMaterial color="#b9b3a6" roughness={0.9} />
      </mesh>
    ))}
  </group>
);

const TiangListrik: React.FC<{x: number; zs: number[]}> = ({x, zs}) => (
  <group>
    {zs.map((z) => (
      <group key={z} position={[x, 0, z]}>
        <mesh position={[0, 2.6, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 5.2, 8]} />
          <meshStandardMaterial color="#8a8a86" roughness={0.7} metalness={0.3} />
        </mesh>
        <mesh position={[0, 4.9, 0]} castShadow>
          <boxGeometry args={[0.9, 0.07, 0.07]} />
          <meshStandardMaterial color="#6d6d69" roughness={0.7} />
        </mesh>
      </group>
    ))}
    {/* kabel antar tiang, sedikit melengkung */}
    {[-0.4, 0, 0.4].map((dx) =>
      zs.slice(1).map((z, i) => {
        const z0 = zs[i];
        const pjg = Math.abs(z - z0);
        return (
          <mesh key={`${dx}-${z}`} position={[x + dx, 4.82, (z + z0) / 2]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.008, 0.008, pjg, 4]} />
            <meshStandardMaterial color="#1e1e1e" />
          </mesh>
        );
      }),
    )}
  </group>
);

const Motor: React.FC<{posisi: [number, number, number]; arah?: number; warna?: string}> = ({posisi, arah = 0, warna = '#c4372d'}) => (
  <group position={posisi} rotation={[0, arah, 0]}>
    {([-0.42, 0.42] as const).map((z) => (
      <mesh key={z} position={[0, 0.2, z]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <torusGeometry args={[0.16, 0.06, 8, 16]} />
        <meshStandardMaterial color="#1b1b1b" roughness={0.8} />
      </mesh>
    ))}
    <mesh position={[0, 0.42, 0]} castShadow>
      <boxGeometry args={[0.24, 0.24, 0.8]} />
      <meshStandardMaterial color={warna} roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.6, -0.12]} castShadow>
      <boxGeometry args={[0.22, 0.08, 0.5]} />
      <meshStandardMaterial color="#202020" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.78, 0.38]} castShadow>
      <boxGeometry args={[0.55, 0.04, 0.04]} />
      <meshStandardMaterial color="#303030" metalness={0.5} roughness={0.4} />
    </mesh>
  </group>
);

const Kios: React.FC<{posisi: [number, number, number]; arah?: number; terpal?: string}> = ({posisi, arah = 0, terpal = '#2f7fc9'}) => (
  <group position={posisi} rotation={[0, arah, 0]}>
    <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.2, 0.9, 0.6]} />
      <meshStandardMaterial color="#b98a56" roughness={0.9} />
    </mesh>
    {/* dagangan warna-warni di meja */}
    {Array.from({length: 6}).map((_, i) => (
      <mesh key={i} position={[-0.45 + i * 0.18, 0.97, 0.05]} castShadow>
        <boxGeometry args={[0.12, 0.14, 0.12]} />
        <meshStandardMaterial color={['#f2b632', '#d94f3d', '#4caf6e', '#f28c38', '#e8e0c8', '#3d7dd9'][i]} roughness={0.7} />
      </mesh>
    ))}
    {([-0.55, 0.55] as const).map((x) => (
      <mesh key={x} position={[x, 1.05, -0.25]} castShadow>
        <boxGeometry args={[0.05, 1.5, 0.05]} />
        <meshStandardMaterial color="#5a4632" roughness={0.9} />
      </mesh>
    ))}
    <mesh position={[0, 1.82, 0.05]} rotation={[0.35, 0, 0]} castShadow>
      <boxGeometry args={[1.45, 0.04, 0.9]} />
      <meshStandardMaterial color={terpal} roughness={0.8} />
    </mesh>
  </group>
);

const Gubuk: React.FC<{posisi: [number, number, number]; arah?: number}> = ({posisi, arah = 0}) => (
  <group position={posisi} rotation={[0, arah, 0]}>
    {/* panggung kayu, dinding papan berserat, atap rumbia */}
    {[-0.9, 0.9].map((x) =>
      [-0.7, 0.7].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.25, z]} castShadow>
          <boxGeometry args={[0.1, 0.5, 0.1]} />
          <meshStandardMaterial color="#5c4128" roughness={0.95} />
        </mesh>
      )),
    )}
    {Array.from({length: 9}).map((_, i) => (
      <mesh key={i} position={[-0.88 + i * 0.22, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.2, 1.3, 1.5]} />
        <meshStandardMaterial color={i % 2 ? '#8a6640' : '#7d5a37'} roughness={0.95} />
      </mesh>
    ))}
    <mesh position={[0, 1.0, 0.76]}>
      <boxGeometry args={[0.5, 0.9, 0.04]} />
      <meshStandardMaterial color="#3e2c1c" roughness={0.9} />
    </mesh>
    {([-1, 1] as const).map((s) => (
      <mesh key={s} position={[0, 2.08, s * 0.5]} rotation={[s * 0.75, 0, 0]} castShadow>
        <boxGeometry args={[2.4, 0.1, 1.35]} />
        <meshStandardMaterial color="#b49a5c" roughness={1} />
      </mesh>
    ))}
  </group>
);

const Gunung: React.FC = () => (
  <group>
    {[
      [-14, -38, 9, 12, '#5f7f5a'],
      [-2, -45, 12, 16, '#6c8c66'],
      [12, -40, 10, 13, '#5a7a57'],
    ].map(([x, z, tinggi, lebar, warna], i) => (
      <mesh key={i} position={[x as number, (tinggi as number) / 2, z as number]}>
        <coneGeometry args={[lebar as number, tinggi as number, 7]} />
        <meshStandardMaterial color={warna as string} roughness={1} flatShading />
      </mesh>
    ))}
  </group>
);

const Lapangan: React.FC<{warna?: string}> = ({warna = '#6f9a4c'}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    <planeGeometry args={[80, 80]} />
    <meshStandardMaterial color={warna} roughness={1} />
  </mesh>
);

const JalanTanah: React.FC = () => {
  const tex = useTeksturTanah();
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -8]} receiveShadow>
      <planeGeometry args={[3.2, 40]} />
      <meshStandardMaterial map={tex} roughness={1} />
    </mesh>
  );
};

/** Warga yang bereaksi: muka dan gestur diberi satu per satu supaya tidak mematung. */
type Reaksi = {x: number; z: number; benih: number; muka?: 'biasa' | 'senang' | 'kaget' | 'sedih' | 'licik'; gestur?: NamaGestur; mulai?: number};
const WargaBereaksi: React.FC<{daftar: Reaksi[]; hadap: [number, number]}> = ({daftar, hadap}) => (
  <>
    {daftar.map((w) => (
      <Warga
        key={w.benih}
        benih={w.benih}
        posisi={[w.x, 0, w.z]}
        arah={Math.atan2(hadap[0] - w.x, hadap[1] - w.z)}
        muka={w.muka ?? 'biasa'}
        gerakan={w.gestur ? [{nama: w.gestur, mulai: w.mulai ?? 0.9, kuat: 0.6}] : []}
      />
    ))}
  </>
);

const MUKA: Reaksi['muka'][] = ['kaget', 'senang', 'biasa', 'kaget', 'licik', 'senang'];
const GESTUR: (NamaGestur | undefined)[] = ['Tunjuk tegas', 'Aku?', undefined, 'Menoleh panik', 'Angguk mantap', undefined];
const kerumunan = (n: number, benih: number, xMaks: number, zDari: number, zSampai: number, kosong: (x: number, z: number) => boolean): Reaksi[] => {
  const hasil: Reaksi[] = [];
  let i = 0;
  while (hasil.length < n && i < n * 60) {
    i++;
    const a = Math.sin((benih + i) * 12.9898) * 43758.5453;
    const b = Math.sin((benih + i) * 78.233) * 12345.6789;
    const x = ((a - Math.floor(a)) - 0.5) * 2 * xMaks;
    const z = zDari + (b - Math.floor(b)) * (zSampai - zDari);
    if (kosong(x, z)) continue;
    if (hasil.some((p) => Math.hypot(p.x - x, p.z - z) < 0.75)) continue;
    const k = hasil.length;
    hasil.push({x, z, benih: benih * 100 + i, muka: MUKA[k % MUKA.length], gestur: GESTUR[k % GESTUR.length], mulai: 0.6 + (k % 4) * 0.15});
  }
  return hasil;
};

/** Jalan kota lengkap: aspal, trotoar, ruko kiri-kanan, tiang listrik, pohon, kios, motor. */
const JalanKota: React.FC = () => (
  <group>
    <Tanah ukuran={60} />
    <Aspal />
    {[-1, 1].map((s) =>
      [2.5, -2, -6.5, -11, -15.5].map((z, i) => (
        // ruko kiri menghadap +x, kanan menghadap -x (muka ke jalan)
        <group key={`${s}${z}`} position={[s * 5.2, 0, z]} rotation={[0, s < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <Ruko posisi={[0, 0, 0]} warna={['#e8d9bf', '#d7e3e8', '#f0d6b0', '#e6c9c0', '#dfe6cf'][(i + (s > 0 ? 2 : 0)) % 5]} lebar={4.3} />
        </group>
      )),
    )}
    <TiangListrik x={-2.7} zs={[1.5, -5, -11.5, -18]} />
    <TiangListrik x={2.7} zs={[-1.5, -8, -14.5]} />
    <Pohon posisi={[-3.1, 0, -1]} tinggi={3.3} benih={1} />
    <Pohon posisi={[3.2, 0, -4.5]} tinggi={3.6} benih={2} />
    <Pohon posisi={[-3.2, 0, -9]} tinggi={3.1} benih={3} />
    <Pohon posisi={[3.1, 0, -12.5]} tinggi={3.4} benih={4} />
    <Kios posisi={[-2.95, 0, -3.6]} arah={Math.PI / 2} terpal="#2f7fc9" />
    <Kios posisi={[2.95, 0, 0.6]} arah={-Math.PI / 2} terpal="#e07a2a" />
    <Kios posisi={[2.95, 0, -9.8]} arah={-Math.PI / 2} terpal="#3e9a5a" />
    <Motor posisi={[-2.55, 0, 0.2]} arah={0.2} warna="#c4372d" />
    <Motor posisi={[-2.6, 0, -6.6]} arah={-0.15} warna="#2f62b8" />
    <Motor posisi={[2.55, 0, -6.2]} arah={3.0} warna="#e9e9e9" />
    <Motor posisi={[0.9, 0, -13]} arah={0} warna="#222222" />
    <Rumput jumlah={220} luas={16} />
    <Awan jumlah={6} />
  </group>
);

type Susunan = {jam: JamCerita; jalur: TitikKamera[]; isi: React.ReactNode};

const susunan = (adegan: number): Susunan => {
  switch (adegan) {
    case 2:
      // tiga tokoh di taman siang: cewek pita (usulan), Bagas, "aku"
      return {
        jam: 'siang',
        jalur: [{frame: 0, posisi: [0, 0.95, 5.6], lihat: [0, 1.3, 0], fov: 40}],
        isi: (
          <>
            <Lapangan />
            <Rumput jumlah={260} luas={18} />
            {[-6, -3.5, -1, 1.5, 4, 6.5].map((x, i) => (
              <Pohon key={x} posisi={[x, 0, -5.5 - (i % 2) * 2]} tinggi={3 + (i % 3) * 0.4} benih={i + 1} />
            ))}
            <Ruko posisi={[-3, 0, -13]} warna="#e8d9bf" />
            <Ruko posisi={[2, 0, -14]} warna="#d7e3e8" />
            <Kios posisi={[3.2, 0, -3.5]} arah={-0.5} terpal="#e07a2a" />
            <Motor posisi={[-2.6, 0, -2.5]} arah={0.6} warna="#2f62b8" />
            <WargaBereaksi
              daftar={[
                {x: -2.9, z: -4.2, benih: 401, muka: 'senang', gestur: 'Angguk mantap'},
                {x: 2.4, z: -6, benih: 402, muka: 'biasa'},
                {x: -1.2, z: -8, benih: 403, muka: 'kaget', gestur: 'Aku?'},
                {x: 1.1, z: -9, benih: 404, muka: 'senang'},
              ]}
              hadap={[0, 0]}
            />
            <Awan jumlah={6} />
            <Pemain siapa="lain" baju={BAJU_CEWEK_PITA} cewek rambutPanjang kacamata posisi={[-0.8, 0, 0]} arah={0.15} muka="senang" benih={5} />
            <Pemain siapa="aku" posisi={[0, 0, 0.2]} muka="senang" benih={2} gerakan={[{nama: 'Sini sini', mulai: 1.0, kuat: 0.6}]} />
            <Pemain siapa="bagas" baju={BAJU_BAGAS} gayaRambut="acak" posisi={[0.8, 0, 0]} arah={-0.15} muka="biasa" benih={4} gerakan={[{nama: 'Angguk mantap', mulai: 1.2, kuat: 0.5}]} />
          </>
        ),
      };
    case 7:
      // dua cowok usulan dari referensi: rambut putih kemeja dasi, rambut abu kemeja terbuka + baju dalam
      return {
        jam: 'siang',
        jalur: [{frame: 0, posisi: [0, 0.95, 4.6], lihat: [0, 1.3, 0], fov: 40}],
        isi: (
          <>
            <Lapangan />
            <Rumput jumlah={260} luas={18} />
            {[-6, -3.5, -1, 1.5, 4, 6.5].map((x, i) => (
              <Pohon key={x} posisi={[x, 0, -5.5 - (i % 2) * 2]} tinggi={3 + (i % 3) * 0.4} benih={i + 1} />
            ))}
            <Ruko posisi={[-3, 0, -13]} warna="#e8d9bf" />
            <Ruko posisi={[2, 0, -14]} warna="#d7e3e8" />
            <Kios posisi={[3.2, 0, -3.5]} arah={-0.5} terpal="#e07a2a" />
            <Motor posisi={[-2.6, 0, -2.5]} arah={0.6} warna="#2f62b8" />
            <WargaBereaksi
              daftar={[
                {x: -2.9, z: -4.2, benih: 401, muka: 'senang', gestur: 'Angguk mantap'},
                {x: 2.4, z: -6, benih: 402, muka: 'biasa'},
                {x: -1.2, z: -8, benih: 403, muka: 'kaget', gestur: 'Aku?'},
                {x: 1.1, z: -9, benih: 404, muka: 'senang'},
              ]}
              hadap={[0, 0]}
            />
            <Awan jumlah={6} />
            <Pemain siapa="lain" baju={BAJU_RAMBUT_PUTIH} gayaRambut="acak" kacamata posisi={[-0.45, 0, 0]} arah={0.15} muka="biasa" benih={7} />
            <Pemain siapa="lain" baju={BAJU_RAMBUT_ABU} gayaRambut="acak" posisi={[0.45, 0, 0]} arah={-0.15} muka="licik" benih={9} gerakan={[{nama: 'Tunjuk tegas', mulai: 1.0, kuat: 0.5}]} />
          </>
        ),
      };
    case 3: {
      // gambar lebar agak tinggi: warga ramai bereaksi ke "aku"
      const warga = kerumunan(20, 13, 2.0, -7, 1.6, (x, z) => Math.hypot(x - 0.2, z - 0.2) < 1.4 || (z > -0.9 && x > -1.6));
      return {
        jam: 'siang',
        jalur: [{frame: 0, posisi: [1.6, 2.5, 4.9], lihat: [0, 1.0, -2.4], fov: 46}],
        isi: (
          <>
            <JalanKota />
            <Pemain siapa="aku" posisi={[0.2, 0, 0.2]} muka="senang" benih={2} gerakan={[{nama: 'Kepal menang', mulai: 1.0, kuat: 0.8}]} />
            <Pemain siapa="bagas" baju={BAJU_BAGAS} posisi={[-0.6, 0, 0.5]} arah={0.9} muka="kaget" benih={4} gerakan={[{nama: 'Aku?', mulai: 1.0, kuat: 0.6}]} />
            <WargaBereaksi daftar={warga} hadap={[0.2, 0.2]} />
            <Lalang jumlah={3} z={-9} durasi={4} />
          </>
        ),
      };
    }
    case 4:
      // muka dekat "aku" (momen penting)
      return {
        jam: 'siang',
        jalur: [{frame: 0, posisi: [0.55, 1.12, 2.15], lihat: [0, 1.0, 0], fov: 34}],
        isi: (
          <>
            <JalanKota />
            <Pemain siapa="aku" posisi={[0, 0, 0]} arah={0.1} muka="senang" benih={2} />
            <WargaBereaksi daftar={kerumunan(10, 21, 2.0, -7, -2, () => false)} hadap={[0, 0]} />
          </>
        ),
      };
    case 5:
      // muka dekat Bagas, kaget
      return {
        jam: 'siang',
        jalur: [{frame: 0, posisi: [-0.25, 1.12, 2.2], lihat: [0, 1.0, 0], fov: 34}],
        isi: (
          <>
            <JalanKota />
            <Pemain siapa="bagas" baju={BAJU_BAGAS} posisi={[0, 0, 0]} arah={-0.1} muka="kaget" benih={4} />
            <WargaBereaksi daftar={kerumunan(10, 23, 2.0, -7, -2, () => false)} hadap={[0, 0]} />
          </>
        ),
      };
    case 6:
      // kampung pagi: jalan tanah, gubuk, gunung, sedikit orang
      return {
        jam: 'siang',
        jalur: [{frame: 0, posisi: [0.6, 1.0, 4.4], lihat: [0, 1.35, -2], fov: 50}],
        isi: (
          <>
            <Lapangan warna="#78a052" />
            <JalanTanah />
            <Gunung />
            <Gubuk posisi={[-2.2, 0, -3.4]} arah={0.45} />
            <Gubuk posisi={[3.8, 0, -7]} arah={-0.6} />
            {[[-2.6, 0.2], [4.2, -3.5], [-4.8, -8], [5.5, -12], [-1.8, -12], [-6, -1]].map(([x, z], i) => (
              <Pohon key={i} posisi={[x, 0, z]} tinggi={3 + (i % 3) * 0.5} benih={i + 3} />
            ))}
            <Rumput jumlah={320} luas={18} />
            <Awan jumlah={6} />
            <Pemain siapa="aku" posisi={[0.35, 0, 0.6]} arah={0} muka="senang" benih={2} gerakan={[{nama: 'Sini sini', mulai: 1.0, kuat: 0.6}]} />
            <Pemain siapa="bagas" baju={BAJU_BAGAS} posisi={[-0.45, 0, 0.8]} arah={0.35} muka="senang" benih={4} />
            <WargaBereaksi
              daftar={[
                {x: -2.2, z: -2.6, benih: 301, muka: 'senang', gestur: 'Angguk mantap'},
                {x: 2.4, z: -4.5, benih: 302, muka: 'kaget', gestur: 'Aku?'},
                {x: 1.6, z: -8, benih: 303, muka: 'biasa'},
              ]}
              hadap={[0, 0.5]}
            />
          </>
        ),
      };
    case 1:
    default:
      // jalan kota sore, gambar lebar badan utuh
      return {
        jam: 'siang',
        jalur: [{frame: 0, posisi: [0.3, 1.0, 4.3], lihat: [0, 1.4, -2], fov: 50}],
        isi: (
          <>
            <JalanKota />
            <Pemain siapa="aku" posisi={[0.4, 0, 0.6]} arah={-0.2} muka="senang" benih={2} gerakan={[{nama: 'Sini sini', mulai: 1.0, kuat: 0.6}]} />
            <Pemain siapa="bagas" baju={BAJU_BAGAS} posisi={[-0.5, 0, 0.8]} arah={0.4} muka="senang" benih={4} />
            <WargaBereaksi daftar={kerumunan(12, 7, 2.0, -9, -1.2, (x) => Math.abs(x) < 0.9)} hadap={[0, 0.6]} />
            <Lalang jumlah={3} z={-8} durasi={4} />
          </>
        ),
      };
  }
};

export const Pratinjau: React.FC<PratinjauProps> = ({adegan}) => {
  const s = susunan(adegan);
  return (
    <AbsoluteFill style={{backgroundColor: '#9fc6ea'}}>
      <Panggung>
        <Dunia jam={s.jam} />
        <Kamera jalur={s.jalur} />
        {s.isi}
        <KameraNyata jam={s.jam} />
      </Panggung>
      <Watermark />
    </AbsoluteFill>
  );
};
