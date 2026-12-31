// <Warga>: figuran. Semua bergerak dan berekspresi, tidak ada yang mematung (aturan 6).
import React, {useMemo} from 'react';
import {Badan, BadanProps, Baju} from './Badan';

const KULIT = ['#f2c9a0', '#e0b088', '#c98e62', '#a8724a', '#f5d3b3'];
const RAMBUT = ['#141012', '#2b1d16', '#4a3222', '#1f1f24', '#6b4a2b'];
// sebagian besar hitam/putih/abu ala referensi, diselingi warna supaya kota tetap ramai
const KAOS = ['#1c1c1f', '#efefef', '#6b6b70', '#2b2b2e', '#d94f3d', '#3d7dd9', '#f2b632', '#4caf6e'];
const CELANA = ['#2f3f5c', '#3a3a40', '#6a5a46', '#24324a', '#5c6b3a'];

const acak = (n: number) => {
  const x = Math.sin(n * 91.7 + 13.3) * 43758.5453;
  return x - Math.floor(x);
};

export const gayaWarga = (benih: number) => ({
  gayaRambut: (acak(benih + 7) > 0.75 ? 'pendek' : 'acak') as 'pendek' | 'acak',
  kacamata: acak(benih + 8) > 0.6,
});

export const bajuWarga = (benih: number): Baju => ({
  kulit: KULIT[Math.floor(acak(benih) * KULIT.length)],
  rambut: RAMBUT[Math.floor(acak(benih + 1) * RAMBUT.length)],
  kaos: KAOS[Math.floor(acak(benih + 2) * KAOS.length)],
  celana: CELANA[Math.floor(acak(benih + 3) * CELANA.length)],
  sepatu: acak(benih + 4) > 0.5 ? '#efefef' : '#2a2a2a',
  rok: acak(benih + 5) > 0.8 ? KAOS[Math.floor(acak(benih + 6) * KAOS.length)] : undefined,
});

export const Warga: React.FC<Omit<BadanProps, 'baju'> & {benih: number; baju?: Baju}> = ({benih, baju, ...rest}) => {
  const b = useMemo(() => baju ?? bajuWarga(benih), [baju, benih]);
  const g = useMemo(() => gayaWarga(benih), [benih]);
  return (
    <Badan
      baju={b}
      benih={benih}
      cewek={Boolean(b.rok) || rest.cewek}
      rambutPanjang={Boolean(b.rok)}
      gayaRambut={b.rok ? 'panjang' : g.gayaRambut}
      kacamata={g.kacamata}
      pendengar
      {...rest}
    />
  );
};
