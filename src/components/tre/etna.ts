// L'Etna vera: rilievo e foto da satellite, illuminati dal sole dell'ora che si sta guardando.
// etna-foto.webp: Copernicus Sentinel-2 (7/6/2024, con il lato ovest del 7/5/2023), 46 × 46 km.
// etna-quote.webp: quote a passi di 2 m in rosso e verde (Terrain Tiles), centri abitati in blu (ESA WorldCover 2021).
// Usata da Giorno.tsx, che la scarica solo quando la sezione sta per comparire.
import * as THREE from "three"
import foto from "./etna-foto.webp?inline"
import mappa from "./etna-quote.webp?inline"

/** Lato del quadrato nella scena: 20 unità = 46 km. */
const LATO = 20
/** Unità per metro, con le altezze esagerate 1,7 volte. */
const SCALA = (LATO / 46000) * 1.7
const N = 380
const CIMA = [-0.56, 2.43, -0.75]

const passo = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const caso = (n: number, k: number) => {
  const s = Math.sin(n * 127.1 + k * 311.7) * 43758.5453
  return s - Math.floor(s)
}

/* ---------- luce ---------- */
const C = (s: string) => new THREE.Color(s)
type Luce = { t: number; alto: THREE.Color; basso: THREE.Color; sole: THREE.Color; amb: THREE.Color; foschia: number }
const L = (t: number, alto: string, basso: string, sole: string, amb: string, foschia: number): Luce => ({ t, alto: C(alto), basso: C(basso), sole: C(sole), amb: C(amb), foschia })
/** t = 0 all'alba, 1 al tramonto. Sotto 0 e sopra 1 è notte. */
const LUCI: Luce[] = [
  L(-0.02, "#3a3350", "#dd8a68", "#d9683c", "#5c5470", 0.5),
  L(0.04, "#5b6a90", "#f2bf90", "#ffa663", "#5f6280", 0.42),
  L(0.22, "#4f83ad", "#dfe0d8", "#ffe2b4", "#7a889c", 0.25),
  L(0.5, "#3c7aa8", "#d3dfe2", "#fff0d6", "#8596a8", 0.12),
  L(0.72, "#4680a6", "#e2dfd0", "#ffe6b6", "#7e8b9c", 0.16),
  L(0.88, "#5c5f86", "#f0be82", "#ffab5c", "#665f7a", 0.35),
  L(0.957, "#473350", "#ec8450", "#ff8440", "#544862", 0.45),
  L(1.04, "#2a1729", "#93414a", "#5a1c22", "#463650", 0.35),
  L(1.2, "#0d0710", "#33202f", "#000000", "#2b2634", 0.2),
]

/** Colata nella valle del Bove, per la notte: segue la discesa più ripida del rilievo. */
const COLATA = [[-0.3, -0.56], [-0.02, -0.3], [0.156, -0.125], [0.38, 0.13], [0.594, 0.312], [0.82, 0.5], [1.031, 0.633], [1.3, 0.76], [1.469, 0.801]]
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

/* ---------- shader ---------- */
const COMUNE = /* glsl */ `
  uniform vec3 uSole, uSoleCol, uAmb, uBasso, uAlto;
  uniform float uNotte, uLava, uT, uFoschia;
  float caso(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float rumore(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(caso(i), caso(i + vec2(1.0, 0.0)), f.x), mix(caso(i + vec2(0.0, 1.0)), caso(i + 1.0), f.x), f.y);
  }
  vec3 cielo(vec3 d){
    float y = max(d.y, 0.0);
    vec3 c = mix(uBasso, uAlto, 1.0 - exp(-y * 4.6));
    float s = max(dot(d, uSole), 0.0);
    return c + uSoleCol * (pow(s, 5.0) * .16 + pow(s, 40.0) * .28 + pow(s, 400.0) * .5) * (1.0 - uNotte);
  }
  // Aria fra chi guarda e il punto: lontananza, foschia bassa e bordi della mappa che si perdono nell'orizzonte.
  vec3 aria(vec3 c, vec3 p){
    vec3 v = p - cameraPosition; float d = length(v);
    vec3 dir = normalize(vec3(v.x, 0.015, v.z));
    float a = 1.0 - exp(-pow(d * .037, 2.1));
    a = max(a, uFoschia * .75 * exp(-max(p.y, 0.0) * 3.2) * (1.0 - exp(-d * .13)));
    a = max(a, smoothstep(7.2, 9.8, max(abs(p.x) * step(p.x, 0.0), abs(p.z))));
    return mix(c, cielo(dir), min(a, 1.0));
  }
  vec3 acqua(vec3 p){
    vec3 v = normalize(p - cameraPosition); float d = length(p - cameraPosition);
    float k = exp(-d * .1);
    vec2 o = vec2(rumore(p.xz * 14.0 + uT * .25) - .5, rumore(p.zx * 17.0 - uT * .2) - .5) * .10 * k + vec2(rumore(p.xz * 2.2) - .5, rumore(p.zx * 2.6) - .5) * .025;
    vec3 r = reflect(v, normalize(vec3(o.x, 1.0, o.y)));
    float fr = .05 + .95 * pow(1.0 - max(-v.y, 0.0), 5.0);
    vec3 c = mix(vec3(.012, .045, .075) * (.35 + uSoleCol * 1.2 + uAmb * .5), cielo(vec3(r.x, abs(r.y), r.z)), fr * .85);
    return c + uSoleCol * pow(max(dot(r, uSole), 0.0), 220.0) * .9 * (1.0 - uNotte);
  }`
