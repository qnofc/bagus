// <Pemain>: tokoh utama ("aku", Bagas, keluarga). Baju resmi tiap tokoh ada di sini.
import React from 'react';
import {Badan, BadanProps, Baju} from './Badan';

/** "Aku": cewek dewasa, rambut hitam panjang, jepit bintang oranye, kaos hitam logo tokek,
 *  lengan garis-garis, celana jin, sepatu biru putih (aturan 6). */
export const BAJU_AKU: Baju = {
  kulit: '#f2c9a0',
  rambut: '#141012',
  kaos: '#1c1c1f',
  lengan: '#f2f2f2',
  celana: '#3d5f95',
  sepatu: '#2f6fd6',
  sepatuSol: '#ffffff',
  aksen: '#7cc243', // logo tokek (sementara: lingkaran hijau)
  jepit: '#ff8a1f', // jepit bintang oranye
};

/** Bagas: baju ganti tiap episode, jangan melulu jas. Contoh ini mengikuti gaya
 *  referensi (docs/referensi_karakter): jaket hitam, celana kotak abu, sepatu putih. */
export const BAJU_BAGAS_CONTOH: Baju = {
  kulit: '#f1d6b8',
  rambut: '#121014',
  kaos: '#1a1a1d',
  lengan: '#d9d9d9',
  celana: '#4a4a50',
  sepatu: '#f2f2f2',
  sepatuSol: '#d0d0d0',
};

export const Pemain: React.FC<Omit<BadanProps, 'baju'> & {baju?: Baju; siapa: 'aku' | 'bagas' | 'lain'}> = ({
  siapa,
  baju,
  ...rest
}) => {
  const b = baju ?? (siapa === 'aku' ? BAJU_AKU : BAJU_BAGAS_CONTOH);
  return (
    <Badan
      baju={b}
      cewek={siapa === 'aku' || rest.cewek}
      rambutPanjang={siapa === 'aku' || rest.rambutPanjang}
      kacamata={siapa === 'bagas' ? true : rest.kacamata}
      {...rest}
    />
  );
};
