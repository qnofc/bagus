// <Lalang>: warga lalu-lalang menyeberang di belakang, supaya dunia hidup (aturan 10/12).
import React from 'react';
import {Warga} from './Warga';

export const Lalang: React.FC<{
  jumlah: number;
  z: number; // garis lintasan
  lebar?: number;
  durasi: number; // detik video
  benih?: number;
}> = ({jumlah, z, lebar = 14, durasi, benih = 31}) => (
  <>
    {Array.from({length: jumlah}).map((_, i) => {
      const kiriKeKanan = i % 2 === 0;
      const geser = (i / jumlah) * durasi * 0.6;
      const dari: [number, number] = [kiriKeKanan ? -lebar / 2 : lebar / 2, z - i * 0.6];
      const ke: [number, number] = [kiriKeKanan ? lebar / 2 : -lebar / 2, z - i * 0.6];
      return <Warga key={i} benih={benih + i} jalan={{dari, ke, mulai: -geser, selesai: durasi * 1.6 - geser}} />;
    })}
  </>
);
