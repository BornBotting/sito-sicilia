// L'Etna in 3D: un plastico inventato (non è una mappa), illuminato dal sole dell'ora che si sta guardando.
// Usata da Giorno.tsx, che la scarica solo quando la sezione sta per comparire.
// Tutto è calcolato qui: nessun modello o texture da scaricare.
import * as THREE from "three"

/* ---------- terreno ---------- */
const LATO = 20
const N = 230

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
const rumore = (x: number, y: number) => {
  const ix = Math.floor(x), iy = Math.floor(y)
  let fx = x - ix, fy = y - iy
  fx = fx * fx * (3 - 2 * fx)
  fy = fy * fy * (3 - 2 * fy)
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1)
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}
const fbm = (x: number, y: number) => rumore(x, y) * 0.5 + rumore(x * 2.1 + 5, y * 2.1) * 0.27 + rumore(x * 4.3, y * 4.3 + 9) * 0.15 + rumore(x * 9, y * 9) * 0.08
const passo = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Crateri laterali: x, z, altezza, raggio. */
const CONI = [
  [-1.9, 1.5, 0.34, 0.5], [-1.2, 2.3, 0.3, 0.42], [0.7, 2.5, 0.34, 0.48], [1.7, 3.3, 0.24, 0.4], [-3.0, 0.4, 0.3, 0.45],
  [-0.5, 3.9, 0.22, 0.38], [-2.9, 2.9, 0.25, 0.42], [2.6, 1.9, 0.26, 0.4], [1.2, -2.3, 0.32, 0.46], [-1.7, -1.9, 0.3, 0.45],
]

export function quota(x: number, z: number) {
  const r = Math.hypot(x, z)
  const ang = Math.atan2(z, x)
  const n = fbm(x * 0.9 + 20, z * 0.9 + 7)
  let h = 2.55 * Math.pow(Math.max(0, 1 - r / 8.4), 2.15)
  h += 0.62 * Math.exp(-Math.pow(r / 0.62, 2))
  // Bocca sommitale
  h -= 0.4 * Math.exp(-Math.pow(r / 0.19, 2))
  // Costoni che scendono dalla cima
  h += 0.11 * Math.sin(ang * 9 + n * 5) * passo(0.3, 1.2, r) * (1 - passo(2.6, 5.5, r))
  h += (n - 0.5) * 0.62 * passo(0.25, 2.2, r)
  // La grande valle sul lato del mare
  h -= 0.6 * Math.exp(-(Math.pow((x - 1.75) / 0.95, 2) + Math.pow((z + 0.25) / 0.62, 2)))
  for (const [cx, cz, ch, cr] of CONI) {
    const d = Math.hypot(x - cx, z - cz) / cr
    if (d < 1.4) h += ch * Math.max(0, 1 - d) * 1.25 - ch * 0.62 * Math.exp(-Math.pow(d / 0.24, 2))
  }
  // Costa a est
  const riva = 5.25 + (rumore(z * 0.8 + 3, 1) - 0.5) * 1.3
  h = h * (1 - passo(riva - 0.35, riva + 0.25, x)) + 0.05 - 0.4 * passo(riva - 0.25, riva + 0.3, x)
  return h
}

/** Colata: linea spezzata dalla cima verso valle. */
const COLATA = [[0.08, 0.12], [0.2, 0.45], [0.02, 0.85], [0.2, 1.3], [0.52, 1.7], [0.42, 2.1]]
const COLATA_GLSL = `
  vec2 colata(vec2 p){
    vec2 m = vec2(9.0, 0.0);
    ${COLATA.slice(1).map(([bx, bz], i) => {
      const [ax, az] = COLATA[i]
      const v = (a: number, b: number) => `vec2(${a.toFixed(3)}, ${b.toFixed(3)})`
      return `{ vec2 a = ${v(ax, az)}, e = ${v(bx - ax, bz - az)}; float t = clamp(dot(p - a, e) / dot(e, e), 0.0, 1.0); float d = length(p - a - e * t); if (d < m.x) m = vec2(d, (${i.toFixed(1)} + t) / ${(COLATA.length - 1).toFixed(1)}); }`
    }).join("\n    ")}
    return m;
  }`

