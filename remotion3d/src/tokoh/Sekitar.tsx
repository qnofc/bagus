// <Sekitar>: kerumunan figuran diperbanyak otomatis (procedural instancing, aturan 10)
// di pinggir dan belakang. Tengah jalan dan muka tokoh tetap kosong.
import React, {useMemo} from 'react';
import {Warga} from './Warga';

export const Sekitar: React.FC<{
  jumlah: number;
  benih?: number;
  kosongTengah?: number; // jari-jari daerah tengah yang dikosongkan
  luas?: [number, number]; // lebar x, dalam z (ke belakang)
  hadap?: [number, number]; // titik yang ditonton warga (biasanya tokoh utama)
}> = ({jumlah, benih = 7, kosongTengah = 2.2, luas = [12, 8], hadap = [0, 0]}) => {
  const titik = useMemo(() => {
    const hasil: {x: number; z: number; b: number}[] = [];
    let i = 0;
    while (hasil.length < jumlah && i < jumlah * 40) {
      i++;
      const r1 = Math.sin((benih + i) * 12.9898) * 43758.5453;
      const r2 = Math.sin((benih + i) * 78.233) * 12345.6789;
      const x = ((r1 - Math.floor(r1)) - 0.5) * luas[0];
      const z = -(r2 - Math.floor(r2)) * luas[1] + 1.5;
      if (Math.hypot(x, z) < kosongTengah) continue;
      if (Math.abs(x) < 1.1 && z > -2) continue; // jalur kamera ke muka tokoh tetap bersih
      if (hasil.some((p) => Math.hypot(p.x - x, p.z - z) < 0.7)) continue; // tidak saling tembus
      hasil.push({x, z, b: benih * 100 + i});
    }
    return hasil;
  }, [jumlah, benih, kosongTengah, luas]);
  return (
    <>
      {titik.map((p) => (
        <Warga key={p.b} benih={p.b} posisi={[p.x, 0, p.z]} arah={Math.atan2(hadap[0] - p.x, hadap[1] - p.z)} />
      ))}
    </>
  );
};
