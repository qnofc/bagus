import {Config} from '@remotion/cli/config';

// Penggambar WebGL. swangle = perangkat lunak, aman di mesin tanpa GPU.
// Di mesin dengan Mesa/GPU bisa coba: REMOTION_GL=egl atau angle atau vulkan.
const gl = (process.env.REMOTION_GL ?? 'swangle') as
  | 'swangle'
  | 'angle'
  | 'egl'
  | 'vulkan'
  | 'swiftshader'
  | 'angle-egl';
Config.setChromiumOpenGlRenderer(gl);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
// Batas mesin (aturan 15): paling banyak 4 pekerja
Config.setConcurrency(Number(process.env.PEKERJA ?? 4) > 4 ? 4 : Number(process.env.PEKERJA ?? 4));
Config.setOverwriteOutput(true);