const C = (s: string) => new THREE.Color(s)
const TINTE = {
  sabbia: C("#4a4650"), campo: C("#a8924a"), campo2: C("#78824a"), vigna: C("#8b8c48"), bosco: C("#4a5a34"), autunno: C("#c9702a"),
  lava: C("#3a3038"), ruggine: C("#7c4436"), cenere: C("#6d6470"), neve: C("#f4f1f7"),
}

function creaTerreno() {
  const g = new THREE.PlaneGeometry(LATO, LATO, N, N)
  g.rotateX(-Math.PI / 2)
  const p = g.attributes.position as THREE.BufferAttribute
  const col = new Float32Array(p.count * 3)
  const c = new THREE.Color()
  for (let i = 0; i < p.count; i++) {
    // Vertici appena spostati: niente griglia visibile
    const x = p.getX(i) + (hash(i, 1) - 0.5) * 0.05
    const z = p.getZ(i) + (hash(i, 2) - 0.5) * 0.05
    const h = quota(x, z)
    p.setXYZ(i, x, h, z)
    const n = fbm(x * 1.3 + 40, z * 1.3)
    const a = h + (n - 0.5) * 0.5
    const campi = hash(Math.floor(x * 2.2 + n), Math.floor(z * 2.2 - n))
    c.copy(campi < 0.4 ? TINTE.campo : campi < 0.75 ? TINTE.vigna : TINTE.campo2)
    if (h < 0.07) c.copy(TINTE.sabbia)
    c.lerp(TINTE.bosco, passo(0.42, 0.66, a))
    c.lerp(TINTE.autunno, passo(0.7, 1.0, a) * passo(0.42, 0.56, n) * 0.85)
    c.lerp(TINTE.lava, passo(1.12, 1.4, a))
    // Vecchie colate che scendono nel verde
    const lingua = passo(0.6, 0.68, rumore(Math.atan2(z, x) * 5 + 3, 2)) * passo(0.45, 0.75, h)
    c.lerp(TINTE.lava, lingua * 0.92)
    c.lerp(TINTE.ruggine, passo(1.3, 1.7, a) * passo(0.5, 0.64, n) * 0.75)
    c.lerp(TINTE.cenere, passo(2.0, 2.4, a) * 0.6)
    c.lerp(TINTE.neve, passo(2.25, 2.5, h + (rumore(x * 7, z * 7) - 0.5) * 0.5) * 0.9)
    for (const [cx, cz, , cr] of CONI) if (Math.hypot(x - cx, z - cz) < cr * 0.42) c.lerp(TINTE.ruggine, 0.7)
    c.offsetHSL(0, 0, (hash(i, 7) - 0.5) * 0.035)
    col.set([c.r, c.g, c.b], i * 3)
  }
  g.setAttribute("aCol", new THREE.BufferAttribute(col, 3))
  return g
}

/* ---------- luce ---------- */
type Luce = { t: number; alto: THREE.Color; basso: THREE.Color; sole: THREE.Color; amb: THREE.Color; mare: THREE.Color }
const L = (t: number, alto: string, basso: string, sole: string, amb: string, mare: string): Luce => ({ t, alto: C(alto), basso: C(basso), sole: C(sole), amb: C(amb), mare: C(mare) })
/** t = 0 all'alba, 1 al tramonto. Sotto 0 e sopra 1 è notte. */
const LUCI: Luce[] = [
  L(-0.25, "#150b16", "#3b1e2e", "#000000", "#4a3550", "#1c0f1b"),
  L(-0.1, "#25152a", "#8a4650", "#4a1f26", "#5c4460", "#2c1a2c"),
  L(-0.02, "#4d3552", "#f2895f", "#dd6a3c", "#75586e", "#5a4258"),
  L(0.07, "#7d7f9c", "#f6cf8a", "#ffb068", "#83728c", "#6d7f94"),
  L(0.22, "#6f9dbd", "#f3e6cf", "#ffeac2", "#8f97a8", "#4a86a0"),
  L(0.5, "#4f90bd", "#efe9dc", "#fff4dc", "#9aa8b8", "#3a7f9c"),
  L(0.72, "#5a93b8", "#f6e4c4", "#ffe9b8", "#9299a8", "#3f7c94"),
  L(0.9, "#7c6684", "#f7bd68", "#ff9f4c", "#7f6480", "#75617a"),
  L(0.975, "#4f2c46", "#f2673a", "#ff702e", "#704458", "#6b3a50"),
  L(1.05, "#281427", "#a03f45", "#5a1c22", "#53364f", "#331a2c"),
  L(1.2, "#120811", "#3b1e2e", "#000000", "#48344c", "#190c17"),
]

