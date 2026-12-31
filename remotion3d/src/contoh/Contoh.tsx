// Komposisi uji: memastikan mesin siap (tokoh kotak, si Tokek, latar, cahaya sore,
// KameraNyata, subtitle per kata, watermark). BUKAN episode.
import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {muatFont, pakaiKunci, rokAman} from '../kunci';
import {Dunia, KameraNyata, Panggung} from '../r3/DuniaBaru';
import {Kamera} from '../r3/Kamera';
import {Pemain} from '../tokoh/Pemain';
import {SiTokek} from '../tokoh/SiTokek';
import {Sekitar} from '../tokoh/Sekitar';
import {Lalang} from '../tokoh/Lalang';
import {Awan, Pohon, Ruko, Rumput, Tanah} from '../latar/Latar';
import {Subtitle} from '../ui/Subtitle';
import {Watermark} from '../ui/Watermark';
import {AKU_BICARA, DURASI_DETIK, KATA} from './jadwal';

pakaiKunci();
rokAman();
muatFont();

export const Contoh: React.FC = () => {
  const {fps} = useVideoConfig();
  const f = (d: number) => Math.round(d * fps);
  return (
    <AbsoluteFill style={{backgroundColor: '#9fc6ea'}}>
      <Panggung>
        <Dunia jam="sore" />
        <Kamera
          jalur={[
            {frame: 0, posisi: [-0.4, 1.4, 5.6], lihat: [-0.4, 0.85, 0]},
            {frame: f(3.4), posisi: [0.4, 1.3, 3.6], lihat: [0, 0.95, 0]},
            {frame: f(DURASI_DETIK), posisi: [1.6, 1.25, 3.0], lihat: [0.6, 0.9, 0]},
          ]}
          guncang={[{mulai: f(2.8), lama: 8, kuat: 0.03}]}
        />
        <Tanah />
        <Rumput />
        <Awan />
        <Pohon posisi={[-3.2, 0, -3]} benih={1} />
        <Pohon posisi={[3.4, 0, -4]} tinggi={3.4} benih={2} />
        <Ruko posisi={[-4.5, 0, -8]} />
        <Ruko posisi={[0.2, 0, -9]} warna="#d7e3e8" />
        <Ruko posisi={[4.8, 0, -8]} warna="#f0d6b0" />
        <Pemain
          siapa="aku"
          posisi={[0, 0, 0]}
          bicara={AKU_BICARA}
          muka="licik"
          jalan={{dari: [0, 0], ke: [0.9, 0.4], mulai: 3.5, selesai: 5.2}}
          gerakan={[{nama: 'Sini sini', mulai: 1.2, kuat: 0.6}, {nama: 'Kepal menang', mulai: 5.2, kuat: 0.7}]}
        >
          <SiTokek skala={1.1} />
        </Pemain>
        <Pemain
          siapa="bagus"
          posisi={[-1.1, 0, 0.3]}
          arah={0.5}
          muka="senang"
          gerakan={[{nama: 'Angguk mantap', mulai: 2.4, kuat: 0.5}]}
          benih={4}
        />
        <Sekitar jumlah={10} hadap={[0, 0]} />
        <Lalang jumlah={3} z={-5} durasi={DURASI_DETIK} />
        <KameraNyata jam="sore" />
      </Panggung>
      <Watermark />
      <Subtitle kata={KATA} />
    </AbsoluteFill>
  );
};
