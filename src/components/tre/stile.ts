import { BufferGeometry, Float32BufferAttribute } from "three"

// Quello che le due scene illustrate (etna.ts e isola.ts) hanno in comune.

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
