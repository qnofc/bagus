// Badan tokoh kotak gaya Roblox/Minecraft bertepi sedikit halus (aturan 6).
// Tinggi 1,3 satuan, tangan capit huruf C tanpa jari, rambut helai bergerak.
// Gerak dasar dihitung dari frame (aturan 9 langkah 5), bukan dari angka beku.
import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {CanvasTexture, RepeatWrapping, SRGBColorSpace} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {GERAK, TOKOH} from '../konfigurasi';
import {cekPose, langkahAman, peringatkan} from '../kunci';
import {gestur, NamaGestur} from './gestur';

export type Baju = {
  kulit: string;
  rambut: string;
  kaos: string;
  lengan?: string; // warna garis lengan; kosong = polos
  celana: string;
  sepatu: string;
  sepatuSol?: string;
  rok?: string; // ada = tokoh memakai rok panjang
  aksen?: string; // logo di dada
  jepit?: string; // jepit rambut bintang (warna)
  pita?: string; // pita besar di atas kepala (referensi Bagas 31 Des)
  dasi?: string; // dasi panjang di dada
  kerah?: string; // kerah kemeja
  /** Kemeja terbuka: HANYA tokoh laki-laki dan wajib ada baju dalam (aturan 6). Isi = warna baju dalam. */
  bajuDalam?: string;
  /** Motif celana buatan sendiri (bukan merek/kartun berlisensi): kotak-kotak, bintang kecil, robek (hanya laki-laki). */
  motifCelana?: 'kotak' | 'bintang' | 'robek';
  lenganWarna?: string; // warna lengan baju kalau beda dari badan (mis. rompi abu lengan hitam)
  lenganBawah?: string; // lengan digulung: lengan bawah warna ini (biasanya warna kulit)
  garisLenganPanjang?: string; // dua garis memanjang di sisi luar lengan jaket (bukan tiga garis merek)
  rantai?: string; // rantai di pinggang
  kalung?: string; // kalung tipis
  sepatuBot?: boolean; // sepatu bot tebal
  mata?: string; // warna mata
  mataKantuk?: boolean; // kelopak setengah turun
  // ---- detail persis gambar referensi (revisi Bagas 31 Des 2026: "semirip mungkin 100% tanpa ubah") ----
  rokPendek?: boolean; // rok lipit pendek seperti gambar; rok tetap kaku, tidak pernah tersingkap
  kakiKulit?: boolean; // kaki tanpa celana, warna kulit, lutut semu merah
  lenganPendek?: boolean; // lengan baju pendek, lengan bawah warna kulit
  sarungTangan?: {sisi: 1 | -1; warna: string}; // sarung tangan sampai lengan bawah di satu sisi
  tulisanKaos?: string[]; // tulisan putih di dada (yang terbaca di gambar saja)
  grafisKaos?: 'hantu'; // gambar putih di kaos dalam: bentuk bulat bermata satu + bintang
  lenganGembung?: boolean; // lengan baju besar menggembung
  dadaTerbuka?: boolean; // kemeja terbuka tanpa baju dalam (hanya laki-laki), dada bertato garis
  tatoLengan?: 1 | -1; // tato garis di lengan bawah sisi ini
  gelangPutih?: 1 | -1; // pita putih di pergelangan sisi ini
  sabuk?: string; // sabuk lebar
  halo?: string; // lingkaran tipis melayang di atas kepala
  hiasanKepala?: string; // hiasan salib dan panah di kepala kanan
  kalengBahu?: boolean; // kaleng minuman emas berkaki di bahu kanan
};

export type Jalan = {dari: [number, number]; ke: [number, number]; mulai: number; selesai: number};

export type BadanProps = {
  posisi?: [number, number, number];
  arah?: number; // radian, 0 = menghadap kamera (+z)
  baju: Baju;
  cewek?: boolean;
  rambutPanjang?: boolean;
  /** Gaya dari referensi Bagas (docs/referensi_karakter): helai berlapis mengembang. */
  gayaRambut?: 'acak' | 'panjang' | 'pendek';
  kacamata?: boolean | 'bulat' | 'kotak'; // true = bulat bingkai tipis
  pipiMerah?: boolean; // semu merah di pipi
  lansia?: boolean;
  jalan?: Jalan; // detik
  bicara?: [number, number][]; // selang detik saat tokoh INI bicara (mulut bergerak)
  gerakan?: {nama: NamaGestur; mulai: number; kuat?: number}[]; // detik
  pendengar?: boolean; // tekanan badan 0.25x
  pose?: string; // diperiksa terhadap daftar pose terlarang
  benih?: number; // supaya kedip & napas tiap tokoh tidak serempak
  muka?: 'biasa' | 'senang' | 'kaget' | 'sedih' | 'licik';
  children?: React.ReactNode; // benda yang ditempel di atas kepala (mis. SiTokek)
};

const T = TOKOH.tinggi;
// proporsi (dari telapak)
const KAKI = 0.4 * T; // 0.52
const BADAN = 0.32 * T; // 0.416
const KEPALA = 0.28 * T; // 0.364
const LEBAR = 0.36;

const useKotak = (w: number, h: number, d: number, r = 0.025) =>
  useMemo(() => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), [w, h, d, r]);

