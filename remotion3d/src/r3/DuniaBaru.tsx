// Dunia 3D dasar bagus-animation: panggung, cahaya per jam cerita, dan KameraNyata.
// KameraNyata = lapisan kamera + grading (aturan 11), urutan:
//   bayangan celah (AO) -> [buram latar: TODO] -> [buram gerak: TODO] -> pendar (bloom)
//   -> pajanan -> tone mapping Neutral -> warna dasar -> grading
import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useVideoConfig} from 'remotion';
import {Bloom, EffectComposer, SSAO, ToneMapping} from '@react-three/postprocessing';
import {BlendFunction, ToneMappingMode} from 'postprocessing';
import {Color, FogExp2, NoToneMapping} from 'three';
import {useThree} from '@react-three/fiber';
import {CAHAYA, GRADING, JamCerita} from '../konfigurasi';
import {EfekGrading, EfekPajanan} from './grading';

type PanggungProps = {children: React.ReactNode};

/** Kanvas 3D seukuran video. Tone mapping renderer dimatikan; dikerjakan KameraNyata. */
export const Panggung: React.FC<PanggungProps> = ({children}) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      gl={{antialias: true, toneMapping: NoToneMapping, preserveDrawingBuffer: true}}
      camera={{fov: 42, near: 0.05, far: 400, position: [0, 1.4, 6]}}
    >
      {children}
    </ThreeCanvas>
  );
};

/** Matahari, cahaya langit, dan kabut sesuai jam cerita (aturan 10). */
export const Dunia: React.FC<{jam: JamCerita; langit?: string}> = ({jam, langit}) => {
  const c = CAHAYA[jam];
  const {scene} = useThree();
  const warnaLangit = langit ?? (jam === 'malam' ? '#1a2346' : '#9fc6ea');
  useMemo(() => {
    scene.background = new Color(warnaLangit);
    // kerapatan di aturan dalam satuan aturan; dikali 10 karena dunia kita 1 satuan ~ 1 m
    scene.fog = new FogExp2(c.kabut, c.kabutKerapatan * 10);
  }, [scene, c.kabut, c.kabutKerapatan, warnaLangit]);
  // matahari rendah supaya bayangan panjang dan hangat
  const sudutRendah: [number, number, number] = jam === 'siang' ? [8, 14, 6] : [12, 6, 4];
  return (
    <>
      <hemisphereLight args={[warnaLangit, '#6b5a46', c.langit * 0.55]} />
      <directionalLight
        color={c.matahari}
        intensity={c.kekuatan * 0.75}
        position={sudutRendah}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      {jam === 'malam' ? <pointLight color="#ffb46b" intensity={6} distance={9} position={[1.5, 2.6, 1]} /> : null}
    </>
  );
};

/** Lapisan kamera + grading. padu 1, filmik 0.7, celah 0.85 (aturan 11). */
export const KameraNyata: React.FC<{
  jam: JamCerita;
  padu?: number;
  filmik?: number;
  celah?: number;
}> = ({jam, padu = GRADING.padu, filmik = GRADING.filmik, celah = GRADING.celah}) => {
  const grading = useMemo(() => new EfekGrading({padu, filmik}), [padu, filmik]);
  const pajanan = useMemo(() => new EfekPajanan(CAHAYA[jam].pajanan), [jam]);
  return (
    <EffectComposer enableNormalPass multisampling={0}>
      <SSAO
        blendFunction={BlendFunction.MULTIPLY}
        intensity={celah * 20}
        radius={0.06}
        luminanceInfluence={0.6}
        samples={16}
        rings={4}
        worldDistanceThreshold={2}
        worldDistanceFalloff={0.5}
        worldProximityThreshold={0.4}
        worldProximityFalloff={0.2}
      />
      <Bloom intensity={GRADING.bloom} luminanceThreshold={0.9} luminanceSmoothing={0.1} mipmapBlur />
      <primitive object={pajanan} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <primitive object={grading} />
    </EffectComposer>
  );
};
