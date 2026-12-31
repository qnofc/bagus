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

// ---------- Tokoh dari 5 gambar referensi Bagas (docs/referensi_karakter/ref_karakter_N.jpg) ----------
// Revisi Bagas 31 Des 2026: tokohnya ADALAH gambar referensi, tinggal dianimasikan, jangan buat tokoh baru.
// Ditiru semirip mungkin (rambut, kacamata, baju, warna, proporsi). Yang TIDAK ditiru (aturan tetap):
// logo merek, motif kartun berlisensi, emblem sekolah, tulisan di kaos, aksesori salib, tato,
// rok pendek (diganti rok panjang, kaki tertutup), tangan kotak (tetap capit huruf C),
// kemeja terbuka tanpa baju dalam (diberi baju dalam).
type Preset = {baju: Baju; props: Partial<Omit<BadanProps, 'baju'>>; catatan: string};

export const TOKOH_REFERENSI: Record<1 | 2 | 3 | 4 | 5, Preset> = {
  1: {
    catatan: 'ref 1: rambut hitam acak, kacamata kotak, jaket hitam (2 garis putih di lengan, tanpa logo), celana hitam motif bintang (pengganti motif kartun berlisensi)',
    baju: {
      kulit: '#efe2cb',
      rambut: '#121014',
      kaos: '#151517',
      garisLenganPanjang: '#f0f0f0',
      celana: '#141416',
      motifCelana: 'bintang',
      sepatu: '#141416',
      sepatuSol: '#2a2a2e',
    },
    props: {gayaRambut: 'acak', kacamata: 'kotak'},
  },
  2: {
    catatan: 'ref 2: rambut putih acak, kacamata bulat, kemeja seragam putih berkerah, dasi biru, celana putih lebar (tanpa emblem & motif salib)',
    baju: {
      kulit: '#ecc9a2',
      rambut: '#f1f1f1',
      kaos: '#f6f6f6',
      kerah: '#ffffff',
      dasi: '#3a5fae',
      celana: '#ececec',
      sepatu: '#f2f2f2',
      sepatuSol: '#cfcfcf',
    },
    props: {gayaRambut: 'acak', kacamata: 'bulat'},
  },
  3: {
    catatan: 'ref 3: cewek, rambut hitam panjang, pita hitam besar, jepit putih, kacamata bulat, pipi merah, kaos hitam polos, ROK PANJANG hitam (pengganti rok pendek), sepatu bot hitam',
    baju: {
      kulit: '#f7ece4',
      rambut: '#111013',
      kaos: '#18181b',
      celana: '#1c1c20', // stoking hitam di bawah rok: kaki tertutup
      rok: '#1c1c20',
      sepatu: '#141416',
      sepatuBot: true,
      pita: '#4a4a55',
      jepit: '#f4f4f4',
    },
    props: {cewek: true, rambutPanjang: true, gayaRambut: 'panjang', kacamata: 'bulat', pipiMerah: true},
  },
  4: {
    catatan: 'ref 4: rambut abu-perak acak, mata biru setengah terpejam, kemeja hitam terbuka DENGAN baju dalam putih, lengan digulung, celana hitam robek + rantai perak, sepatu putih tebal (tanpa tato & aksesori salib)',
    baju: {
      kulit: '#e8c59b',
      rambut: '#b9b7bf',
      kaos: '#151517',
      bajuDalam: '#f0f0f0',
      lenganBawah: '#e8c59b',
      celana: '#161618',
      motifCelana: 'robek',
      rantai: '#d8d8dc',
      sepatu: '#f4f4f4',
      sepatuSol: '#dcdcdc',
      mata: '#9cc4ec',
      mataKantuk: true,
    },
    props: {gayaRambut: 'acak'},
  },
  5: {
    catatan: 'ref 5: rambut hitam acak lebat, kacamata kotak, rompi abu terbuka di atas kaos abu tua, lengan hitam, kalung perak, celana kotak-kotak hitam abu, sepatu putih',
    baju: {
      kulit: '#f1e1c8',
      rambut: '#121014',
      kaos: '#9c9ca3',
      bajuDalam: '#4d4d54',
      lenganWarna: '#141416',
      kalung: '#d8d8dc',
      celana: '#7a7a82',
      motifCelana: 'kotak',
      sepatu: '#f4f4f4',
      sepatuSol: '#dcdcdc',
    },
    props: {gayaRambut: 'acak', kacamata: 'kotak'},
  },
};

/** Tokoh dari gambar referensi nomor 1-5. Props lain (posisi, gerakan, muka...) diteruskan. */
export const TokohRef: React.FC<Omit<BadanProps, 'baju'> & {nomor: 1 | 2 | 3 | 4 | 5}> = ({nomor, ...rest}) => {
  const p = TOKOH_REFERENSI[nomor];
  return <Badan baju={p.baju} {...p.props} {...rest} />;
};