/** Tekstur celana buatan sendiri: kotak-kotak (plaid), bintang kecil, atau robek. */
const useMotifCelana = (dasar: string, motif: Baju['motifCelana'], kulit: string) =>
  useMemo(() => {
    if (!motif || typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d')!;
    x.fillStyle = dasar;
    x.fillRect(0, 0, 128, 128);
    const jadi = (ulang: [number, number]) => {
      const t = new CanvasTexture(c);
      t.wrapS = t.wrapT = RepeatWrapping;
      t.repeat.set(ulang[0], ulang[1]);
      t.colorSpace = SRGBColorSpace;
      return t;
    };
    if (motif === 'bintang') {
      // bintang kecil merah muda & putih tersebar (motif sendiri)
      const bintang = (cx: number, cy: number, r: number, warna: string) => {
        x.fillStyle = warna;
        x.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
          const rr = i % 2 ? r * 0.45 : r;
          x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
        }
        x.closePath();
        x.fill();
      };
      [[20, 18], [84, 30], [50, 70], [110, 90], [18, 104], [74, 118]].forEach(([cx, cy], i) =>
        bintang(cx, cy, i % 2 ? 11 : 14, i % 2 ? '#f6f2f4' : '#f28fb0'),
      );
      return jadi([1, 2]);
    }
    if (motif === 'robek') {
      // sobekan: kulit kelihatan, tepi benang putih (hanya tokoh laki-laki)
      [[30, 40, 22, 9], [80, 92, 18, 8]].forEach(([cx, cy, w, h]) => {
        x.fillStyle = '#e8e4dc';
        x.fillRect(cx - w / 2 - 2, cy - h / 2 - 2, w + 4, h + 4);
        x.fillStyle = kulit;
        x.fillRect(cx - w / 2, cy - h / 2, w, h);
        x.fillStyle = 'rgba(240,236,228,0.9)';
        for (let k = 0; k < 4; k++) x.fillRect(cx - w / 2, cy - h / 2 + 2 + k * 2, w, 1);
      });
      return jadi([1, 1]);
    }
    x.fillStyle = 'rgba(0,0,0,0.45)';
    for (let i = 0; i < 128; i += 32) {
      x.fillRect(i, 0, 12, 128);
      x.fillRect(0, i, 128, 12);
    }
    x.fillStyle = 'rgba(255,255,255,0.18)';
    for (let i = 20; i < 128; i += 32) {
      x.fillRect(i, 0, 3, 128);
      x.fillRect(0, i, 128, 3);
    }
    return jadi([1, 2]);
  }, [dasar, motif, kulit]);

/** Tekstur kanvas kecil untuk detail baju (tulisan, gambar kaos, tato). */
const useKanvas = (aktif: boolean, kunci: string, gambar: (x: CanvasRenderingContext2D) => void, w = 256, h = 256) =>
  useMemo(() => {
    if (!aktif || typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d')!;
    gambar(x);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aktif, kunci]);

const garisTato = (x: CanvasRenderingContext2D, w: number, h: number, benih: number) => {
  x.strokeStyle = 'rgba(40,28,20,0.85)';
  x.lineWidth = 3;
  let s = benih;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let k = 0; k < 7; k++) {
    x.beginPath();
    let px = w * (0.3 + r() * 0.4);
    let py = h * (0.1 + r() * 0.2);
    x.moveTo(px, py);
    for (let j = 0; j < 5; j++) {
      px += (r() - 0.5) * w * 0.35;
      py += h * (0.1 + r() * 0.12);
      x.lineTo(px, py);
    }
    x.stroke();
  }
};

const acak = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

