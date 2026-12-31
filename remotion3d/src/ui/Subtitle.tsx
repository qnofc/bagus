// Subtitle per kata (aturan 13): satu kata tiap kali, muncul saat diucap, minimal 0,14 dtk.
// Atas Indonesia huruf besar putih 86 px, bawah Inggris oranye #ff9a4a 54 px,
// tepi coklat tua, Lilita One, 400 px dari bawah.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {SUBTITLE} from '../konfigurasi';

export type Kata = {kata: string; inggris?: string; mulai: number; selesai: number};

/** Kata yang tampil di detik t. Kata yang lebih baru menggantikan yang lama.
 *  Kata yang tampil kurang dari 0,14 dtk ditandai oleh kilat.mjs. */
export const kataAktif = (daftar: Kata[], t: number): Kata | undefined => {
  for (let i = daftar.length - 1; i >= 0; i--) {
    const k = daftar[i];
    const akhir = Math.max(k.selesai, k.mulai + SUBTITLE.minTampilDetik);
    if (t >= k.mulai && t < akhir) return k;
  }
  return undefined;
};

const tepi = (px: number) => ({
  WebkitTextStroke: `${px}px ${SUBTITLE.tepi}`,
  paintOrder: 'stroke fill' as const,
  textShadow: `0 ${px * 0.6}px 0 ${SUBTITLE.tepi}`,
});

export const Subtitle: React.FC<{kata: Kata[]}> = ({kata}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = kataAktif(kata, frame / fps);
  if (!k) return null;
  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: SUBTITLE.dariBawahPx,
        fontFamily: `'${SUBTITLE.font}', sans-serif`,
        pointerEvents: 'none',
      }}
    >
      <div style={{textAlign: 'center', lineHeight: 1.05}}>
        <div style={{fontSize: SUBTITLE.atas.ukuranPx, color: SUBTITLE.atas.warna, ...tepi(12)}}>
          {k.kata.toUpperCase()}
        </div>
        {k.inggris ? (
          <div style={{fontSize: SUBTITLE.bawah.ukuranPx, color: SUBTITLE.bawah.warna, ...tepi(8)}}>{k.inggris}</div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