/* ---------- shader ---------- */
const COMUNE = /* glsl */ `
  uniform vec3 uSole, uSoleCol, uAmb, uBasso, uAlto;
  uniform float uNotte, uLava, uT;
  vec3 cielo(vec3 d){
    float y = max(d.y, 0.0);
    vec3 c = mix(uBasso, uAlto, 1.0 - exp(-y * 4.2));
    float s = max(dot(d, uSole), 0.0);
    c += uSoleCol * (pow(s, 6.0) * .22 + pow(s, 60.0) * .35) * (1.0 - uNotte);
    return c;
  }
  vec3 nebbia(vec3 c, vec3 p){
    vec3 v = p - cameraPosition; float d = length(v);
    vec3 dir = normalize(vec3(v.x, 0.02, v.z));
    return mix(c, cielo(dir), (1.0 - exp(-pow(d * .062, 2.2))) * .92);
  }`
const FACCIA = /* glsl */ `vec3 n = normalize(cross(dFdx(vP), dFdy(vP)));`

export type Vista = { ang: number; r: number; y: number; mira: [number, number, number] }

/** Una inquadratura per ogni capitolo della pagina. ang in gradi, 0 = est (mare), 90 = sud. */
export const VISTE: Vista[] = [
  { ang: 97, r: 8.6, y: 1.5, mira: [0, 1.5, 0] }, // apertura
  { ang: 194, r: 5.7, y: 2.75, mira: [0.6, 2.0, -0.72] }, // alba, verso il mare
  { ang: 74, r: 6.3, y: 1.35, mira: [0.1, 0.95, 1.9] }, // boschi
  { ang: 16, r: 9.4, y: 0.62, mira: [4.4, 0.62, 0.7] }, // mare
  { ang: 15, r: 5.6, y: 2.6, mira: [-0.9, 1.95, 0.8] }, // tramonto, verso ovest
  { ang: 82, r: 5.4, y: 1.25, mira: [0.05, 1.95, 0] }, // notte
  { ang: 116, r: 10.5, y: 3.1, mira: [0.4, 1.0, 0] }, // un altro giorno
]

/** Sentieri: da dove a dove, per i capitoli 1, 2 e 4. */
const SENTIERI: Record<number, [number, number][]> = {
  1: [[-3.6, -0.5], [-3.0, -0.75], [-2.45, -0.5], [-1.95, -0.72], [-1.5, -0.6]],
  2: [[1.9, 4.2], [1.35, 3.7], [0.95, 3.75], [0.55, 3.35], [0.25, 3.3]],
  4: [[3.4, 0.95], [2.8, 0.75], [2.3, 1.0], [1.8, 0.85], [1.35, 0.95]],
}

