// Bahan latar dasar (aturan 10): paving bertekstur, pohon & rumput bergoyang, awan pelan,
// bangunan bertebal dan bertepi tumpul. Ini bahan awal; tiap episode membangun tempat baru.
import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {CanvasTexture, RepeatWrapping, SRGBColorSpace} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** Tekstur paving prosedural: nat, noda, licin tidak rata. */
const useTeksturPaving = () =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const x = c.getContext('2d')!;
    x.fillStyle = '#6e665c';
    x.fillRect(0, 0, 512, 512);
    const n = 8;
    const s = 512 / n;
    let seed = 3;
    const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const off = j % 2 ? s / 2 : 0;
        const v = 150 + r() * 40;
        x.fillStyle = `rgb(${v},${v - 8},${v - 20})`;
        x.fillRect(i * s + off + 3, j * s + 3, s - 6, s - 6);
        x.fillStyle = `rgba(40,30,20,${r() * 0.12})`;
        x.fillRect(i * s + off + 3 + r() * s * 0.5, j * s + 3 + r() * s * 0.5, s * 0.3, s * 0.25);
      }
    const t = new CanvasTexture(c);
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(10, 10);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);

export const Tanah: React.FC<{ukuran?: number}> = ({ukuran = 40}) => {
  const tex = useTeksturPaving();
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[ukuran, ukuran]} />
      <meshStandardMaterial map={tex} roughness={0.92} metalness={0} />
    </mesh>
  );
};

export const Pohon: React.FC<{posisi: [number, number, number]; tinggi?: number; benih?: number}> = ({
  posisi,
  tinggi = 3,
  benih = 1,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const goyang = Math.sin(t * 1.3 + benih) * 0.03;
  const daun = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 2, 0.12), []);
  return (
    <group position={posisi}>
      <mesh position={[0, tinggi * 0.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.1, 0.16, tinggi * 0.7, 8]} />
        <meshStandardMaterial color="#6b4a2e" roughness={0.95} />
      </mesh>
      <group position={[0, tinggi * 0.7, 0]} rotation={[goyang, 0, goyang * 0.7]}>
        {[
          [0, 0.3, 0, 1.4],
          [0.45, 0.05, 0.2, 1],
          [-0.4, 0.1, -0.15, 1.05],
          [0.05, 0.75, 0.05, 0.9],
        ].map(([x, y, z, s], i) => (
          <mesh key={i} geometry={daun} position={[x, y, z]} scale={s} castShadow receiveShadow>
            <meshStandardMaterial color={i % 2 ? '#4f8a3a' : '#5d9a43'} roughness={0.9} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export const Rumput: React.FC<{jumlah?: number; luas?: number; benih?: number}> = ({jumlah = 160, luas = 14, benih = 5}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const titik = useMemo(
    () =>
      Array.from({length: jumlah}).map((_, i) => {
        const a = Math.sin((i + benih) * 12.9898) * 43758.5453;
        const b = Math.sin((i + benih) * 78.233) * 12345.678;
        const x = ((a - Math.floor(a)) - 0.5) * luas;
        const z = -(b - Math.floor(b)) * luas * 0.6 - 1;
        return {x, z, i};
      }).filter((p) => Math.abs(p.x) > 1.4),
    [jumlah, luas, benih],
  );
  return (
    <>
      {titik.map((p) => (
        <mesh key={p.i} position={[p.x, 0.06, p.z]} rotation={[Math.sin(t * 2 + p.i) * 0.15, p.i, 0]}>
          <boxGeometry args={[0.02, 0.12, 0.02]} />
          <meshStandardMaterial color="#6aa84f" roughness={0.9} />
        </mesh>
      ))}
    </>
  );
};

export const Awan: React.FC<{jumlah?: number}> = ({jumlah = 5}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <>
      {Array.from({length: jumlah}).map((_, i) => (
        <group key={i} position={[-14 + i * 7 + t * 0.15, 11 + (i % 2) * 2, -28 - (i % 3) * 4]}>
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[k * 1.3 - 1.3, (k % 2) * 0.4, 0]}>
              <boxGeometry args={[2, 1.1, 1.2]} />
              <meshStandardMaterial color="#ffffff" roughness={1} emissive="#ffffff" emissiveIntensity={0.25} />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
};

/** Ruko sederhana: dinding bertebal, kusen, atap genteng, papan nama polos. */
export const Ruko: React.FC<{posisi: [number, number, number]; warna?: string; lebar?: number}> = ({
  posisi,
  warna = '#e8d9bf',
  lebar = 4,
}) => {
  const dinding = useMemo(() => new RoundedBoxGeometry(lebar, 3.2, 3, 2, 0.05), [lebar]);
  return (
    <group position={posisi}>
      <mesh geometry={dinding} position={[0, 1.6, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={warna} roughness={0.95} />
      </mesh>
      {/* pintu/rolling door dengan kusen bertebal */}
      <mesh position={[0, 1.05, 1.51]} castShadow>
        <boxGeometry args={[lebar * 0.6, 2.1, 0.06]} />
        <meshStandardMaterial color="#9aa3a8" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 2.2, 1.55]} castShadow>
        <boxGeometry args={[lebar * 0.66, 0.12, 0.14]} />
        <meshStandardMaterial color="#5a4632" roughness={0.9} />
      </mesh>
      {/* papan nama */}
      <mesh position={[0, 2.65, 1.56]}>
        <boxGeometry args={[lebar * 0.8, 0.5, 0.08]} />
        <meshStandardMaterial color="#c8432f" roughness={0.6} />
      </mesh>
      {/* atap genteng miring */}
      <mesh position={[0, 3.35, 1.0]} rotation={[0.45, 0, 0]} castShadow>
        <boxGeometry args={[lebar + 0.3, 0.12, 1.4]} />
        <meshStandardMaterial color="#9c4a2c" roughness={0.85} />
      </mesh>
    </group>
  );
};