/** Rambut helai berlapis (referensi: docs/referensi_karakter). Helai depan tidak menutup mata. */
const Rambut: React.FC<{gaya: 'acak' | 'panjang' | 'pendek'; warna: string; t: number; s: number; jalan: boolean}> = ({
  gaya,
  warna,
  t,
  s,
  jalan,
}) => {
  const helai = useMemo(() => {
    const h: {p: [number, number, number]; r: [number, number, number]; u: [number, number, number]}[] = [];
    const n = gaya === 'pendek' ? 14 : 26;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r1 = acak(i + 11);
      const r2 = acak(i + 37);
      const depan = Math.cos(a) > 0.55; // sisi muka
      const x = Math.sin(a) * KEPALA * 0.48;
      const z = Math.cos(a) * KEPALA * 0.46;
      const y = KEPALA * (depan ? 0.92 : 0.82 + r1 * 0.12);
      const panjang = gaya === 'pendek' ? 0.08 : depan ? 0.11 : 0.15 + r2 * 0.06;
      h.push({
        p: [x, y, z],
        r: [Math.cos(a) * (0.5 + r1 * 0.5), a, -Math.sin(a) * (0.4 + r2 * 0.4)],
        u: [0.07 + r2 * 0.03, panjang, 0.045],
      });
    }
    // jambul atas yang mengembang
    for (let i = 0; i < (gaya === 'pendek' ? 5 : 9); i++) {
      const r1 = acak(i + 71);
      const r2 = acak(i + 93);
      h.push({
        p: [(r1 - 0.5) * KEPALA * 0.8, KEPALA * 1.02, (r2 - 0.5) * KEPALA * 0.7],
        r: [(r2 - 0.5) * 1.2, r1 * 3, (r1 - 0.5) * 1.2],
        u: [0.09, 0.07, 0.07],
      });
    }
    return h;
  }, [gaya]);
  const ayun = Math.sin(t * 2.2 + s) * 0.05 + (jalan ? 0.06 : 0);
  return (
    <group>
      {/* tutup kepala */}
      <mesh position={[0, KEPALA * 0.9, -0.012]} castShadow>
        <boxGeometry args={[KEPALA * 1.02, KEPALA * 0.26, KEPALA * 0.95]} />
        <meshStandardMaterial color={warna} roughness={0.7} />
      </mesh>
      {helai.map((h, i) => (
        <mesh key={i} position={h.p} rotation={[h.r[0] + ayun * (i % 3 === 0 ? 1 : 0.5), h.r[1], h.r[2]]} castShadow>
          <boxGeometry args={h.u} />
          <meshStandardMaterial color={warna} roughness={0.7} />
        </mesh>
      ))}
      {gaya === 'panjang'
        ? Array.from({length: 9}).map((_, i) => {
            const xx = -0.16 + i * 0.04;
            const a = Math.sin(t * 2.2 + i * 0.6 + s) * 0.06 + (jalan ? 0.1 : 0);
            return (
              <group key={`p${i}`} position={[xx, KEPALA * 0.9, -KEPALA * 0.42]} rotation={[a, 0, 0]}>
                <mesh position={[0, -0.25, 0]} castShadow>
                  <boxGeometry args={[0.044, 0.5, 0.045]} />
                  <meshStandardMaterial color={warna} roughness={0.7} />
                </mesh>
              </group>
            );
          })
        : null}
      {gaya === 'panjang' ? (
        // massa rambut belakang lebih lebar dari kepala supaya dari depan terbaca panjang
        <mesh position={[0, KEPALA * 0.35, -KEPALA * 0.44]} castShadow>
          <boxGeometry args={[KEPALA * 1.12, KEPALA * 1.25, 0.05]} />
          <meshStandardMaterial color={warna} roughness={0.7} />
        </mesh>
      ) : null}
      {gaya === 'panjang'
        ? ([-1, 1] as const).map((sisi) => (
            // helai samping membingkai muka sampai rahang (tidak turun ke bahu supaya tidak tembus lengan)
            <group key={`sp${sisi}`}>
              <mesh position={[sisi * (KEPALA * 0.475 + 0.02), KEPALA * 0.42, KEPALA * 0.1]} castShadow>
                <boxGeometry args={[0.045, KEPALA * 0.95, KEPALA * 0.55]} />
                <meshStandardMaterial color={warna} roughness={0.7} />
              </mesh>
              <mesh position={[sisi * (KEPALA * 0.475 + 0.02), KEPALA * 0.1, KEPALA * 0.2]} rotation={[0.25, 0, sisi * 0.12]} castShadow>
                <boxGeometry args={[0.04, KEPALA * 0.25, KEPALA * 0.3]} />
                <meshStandardMaterial color={warna} roughness={0.7} />
              </mesh>
            </group>
          ))
        : null}
    </group>
  );
};

