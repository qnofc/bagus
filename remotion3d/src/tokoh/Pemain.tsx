// <Pemain>: tokoh utama ("aku", Bagus, keluarga). Baju resmi tiap tokoh ada di sini.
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

/** Bagus: baju ganti tiap episode, jangan melulu jas. Contoh ini mengikuti gaya
 *  referensi (docs/referensi_karakter): jaket hitam, celana kotak abu, sepatu putih. */
export const BAJU_BAGUS_CONTOH: Baju = {
  kulit: '#f1d6b8',
  rambut: '#121014',
  kaos: '#1a1a1d',
  lengan: '#d9d9d9',
  celana: '#4a4a50',
  sepatu: '#f2f2f2',
  sepatuSol: '#d0d0d0',
};

export const Pemain: React.FC<Omit<BadanProps, 'baju'> & {baju?: Baju; siapa: 'aku' | 'bagus' | 'lain'}> = ({
  siapa,
  baju,
  ...rest
}) => {
  const b = baju ?? (siapa === 'aku' ? BAJU_AKU : BAJU_BAGUS_CONTOH);
  return (
    <Badan
      baju={b}
      cewek={siapa === 'aku' || rest.cewek}
      rambutPanjang={siapa === 'aku' || rest.rambutPanjang}
      kacamata={siapa === 'bagus' ? true : rest.kacamata}
      {...rest}
    />
  );
};

// ---------- Tokoh dari 5 gambar referensi Bagus (docs/referensi_karakter/ref_karakter_N.jpg) ----------
// Revisi Bagus 31 Des 2026 (terbaru): tokohnya ADALAH gambar referensi, dibuat "semirip mungkin 100% tanpa ubah".
// Rok pendek, kaki, tato, rantai, sobekan, aksesori kepala, kacamata, warna, proporsi ikut gambar.
// Hanya logo merek dagang asli dan tokoh kartun berlisensi yang diganti bentuk umum paling mirip.
// Ref 3, 4, 5 sudah dibuat persis; ref 1 dan 2 masih versi pagi (logo/motif berlisensi/emblem/salib diganti).
// "aku" = ref 3 (cewek), kata Bagus. Bagus = salah satu tokoh cowok (masih ditanyakan yang mana).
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
    catatan: 'ref 3 (persis gambar): cewek, rambut hitam panjang, pita hitam besar, jepit X putih, kacamata bulat, pipi merah, kulit putih, kaos hitam lengan pendek bertulisan putih (hanya huruf yang terbaca: MA / DU), kalung pendek, sarung tangan hitam satu sisi, rok lipit hitam pendek, kaki putih lutut merah muda, sepatu bot hitam tebal',
    baju: {
      kulit: '#f7eeea',
      rambut: '#111013',
      kaos: '#18181b',
      lenganPendek: true,
      tulisanKaos: ['MA', 'DU'],
      kalung: '#e8e8ec',
      sarungTangan: {sisi: 1, warna: '#141416'},
      celana: '#f7eeea',
      kakiKulit: true,
      rok: '#1a1a1e',
      rokPendek: true,
      sepatu: '#141416',
      sepatuBot: true,
      pita: '#4a4a55',
      jepit: '#f4f4f4',
    },
    props: {cewek: true, rambutPanjang: true, gayaRambut: 'panjang', kacamata: 'bulat', pipiMerah: true},
  },
  4: {
    catatan: 'ref 4 (persis gambar): rambut abu-perak acak, lingkaran halo tipis emas, hiasan salib & panah hitam di kepala kanan, mata biru pucat setengah terpejam, kemeja hitam terbuka memperlihatkan dada bertato garis, lengan bawah kulit, tato di lengan bawah kiri, gelang putih di pergelangan kanan, sabuk hitam lebar, celana hitam robek, rantai perak, sepatu putih tebal, kaleng emas berkaki di bahu',
    baju: {
      kulit: '#e8c59b',
      rambut: '#b9b7bf',
      kaos: '#151517',
      dadaTerbuka: true,
      lenganBawah: '#e8c59b',
      tatoLengan: 1,
      gelangPutih: -1,
      sabuk: '#0f0f11',
      celana: '#161618',
      motifCelana: 'robek',
      rantai: '#d8d8dc',
      sepatu: '#f4f4f4',
      sepatuSol: '#dcdcdc',
      mata: '#b9d6f2',
      mataKantuk: true,
      halo: '#e3c35a',
      hiasanKepala: '#0f0f11',
      kalengBahu: true,
    },
    props: {gayaRambut: 'acak', pipiMerah: true},
  },
  5: {
    catatan: 'ref 5 (persis gambar): rambut hitam acak lebat, kacamata kotak, rompi abu terbuka bergaris tali hitam di atas kaos abu tua bergambar bentuk bulat putih bermata satu + bintang putih, lengan hitam menggembung, kalung perak, celana kotak-kotak hitam abu, sepatu putih',
    baju: {
      kulit: '#f1e1c8',
      rambut: '#121014',
      kaos: '#9c9ca3',
      bajuDalam: '#4d4d54',
      grafisKaos: 'hantu',
      lenganWarna: '#141416',
      lenganGembung: true,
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
