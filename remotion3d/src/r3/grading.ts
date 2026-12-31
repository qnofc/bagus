// Efek KameraNyata: warna dasar + color grading bagus-animation (aturan 11).
// Urutan di dalam shader: warna dasar (hangat, saturasi, kontras, filmik) -> grading.
import {Effect} from 'postprocessing';
import {Uniform, Vector3} from 'three';
import {GRADING} from '../konfigurasi';

const frag = /* glsl */ `
uniform float uPadu;
uniform float uSaturasi;
uniform float uKontrasDasar;
uniform float uFilmik;
uniform float uKontrasS;
uniform float uVignette;
uniform vec3 uHangat;
uniform vec3 uBayangan;
uniform vec3 uAngkat;
uniform vec3 uTerang;

float lumi(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = inputColor.rgb;
  // --- warna dasar ---
  c *= uHangat;
  c = mix(vec3(lumi(c)), c, uSaturasi);
  c = (c - 0.5) * uKontrasDasar + 0.5;
  vec3 bahu = c / (1.0 + 0.25 * max(c, 0.0)) * 1.25; // lengkung ala film, sorot tidak pecah
  c = mix(c, bahu, uFilmik);
  c = clamp(c, 0.0, 1.0);
  // --- grading ---
  float l = lumi(c);
  float wB = 1.0 - smoothstep(0.0, 0.5, l);
  float wT = smoothstep(0.5, 1.0, l);
  vec3 g = c * mix(vec3(1.0), uBayangan, wB) * mix(vec3(1.0), uTerang, wT);
  g += uAngkat * (1.0 - l);
  g = clamp(g, 0.0, 1.0);
  vec3 s = g * g * (3.0 - 2.0 * g);
  g = mix(g, s, uKontrasS);
  float d = distance(uv, vec2(0.5));
  g *= 1.0 - uVignette * smoothstep(0.3, 0.78, d);
  outputColor = vec4(mix(inputColor.rgb, g, uPadu), inputColor.a);
}
`;

const v3 = (a: [number, number, number]) => new Vector3(a[0], a[1], a[2]);

export class EfekGrading extends Effect {
  constructor(o: Partial<typeof GRADING> = {}) {
    const k = {...GRADING, ...o};
    super('EfekGrading', frag, {
      uniforms: new Map<string, Uniform>([
        ['uPadu', new Uniform(k.padu)],
        ['uSaturasi', new Uniform(k.saturasi)],
        ['uKontrasDasar', new Uniform(k.kontrasDasar)],
        ['uFilmik', new Uniform(k.filmik)],
        ['uKontrasS', new Uniform(k.kontrasS)],
        ['uVignette', new Uniform(k.vignette)],
        ['uHangat', new Uniform(v3(k.hangatDasar))],
        ['uBayangan', new Uniform(v3(k.bayangan))],
        ['uAngkat', new Uniform(v3(k.angkatHitam))],
        ['uTerang', new Uniform(v3(k.terang))],
      ]),
    });
  }
}

/** Pajanan (exposure) sebelum tone mapping, ikut jam cerita (aturan 10). */
export class EfekPajanan extends Effect {
  constructor(pajanan: number) {
    super(
      'EfekPajanan',
      /* glsl */ `uniform float uPajanan;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  outputColor = vec4(inputColor.rgb * uPajanan, inputColor.a);
}`,
      {uniforms: new Map([['uPajanan', new Uniform(pajanan)]])},
    );
  }
}