export const Badan: React.FC<BadanProps> = ({
  posisi = [0, 0, 0],
  arah = 0,
  baju,
  cewek = false,
  rambutPanjang = false,
  gayaRambut,
  kacamata = false,
  pipiMerah = true,
  lansia = false,
  jalan,
  bicara = [],
  gerakan = [],
  pendengar = false,
  pose,
  benih = 1,
  muka = 'biasa',
  children,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const berRok = Boolean(baju.rok);
  if (pose) cekPose(pose, cewek, berRok);

  const gKepala = useKotak(KEPALA * 0.95, KEPALA, KEPALA * 0.9, 0.04);
  const gBadan = useKotak(LEBAR, BADAN, 0.2, 0.03);
  const gLengan = useKotak(0.11, BADAN * 0.95, 0.11, 0.025);
  const gKaki = useKotak(0.15, KAKI * 0.9, 0.15, 0.025);
  const gSepatu = useKotak(baju.sepatuBot ? 0.2 : 0.16, baju.sepatuBot ? 0.17 : 0.07, baju.sepatuBot ? 0.25 : 0.22, 0.03);
  const gMata = useKotak(0.058, 0.082, 0.02, 0.012);
  const motif = baju.motifCelana === 'robek' && cewek ? undefined : baju.motifCelana; // sobek hanya laki-laki
  const teksturCelana = useMotifCelana(baju.celana, motif, baju.kulit);
  if (baju.bajuDalam && cewek) peringatkan('Kemeja terbuka hanya untuk tokoh laki-laki (aturan 6); diabaikan.');
  const kemejaTerbuka = Boolean(baju.bajuDalam) && !cewek;
  const dadaTerbuka = Boolean(baju.dadaTerbuka) && !cewek; // tanpa baju dalam hanya untuk laki-laki
  const teksTulisan = useKanvas(Boolean(baju.tulisanKaos), (baju.tulisanKaos ?? []).join('|'), (x) => {
    x.clearRect(0, 0, 256, 256);
    x.fillStyle = '#f4f4f4';
    x.font = 'bold 92px sans-serif';
    x.textAlign = 'left';
    (baju.tulisanKaos ?? []).forEach((baris, i) => x.fillText(baris, 30, 100 + i * 100));
  });
  const teksGrafis = useKanvas(baju.grafisKaos === 'hantu', 'hantu', (x) => {
    x.clearRect(0, 0, 256, 256);
    // bentuk bulat putih menyerong ke kanan dengan satu mata hitam + bintang putih kecil
    x.fillStyle = '#f4f4f4';
    x.beginPath();
    x.ellipse(170, 150, 70, 95, -0.3, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#111';
    x.beginPath();
    x.ellipse(150, 140, 10, 20, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#f4f4f4';
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 ? 11 : 26;
      x.lineTo(60 + Math.cos(a) * rr, 175 + Math.sin(a) * rr);
    }
    x.fill();
  });
  const teksDada = useKanvas(dadaTerbuka, 'dada' + baju.kulit, (x) => {
    x.fillStyle = baju.kulit;
    x.fillRect(0, 0, 256, 256);
    garisTato(x, 256, 256, 7);
  });
  const teksTatoLengan = useKanvas(Boolean(baju.tatoLengan), 'tl' + baju.kulit, (x) => {
    x.fillStyle = baju.kulit;
    x.fillRect(0, 0, 256, 256);
    garisTato(x, 256, 256, 19);
  });

  // ---- jalan: fase langkah dari JARAK tempuh supaya telapak tidak meluncur ----
  let x = posisi[0];
  let z = posisi[2];
  let arahNyata = arah;
  let fase = 0;
  let sedangJalan = false;
  if (jalan) {
    const u = Math.min(1, Math.max(0, (t - jalan.mulai) / (jalan.selesai - jalan.mulai)));
    const dx = jalan.ke[0] - jalan.dari[0];
    const dz = jalan.ke[1] - jalan.dari[1];
    const jarak = Math.hypot(dx, dz);
    // pelan di awal dan akhir (ancang-ancang, berhenti)
    const uu = u * u * (3 - 2 * u);
    x = jalan.dari[0] + dx * uu;
    z = jalan.dari[1] + dz * uu;
    if (jarak > 0 && t >= jalan.mulai) arahNyata = Math.atan2(dx, dz);
    sedangJalan = u > 0 && u < 1;
    const langkah = langkahAman(lansia ? 0.3 : TOKOH.langkahDewasa, berRok);
    fase = ((jarak * uu) / langkah) * Math.PI;
  }
  const ayunMaks = berRok ? 0.22 : lansia ? 0.25 : 0.45; // rad
  const ayun = sedangJalan ? Math.sin(fase) * ayunMaks : 0;
  const pantul = sedangJalan ? Math.abs(Math.sin(fase)) * 0.025 : 0;

  // ---- napas, goyang, tekanan kata ----
  const s = benih * 1.37;
  const napas = Math.sin(t * 2 * Math.PI * 0.25 + s) * 0.012;
  const goyang = Math.sin(t * 2 * Math.PI * 0.18 + s * 2) * 0.05 * GERAK.GOYANG;
  const lagiBicara = bicara.some(([a, b]) => t >= a && t <= b);
  const tekan =
    (lagiBicara ? Math.abs(Math.sin(t * 9 + s)) * 0.06 * GERAK.TEKAN : 0) * (pendengar ? GERAK.tekanPendengar : 1);
  const bungkuk = lansia ? (TOKOH.lansia.bungkukDerajat * Math.PI) / 180 : 0;

  // ---- kedip: tiap ~3,5 detik, 3 frame ----
  const periode = 3.2 + acak(benih) * 1.6;
  const kedip = (t + acak(benih + 3) * periode) % periode < 0.1 ? 0.12 : 1;
  // mulut hanya saat tokoh ini bicara (aturan 8)
  const buka = lagiBicara ? 0.25 + Math.abs(Math.sin(t * 14 + s)) * 0.75 : 0;

  // ---- gestur ----
  const g = gestur(gerakan, t);

  const warnaLengan = baju.lengan;
  const garis = (y: number, k: string) => (
    <mesh position={[0, y, 0]} castShadow>
      <boxGeometry args={[0.116, 0.028, 0.116]} />
      <meshStandardMaterial color={k} roughness={0.85} />
    </mesh>
  );

  const Lengan: React.FC<{sisi: 1 | -1; rotX: number; rotZ: number}> = ({sisi, rotX, rotZ}) => (
    <group position={[sisi * (LEBAR / 2 + 0.06), KAKI + BADAN * 0.92, 0]} rotation={[rotX, 0, rotZ * sisi]}>
      <mesh geometry={gLengan} position={[0, -BADAN * 0.45, 0]} castShadow>
        <meshStandardMaterial color={baju.lenganPendek ? baju.kulit : baju.lenganWarna ?? baju.kaos} roughness={0.8} />
      </mesh>
      {baju.lenganPendek ? (
        // lengan pendek: kain hanya menutup bagian atas
        <mesh position={[0, -BADAN * 0.12, 0]} castShadow>
          <boxGeometry args={[0.122, BADAN * 0.28, 0.122]} />
          <meshStandardMaterial color={baju.lenganWarna ?? baju.kaos} roughness={0.85} />
        </mesh>
      ) : null}
      {baju.lenganGembung ? (
        // lengan besar menggembung (kain tebal), tangan tetap keluar di ujung
        <mesh position={[0, -BADAN * 0.5, 0.01]} castShadow>
          <sphereGeometry args={[0.1, 14, 10]} />
          <meshStandardMaterial color={baju.lenganWarna ?? baju.kaos} roughness={0.9} />
        </mesh>
      ) : null}
      {baju.sarungTangan && baju.sarungTangan.sisi === sisi ? (
        <mesh position={[0, -BADAN * 0.8, 0]} castShadow>
          <boxGeometry args={[0.12, BADAN * 0.32, 0.12]} />
          <meshStandardMaterial color={baju.sarungTangan.warna} roughness={0.85} />
        </mesh>
      ) : null}
      {baju.tatoLengan === sisi && teksTatoLengan ? (
        <mesh position={[0, -BADAN * 0.72, 0.0585]}>
          <planeGeometry args={[0.112, BADAN * 0.42]} />
          <meshStandardMaterial map={teksTatoLengan} roughness={0.75} />
        </mesh>
      ) : null}
      {baju.gelangPutih === sisi ? (
        <mesh position={[0, -BADAN * 0.86, 0]}>
          <boxGeometry args={[0.118, 0.022, 0.118]} />
          <meshStandardMaterial color="#f2f2f2" roughness={0.7} />
        </mesh>
      ) : null}
      {baju.lenganBawah ? (
        // lengan digulung: lengan bawah + lipatan kain
        <group position={[0, -BADAN * 0.7, 0]}>
          <mesh>
            <boxGeometry args={[0.114, BADAN * 0.45, 0.114]} />
            <meshStandardMaterial color={baju.lenganBawah} roughness={0.75} />
          </mesh>
          <mesh position={[0, BADAN * 0.23, 0]}>
            <boxGeometry args={[0.122, 0.035, 0.122]} />
            <meshStandardMaterial color={baju.lenganWarna ?? baju.kaos} roughness={0.85} />
          </mesh>
        </group>
      ) : null}
      {baju.garisLenganPanjang
        ? [0.026, 0.044].map((dx) => (
            // dua garis memanjang di bagian depan-luar lengan, terlihat dari depan
            <mesh key={dx} position={[sisi * dx, -BADAN * 0.45, 0.057]}>
              <boxGeometry args={[0.008, BADAN * 0.9, 0.004]} />
              <meshStandardMaterial color={baju.garisLenganPanjang} roughness={0.7} />
            </mesh>
          ))
        : null}
      {warnaLengan ? (
        <group position={[0, -BADAN * 0.45, 0]}>
          {garis(0.09, warnaLengan)}
          {garis(0.02, warnaLengan)}
          {garis(-0.05, warnaLengan)}
          {garis(-0.12, warnaLengan)}
        </group>
      ) : null}
      {/* tangan capit huruf C, tanpa jari */}
      <mesh position={[0, -BADAN * 0.95, 0.01]} rotation={[0, Math.PI / 2, Math.PI * 0.15]} castShadow>
        <torusGeometry args={[0.042, 0.02, 10, 18, Math.PI * 1.45]} />
        <meshStandardMaterial
          color={baju.sarungTangan && baju.sarungTangan.sisi === sisi ? baju.sarungTangan.warna : baju.kulit}
          roughness={0.7}
        />
      </mesh>
    </group>
  );

  const alis = muka === 'kaget' ? 0.03 : muka === 'sedih' ? -0.01 : 0;
  const mataBesar = muka === 'kaget' ? 1.35 : 1;
  const senyum = muka === 'senang' || muka === 'licik';

  return (
    <group position={[x, posisi[1] + pantul, z]} rotation={[0, arahNyata, 0]}>
      {/* kaki & sepatu: telapak menapak di y=0 */}
      {([-1, 1] as const).map((sisi) => (
        <group key={sisi} position={[sisi * 0.09, KAKI, 0]} rotation={[sisi * ayun, 0, 0]}>
          <mesh geometry={gKaki} position={[0, -KAKI * 0.47, 0]} castShadow>
            <meshStandardMaterial
              color={baju.kakiKulit ? baju.kulit : teksturCelana ? '#ffffff' : baju.celana}
              map={baju.kakiKulit ? null : teksturCelana}
              roughness={0.9}
            />
          </mesh>
          {baju.kakiKulit ? (
            // lutut semu merah seperti gambar
            <mesh position={[0, -KAKI * 0.42, 0.0765]}>
              <circleGeometry args={[0.028, 14]} />
              <meshBasicMaterial color="#f4a3a8" transparent opacity={0.35} />
            </mesh>
          ) : null}
          <mesh geometry={gSepatu} position={[0, -KAKI + (baju.sepatuBot ? 0.085 : 0.035), 0.03]} castShadow>
            <meshStandardMaterial color={baju.sepatu} roughness={0.6} />
          </mesh>
          {baju.sepatuSol ? (
            <mesh position={[0, -KAKI + 0.008, 0.03]}>
              <boxGeometry args={[0.162, 0.016, 0.222]} />
              <meshStandardMaterial color={baju.sepatuSol} roughness={0.6} />
            </mesh>
          ) : null}
        </group>
      ))}

      {/* rok panjang: selalu menutup sampai bawah lutut, kaki di dalamnya */}
      {berRok && baju.rokPendek ? (
        // rok lipit pendek: dari pinggang sampai atas lutut, kaku (tidak berkibar/tersingkap)
        <group position={[0, KAKI - 0.06, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.2, 0.29, 0.15, 20, 1, true]} />
            <meshStandardMaterial color={baju.rok} roughness={0.85} side={2} />
          </mesh>
          {/* tutup atas rok: celah antara pinggang dan rok tertutup, dari atas tidak tembus ke kaki */}
          <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.2, 20]} />
            <meshStandardMaterial color={baju.rok} roughness={0.85} side={2} />
          </mesh>
          {Array.from({length: 20}).map((_, i) => {
            const a = (i / 20) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.sin(a) * 0.247, 0, Math.cos(a) * 0.247]} rotation={[0, a, 0.0]}>
                <boxGeometry args={[0.012, 0.15, 0.01]} />
                <meshStandardMaterial color="#000000" roughness={0.9} />
              </mesh>
            );
          })}
        </group>
      ) : berRok ? (
        // dari pinggang (sedikit masuk ke badan, tak ada celah perut) sampai betis; kaki di bawahnya tetap tertutup celana/stoking
        <mesh position={[0, (KAKI + 0.012 + 0.15) / 2, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.27, KAKI + 0.012 - 0.15, 16, 1, true]} />
          <meshStandardMaterial color={baju.rok} roughness={0.85} side={2} />
        </mesh>
      ) : null}
      {berRok && !baju.rokPendek ? (
        <mesh position={[0, KAKI + 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.2, 16]} />
          <meshStandardMaterial color={baju.rok} roughness={0.85} side={2} />
        </mesh>
      ) : null}

      {/* badan atas: napas, goyang, tekanan kata, bungkuk lansia */}
      <group position={[0, KAKI, 0]} rotation={[bungkuk + tekan + g.condong, 0, goyang]}>
        <group position={[0, -KAKI, 0]}>
          <mesh geometry={gBadan} position={[0, KAKI + BADAN / 2, 0]} scale={[1, 1 + napas, 1]} castShadow>
            <meshStandardMaterial color={baju.kaos} roughness={0.85} />
          </mesh>
          {teksTulisan ? (
            <mesh position={[-0.02, KAKI + BADAN * 0.5, 0.1015]}>
              <planeGeometry args={[0.26, 0.26]} />
              <meshBasicMaterial map={teksTulisan} transparent />
            </mesh>
          ) : null}
          {dadaTerbuka && teksDada ? (
            <group position={[0, KAKI + BADAN, 0.1015]}>
              {/* belahan V: kulit bertato di tengah, kemeja menutup kiri kanan */}
              <mesh position={[0, -BADAN * 0.16, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <circleGeometry args={[BADAN * 0.3, 3]} />
                <meshStandardMaterial map={teksDada} roughness={0.75} />
              </mesh>
            </group>
          ) : null}
          {baju.kalengBahu ? (
            // kaleng minuman emas dengan kaki-kaki tipis, berdiri di bahu kiri tokoh (kanan layar)
            <group position={[LEBAR / 2 + 0.06, KAKI + BADAN + 0.012, 0]}>
              <mesh position={[0, 0.085, 0]} castShadow>
                <cylinderGeometry args={[0.028, 0.028, 0.12, 14]} />
                <meshStandardMaterial color="#e0a63a" emissive="#5a3a08" emissiveIntensity={0.6} metalness={0.2} roughness={0.35} />
              </mesh>
              <mesh position={[0, 0.148, 0]}>
                <cylinderGeometry args={[0.024, 0.028, 0.008, 14]} />
                <meshStandardMaterial color="#d9d9dc" metalness={0.8} roughness={0.3} />
              </mesh>
              {[0, 1, 2, 3].map((i) => {
                const a = (i / 4) * Math.PI * 2 + 0.4;
                return (
                  <mesh key={i} position={[Math.sin(a) * 0.035, 0.012, Math.cos(a) * 0.035]} rotation={[Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6]}>
                    <boxGeometry args={[0.005, 0.04, 0.005]} />
                    <meshStandardMaterial color="#111" />
                  </mesh>
                );
              })}
            </group>
          ) : null}
          {baju.sabuk ? (
            <mesh position={[0, KAKI + 0.03, 0]}>
              <boxGeometry args={[LEBAR + 0.012, 0.06, 0.212]} />
              <meshStandardMaterial color={baju.sabuk} roughness={0.7} />
            </mesh>
          ) : null}
          {kemejaTerbuka ? (
            <group position={[0, KAKI + BADAN / 2, 0.101]}>
              {/* baju dalam kelihatan di belahan kemeja; tepi kemeja menutup kiri kanan */}
              <mesh>
                <planeGeometry args={[0.13, BADAN * 0.98]} />
                <meshStandardMaterial color={baju.bajuDalam} roughness={0.85} />
              </mesh>
              <mesh position={[0.01, -0.02, 0.002]} visible={Boolean(teksGrafis)}>
                <planeGeometry args={[0.19, 0.19]} />
                <meshBasicMaterial map={teksGrafis} transparent />
              </mesh>
              {([-1, 1] as const).map((sisi) => (
                <mesh key={sisi} position={[sisi * 0.075, BADAN * 0.1, 0.004]} rotation={[0, 0, sisi * 0.18]}>
                  <boxGeometry args={[0.03, BADAN * 0.75, 0.008]} />
                  <meshStandardMaterial color={baju.kaos} roughness={0.8} />
                </mesh>
              ))}
            </group>
          ) : null}
          {baju.kerah ? (
            ([-1, 1] as const).map((sisi) => (
              <mesh key={`k${sisi}`} position={[sisi * 0.05, KAKI + BADAN - 0.025, 0.104]} rotation={[0, 0, sisi * 0.7]}>
                <boxGeometry args={[0.08, 0.04, 0.012]} />
                <meshStandardMaterial color={baju.kerah} roughness={0.8} />
              </mesh>
            ))
          ) : null}
          {baju.kalung ? (
            <mesh position={[0, KAKI + BADAN - 0.05, 0.104]} rotation={[0, 0, Math.PI]}>
              <torusGeometry args={[0.05, 0.004, 4, 20, Math.PI]} />
              <meshStandardMaterial color={baju.kalung} metalness={0.8} roughness={0.3} />
            </mesh>
          ) : null}
          {baju.rantai ? (
            // rantai menjuntai dari pinggang depan ke samping
            <group position={[0, KAKI + 0.01, 0.108]}>
              {Array.from({length: 9}).map((_, i) => {
                const u = i / 8;
                return (
                  <mesh key={i} position={[-0.02 + u * 0.17, -Math.sin(u * Math.PI) * 0.09, 0]} rotation={[0, i % 2 ? Math.PI / 2 : 0, 0]}>
                    <torusGeometry args={[0.011, 0.003, 4, 10]} />
                    <meshStandardMaterial color={baju.rantai} metalness={0.9} roughness={0.25} />
                  </mesh>
                );
              })}
            </group>
          ) : null}
          {baju.dasi ? (
            <group position={[0, KAKI + BADAN * 0.55, 0.108]}>
              <mesh position={[0, BADAN * 0.4, 0]}>
                <boxGeometry args={[0.04, 0.035, 0.012]} />
                <meshStandardMaterial color={baju.dasi} roughness={0.6} />
              </mesh>
              <mesh>
                <boxGeometry args={[0.045, BADAN * 0.75, 0.01]} />
                <meshStandardMaterial color={baju.dasi} roughness={0.6} />
              </mesh>
            </group>
          ) : null}
          {baju.aksen ? (
            <mesh position={[0, KAKI + BADAN * 0.6, 0.102]}>
              <circleGeometry args={[0.06, 16]} />
              <meshStandardMaterial color={baju.aksen} roughness={0.6} />
            </mesh>
          ) : null}
          <Lengan sisi={1} rotX={-ayun * 0.8 + g.kananX} rotZ={0.06 + g.kananZ} />
          <Lengan sisi={-1} rotX={ayun * 0.8 + g.kiriX} rotZ={0.06 + g.kiriZ} />

          {/* kepala: menoleh & mengangguk sedikit, kepala dulu baru badan (aturan 8) */}
          <group position={[0, KAKI + BADAN, 0]} rotation={[g.angguk, Math.sin(t * 0.7 + s) * 0.08 + g.toleh, 0]}>
            <mesh geometry={gKepala} position={[0, KEPALA / 2, 0]} castShadow>
              <meshStandardMaterial color={baju.kulit} roughness={0.7} />
            </mesh>
            {/* mata */}
            {([-1, 1] as const).map((sisi) => (
              <group key={sisi} position={[sisi * 0.07, KEPALA * 0.55, KEPALA * 0.45 + 0.005]}>
                <mesh
                  geometry={gMata}
                  position={[0, baju.mataKantuk ? -0.012 : 0, 0]}
                  scale={[mataBesar, kedip * mataBesar * (baju.mataKantuk ? 0.6 : 1), 1]}
                >
                  <meshStandardMaterial color={baju.mata ?? '#1b1410'} roughness={0.3} />
                </mesh>
                {baju.mataKantuk ? (
                  // kelopak atas tebal: tatapan malas seperti referensi
                  <mesh position={[0, 0.02, 0.008]}>
                    <boxGeometry args={[0.066, 0.012, 0.008]} />
                    <meshStandardMaterial color="#1b1410" />
                  </mesh>
                ) : null}
                <mesh position={[0.012, 0.018 * kedip, 0.011]} scale={[1, kedip, 1]}>
                  <planeGeometry args={[0.016, 0.016]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                {/* alis */}
                <mesh position={[0, 0.06 + alis, 0.005]} rotation={[0, 0, sisi * (muka === 'licik' ? 0.25 : muka === 'sedih' ? -0.2 : 0)]}>
                  <boxGeometry args={[0.06, 0.012, 0.01]} />
                  <meshStandardMaterial color={baju.rambut} />
                </mesh>
              </group>
            ))}
            {/* mulut */}
            <mesh position={[0, KEPALA * 0.28, KEPALA * 0.45 + 0.006]} scale={[senyum ? 1.3 : 1, 0.25 + buka, 1]}>
              <boxGeometry args={[0.045, 0.024, 0.01]} />
              <meshStandardMaterial color="#5a2626" roughness={0.5} />
            </mesh>
            {/* rambut: helai berlapis mengembang seperti referensi, ikut berayun */}
            <Rambut gaya={gayaRambut ?? (rambutPanjang ? 'panjang' : 'acak')} warna={baju.rambut} t={t} s={s} jalan={sedangJalan} />
            {/* kacamata: bulat bingkai tipis, atau kotak bingkai tebal */}
            {kacamata === 'kotak'
              ? ([-1, 1] as const).map((sisi) => (
                  <group key={sisi} position={[sisi * 0.07, KEPALA * 0.55, KEPALA * 0.45 + 0.02]}>
                    {[
                      [0, 0.04, 0.11, 0.014],
                      [0, -0.04, 0.11, 0.012],
                      [0.055, 0, 0.012, 0.09],
                      [-0.055, 0, 0.012, 0.09],
                    ].map(([px, py, w, h], i) => (
                      <mesh key={i} position={[px, py, 0]}>
                        <boxGeometry args={[w, h, 0.008]} />
                        <meshStandardMaterial color="#121212" roughness={0.4} />
                      </mesh>
                    ))}
                  </group>
                ))
              : kacamata
              ? ([-1, 1] as const).map((sisi) => (
                  <mesh key={sisi} position={[sisi * 0.07, KEPALA * 0.55, KEPALA * 0.45 + 0.02]}>
                    <torusGeometry args={[0.052, 0.0045, 6, 28]} />
                    <meshStandardMaterial color="#121212" roughness={0.4} />
                  </mesh>
                ))
              : null}
            {kacamata ? (
              <mesh position={[0, KEPALA * 0.57, KEPALA * 0.45 + 0.02]}>
                <boxGeometry args={[0.04, 0.006, 0.006]} />
                <meshStandardMaterial color="#121212" />
              </mesh>
            ) : null}
            {/* semu merah di pipi */}
            {pipiMerah
              ? ([-1, 1] as const).map((sisi) => (
                  <mesh key={sisi} position={[sisi * 0.1, KEPALA * 0.4, KEPALA * 0.45 + 0.004]}>
                    <circleGeometry args={[0.026, 14]} />
                    <meshBasicMaterial color="#f4a3a8" transparent opacity={0.55} />
                  </mesh>
                ))
              : null}
            {baju.pita ? (
              <group position={[0, KEPALA * 1.27, -0.05]}>
                {([-1, 1] as const).map((sisi) => (
                  <mesh key={sisi} position={[sisi * 0.115, 0.01, 0]} rotation={[0, 0, sisi * 0.35]} castShadow>
                    <boxGeometry args={[0.19, 0.13, 0.06]} />
                    <meshStandardMaterial color={baju.pita} roughness={0.6} />
                  </mesh>
                ))}
                <mesh castShadow>
                  <boxGeometry args={[0.05, 0.06, 0.06]} />
                  <meshStandardMaterial color={baju.pita} roughness={0.6} />
                </mesh>
              </group>
            ) : null}
            {baju.jepit ? (
              <mesh position={[KEPALA * 0.42, KEPALA * 0.85, KEPALA * 0.2]} rotation={[0, Math.PI / 2, 0]}>
                <circleGeometry args={[0.045, 5]} />
                <meshStandardMaterial color={baju.jepit} roughness={0.4} side={2} />
              </mesh>
            ) : null}
            {/* tempat menaruh SiTokek di atas kepala: kaki napak di ubun-ubun */}
            {baju.halo ? (
              <mesh position={[0, KEPALA * 1.28, 0]} rotation={[Math.PI / 2 - 0.15, 0, 0]}>
                <torusGeometry args={[0.13, 0.004, 6, 32]} />
                <meshStandardMaterial color={baju.halo} emissive={baju.halo} emissiveIntensity={0.4} metalness={0.6} roughness={0.3} />
              </mesh>
            ) : null}
            {baju.hiasanKepala ? (
              // satu salib + tiga panah tegak di sisi kanan kepala, seperti gambar
              <group position={[KEPALA * 0.22, KEPALA * 1.05, KEPALA * 0.35]}>
                {[0, 0.05, 0.085, 0.115].map((dx, i) => (
                  <group key={i} position={[dx, i === 0 ? 0 : 0.03, 0]}>
                    <mesh position={[0, 0.05, 0]}>
                      <boxGeometry args={[0.008, i === 0 ? 0.13 : 0.1, 0.006]} />
                      <meshStandardMaterial color={baju.hiasanKepala} roughness={0.5} />
                    </mesh>
                    {i === 0 ? (
                      <mesh position={[0, 0.03, 0]}>
                        <boxGeometry args={[0.06, 0.008, 0.006]} />
                        <meshStandardMaterial color={baju.hiasanKepala} roughness={0.5} />
                      </mesh>
                    ) : null}
                    <mesh position={[0, i === 0 ? 0.125 : 0.105, 0]} rotation={[0, 0, Math.PI / 4]}>
                      <boxGeometry args={[0.014, 0.014, 0.006]} />
                      <meshStandardMaterial color={baju.hiasanKepala} roughness={0.5} />
                    </mesh>
                  </group>
                ))}
              </group>
            ) : null}
            <group position={[0, KEPALA * 1.1, 0]}>{children}</group>
          </group>
        </group>
      </group>
    </group>
  );
};
