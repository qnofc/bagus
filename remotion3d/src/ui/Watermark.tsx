// Watermark logo biru bagus-animation kiri atas sepanjang video (aturan 13).
// Logo asli: taruh PNG di remotion3d/public/watermark_bagus-animation.png lalu pakai <Watermark berkas />.
// Tanpa berkas, tampil tulisan pengganti di posisi dan lebar yang sama.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {WATERMARK} from '../konfigurasi';

export const Watermark: React.FC<{berkas?: boolean}> = ({berkas = false}) => {
  const gaya: React.CSSProperties = {position: 'absolute', top: WATERMARK.atasPx, left: WATERMARK.kiriPx, width: WATERMARK.lebarPx};
  if (berkas) return <Img src={staticFile(WATERMARK.berkas)} style={gaya} />;
  return (
    <div
      style={{
        ...gaya,
        fontFamily: "'Lilita One', sans-serif",
        fontSize: 36,
        whiteSpace: 'nowrap',
        color: '#2f8cff',
        WebkitTextStroke: '6px #0b2a5c',
        paintOrder: 'stroke fill',
        letterSpacing: 1,
      }}
    >
      bagus-animation
    </div>
  );
};
