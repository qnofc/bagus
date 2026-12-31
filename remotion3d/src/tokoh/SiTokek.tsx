// <SiTokek>: maskot, selalu ada. Di atas kepala "aku" atau jalan sendiri; kaki selalu napak.
// Gerak tokek asli (aturan 7): badan meliuk, ekor terangkat berayun, kepala menoleh,
// menjilat mata, ujung lidah lancip, mata berkedip. Tidak pernah bicara.
//
// TODO (perlu aset Bagas): bentuk asli si Tokek dan 30 ekspresi kiriman Bagas
// beserta SFX-nya di aset_sfx/tokek/. Sampai aset itu dimasukkan, ini bentuk pengganti
// dan `ekspresi` hanya mengubah mata/mulut sederhana.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EkspresiTokek} from '../konfigurasi';

export const SiTokek: React.FC<{
  posisi?: [number, number, number];
  arah?: number;
  skala?: number; // 1 = panjang ~0,32 satuan
  ekspresi?: {nama: EkspresiTokek; mulai: number; selesai: number}[];
  warna?: string;
}> = ({posisi = [0, 0, 0], arah = 0, skala = 1, ekspresi = [], warna = '#7cc243'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const aktif = ekspresi.find((e) => t >= e.mulai && t <= e.selesai)?.nama;
  const liuk = Math.sin(t * 2.4) * 0.12;
  const toleh = Math.sin(t * 0.9) * 0.35;
  const kedip = t % 3.1 < 0.09 ? 0.1 : 1;
  const jilat = (t % 4.3) / 4.3; // tiap 4,3 dtk menjilat mata
  const lidah = jilat > 0.9 ? Math.sin(((jilat - 0.9) / 0.1) * Math.PI) : 0;
  const mataBesar = aktif === 'Kaget' || aktif === 'Syok' ? 1.4 : 1;
  const bulu = '#5e9a2f';
  const bintik = '#f2a33a';

  return (
    <group position={posisi} rotation={[0, arah, 0]} scale={skala}>
      {/* badan meliuk dari 3 ruas */}
      {[0, 1, 2].map((i) => (
        <group key={i} position={[0, 0.035, 0.06 - i * 0.07]} rotation={[0, liuk * (i - 1), 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.085, 0.05, 0.075]} />
            <meshStandardMaterial color={warna} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.026, 0]}>
            <boxGeometry args={[0.03, 0.004, 0.03]} />
            <meshStandardMaterial color={bintik} />
          </mesh>
        </group>
      ))}
      {/* empat kaki menapak (y=0) */}
      {[
        [0.055, 0.07],
        [-0.055, 0.07],
        [0.055, -0.08],
        [-0.055, -0.08],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.012, z]} castShadow>
          <boxGeometry args={[0.035, 0.024, 0.035]} />
          <meshStandardMaterial color={bulu} roughness={0.7} />
        </mesh>
      ))}
      {/* ekor terangkat dan berayun, 5 ruas */}
      <group position={[0, 0.04, -0.12]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={i}
            position={[Math.sin(t * 3 - i * 0.7) * 0.012 * i, 0.008 * i, -0.035 * i]}
            castShadow
          >
            <boxGeometry args={[0.05 - i * 0.008, 0.035 - i * 0.004, 0.04]} />
            <meshStandardMaterial color={warna} roughness={0.6} />
          </mesh>
        ))}
      </group>
      {/* kepala menoleh */}
      <group position={[0, 0.06, 0.12]} rotation={[0, toleh, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.1, 0.07, 0.09]} />
          <meshStandardMaterial color={warna} roughness={0.6} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.04, 0.03, 0.02]}>
            <mesh scale={[mataBesar, mataBesar * kedip, mataBesar]}>
              <sphereGeometry args={[0.022, 12, 12]} />
              <meshStandardMaterial color="#fff6c8" roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, 0.018]} scale={[1, kedip, 1]}>
              <boxGeometry args={[0.008, 0.02, 0.006]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
          </group>
        ))}
        {/* lidah lancip menjilat mata */}
        {lidah > 0 ? (
          <mesh position={[0.02, 0.01 + lidah * 0.02, 0.05 + lidah * 0.02]} rotation={[-0.6 - lidah, 0, 0]}>
            <coneGeometry args={[0.008, 0.05 * lidah + 0.01, 6]} />
            <meshStandardMaterial color="#e85a7a" />
          </mesh>
        ) : null}
      </group>
    </group>
  );
};
