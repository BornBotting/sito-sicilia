import { BufferGeometry, Float32BufferAttribute } from "three"

// Quello che le scene illustrate hanno in comune.

export const caso = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
export const rumore = (x: number, y: number) => {
  const ix = Math.floor(x), iy = Math.floor(y)
  let fx = x - ix, fy = y - iy
  fx = fx * fx * (3 - 2 * fx)
  fy = fy * fy * (3 - 2 * fy)
  const a = caso(ix, iy), b = caso(ix + 1, iy), c = caso(ix, iy + 1), d = caso(ix + 1, iy + 1)
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}
export const passo = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export const RUMORE = /* glsl */ `
  float caso(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float rumore(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(caso(i), caso(i + vec2(1.0, 0.0)), f.x), mix(caso(i + vec2(0.0, 1.0)), caso(i + 1.0), f.x), f.y);
  }`

/** Un gabbiano: due ali larghe 2 in tutto, lungo x. Il battito lo dà chi lo disegna, muovendo in su i punti lontani da z = 0. */
export const gabbiano = () => {
  const g = new BufferGeometry()
  const ala = (l: number) => [0.16, 0, 0, -0.2, 0, 0, 0, 0.05, 0.5 * l, -0.2, 0, 0, -0.2, 0.05, 0.45 * l, 0, 0.05, 0.5 * l, 0, 0.05, 0.5 * l, -0.2, 0.05, 0.45 * l, -0.26, 0, l]
  g.setAttribute("position", new Float32BufferAttribute([...ala(1), ...ala(-1)], 3))
  g.setAttribute("normal", new Float32BufferAttribute(Array.from({ length: 54 }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3))
  return g
}

/** Luce di metà mattina della mappa e delle scene dei luoghi, con gli stessi colori della scena dell'Etna. */
export const LUCE = /* glsl */ `
  const vec3 SOLE = vec3(-.62, .58, .53);
  vec3 tempera(vec3 t, vec3 n){
    float l = dot(n, normalize(SOLE)), r = smoothstep(.0, .16, l) * .42 + smoothstep(.34, .66, l) * .58;
    return t * (vec3(.219, .319, .479) * (.72 + .4 * n.y) + vec3(.913, .73, .47) * r * 1.12);
  }`
export const FINE = /* glsl */ `
  c = c / (c * .2 + .84);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>`
