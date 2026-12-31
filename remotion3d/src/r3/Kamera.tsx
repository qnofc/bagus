// Jalur kamera berdasarkan frame (aturan 12). Satu gerak bermakna per gambar.
import React from 'react';
import {useThree} from '@react-three/fiber';
import {Easing, getInputProps, interpolate, useCurrentFrame} from 'remotion';
import {PerspectiveCamera} from 'three';

export type TitikKamera = {
  frame: number;
  posisi: [number, number, number];
  lihat: [number, number, number];
  fov?: number;
  /** Cara kamera tiba di titik ini. 'halus' = pelan masuk-keluar (bercerita).
   *  'hentak' = gerak cepat lalu mendarat pelan (pola video referensi gerak: tahan 1-2 dtk,
   *  pindah 0,3-0,5 dtk, mendarat, tahan). Lihat docs/referensi_gerak.md. */
  gaya?: 'halus' | 'hentak';
};

const lerp3 = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);

/** Kamera mengikuti titik-titik; di antara titik dihaluskan (ease in-out). */
export const Kamera: React.FC<{jalur: TitikKamera[]; guncang?: {mulai: number; lama: number; kuat: number}[]}> = ({
  jalur,
  guncang = [],
}) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  let i = 0;
  while (i < jalur.length - 2 && frame >= jalur[i + 1].frame) i++;
  const a = jalur[i];
  const b = jalur[Math.min(i + 1, jalur.length - 1)];
  const t =
    a === b
      ? 0
      : interpolate(frame, [a.frame, b.frame], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: b.gaya === 'hentak' ? Easing.out(Easing.cubic) : Easing.inOut(Easing.cubic),
        });
  const pos = lerp3(a.posisi, b.posisi, t);
  const lihat = lerp3(a.lihat, b.lihat, t);
  // guncang untuk kaget (aturan 12)
  for (const g of guncang) {
    const u = (frame - g.mulai) / g.lama;
    if (u >= 0 && u <= 1) {
      const redam = (1 - u) * g.kuat;
      pos[0] += Math.sin(frame * 2.7) * redam;
      pos[1] += Math.cos(frame * 3.1) * redam * 0.7;
    }
  }
  // Cek 6 sudut (alat/sudut.py): --props '{"sudut":0..5}' memutar kamera mengelilingi titik lihat.
  const {sudut} = getInputProps() as {sudut?: number};
  if (typeof sudut === 'number') {
    const jarak = Math.max(2.2, Math.hypot(pos[0] - lihat[0], pos[2] - lihat[2]));
    const tinggi = [1.2, 1.2, 1.2, 1.2, 3.2, 0.35][sudut % 6]; // 4 keliling, 1 atas, 1 rendah
    const sudutRad = [0, 90, 180, 270, 45, 225][sudut % 6] * (Math.PI / 180);
    pos[0] = lihat[0] + Math.sin(sudutRad) * jarak;
    pos[1] = tinggi;
    pos[2] = lihat[2] + Math.cos(sudutRad) * jarak;
  }
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(lihat[0], lihat[1], lihat[2]);
  const fov = (a.fov ?? 42) + ((b.fov ?? 42) - (a.fov ?? 42)) * t;
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  return null;
};