const FINE = /* glsl */ `
  // Curva morbida sulle alte luci, come una pellicola
  c = c / (c * .28 + .86);
  c += (caso(gl_FragCoord.xy) - .5) / 200.0;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>`

type Vista = { ang: number; r: number; y: number; mira: [number, number, number] }
/** Inquadrature dei capitoli, da 1 a 5. ang in gradi: 0 = da est (mare), 90 = da sud, 180 = da ovest, -90 = da nord. */
const VISTE: Vista[] = [
  { ang: 66, r: 11.8, y: 2.3, mira: [-0.2, 1.25, -0.3] }, // il vulcano intero, ancora da toccare
  { ang: 104, r: 8.8, y: 3.0, mira: [-0.2, 1.5, -0.6] }, // alba: da sud, la luce arriva dal mare a destra
  { ang: -36, r: 7.6, y: 2.2, mira: [-0.1, 1.3, -1.0] }, // boschi del versante nord-est
  { ang: 41, r: 13.2, y: 1.15, mira: [0.4, 1.35, 0.6] }, // dal mare della riviera dei Ciclopi
  { ang: -78, r: 8.6, y: 2.9, mira: [-0.5, 1.5, -0.6] }, // tramonto: da nord, il sole scende a destra
  { ang: 32, r: 6.6, y: 2.75, mira: [0.0, 1.62, -0.3] }, // notte: sulla valle del Bove
]

/** Lo stesso versante, un po' più da vicino e dall'alto, quando compare il sentiero. */
const SENTIERO: Vista = { ang: 62, r: 11.6, y: 4.1, mira: [0.15, 0.95, 0.35] }
/** Un sentiero di fantasia dal mare verso i crateri: distanza dalla cima e scarto di lato. NON è una traccia vera. */
const CAMMINO = [[6.3, -0.7], [5.7, -0.35], [5.1, 0.75], [4.5, 1.15], [3.9, 0.5], [3.45, -0.6], [2.95, -1.1], [2.45, -0.5], [2.1, 0.5], [1.75, 0.85], [1.4, 0.35], [1.1, -0.1]]
/** Punti del sentiero (0 = inizio, 1 = fine) dove stanno le tappe, dal basso. */
export const TAPPE = [0.03, 0.27, 0.52, 0.76, 1]
const PUNTI = 260

const carica = async (src: string) => {
  const i = new Image()
  i.src = src
  await i.decode()
  return i
}