export class Scena {
  private r: THREE.WebGLRenderer
  private s = new THREE.Scene()
  private cam = new THREE.PerspectiveCamera(40, 1, 0.05, 60)
  private u = {
    uSole: { value: new THREE.Vector3(0, 1, 0) }, uSoleCol: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() },
    uBasso: { value: new THREE.Color() }, uAlto: { value: new THREE.Color() }, uMare: { value: new THREE.Color() },
    uNotte: { value: 0 }, uLava: { value: 0 }, uT: { value: 0 }, uQuote: { value: null as THREE.Texture | null },
  }
  private fumo!: THREE.InstancedMesh
  private lapilli!: THREE.InstancedMesh
  private tracce: Record<number, { punti: THREE.InstancedMesh; gente: THREE.Group; n: number }> = {}
  private barche = new THREE.Group()
  /** Rotazione data dal dito, in gradi. */
  giro = 0
  /** 1 = nitidezza piena. Si abbassa da sola sui telefoni che non tengono il passo. */
  qualita = 1
  private largo = 1
  private alto = 1

  constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" })
    this.r.outputColorSpace = THREE.SRGBColorSpace
    this.creaCielo()
    this.creaMonte()
    this.creaMare()
    this.creaAlberi()
    this.creaFumo()
    this.creaSentieri()
  }

  private mat(vs: string, fs: string, extra: THREE.ShaderMaterialParameters = {}) {
    return new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: COMUNE + vs, fragmentShader: COMUNE + fs + "", ...extra })
  }

  private creaCielo() {
    const m = this.mat(
      `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`,
      `varying vec3 vD;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
      void main(){
        vec3 d = normalize(vD); vec3 c = cielo(d);
        float s = dot(d, uSole);
        c = mix(c, min(uSoleCol * 1.25 + .12, vec3(1.0)), smoothstep(.99935, .99955, s) * step(-.02, d.y) * (1.0 - uNotte));
        vec3 q = floor(d * 90.0); float r = h(q);
        float l = length(fract(d * 90.0) - .5);
        c += step(.985, r) * smoothstep(.28, .0, l) * uNotte * smoothstep(.02, .3, d.y) * (.6 + .4 * sin(uT * 2.0 + r * 900.0));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
      { side: THREE.BackSide, depthWrite: false, depthTest: false },
    )
    const c = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), m)
    c.renderOrder = -1
    c.frustumCulled = false
    this.s.add(c)
  }

  private creaMonte() {
    // Quote in una piccola texture: servono a calcolare le ombre lunghe del mattino e della sera.
    const K = 128
    const dati = new Uint16Array(K * K)
    for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) dati[j * K + i] = THREE.DataUtils.toHalfFloat(quota(((i + 0.5) / K - 0.5) * LATO, ((j + 0.5) / K - 0.5) * LATO))
    const t = new THREE.DataTexture(dati, K, K, THREE.RedFormat, THREE.HalfFloatType)
    t.minFilter = t.magFilter = THREE.LinearFilter
    t.needsUpdate = true
    this.u.uQuote.value = t
    const m = this.mat(
      `attribute vec3 aCol; uniform sampler2D uQuote;
      varying vec3 vP, vC; varying float vO;
      void main(){
        vP = position; vC = aCol;
        float o = 1.0; vec3 q = position + vec3(0.0, .03, 0.0);
        for (int i = 1; i < 22; i++){
          vec3 a = q + uSole * (float(i) * .085 + float(i * i) * .006);
          float h = texture2D(uQuote, a.xz / ${LATO.toFixed(1)} + .5).r;
          o = min(o, 1.0 - smoothstep(.0, .09, h - a.y));
        }
        vO = o;
        gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
      }`,
      `varying vec3 vP, vC; varying float vO;
      ${COLATA_GLSL}
      void main(){
        ${FACCIA}
        float d = max(dot(n, uSole), 0.0);
        d = d * vO;
        vec3 vv = normalize(vP - cameraPosition);
        float contro = pow(max(dot(vv, uSole), 0.0), 3.0) * pow(1.0 - abs(dot(vv, n)), 2.5);
        vec3 c = vC * (uAmb * (.72 + .5 * n.y) + uSoleCol * (d * 1.35 + .1)) + uSoleCol * contro * .5 * (1.0 - uNotte);
        // Curve di livello, come su una carta da escursione
        float q = vP.y * 7.0; float f = fwidth(q);
        float riga = 1.0 - smoothstep(0.0, 1.2, abs(fract(q - .5) - .5) / max(f, 1e-4));
        c = mix(c, c * 1.35 + vec3(.05, .035, .015), riga * .35 * (1.0 - smoothstep(.25, .6, f)) * step(.1, vP.y));
        c = nebbia(c, vP);
        float vL = 0.0;
        if (uLava > .01) { vec2 a = colata(vP.xz + (vec2(sin(vP.z * 31.0), cos(vP.x * 27.0))) * .012); vL = (1.0 - smoothstep(.018, .075 - a.y * .02, a.x)) * (1.0 - smoothstep(.85, 1.0, a.y)); vL = max(vL, 1.0 - smoothstep(.1, .17, length(vP.xz))); }
        float br = .75 + .25 * sin(uT * 1.7 + vP.z * 9.0 + vP.x * 5.0);
        c = mix(c, mix(vec3(1.0, .16, .02), vec3(1.0, .72, .2), smoothstep(.55, 1.0, vL) * br), smoothstep(.12, .5, vL) * uLava);
        c += vec3(1.0, .22, .04) * uLava * .55 * exp(-length(vP.xz - vec2(.15, .7)) * 1.7) * vC.r * 3.0;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    )
    this.s.add(new THREE.Mesh(creaTerreno(), m))

    // Faraglioni
    const roccia = this.mat(
      `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      `varying vec3 vP; void main(){ ${FACCIA}
        vec3 a = mix(vec3(.1, .08, .09), vec3(.32, .25, .2), smoothstep(.0, .3, vP.y));
        a = mix(a, vec3(.3, .4, .12), smoothstep(.5, .9, n.y) * smoothstep(.2, .4, vP.y));
        vec3 c = a * (uAmb * .9 + uSoleCol * max(dot(n, uSole), 0.0) * 1.7);
        gl_FragColor = vec4(nebbia(c, vP), 1.0);
        #include <colorspace_fragment>
      }`,
    )
    for (const [x, z, h, r] of [[6.35, 1.15, 0.62, 0.23], [6.62, 1.62, 0.4, 0.17], [6.2, 0.62, 0.3, 0.17], [6.75, 0.95, 0.2, 0.12], [6.5, 2.05, 0.16, 0.12]]) {
      const g = new THREE.ConeGeometry(r, h, 9, 5)
      const p = g.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < p.count; i++) {
        const k = 0.75 + 0.5 * hash(Math.round(p.getX(i) * 50), Math.round(p.getZ(i) * 50 + p.getY(i) * 30))
        const alto = (p.getY(i) / h + 0.5)
        p.setX(i, p.getX(i) * k * (1 + alto * 0.5))
        p.setZ(i, p.getZ(i) * k * (1 + alto * 0.5))
      }
      const m2 = new THREE.Mesh(g, roccia)
      m2.position.set(x, h / 2 - 0.05, z)
      this.s.add(m2)
    }
  }

  private creaMare() {
    const g = new THREE.CircleGeometry(30, 48)
    g.rotateX(-Math.PI / 2)
    const m = this.mat(
      `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      `varying vec3 vP; uniform vec3 uMare;
      void main(){
        vec2 p = vP.xz;
        float w = sin(p.x * 9.0 + uT * .9 + sin(p.y * 5.0)) + sin(p.y * 13.0 - uT * .7 + sin(p.x * 6.0 + uT * .3) * 1.4);
        vec3 v = normalize(vP - cameraPosition);
        float dist = length(vP - cameraPosition);
        vec3 n = normalize(vec3(cos(p.x * 9.0 + uT * .9) * .05, 1.0, cos(p.y * 13.0 - uT * .7) * .06));
        vec3 rf = reflect(v, n);
        float fr = pow(1.0 - max(-v.y, 0.0), 4.0);
        vec3 c = mix(uMare * .85, cielo(vec3(rf.x, abs(rf.y), rf.z)), .18 + fr * .6);
        c += uMare * .22 * smoothstep(1.2, 1.7, w) * exp(-dist * .16);
        float gl = pow(max(dot(rf, uSole), 0.0), 90.0);
        c += uSoleCol * gl * 1.1 * step(.3, w * .5 + .6);
        gl_FragColor = vec4(nebbia(c, vP), 1.0);
        #include <colorspace_fragment>
      }`,
    )
    this.s.add(new THREE.Mesh(g, m))
  }

  private creaAlberi() {
    const g = new THREE.ConeGeometry(0.05, 0.16, 5, 1)
    g.translate(0, 0.075, 0)
    const m = this.mat(
      `attribute vec3 aTinta; varying vec3 vP, vC; void main(){ vec4 w = instanceMatrix * vec4(position, 1.0); vP = w.xyz; vC = aTinta * (.75 + position.y * 3.0); gl_Position = projectionMatrix * viewMatrix * w; }`,
      `varying vec3 vP, vC; void main(){ ${FACCIA}
        vec3 c = vC * (uAmb * .8 + uSoleCol * (max(dot(n, uSole), 0.0) * 1.1 + .15));
        gl_FragColor = vec4(nebbia(c, vP), 1.0);
        #include <colorspace_fragment>
      }`,
    )
    const M = 2600
    const im = new THREE.InstancedMesh(g, m, M)
    const tinte = new Float32Array(M * 3)
    const o = new THREE.Object3D()
    const colori = [C("#4c5c33"), C("#68733f"), C("#d07a35"), C("#dfab4e"), C("#b04f2c"), C("#3f4f33")]
    let k = 0
    for (let i = 0; k < M && i < 60000; i++) {
      // Più alberi sul versante che si guarda da vicino
      const vicino = i % 3 === 0
      const x = vicino ? 0.5 + (hash(i, 11) - 0.5) * 4 : (hash(i, 11) - 0.5) * 12
      const z = vicino ? 3.4 + (hash(i, 12) - 0.5) * 3 : (hash(i, 12) - 0.5) * 12
      const h = quota(x, z)
      const n = fbm(x * 1.3 + 40, z * 1.3)
      const a = h + (n - 0.5) * 0.5
      if (a < 0.5 || a > 1.18 || x > 4.6) continue
      if (passo(0.6, 0.68, rumore(Math.atan2(z, x) * 5 + 3, 2)) > 0.4) continue
      if (SENTIERI[2].some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 0.2)) continue
      o.position.set(x, h, z)
      const s = 0.7 + hash(i, 13) * 0.9
      o.scale.set(s, s * (0.8 + hash(i, 14) * 0.6), s)
      o.rotation.y = hash(i, 15) * 6
      o.updateMatrix()
      im.setMatrixAt(k, o.matrix)
      const c = colori[Math.floor((n > 0.48 ? hash(i, 16) : hash(i, 16) * 0.34) * 5.99)]
      tinte.set([c.r, c.g, c.b], k * 3)
      k++
    }
    im.count = k
    g.setAttribute("aTinta", new THREE.InstancedBufferAttribute(tinte, 3))
    im.frustumCulled = false
    this.s.add(im)
  }

  private creaFumo() {
    const g = new THREE.IcosahedronGeometry(0.2, 1)
    const m = this.mat(
      `varying vec3 vP; void main(){ vec4 w = instanceMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      `varying vec3 vP; void main(){ ${FACCIA}
        vec3 c = mix(vec3(.95, .9, .88) * (uAmb * 1.05 + uSoleCol * (max(dot(n, uSole), 0.0) * .8 + .12)), uBasso, .4);
        c += vec3(1.0, .25, .05) * uLava * smoothstep(4.0, 2.4, vP.y) * max(-n.y + .5, 0.0) * .8;
        gl_FragColor = vec4(nebbia(c, vP), 1.0);
        #include <colorspace_fragment>
      }`,
    )
    this.fumo = new THREE.InstancedMesh(g, m, 34)
    this.fumo.frustumCulled = false
    this.s.add(this.fumo)

    const ml = this.mat(
      `void main(){ gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }`,
      `void main(){ gl_FragColor = vec4(1.0, .55, .12, 1.0);
        #include <colorspace_fragment>
      }`,
    )
    this.lapilli = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.017), ml, 110)
    this.lapilli.frustumCulled = false
    this.s.add(this.lapilli)
  }

  private persona(maglia: string, scala = 1) {
    const g = new THREE.Group()
    const mat = (c: string) => {
      const col = C(c)
      return this.mat(
        `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        `varying vec3 vP; void main(){ ${FACCIA}
          vec3 c = vec3(${col.r.toFixed(3)}, ${col.g.toFixed(3)}, ${col.b.toFixed(3)}) * (uAmb * 1.1 + uSoleCol * (max(dot(n, uSole), 0.0) + .35) + uLava * .25);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
      )
    }
    const parte = (geo: THREE.BufferGeometry, c: string, y: number) => {
      const m = new THREE.Mesh(geo, mat(c))
      m.position.y = y
      g.add(m)
    }
    parte(new THREE.CylinderGeometry(0.014, 0.012, 0.045, 7), "#3b1e2e", 0.022)
    parte(new THREE.CylinderGeometry(0.014, 0.019, 0.05, 7), maglia, 0.068)
    parte(new THREE.IcosahedronGeometry(0.015, 1), "#e9b48c", 0.108)
    g.scale.setScalar(scala)
    return g
  }

  private creaSentieri() {
    const passi = this.mat(
      `varying float vV; void main(){ gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }`,
      `void main(){ gl_FragColor = vec4(1.0, .97, .86, 1.0);
        #include <colorspace_fragment>
      }`,
    )
    const o = new THREE.Object3D()
    const quattro = (scala: number, raggio: number) => {
      const g = new THREE.Group()
      ;["#e9c46a", "#e9c46a", "#f2673a", "#ffffff"].forEach((c, i) => {
        const p = this.persona(c, scala)
        p.position.set((i - 1.5) * raggio, 0, (i % 2) * raggio * 0.5)
        g.add(p)
      })
      return g
    }
    for (const [k, linea] of Object.entries(SENTIERI)) {
      const curva = new THREE.CatmullRomCurve3(linea.map(([x, z]) => new THREE.Vector3(x, 0, z)))
      const n = 46
      const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0125, 6, 5), passi, n)
      for (let i = 0; i < n; i++) {
        const p = curva.getPointAt(i / n)
        o.position.set(p.x, quota(p.x, p.z) + 0.025, p.z)
        o.updateMatrix()
        im.setMatrixAt(i, o.matrix)
      }
      im.frustumCulled = false
      const gente = quattro(1.15, 0.06)
      this.s.add(im, gente)
      this.tracce[+k] = { punti: im, gente, n }
      gente.userData.curva = curva
    }
    // Quattro tavole da SUP vicino ai faraglioni
    ;["#e9c46a", "#e9c46a", "#f2673a", "#ffffff"].forEach((c, i) => {
      const b = new THREE.Group()
      const tavola = this.persona("#e9c46a", 1)
      tavola.clear()
      const uomo = this.persona(c, 1.25)
      uomo.position.y = 0.012
      const t = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 6), (this.persona(i % 2 ? "#e9c46a" : "#ffffff").children[1] as THREE.Mesh).material)
      t.scale.set(1, 0.09, 0.28)
      const remo = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.17, 5), (uomo.children[0] as THREE.Mesh).material)
      remo.position.set(0.035, 0.07, 0.02)
      remo.rotation.z = -0.25
      b.add(t, uomo, remo)
      b.position.set(7.05 + (i % 2) * 0.24, 0.012, 1.42 + i * 0.17)
      b.rotation.y = 0.5 + i * 0.25
      this.barche.add(b)
    })
    this.s.add(this.barche)
  }

  misura(w: number, h: number) {
    this.largo = w
    this.alto = h
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 1.75 : 1.5) * this.qualita)
    this.r.setSize(w, h, false)
    this.cam.aspect = w / h
  }

  /** cap = capitolo con decimali (1.5 = a metà fra alba e boschi), t = ora solare 0..1, tempo = secondi. */
  disegna(cap: number, t: number, tempo: number) {
    const u = this.u
    // Luce
    let i = 0
    while (i < LUCI.length - 2 && LUCI[i + 1].t < t) i++
    const a = LUCI[i], b = LUCI[i + 1]
    const k = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)))
    u.uAlto.value.lerpColors(a.alto, b.alto, k)
    u.uBasso.value.lerpColors(a.basso, b.basso, k)
    u.uSoleCol.value.lerpColors(a.sole, b.sole, k)
    u.uAmb.value.lerpColors(a.amb, b.amb, k)
    u.uMare.value.lerpColors(a.mare, b.mare, k)
    const ang = t * Math.PI
    u.uSole.value.set(Math.cos(ang), Math.sin(ang) * 0.95, Math.max(0, Math.sin(ang)) * 0.62 - 0.12).normalize()
    u.uNotte.value = Math.max(passo(-0.02, -0.16, t), passo(1.03, 1.16, t))
    u.uT.value = tempo
    u.uLava.value = passo(4.45, 4.95, cap) * (1 - passo(5.4, 5.9, cap))

    // Camera
    const j = Math.min(VISTE.length - 2, Math.max(0, Math.floor(cap)))
    const f = passo(0, 1, cap - j)
    const p = VISTE[j], q = VISTE[j + 1]
    const m = (x: number, y: number) => x + (y - x) * f
    const alto = this.alto > this.largo
    const g = ((m(p.ang, q.ang) + this.giro) * Math.PI) / 180
    const r = m(p.r, q.r) * (alto ? 1.12 : 1)
    const x = Math.cos(g) * r, z = Math.sin(g) * r
    const y = Math.max(m(p.y, q.y), quota(x, z) + 0.28, 0.25)
    this.cam.position.set(x, y, z)
    this.cam.lookAt(m(p.mira[0], q.mira[0]), m(p.mira[1], q.mira[1]), m(p.mira[2], q.mira[2]))
    this.cam.fov = alto ? 50 : 38
    // Il soggetto sta nella parte di schermo libera dal testo
    const testo = Math.min(1, cap) * (cap > 5 ? 1 - (cap - 5) * 0.6 : 1)
    const sx = alto ? 0 : -this.largo * 0.17 * testo
    const sy = alto ? this.alto * (-0.05 + 0.23 * testo) : 0
    this.cam.setViewOffset(this.largo, this.alto, sx, sy, this.largo, this.alto)
    this.cam.updateProjectionMatrix()

    // Fumo che sale e piega verso il mare
    const o = new THREE.Object3D()
    for (let n = 0; n < this.fumo.count; n++) {
      const v = (n / this.fumo.count + tempo * 0.018) % 1
      const e = v * v
      o.position.set(0.02 + e * 2.7 + Math.sin(n * 7.1) * 0.13 * (0.3 + v), 2.98 + v * 0.95 + Math.sin(n * 3.3) * 0.08 * v, Math.cos(n * 5.7) * 0.14 * (0.3 + v) - e * 0.5)
      o.scale.setScalar((0.28 + v * 1.7) * passo(0, 0.08, v) * (1 - passo(0.62, 1, v)) * (0.75 + 0.5 * hash(n, 3)) + 0.0001)
      o.rotation.set(n + tempo * 0.05, n * 2, 0)
      o.updateMatrix()
      this.fumo.setMatrixAt(n, o.matrix)
    }
    this.fumo.instanceMatrix.needsUpdate = true

    this.lapilli.visible = u.uLava.value > 0.02
    if (this.lapilli.visible) {
      for (let n = 0; n < this.lapilli.count; n++) {
        const v = (hash(n, 1) + tempo * (0.42 + hash(n, 2) * 0.2)) % 1
        const giro = hash(n, 3) * 6.28, sp = 0.1 + hash(n, 4) * 0.42
        o.position.set(Math.cos(giro) * sp * v, 2.78 + (1.1 + hash(n, 5) * 0.9) * v - 1.75 * v * v, Math.sin(giro) * sp * v)
        o.scale.setScalar((1.5 - v) * u.uLava.value)
        o.rotation.set(n, v * 9, 0)
        o.updateMatrix()
        this.lapilli.setMatrixAt(n, o.matrix)
      }
      this.lapilli.instanceMatrix.needsUpdate = true
    }

    // Sentieri che si disegnano mentre si arriva al capitolo
    for (const [c, tr] of Object.entries(this.tracce)) {
      const d = cap - +c
      const avanti = passo(-0.75, 0.05, d)
      tr.punti.visible = tr.gente.visible = d > -0.75 && d < 0.8
      tr.punti.count = Math.max(1, Math.round(tr.n * avanti))
      const curva = tr.gente.userData.curva as THREE.CatmullRomCurve3
      const pos = curva.getPointAt(Math.min(1, avanti))
      tr.gente.position.set(pos.x, quota(pos.x, pos.z) + 0.01, pos.z)
      tr.gente.rotation.y = Math.PI / 2 - g
    }
    this.barche.visible = cap > 2.2 && cap < 3.8
    this.barche.children.forEach((b2, n) => {
      b2.position.y = 0.014 + Math.sin(tempo * 1.4 + n * 1.7) * 0.006
      b2.rotation.x = Math.sin(tempo * 1.1 + n) * 0.05
    })
    this.r.render(this.s, this.cam)
  }

  chiudi() {
    this.r.dispose()
  }
}
