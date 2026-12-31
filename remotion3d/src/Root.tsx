import React from 'react';
import {Composition} from 'remotion';
import {VIDEO} from './konfigurasi';
import {Contoh} from './contoh/Contoh';
import {DURASI_DETIK} from './contoh/jadwal';

// Daftarkan komposisi episode di sini (satu Composition per episode).
export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Contoh"
      component={Contoh}
      durationInFrames={DURASI_DETIK * VIDEO.fps}
      fps={VIDEO.fps}
      width={VIDEO.lebar}
      height={VIDEO.tinggi}
    />
  </>
);