export class Scena {
  private r: THREE.WebGLRenderer
  private s = new THREE.Scene()
  private cam = new THREE.PerspectiveCamera(40, 1, 0.05, 90)
  private u = {
    uSole: { value: new THREE.Vector3(0, 1, 0) }, uSoleCol: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() },
    uBasso: { value: new THREE.Color() }, uAlto: { value: new THREE.Color() }, uFoschia: { value: 0 },
    uNotte: { value: 0 }, uLava: { value: 0 }, uVia: { value: 0 }, uViaForza: { value: 1 }, uSchermo: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 },
    uQuote: { value: null as THREE.Texture | null }, uFoto: { value: null as THREE.Texture | null },
  }
  private vie: THREE.Vector3[] = []
  private quote = new Float32Array(0)
  private lato = 0
  /** Rotazione data dal dito, in gradi. */
  giro = 0
  /** 1 = nitidezza piena. Si abbassa da sola sui telefoni che non tengono il passo. */
  qualita = 1
  private largo = 1
  private alto = 1

  static async crea(canvas: HTMLCanvasElement) {
    const s = new Scena(canvas)
    const [f, q] = await Promise.all([carica(foto), carica(mappa)])
    s.leggiQuote(q)
    s.leggiFoto(f)
    s.creaCielo()
    s.creaTerra()
    s.creaMare()
    s.creaSentiero()
    s.creaFumo()
    return s
  }

  private constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" })
    this.r.outputColorSpace = THREE.SRGBColorSpace
  }

  private mat(vs: string, fs: string, extra: THREE.ShaderMaterialParameters = {}) {
    return new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: COMUNE + vs, fragmentShader: COMUNE + fs, ...extra })
  }

  private leggiFoto(img: HTMLImageElement) {
    const t = new THREE.Texture(img)
    t.colorSpace = THREE.SRGBColorSpace
    t.flipY = false
    t.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy())
    t.needsUpdate = true
    this.u.uFoto.value = t
  }

  private leggiQuote(img: HTMLImageElement) {
    const c = document.createElement("canvas")
    const n = (this.lato = c.width = c.height = img.width)
    const g = c.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" })!
    g.drawImage(img, 0, 0)
    const px = g.getImageData(0, 0, n, n).data
    const q = (this.quote = new Float32Array(n * n))
    const dati = new Uint16Array(n * n * 2)
    for (let i = 0; i < n * n; i++) {
      q[i] = (px[i * 4] * 256 + px[i * 4 + 1]) * 2 * SCALA
      dati[i * 2] = THREE.DataUtils.toHalfFloat(q[i])
      dati[i * 2 + 1] = THREE.DataUtils.toHalfFloat(px[i * 4 + 2] / 255)
    }
    const t = new THREE.DataTexture(dati, n, n, THREE.RGFormat, THREE.HalfFloatType)
    t.minFilter = t.magFilter = THREE.LinearFilter
    t.needsUpdate = true
    this.u.uQuote.value = t
  }

  private quota(x: number, z: number) {
    const i = Math.round((x / LATO + 0.5) * this.lato), j = Math.round((z / LATO + 0.5) * this.lato)
    return i < 0 || j < 0 || i >= this.lato || j >= this.lato ? 0 : this.quote[j * this.lato + i]
  }

  private creaCielo() {
    const m = this.mat(
      `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`,
      `varying vec3 vD;
      void main(){
        vec3 d = normalize(vD); vec3 c = cielo(d);
        c += uSoleCol * smoothstep(.99955, .99985, dot(d, uSole)) * 1.4 * step(-.01, d.y) * (1.0 - uNotte);
        // Velature alte, appena accennate
        vec2 p = d.xz / (d.y + .22);
        float v = rumore(p * vec2(1.1, 3.4)) * .6 + rumore(p * vec2(2.7, 8.0) + 7.0) * .4;
        c += (uSoleCol * .5 + uBasso * .4) * smoothstep(.5, .95, v) * .16 * smoothstep(.03, .25, d.y) * (1.0 - uNotte);
        vec2 q = vec2(atan(d.z, d.x) * 90.0, d.y * 95.0), k = floor(q); float s = caso(k);
        c += vec3(1.0, .93, .85) * step(.975, s) * smoothstep(.13, .0, length(fract(q) - .5)) * uNotte * smoothstep(.05, .4, d.y) * (.35 + .5 * caso(k + 9.0));
        ${FINE}
      }`,
      { side: THREE.BackSide, depthWrite: false, depthTest: false },
    )
    const c = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 20), m)
    c.renderOrder = -1
    c.frustumCulled = false
    this.s.add(c)
  }

  private creaTerra() {
    const g = new THREE.PlaneGeometry(LATO, LATO, N, N)
    g.rotateX(-Math.PI / 2)
    const m = this.mat(
      `uniform sampler2D uQuote; varying vec3 vP; varying float vO;
      void main(){
        vP = position; vec2 u = position.xz / ${LATO.toFixed(1)} + .5;
        vP.y = texture2D(uQuote, u).r;
        // Ombre lunghe del mattino e della sera
        float o = 1.0;
        for (int i = 1; i < 26; i++){
          vec3 a = vP + vec3(0.0, .02, 0.0) + uSole * (float(i) * .05 + float(i * i) * .008);
          o = min(o, 1.0 - smoothstep(.0, .07, texture2D(uQuote, a.xz / ${LATO.toFixed(1)} + .5).r - a.y));
        }
        vO = o;
        gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
      }`,
      `uniform sampler2D uQuote, uFoto; varying vec3 vP; varying float vO;
      ${COLATA_GLSL}
      const float E = ${(1 / 640).toFixed(7)};
      float q(vec2 u){ return texture2D(uQuote, u).r; }
      void main(){
        vec2 u = vP.xz / ${LATO.toFixed(1)} + .5;
        vec2 dati = texture2D(uQuote, u).rg;
        float dist = length(vP - cameraPosition);
        float s = max(1.0, fwidth(u.x) / E);
        vec3 n = normalize(vec3(q(u - vec2(E * s, 0.0)) - q(u + vec2(E * s, 0.0)), 2.0 * E * s * ${LATO.toFixed(1)}, q(u - vec2(0.0, E * s)) - q(u + vec2(0.0, E * s))));
        // Da vicino la foto non basta: un po' di grana di roccia e di chiome
        float vicino = exp(-dist * .28);
        float gr = rumore(vP.xz * 90.0) * .6 + rumore(vP.xz * 210.0) * .4 - .5;
        n = normalize(n + vec3(rumore(vP.xz * 70.0) - .5, 0.0, rumore(vP.zx * 70.0) - .5) * .5 * vicino);

        vec3 t = texture2D(uFoto, u).rgb;
        t = mix(vec3(dot(t, vec3(.3, .59, .11))), t, .74) * vec3(1.06, .98, .9);
        t = pow(t, vec3(.86)) * 1.25 * (1.0 + gr * vicino * .9);

        float luce = max(dot(n, uSole), 0.0) * vO;
        vec3 luna = vec3(.055, .05, .075) * max(dot(n, normalize(vec3(.5, .6, .5))), 0.0) * uNotte;
        vec3 c = t * (uAmb * (.34 + .36 * n.y) + uSoleCol * luce * mix(2.7, 1.8, smoothstep(.05, .5, uSole.y)) + luna * 3.0);
        c = mix(c, acqua(vP), (1.0 - smoothstep(.0008, .004, dati.r)) * step(1.0, vP.x));

        // Paesi accesi
        float paese = dati.g * (.35 + 1.3 * step(.55, caso(floor(vP.xz * 46.0)))) ;
        c += vec3(1.0, .55, .22) * paese * uNotte * .75;

        c = aria(c, vP);

        if (uLava > .01){
          vec2 a = colata(vP.xz + (vec2(rumore(vP.zx * 16.0), rumore(vP.xz * 16.0)) - .5) * .09);
          float w = mix(.02, .045, a.y);
          float coda = 1.0 - smoothstep(.8, 1.0, a.y);
          float calda = (1.0 - smoothstep(w * .4, w, a.x)) * coda;
          float croste = smoothstep(.35, .75, rumore(vP.xz * 42.0 + vec2(-uT * .10, -uT * .12)));
          c += vec3(1.0, .20, .035) * calda * (.8 + 1.1 * (1.0 - croste)) * uLava;
          c += vec3(1.0, .55, .16) * calda * calda * (1.0 - croste) * mix(1.2, .3, a.y) * uLava;
          c += vec3(1.0, .20, .05) * (exp(-a.x * 13.0) * coda * .16 + exp(-length(vP - vec3(-.3, 2.3, -.56)) * 6.0) * .5) * uLava * (.9 + .1 * sin(uT * 1.3));
        }
        ${FINE}
      }`,
    )
    this.s.add(new THREE.Mesh(g, m))
  }

  /** Il mare oltre la mappa, e a ovest la foschia. */
  private creaMare() {
    const g = new THREE.RingGeometry(0.1, 70, 64, 1)
    g.rotateX(-Math.PI / 2)
    const m = this.mat(
      `varying vec3 vP; void main(){ vP = position + vec3(0.0, -.03, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
      `varying vec3 vP; void main(){
        vec3 v = vP - cameraPosition; float d = length(v);
        vec3 o = cielo(normalize(vec3(v.x, .015, v.z)));
        float mare = smoothstep(6.0, 9.5, vP.x + max(-vP.z, 0.0) * -.35);
        vec3 c = mix(o, mix(acqua(vP), o, 1.0 - exp(-pow(d * .04, 1.9))), mare);
        ${FINE}
      }`,
    )
    this.s.add(new THREE.Mesh(g, m))
  }

  /** Il pennacchio: tante velature morbide portate dal vento. */
  private creaFumo() {
    const n = 46
    const g = new THREE.InstancedBufferGeometry()
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3))
    g.setIndex([0, 1, 2, 0, 2, 3])
    g.setAttribute("aK", new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 3 }, (_, i) => (i % 3 ? caso(i, i % 3) : i / 3 / n))), 3))
    g.instanceCount = n
    const m = this.mat(
      `attribute vec3 aK; varying vec2 vU; varying float vA; varying vec3 vK, vP;
      void main(){
        float v = fract(aK.x + uT * .012);
        vec3 c = vec3(${CIMA.map((x) => x.toFixed(2)).join(", ")}) + vec3(v * 3.0 + v * v * 1.6, .02 + sqrt(v) * .62, v * .5) + (vec3(aK.y, aK.z, fract(aK.y * 7.0)) - .5) * vec3(.5, .42, .6) * v;
        float r = .07 + v * .85;
        vU = position.xy; vK = aK; vP = c;
        vA = smoothstep(0.0, .06, v) * pow(1.0 - v, 1.6);
        vec4 e = viewMatrix * vec4(c, 1.0); e.xy += position.xy * r * vec2(1.25, .8);
        gl_Position = projectionMatrix * e;
      }`,
      `varying vec2 vU; varying float vA; varying vec3 vK, vP;
      void main(){
        float d = length(vU);
        float f = rumore(vU * 2.0 + vK.yz * 40.0 + uT * .05) * .6 + rumore(vU * 4.6 + vK.zy * 30.0) * .4;
        float a = smoothstep(1.0, .1, d + (f - .5) * .9) * vA * .26;
        vec3 v = normalize(vP - cameraPosition);
        vec3 c = mix(uAmb * 1.25 + uSoleCol * (.38 + .5 * pow(max(dot(v, uSole), 0.0), 3.0)) + vU.y * uSoleCol * .12, cielo(v), .3);
        c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, .45);
        c += vec3(1.0, .24, .06) * uLava * exp(-length(vP - vec3(${CIMA.map((x) => x.toFixed(2)).join(", ")})) * 2.6) * .9;
        c = c / (c * .28 + .86);
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
      { transparent: true, depthWrite: false },
    )
    const f = new THREE.Mesh(g, m)
    f.frustumCulled = false
    f.renderOrder = 2
    this.s.add(f)
  }

  /** Una linea d'oro posata sul rilievo, larga sempre uguale sullo schermo. */
  private creaSentiero() {
    const a = (SENTIERO.ang * Math.PI) / 180
    const curva = new THREE.CatmullRomCurve3(CAMMINO.map(([d, l]) => new THREE.Vector3(CIMA[0] + Math.cos(a) * d - Math.sin(a) * l, 0, CIMA[2] + Math.sin(a) * d + Math.cos(a) * l)))
    this.vie = curva.getSpacedPoints(PUNTI)
    for (const p of this.vie) p.y = this.quota(p.x, p.z) + 0.035
    const pos: number[] = [], dopo: number[] = [], lato: number[] = [], ind: number[] = []
    this.vie.forEach((p, i) => {
      const q = this.vie[Math.min(PUNTI, i + 1)], o = this.vie[Math.max(0, i - 1)]
      for (const l of [-1, 1]) {
        pos.push(p.x, p.y, p.z)
        dopo.push(q.x - o.x, q.y - o.y, q.z - o.z)
        lato.push(l, i / PUNTI)
      }
      if (i < PUNTI) ind.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute("aDopo", new THREE.Float32BufferAttribute(dopo, 3))
    g.setAttribute("aLato", new THREE.Float32BufferAttribute(lato, 2))
    g.setIndex(ind)
    const m = this.mat(
      `attribute vec3 aDopo; attribute vec2 aLato; uniform vec2 uSchermo; varying vec2 vL;
      void main(){
        vL = aLato;
        vec4 a = projectionMatrix * viewMatrix * vec4(position, 1.0), b = projectionMatrix * viewMatrix * vec4(position + aDopo, 1.0);
        vec2 d = normalize((b.xy / b.w - a.xy / a.w) * uSchermo + vec2(1e-5, 0.0));
        a.xy += vec2(-d.y, d.x) * aLato.x * 9.0 / uSchermo * a.w;
        a.z -= .004 * a.w;
        gl_Position = a;
      }`,
      `varying vec2 vL; uniform float uVia, uViaForza;
      void main(){
        float d = abs(vL.x) * 9.0;
        float testa = exp(-(uVia - vL.y) * 26.0) * step(uVia, .999);
        float a = (1.0 - smoothstep(1.4, 2.6, d)) + exp(-d * .42) * (.38 + testa * .5);
        vec3 c = mix(vec3(.93, .60, .20), vec3(1.0, .93, .78), testa);
        gl_FragColor = vec4(c, min(a, 1.0) * step(vL.y, uVia) * uViaForza);
        #include <colorspace_fragment>
      }`,
      { transparent: true, depthWrite: false, side: THREE.DoubleSide },
    )
    const f = new THREE.Mesh(g, m)
    f.frustumCulled = false
    f.renderOrder = 1
    this.s.add(f)
  }

  /** Dove cade sullo schermo un punto del sentiero, in px. Senza k: la cima. */
  punto(k?: number) {
    const v = k === undefined ? new THREE.Vector3(...(CIMA as [number, number, number])) : this.vie[Math.round(k * PUNTI)].clone()
    v.project(this.cam)
    return [(v.x * 0.5 + 0.5) * this.largo, (0.5 - v.y * 0.5) * this.alto]
  }

  misura(w: number, h: number) {
    this.largo = w
    this.alto = h
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.5) * this.qualita)
    this.r.setSize(w, h, false)
    this.u.uSchermo.value.set(w, h)
    this.cam.aspect = w / h
  }

  /**
   * cap = capitolo con decimali (1.5 = a metà fra alba e boschi), t = ora solare 0..1, tempo = secondi.
   * apre: 0 = vulcano chiuso, 1 = vista del sentiero. entra: 0 = vista del sentiero, 1 = dentro il capitolo.
   */
  disegna(cap: number, t: number, tempo: number, apre: number, entra: number, via: number) {
    const u = this.u
    let i = 0
    while (i < LUCI.length - 2 && LUCI[i + 1].t < t) i++
    const a = LUCI[i], b = LUCI[i + 1]
    const k = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)))
    u.uAlto.value.lerpColors(a.alto, b.alto, k)
    u.uBasso.value.lerpColors(a.basso, b.basso, k)
    u.uSoleCol.value.lerpColors(a.sole, b.sole, k)
    u.uAmb.value.lerpColors(a.amb, b.amb, k)
    u.uFoschia.value = a.foschia + (b.foschia - a.foschia) * k
    const ang = t * Math.PI
    u.uSole.value.set(Math.cos(ang), Math.sin(ang) * 0.8, Math.max(0, Math.sin(ang)) * 0.62 + 0.1).normalize()
    u.uNotte.value = passo(1.02, 1.15, t)
    u.uT.value = tempo
    u.uLava.value = passo(4.4, 4.95, cap) * passo(0.5, 1, entra)
    u.uVia.value = via
    u.uViaForza.value = 1 - passo(0.2, 0.9, entra) * 0.72

    const j = Math.min(VISTE.length - 2, Math.max(0, Math.floor(cap)))
    const f = passo(0, 1, cap - j)
    const alto = this.alto > this.largo
    const fra = (p: Vista, q: Vista, k: number): Vista => {
      const m = (x: number, y: number) => x + (y - x) * k
      return { ang: m(p.ang, q.ang), r: m(p.r, q.r), y: m(p.y, q.y), mira: [0, 1, 2].map((i) => m(p.mira[i], q.mira[i])) as Vista["mira"] }
    }
    const v = fra(fra(VISTE[0], SENTIERO, passo(0, 1, apre)), fra(VISTE[j], VISTE[j + 1], f), passo(0, 1, entra))
    const g = ((v.ang + this.giro) * Math.PI) / 180
    const r = v.r * (alto ? 1.1 : 1)
    const x = Math.cos(g) * r, z = Math.sin(g) * r
    this.cam.position.set(x, Math.max(v.y, this.quota(x, z) + 0.35), z)
    this.cam.lookAt(...v.mira)
    this.cam.fov = alto ? 46 : 34
    // Dentro un capitolo il vulcano sta nella parte di schermo libera dal testo.
    const e = passo(0, 1, entra)
    this.cam.setViewOffset(this.largo, this.alto, alto ? 0 : -this.largo * 0.17 * e, alto ? this.alto * (0.08 + 0.09 * e) : 0, this.largo, this.alto)
    this.cam.updateProjectionMatrix()
    this.r.render(this.s, this.cam)
  }

  chiudi() {
    this.r.dispose()
  }
}
