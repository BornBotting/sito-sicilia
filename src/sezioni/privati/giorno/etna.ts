// L'Etna illustrata: la forma è quella vera, dal rilievo; colori, boschi e luci sono disegnati qui.
// etna-quote.webp: 46 × 46 km, quote in unità di 2 m, a passi di 8, in rosso e verde (Terrain Tiles).
// Vicino alla cima le proporzioni sono reali (altezze × 2); più lontano le distanze si accorciano, così il mare
// e Aci Trezza stanno nella stessa scena del vulcano.
// Usata da Giorno.tsx, che la scarica solo quando la sezione sta per comparire.
import * as THREE from "three"
import mappa from "./etna-quote.webp?inline"
import { DEBOLE } from "@/servizi/leggero"
import { caso, gabbiano, passo, rumore, RUMORE } from "@/sezioni/privati/scena3d/stile"
import { respiro } from "@/sezioni/privati/scena3d/scena"

/* ---------- terreno ---------- */
const LATO = 20
/** Punti per lato della griglia delle quote e della maglia. */
const K = 480
const N = DEBOLE ? 200 : 340

/** Creste: 1 sul filo, 0 in fondo ai canaloni. */
const cresta = (v: number) => 1 - Math.abs(v * 2 - 1)
const campana = (x: number, z: number, cx: number, cz: number, r: number) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r))

/** Unità per metro: 20 unità = 46 km, con le altezze raddoppiate. */
const SCALA = (LATO / 46000) * 2
/** Dove sta la cima nella mappa, in unità dal centro. Nella scena la cima è l'origine. */
const CENTRO = [-0.56, -0.7]
/** Lato della mappa in punti, e quote già in unità, con creste e valli un po' marcate. */
let lato = 0
let rilievo = new Float32Array(0)

async function leggiRilievo() {
  if (lato) return
  const img = new Image()
  img.src = mappa
  await img.decode()
  const c = document.createElement("canvas")
  const n = (c.width = c.height = img.width)
  const g = c.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" })!
  g.drawImage(img, 0, 0)
  const px = g.getImageData(0, 0, n, n).data
  const h = new Float32Array(n * n)
  for (let i = 0; i < n * n; i++) h[i] = (px[i * 4] * 256 + px[i * 4 + 1]) * 2 * SCALA
  // Media dei dintorni, a colonne e poi a righe: quello che ne esce viene accentuato.
  const media = (q: Float32Array, r: number) => {
    let a = q
    for (const [passoP, passoR] of [[1, n], [n, 1]]) {
      const b = new Float32Array(n * n)
      for (let k = 0; k < n; k++) {
        let s = 0
        for (let i = -r; i < n; i++) {
          if (i + r < n) s += a[k * passoR + (i + r) * passoP]
          if (i - r - 1 >= 0) s -= a[k * passoR + (i - r - 1) * passoP]
          if (i >= 0) b[k * passoR + i * passoP] = s / (Math.min(n - 1, i + r) - Math.max(0, i - r) + 1)
        }
      }
      a = b
    }
    return a
  }
  const liscia = media(h, 1), larga = media(media(h, 13), 13)
  for (let i = 0; i < n * n; i++) if (h[i] > 0) h[i] = Math.max(0.09, liscia[i] + (liscia[i] - larga[i]) * 0.75 * passo(0.5, 1.2, larga[i]))
  rilievo = h
  lato = n
}

/** I crateri sommitali, più grandi del vero perché si riconoscano: x, z, altezza, raggio del cono, raggio della bocca. */
const CRATERI = [
  [0.02, 0.0, 0.05, 0.24, 0.1], // Voragine
  [-0.17, 0.15, 0.05, 0.2, 0.09], // Bocca Nuova
  [0.08, -0.36, 0.27, 0.19, 0.065], // Nord-Est
  [0.4, 0.33, 0.36, 0.2, 0.065], // Sud-Est
]
/** Dentro una bocca = 1. */
const bocca = (x: number, z: number) => CRATERI.reduce((m, [cx, cz, , , rb]) => Math.max(m, campana(x, z, cx, cz, rb * 1.15)), 0)

function quota(x: number, z: number) {
  const r = Math.hypot(x, z) + 1e-4
  // Oltre i fianchi alti le distanze si accorciano
  const f = Math.max(0, r - 2.7), k = 1 + (0.95 * f * f) / (f + 0.9) / r
  const u = ((x * k + CENTRO[0]) / LATO + 0.5) * lato - 0.5, v = ((z * k + CENTRO[1]) / LATO + 0.5) * lato - 0.5
  const lim = (a: number) => Math.min(lato - 1.001, Math.max(0, a))
  const a = lim(u), b = lim(v), i = Math.floor(a), j = Math.floor(b), fa = a - i, fb = b - j
  const q = (i: number, j: number) => rilievo[j * lato + i]
  let h = (q(i, j) * (1 - fa) + q(i + 1, j) * fa) * (1 - fb) + (q(i, j + 1) * (1 - fa) + q(i + 1, j + 1) * fa) * fb
  // Oltre il bordo della mappa e lontano dalla scena i monti si abbassano
  const orlo = passo(0, 40, Math.min(u, v, lato - u, lato - v)) * (1 - 0.6 * passo(5, 7.5, r) * passo(1.5, -1, x))
  if (h > 0.09) h = 0.09 + (h - 0.09) * orlo
  // Il mare è solo a est; altrove la terra continua
  if (h < 0.012) return x > 1 ? -0.12 : 0.05
  // La Valle del Bove, un po' più incavata del vero
  h -= 0.2 * Math.exp(-(((x - 1.95) / 1.05) ** 2 + ((z - 0.8) / 0.62) ** 2))
  // Qualche piega in più sui fianchi, per il disegno
  const dx = x / r, dz = z / r
  const fianco = passo(0.35, 1.1, r) * Math.exp(-r / 3)
  h += (cresta(rumore(dx * 6.5 + 31 + r * 0.5, dz * 6.5 + r * 0.35)) - 0.5) * 0.14 * fianco
  if (r < 1) {
    h = Math.min(h, 2.7 + (rumore(x * 9, z * 9) - 0.5) * 0.06)
    for (const [cx, cz, alto, rc] of CRATERI) h += alto * campana(x, z, cx, cz, rc)
    for (const [cx, cz, , , rb] of CRATERI) h -= 0.24 * campana(x, z, cx, cz, rb)
  }
  return h
}
/** Lava senza boschi: 1 = lava. Il fondo della Valle del Bove e le vecchie colate che scendono nel verde. */
const colataVecchia = (x: number, z: number, h: number) => {
  const r = Math.hypot(x, z) + 1e-4
  const bove = Math.hypot((x - 1.95) / 1.3, (z - 0.85) / 0.8) + (rumore(x * 2.6, z * 2.6) - 0.5) * 0.35
  const lingua = passo(0.69, 0.76, rumore((x / r) * 6.4 + 7 + Math.sin(r * 2.6) * 0.16, (z / r) * 6.4 + 2 + r * 0.12) + (rumore(x * 4, z * 4) - 0.5) * 0.16) * passo(1, 1.3, h + (rumore(x * 2, z * 2) - 0.5) * 0.4)
  return Math.max(1 - passo(0.86, 1, bove), lingua)
}
/** Dove crescono i boschi. */
const bosco = (x: number, z: number, h: number, lava: number) => {
  const n = rumore(x * 1.15 + 40, z * 1.15) * 0.65 + rumore(x * 3.1, z * 3.1 + 8) * 0.35
  const a = h * 0.85 + (n - 0.5) * 0.5
  return passo(0.46, 0.6, a) * (1 - passo(1.12, 1.34, a)) * (1 - lava) * passo(0.24, 0.4, n)
}

/** Aci Trezza: il mare davanti ai faraglioni. Nella realtà è più a sud. */
const ACI = [5.95, 2.5]

/** La bocca del vulcano. */
const CIMA = [0, 2.72, 0]

/* ---------- luce ---------- */
const C = (s: string) => new THREE.Color(s)
type Luce = { t: number; alto: THREE.Color; basso: THREE.Color; sole: THREE.Color; amb: THREE.Color; foschia: number }
const L = (t: number, alto: string, basso: string, sole: string, amb: string, foschia: number): Luce => ({ t, alto: C(alto), basso: C(basso), sole: C(sole), amb: C(amb), foschia })
/** t = 0 all'alba, 1 al tramonto. Sotto 0 e sopra 1 è notte. */
const LUCI: Luce[] = [
  L(-0.2, "#070b1f", "#1b2145", "#000000", "#2b3160", 0.2),
  L(-0.12, "#141a40", "#4a3560", "#000000", "#3a3c6c", 0.3),
  L(-0.055, "#38346a", "#c0607a", "#5a2a30", "#5a4e80", 0.45),
  L(-0.02, "#51427a", "#ee7f66", "#e8663c", "#6f5a86", 0.5),
  L(0.014, "#6a6aa8", "#ff9a62", "#ff8f45", "#7d6b95", 0.42),
  L(0.05, "#7f8fc0", "#ffc48e", "#ffab62", "#8a7fa6", 0.38),
  L(0.22, "#3f9bc6", "#f6e0ba", "#f7d79a", "#7f93b4", 0.2),
  L(0.5, "#2f8fc0", "#cfe6e4", "#f5deb0", "#8199b8", 0.1),
  L(0.72, "#2f90c6", "#d3e6e2", "#fbd890", "#7c8eb0", 0.14),
  L(0.88, "#8a7bae", "#ffce84", "#ffb056", "#8d789c", 0.34),
  L(0.957, "#74426e", "#ff9350", "#ff8238", "#825a7c", 0.42),
  L(1.04, "#3a2048", "#c4524e", "#6a2224", "#604468", 0.35),
  L(1.2, "#170d2a", "#55294c", "#000000", "#473a66", 0.22),
]

/** La colata della notte: dalla bocca segue la discesa, come farebbe davvero. Punti in uColata. */
const PASSI = 14
const COLATA_GLSL = `
  uniform vec2 uColata[${PASSI}];
  vec2 colata(vec2 p){
    vec2 m = vec2(9.0, 0.0);
    for (int i = 0; i < ${PASSI - 1}; i++){
      vec2 a = uColata[i], e = uColata[i + 1] - a;
      float t = clamp(dot(p - a, e) / dot(e, e), 0.0, 1.0), d = length(p - a - e * t);
      if (d < m.x) m = vec2(d, (float(i) + t) / ${(PASSI-1)}.0);
    }
    return m;
  }`

/* ---------- shader ---------- */
const COMUNE = /* glsl */ `
  uniform vec3 uSole, uSoleCol, uAmb, uBasso, uAlto, uMare;
  uniform float uNotte, uLava, uT, uFoschia;
  ${RUMORE}
  vec3 cielo(vec3 d){
    float y = max(d.y, 0.0);
    vec3 c = mix(uBasso, uAlto, 1.0 - exp(-y * 4.6));
    float s = max(dot(d, uSole), 0.0);
    return c + uSoleCol * (pow(s, 5.0) * .14 + pow(s, 50.0) * .3) * (1.0 - uNotte);
  }
  // Aria: lontananza, foschia bassa e bordi che si perdono nell'orizzonte.
  vec3 aria(vec3 c, vec3 p){
    vec3 v = p - cameraPosition; float d = length(v);
    vec3 dir = normalize(vec3(v.x, .03, v.z));
    float a = (1.0 - exp(-pow(d * .037, 2.6))) * .92;
    a = max(a, uFoschia * .7 * exp(-max(p.y, 0.0) * 3.4) * (1.0 - exp(-max(d - 4.0, 0.0) * .16)));
    a = max(a, smoothstep(7.6, 10.6, max(-p.x, abs(p.z))));
    return mix(c, cielo(dir), min(a, 1.0));
  }
  // Luce a campiture: ombra colorata, mezza luce e luce piena, con passaggi morbidi come a tempera
  vec3 tempera(vec3 t, vec3 n, float ombra){
    float l = dot(n, uSole) * ombra;
    float r = smoothstep(.0, .16, l) * .42 + smoothstep(.34, .66, l) * .58;
    vec3 luna = vec3(.16, .15, .3) * smoothstep(.1, .7, dot(n, normalize(vec3(.65, .55, -.2)))) * uNotte;
    return t * (uAmb * (.62 + .4 * n.y) + uSoleCol * r * 1.12 + luna);
  }
  vec3 acqua(vec3 p){
    vec3 v = normalize(p - cameraPosition); float d = length(p - cameraPosition);
    vec3 c = mix(uMare, cielo(vec3(v.x, abs(v.y) + .04, v.z)), .2 + .6 * pow(1.0 - max(-v.y, 0.0), 4.0));
    // Onde come pennellate orizzontali
    float o = rumore(vec2(p.x * 3.0 + uT * .12, p.z * 1.1)) * .55 + rumore(vec2(p.x * 9.0 - uT * .3, p.z * 2.6)) * .45;
    c = mix(c, c * 1.18 + uBasso * .06, smoothstep(.56, .6, o) * exp(-d * .07));
    c = mix(c, c * .86, smoothstep(.40, .36, o) * exp(-d * .07));
    vec3 r = reflect(v, normalize(vec3((o - .5) * .12, 1.0, (o - .5) * .1)));
    return c + uSoleCol * smoothstep(.9, .99, dot(r, uSole)) * smoothstep(.5, .62, o) * .8 * (1.0 - uNotte);
  }`
const FINE = /* glsl */ `
  c = c / (c * .2 + .84);
  c += (caso(gl_FragCoord.xy) - .5) / 220.0;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>`

type Vista = { ang: number; r: number; y: number; mira: [number, number, number] }
/** Inquadrature delle ore, da 0 a 3: sempre tutta la montagna. ang in gradi: 0 = da est (mare), 90 = da sud, 180 = da ovest, -90 = da nord. */
const VISTE: Vista[] = [
  { ang: 119, r: 12.8, y: 3.4, mira: [1.5, 1, 1] }, // alba: da sud, il sole sorge dal mare accanto alla montagna
  { ang: 25, r: 12, y: 1.9, mira: [2.3, 0.85, 0.9] }, // Aci Trezza e i faraglioni, con l'Etna intera
  { ang: 26, r: 12.6, y: 1.8, mira: [1.3, 1.15, 0.7] }, // tramonto: il sole scende dietro il fianco
  { ang: 25, r: 13.6, y: 2.3, mira: [1.1, 1.6, 0.5] }, // notte: l'eruzione e la colata nella Valle del Bove, con la luna
]

/** Su uno schermo stretto il sole dell'alba resterebbe dietro la montagna: si guarda più da est, e sorge dal mare lì accanto. */
const ALBA_STRETTA: Vista = { ang: 101, r: 13.2, y: 3.1, mira: [2.2, 1, 0.8] }

/** Direzione del sentiero, in gradi come sopra: verso il mare. */
const VERSANTE = 27
/**
 * Un sentiero di fantasia: l'alba a sud-ovest, giù nei boschi fino alla costa, poi su a est per il tramonto e ai crateri per la notte.
 * Alba e tramonto stanno così perché il primo tratto, dall'alba ad Aci Trezza, nasce tutto sul fianco che la camera dell'alba guarda
 * (da sud): al contrario la montagna lo nascondeva. Distanza dalla cima e scarto di lato (+ = sud-ovest). NON è una traccia vera.
 */
const CAMMINO = [[1.15, 2.05], [2.2, 2.0], [3.0, 1.6], [3.8, 1.55], [4.5, 0.95], [5.2, 0.7], [5.75, -0.1], [5.0, -0.6], [4.3, -0.95], [3.6, -0.9], [3.0, -1.2], [2.45, -1.25], [2.0, -0.95], [1.55, -0.95], [1.15, -0.85], [0.8, -0.65]]
/** Punti di CAMMINO dove stanno le tappe, nell'ordine delle ore: alba, Aci Trezza, tramonto, notte. */
const SOSTE = [0, 6, 12, 15]
const PUNTI = 260
/** Ogni quanti secondi il vulcano fa un botto. */
const BOTTO = 2.4

export class Scena {
  private r: THREE.WebGLRenderer
  private s = new THREE.Scene()
  private cam = new THREE.PerspectiveCamera(40, 1, 0.05, 90)
  private u = {
    uSole: { value: new THREE.Vector3(0, 1, 0) }, uSoleCol: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() },
    uBasso: { value: new THREE.Color() }, uAlto: { value: new THREE.Color() }, uFoschia: { value: 0 },
    uNotte: { value: 0 }, uLava: { value: 0 }, uVia: { value: 0 }, uSchermo: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 },
    uMare: { value: new THREE.Color() }, uQuote: { value: null as THREE.Texture | null },
    uColata: { value: [] as THREE.Vector2[] },
  }
  private vie: THREE.Vector3[] = []
  private eruzione: THREE.Object3D[] = []
  /** Quello che si sposta sul mare: a ogni disegno riceve i secondi e rimette a posto i suoi pezzi. */
  private mobili: ((t: number) => void)[] = []
  /** Dove stanno le tappe lungo il sentiero (0 = inizio, 1 = fine), nell'ordine delle ore. */
  tappe: number[] = []
  private dati = new Float32Array(K * K * 4)
  /** Rotazione data dal dito, in gradi. */
  giro = 0
  /** 1 = nitidezza piena. Si abbassa da sola sui telefoni che non tengono il passo. */
  qualita = 1
  private largo = 1
  private alto = 1

  static async crea(canvas: HTMLCanvasElement) {
    const s = new Scena(canvas)
    await leggiRilievo()
    await s.creaQuote()
    // Un pezzo alla volta, lasciando respirare la pagina.
    for (const pezzo of ["creaCielo", "creaMonti", "creaTerra", "creaMare", "creaAlberi", "creaMacchia", "creaFaraglioni", "creaSup", "creaSentiero", "creaFumo", "creaEruzione", "creaGabbiani", "creaDelfini"] as const) {
      s[pezzo]()
      await respiro()
    }
    await s.r.compileAsync(s.s, s.cam)
    return s
  }

  private constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: !DEBOLE, powerPreference: DEBOLE ? "default" : "high-performance" })
    this.r.outputColorSpace = THREE.SRGBColorSpace
  }

  private mat(vs: string, fs: string, extra: THREE.ShaderMaterialParameters = {}) {
    return new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: COMUNE + vs, fragmentShader: COMUNE + fs, ...extra })
  }

  /** Quote, boschi e vecchie colate in una texture: servono al suolo, alle ombre e a chi ci si appoggia sopra. */
  private async creaQuote() {
    const d = this.dati, mezzi = new Uint16Array(K * K * 4)
    for (let j = 0; j < K; j++) {
      if (j % 24 === 0) await respiro()
      for (let i = 0; i < K; i++) {
        const x = ((i + 0.5) / K - 0.5) * LATO, z = ((j + 0.5) / K - 0.5) * LATO, o = (j * K + i) * 4
        const h = quota(x, z), lava = colataVecchia(x, z, h)
        d.set([h, bosco(x, z, h, lava), lava, bocca(x, z)], o)
        for (let k = 0; k < 4; k++) mezzi[o + k] = THREE.DataUtils.toHalfFloat(d[o + k])
      }
    }
    const t = new THREE.DataTexture(mezzi, K, K, THREE.RGBAFormat, THREE.HalfFloatType)
    t.minFilter = t.magFilter = THREE.LinearFilter
    t.needsUpdate = true
    this.u.uQuote.value = t
    // La colata: si parte dal bordo della bocca e si scende
    let x = 0.38, z = 0.3, vx = 1, vz = 0.1
    for (let i = 0; i < PASSI; i++) {
      this.u.uColata.value.push(new THREE.Vector2(x, z))
      for (let k = 0; k < 5; k++) {
        const e = 0.07
        const gx = quota(x - e, z) - quota(x + e, z), gz = quota(x, z - e) - quota(x, z + e), g = Math.hypot(gx, gz) + 1e-4
        vx = vx * 0.72 + (gx / g) * 0.28
        vz = vz * 0.72 + (gz / g) * 0.28
        const v = Math.hypot(vx, vz)
        x += (vx / v) * 0.032
        z += (vz / v) * 0.032
      }
    }
  }

  private leggi(x: number, z: number, k = 0) {
    const i = Math.floor((x / LATO + 0.5) * K), j = Math.floor((z / LATO + 0.5) * K)
    return i < 0 || j < 0 || i >= K || j >= K ? 0 : this.dati[(j * K + i) * 4 + k]
  }
  private quota(x: number, z: number) {
    return this.leggi(x, z)
  }

  private creaCielo() {
    const m = this.mat(
      `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`,
      `varying vec3 vD;
      void main(){
        vec3 d = normalize(vD); vec3 c = cielo(d);
        // Nuvole lunghe e piatte, a due toni
        vec2 p = vec2(atan(d.z, -d.x) * 1.5, d.y * 9.0);
        float v = rumore(p + vec2(uT * .006, 0.0)) * .62 + rumore(p * vec2(2.7, 2.3) + 7.0) * .38;
        float alta = smoothstep(.04, .16, d.y);
        c = mix(c, mix(uBasso, vec3(1.0, .97, .92), .45) * (1.0 - uNotte * .75), smoothstep(.55, .62, v) * .38 * alta);
        c = mix(c, uSoleCol * .35 + uBasso * .75, smoothstep(.66, .72, v) * .3 * alta * (1.0 - uNotte));
        // Il sole: un disco pieno con un alone
        float s = dot(d, uSole);
        c = mix(c, min(uSoleCol * .5 + vec3(.62, .58, .48), vec3(1.15)), smoothstep(.9983, .9986, s) * (1.0 - uNotte));
        c += uSoleCol * (pow(max(s, 0.0), 22.0) * .55 + pow(max(s, 0.0), 160.0) * .5) * (1.0 - smoothstep(.12, .4, uSole.y)) * (1.0 - uNotte);
        // La luna, di notte
        float lu = dot(d, normalize(vec3(-.93, .3, -.33)));
        c = mix(c, vec3(1.0, .95, .84), smoothstep(.9990, .9992, lu) * uNotte);
        c += vec3(.5, .42, .5) * pow(max(lu, 0.0), 180.0) * .5 * uNotte;
        vec2 q = vec2(atan(d.z, d.x) * 60.0, d.y * 62.0), k = floor(q); float st = caso(k);
        c += vec3(1.0, .93, .82) * step(.94, st) * smoothstep(.17, .05, length(fract(q) - .5)) * uNotte * smoothstep(.05, .3, d.y) * (.5 + .5 * sin(uT + st * 900.0));
        ${FINE}
      }`,
      { side: THREE.BackSide, depthWrite: false, depthTest: false },
    )
    const c = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 20), m)
    c.renderOrder = -1
    c.frustumCulled = false
    this.s.add(c)
  }

  /** Profili di monti lontani, a ovest e a nord: strati di carta che sfumano nel cielo. */
  private creaMonti() {
    for (const [raggio, alto, seme] of [[19, 1.5, 3], [16, 1.0, 17], [13.5, 0.62, 41]]) {
      const pos: number[] = [], ind: number[] = [], n = 160
      for (let i = 0; i <= n; i++) {
        const a = Math.PI * (0.42 + (i / n) * 1.16), b = Math.sin((i / n) * Math.PI)
        const h = alto * Math.pow(b, 0.5) * (0.35 + rumore(a * 5 + seme, seme) * 0.75 + rumore(a * 14, seme) * 0.22)
        const x = Math.cos(a) * raggio, z = Math.sin(a) * raggio
        pos.push(x, -0.3, z, x, h, z)
        if (i < n) ind.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
      }
      const g = new THREE.BufferGeometry()
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
      g.setIndex(ind)
      const m = this.mat(
        `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
        `varying vec3 vP; void main(){
          vec3 v = normalize(vP - cameraPosition); vec3 o = cielo(normalize(vec3(v.x, .03, v.z)));
          vec3 c = mix(o, uAlto * .75 + uAmb * .15, ${((19.5 - raggio) * 0.05 + 0.1).toFixed(2)} * smoothstep(-.1, .7, vP.y + .35));
          ${FINE}
        }`,
        { side: THREE.DoubleSide },
      )
      this.s.add(new THREE.Mesh(g, m))
    }
  }

  private creaTerra() {
    const g = new THREE.PlaneGeometry(LATO, LATO, N, N)
    g.rotateX(-Math.PI / 2)
    const m = this.mat(
      `uniform sampler2D uQuote; varying vec3 vP; varying float vO;
      void main(){
        vP = position; vP.y = texture2D(uQuote, position.xz / ${LATO.toFixed(1)} + .5).r;
        // Ombre lunghe del mattino e della sera
        float o = 1.0;
        for (int i = 1; i < 24; i++){
          vec3 a = vP + vec3(0.0, .03, 0.0) + uSole * (float(i) * .06 + float(i * i) * .008);
          o = min(o, 1.0 - smoothstep(.0, .1, texture2D(uQuote, a.xz / ${LATO.toFixed(1)} + .5).r - a.y));
        }
        vO = o;
        gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
      }`,
      `uniform sampler2D uQuote; varying vec3 vP; varying float vO;
      ${COLATA_GLSL}
      const float E = ${(1 / K).toFixed(7)};
      float q(vec2 u){ return texture2D(uQuote, u).r; }
      // Bordo netto ma non seghettato, a qualsiasi distanza
      float taglio(float a, float v){ float f = max(fwidth(v), .006); return smoothstep(a - f, a + f, v); }
      void main(){
        vec2 u = vP.xz / ${LATO.toFixed(1)} + .5;
        vec4 dati = texture2D(uQuote, u);
        float h = dati.r, dist = length(vP - cameraPosition), r = length(vP.xz);
        vec3 n = normalize(vec3(q(u - vec2(E, 0.0)) - q(u + vec2(E, 0.0)), 2.0 * E * ${LATO.toFixed(1)}, q(u - vec2(0.0, E)) - q(u + vec2(0.0, E))));
        float g1 = rumore(vP.xz * 2.3 + 5.0), g2 = rumore(vP.xz * 7.0), g3 = rumore(vP.xz * 22.0);
        float bordo = (g1 - .5) * .34 + (g2 - .5) * .16;
        float a = h * .85 + bordo;

        // In basso: macchia mediterranea, erba secca, ginestre e qualche affioramento di lava
        float m1 = rumore(vP.xz * 1.5 + 13.0) * .6 + g2 * .4, m2 = rumore(vP.zx * 3.4 + 31.0) * .65 + g3 * .35;
        vec3 t = mix(vec3(.45, .50, .20), vec3(.74, .62, .28), taglio(.52, m1));
        t = mix(t, vec3(.33, .42, .19), taglio(.60, m2));
        t = mix(t, vec3(.86, .68, .20), taglio(.73, rumore(vP.xz * 5.0 + 77.0) * .7 + g3 * .3) * .8);
        t = mix(t, vec3(.27, .20, .22), taglio(.74, rumore(vP.xz * 1.9 + 51.0) * .75 + g2 * .25));
        // Prati, poi il sottobosco
        t = mix(t, vec3(.47, .52, .20), taglio(.40, a));
        t = mix(t, mix(vec3(.27, .33, .13), vec3(.62, .30, .10), smoothstep(.45, .7, g1)), smoothstep(.15, .6, dati.g));
        // Lava, ruggine e cenere
        vec3 lava = mix(vec3(.17, .11, .15), vec3(.24, .16, .19), g2);
        t = mix(t, lava, max(taglio(1.16, a), smoothstep(.3, .6, dati.b)));
        t = mix(t, vec3(.40, .17, .13), smoothstep(.56, .62, g1 * .6 + g2 * .4) * taglio(1.3, a) * .85);
        t = mix(t, vec3(.29, .20, .26), taglio(1.75, a));
        t = mix(t, vec3(.42, .31, .34), taglio(2.12, a));
        // Neve nei canaloni, dove il sole arriva meno
        float neve = taglio(.62, rumore(vec2(atan(vP.z, vP.x) * 8.0, r * 1.3)) * .8 + g2 * .2 + (h - 2.5) * .28) * smoothstep(1.72, 1.8, a);
        t = mix(t, vec3(.97, .93, .90), neve * smoothstep(.12, .3, r));
        // Fondo della Valle del Bove: colate nere una sull'altra
        float strati = rumore(vP.xz * vec2(2.2, 7.0) + g1 * 2.0);
        t = mix(t, mix(vec3(.12, .08, .11), vec3(.25, .18, .21), smoothstep(.42, .55, strati)), smoothstep(.35, .65, dati.b));
        // Bocche: orlo giallo di zolfo, dentro rosso bruno
        t = mix(t, vec3(.72, .52, .26), smoothstep(.12, .3, dati.a) * .75);
        t = mix(t, vec3(.34, .09, .07), smoothstep(.42, .6, dati.a));
        for (int i = 0; i < 1; i++) t *= .93 + .14 * g3;
        // Spiaggia nera e schiuma
        t = mix(vec3(.24, .18, .20), t, smoothstep(.06, .13, h));

        vec3 c = tempera(t, n, vO);
        // Filo di luce sulle creste in controluce
        vec3 v = normalize(vP - cameraPosition);
        c += uSoleCol * pow(1.0 - max(dot(-v, n), 0.0), 4.0) * pow(max(dot(v, uSole), 0.0), 2.0) * .5 * vO * (1.0 - uNotte);
        float schiuma = smoothstep(.022, .03, h + sin(uT * .7 + vP.z * 5.0) * .006) * (1.0 - smoothstep(.04, .05, h));
        c = mix(c, (uAmb + uSoleCol * .6) * vec3(1.0, .98, .95), schiuma * .4 * step(3.0, vP.x));

        c = aria(c, vP);
        if (uLava > .01){
          vec2 l = colata(vP.xz + (vec2(rumore(vP.zx * 9.0), rumore(vP.xz * 9.0)) - .5) * .07);
          float largo = mix(.055, .11, l.y) * (1.0 - smoothstep(.86, 1.0, l.y) * .7);
          float fronte = 1.0 - smoothstep(uLava * 1.1 - .12, uLava * 1.1, l.y);
          float viva = (1.0 - smoothstep(largo * .8, largo, l.x)) * smoothstep(.0, .02, 1.0 - l.y) * fronte;
          float cuore = 1.0 - smoothstep(largo * .3, largo * .55, l.x + (rumore(vP.xz * 16.0 - vec2(uT * .05, uT * .16)) - .5) * .05);
          float bocca = smoothstep(.5, .7, dati.a);
          c = mix(c, mix(vec3(.95, .17, .04), vec3(1.0, .66, .20), cuore), max(viva, bocca) * uLava);
          c += vec3(1.0, .22, .06) * (exp(-l.x * 7.0) * .30 * fronte + exp(-r * 2.2) * .4) * uLava * (.92 + .08 * sin(uT * 1.3));
          // Ondate chiare che scendono lungo la colata, e a ogni botto i fianchi si accendono
          c += vec3(1.0, .72, .25) * viva * pow(.5 + .5 * sin(l.y * 34.0 - uT * 5.0), 6.0) * .7 * uLava;
          c += vec3(1.0, .34, .08) * exp(-r * 1.15) * exp(-fract(uT / ${BOTTO.toFixed(1)}) * 5.0) * .38 * uLava;
        }
        ${FINE}
      }`.replace("for (int i = 0; i < 1; i++) t *=", "t *="),
    )
    this.s.add(new THREE.Mesh(g, m))
  }

  private creaMare() {
    const g = new THREE.RingGeometry(0.1, 70, 64, 1)
    g.rotateX(-Math.PI / 2)
    const m = this.mat(
      `varying vec3 vP; void main(){ vP = position + vec3(0.0, .015, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
      `varying vec3 vP; void main(){
        vec3 v = vP - cameraPosition; float d = length(v);
        vec3 o = cielo(normalize(vec3(v.x, .03, v.z)));
        // Schiuma che va e viene attorno ai faraglioni
        vec3 a = acqua(vP); float s = 0.0, r;
        ${[[0, 0, 0.27], [0.28, 0.51, 0.22], [-0.2, -0.45, 0.18], [0.5, -0.15, 0.14], [0.1, 1, 0.15]].map(([x, z, r], i) => `r = length(vP.xz - vec2(${(ACI[0] + x).toFixed(2)}, ${(ACI[1] + z).toFixed(2)})) + (rumore(vP.xz * 14.0) - .5) * .05; s = max(s, (1.0 - smoothstep(.012, .03, abs(r - ${r} - .02 - .09 * fract(uT * .3 + ${(i * 0.23).toFixed(2)})))) * (1.0 - fract(uT * .3 + ${(i * 0.23).toFixed(2)})));`).join("\n        ")}
        a = mix(a, uAmb * .6 + uSoleCol * .9, s * .7);
        vec3 c = mix(o, mix(a, o, 1.0 - exp(-pow(d * .04, 2.2))), smoothstep(3.0, 6.0, vP.x));
        ${FINE}
      }`,
    )
    this.s.add(new THREE.Mesh(g, m))
  }

  /** Una forma ripetuta, con colore e luce propri: alberi e cespugli. */
  private ripeti(g: THREE.BufferGeometry, posti: { m: THREE.Matrix4; c: THREE.Color }[], corpo: string, extra = "", prima = "") {
    const im = new THREE.InstancedMesh(g, this.mat(
      `attribute vec3 aTinta; varying vec3 vP, vC, vN; varying float vY;
      void main(){
        vec3 q = position; ${prima}
        vec4 w = instanceMatrix * vec4(q, 1.0); vP = w.xyz; vY = position.y; vC = aTinta;
        vN = normalize(mat3(instanceMatrix) * normal); ${extra}
        gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
      }`,
      `varying vec3 vP, vC, vN; varying float vY; void main(){ vec3 n = normalize(vN); vec3 c; ${corpo} c = aria(c, vP); ${FINE} }`,
    ), posti.length)
    const tinte = new Float32Array(posti.length * 3)
    posti.forEach((p, i) => {
      im.setMatrixAt(i, p.m)
      p.c.toArray(tinte, i * 3)
    })
    g.setAttribute("aTinta", new THREE.InstancedBufferAttribute(tinte, 3))
    im.frustumCulled = false
    this.s.add(im)
    return im
  }

  /** Fa girare i pezzi di una forma ripetuta su un'ovale attorno a un punto del mare, sempre con la prua avanti. */
  private naviga(im: THREE.InstancedMesh[], centro: number[], raggi: number[], passoT: number, fasi: number[], y: number, scala: number, prua = 0) {
    const o = new THREE.Object3D()
    this.mobili.push((t) => {
      fasi.forEach((fase, i) => {
        const a = fase + t * passoT, k = 1 + (caso(i, 91) - 0.5) * 0.3
        const dx = -Math.sin(a) * raggi[0], dz = Math.cos(a) * raggi[1]
        o.position.set(centro[0] + Math.cos(a) * raggi[0] * k, y, centro[1] + Math.sin(a) * raggi[1] * k)
        o.rotation.y = Math.atan2(-dz, dx) + prua
        o.scale.setScalar(scala)
        o.updateMatrix()
        for (const m of im) m.setMatrixAt(i, o.matrix)
      })
      for (const m of im) m.instanceMatrix.needsUpdate = true
    })
  }

  /** Unisce forme semplici in una sola, tenendo le normali. */
  private unisci(parti: THREE.BufferGeometry[]) {
    const pos: number[] = [], nor: number[] = []
    for (const p of parti) {
      const q = p.index ? p.toNonIndexed() : p
      pos.push(...(q.attributes.position.array as Float32Array))
      nor.push(...(q.attributes.normal.array as Float32Array))
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3))
    return g
  }

  private creaAlberi() {
    const chioma = (r: number, h: number, y: number) => new THREE.ConeGeometry(r, h, 8, 1, true).translate(0, y, 0)
    const pino = this.unisci([chioma(0.046, 0.085, 0.052), chioma(0.036, 0.075, 0.092), chioma(0.024, 0.06, 0.13)])
    const palla = (r: number, x: number, y: number, z: number) => new THREE.SphereGeometry(r, 8, 6).scale(1, 0.92, 1).translate(x, y, z)
    const quercia = this.unisci([palla(0.045, 0, 0.056, 0), palla(0.033, 0.03, 0.045, 0.014), palla(0.031, -0.026, 0.046, -0.016)])
    const verdi = ["#3f5a35", "#4d6a38", "#35503a", "#5b7340"].map(C)
    const autunno = ["#cf8a3a", "#bf6630", "#d9a94e", "#8f9145", "#6f8040"].map(C)
    const pini: { m: THREE.Matrix4; c: THREE.Color }[] = [], querce: typeof pini = []
    const o = new THREE.Object3D()
    const cammino = this.linea()
    for (let i = 0; pini.length + querce.length < (DEBOLE ? 1800 : 4200) && i < 40000; i++) {
      // Metà sparsi ovunque, metà sul versante che si guarda da vicino
      const x = i % 2 ? (caso(i, 11) - 0.5) * 9 : 0.7 + (caso(i, 11) - 0.5) * 5
      const z = i % 2 ? (caso(i, 12) - 0.5) * 9 : 2.0 + (caso(i, 12) - 0.5) * 3.6
      if (this.leggi(x, z, 1) < 0.35 + caso(i, 17) * 0.5) continue
      if (cammino.some((p) => Math.abs(p.x - x) < 0.09 && Math.abs(p.z - z) < 0.09)) continue
      const h = this.quota(x, z), k = 0.75 + caso(i, 13) * 0.65
      o.position.set(x, h - 0.006, z)
      o.scale.set(k, k * (0.9 + caso(i, 14) * 0.35), k)
      o.rotation.y = caso(i, 15) * 6
      o.updateMatrix()
      // I pini in alto e a macchie, le querce d'autunno in mezzo
      const macchia = rumore(x * 1.6 + 9, z * 1.6) + (h - 0.8) * 0.5
      const pinoSi = macchia > 0.5
      const c = pinoSi ? verdi[Math.floor(caso(i, 16) * 3.99)] : autunno[Math.floor(caso(i, 16) * 4.99)]
      ;(pinoSi ? pini : querce).push({ m: o.matrix.clone(), c })
    }
    const corpo = `n = normalize(n + vec3(0.0, .25, 0.0)); c = tempera(vC, n, 1.0) * mix(.55, 1.08, smoothstep(.0, .11, vY));`
    const vento = `vP.x += sin(uT * 1.1 + vP.x * 3.0 + vP.z * 2.0) * .004 * smoothstep(.03, .15, position.y);`
    this.ripeti(pino, pini, corpo, vento)
    this.ripeti(quercia, querce, corpo, vento)
  }

  /** Ulivi, lentischi e ginestre fra i boschi e il mare. */
  private creaMacchia() {
    const palla = (r: number, x: number, y: number, z: number) => new THREE.SphereGeometry(r, 7, 5).scale(1, 0.8, 1).translate(x, y, z)
    const g = this.unisci([palla(0.034, 0, 0.022, 0), palla(0.025, 0.028, 0.017, 0.01), palla(0.023, -0.024, 0.018, -0.012)])
    const tinte = ["#6f7f4a", "#7f8c5c", "#55683a", "#8d9a68", "#5f7040", "#d9b13c"].map(C)
    const posti: { m: THREE.Matrix4; c: THREE.Color }[] = []
    const o = new THREE.Object3D()
    for (let i = 0; posti.length < (DEBOLE ? 1100 : 2600) && i < 30000; i++) {
      const x = i % 2 ? 1 + caso(i, 31) * 5.4 : (caso(i, 31) - 0.5) * 15, z = i % 2 ? (caso(i, 32) - 0.42) * 8 : (caso(i, 32) - 0.5) * 15
      const h = this.quota(x, z)
      if (h < 0.1 || h > 1.1 || this.leggi(x, z, 1) > 0.3 || this.leggi(x, z, 2) > 0.3) continue
      // A macchie, con radure in mezzo
      if (rumore(x * 2.1 + 3, z * 2.1) + (caso(i, 36) - 0.5) * 0.3 < 0.46) continue
      o.position.set(x, h - 0.004, z)
      o.rotation.y = caso(i, 33) * 6
      const k = 0.6 + caso(i, 34) * 1.1
      o.scale.set(k, k * (0.8 + caso(i, 37) * 0.5), k)
      o.updateMatrix()
      posti.push({ m: o.matrix.clone(), c: tinte[Math.floor(Math.pow(caso(i, 35), 1.15) * 5.99)] })
    }
    this.ripeti(g, posti, `n = normalize(n + vec3(0.0, .25, 0.0)); c = tempera(vC, n, 1.0) * mix(.6, 1.06, smoothstep(.0, .045, vY));`)
  }

  /** I faraglioni di Aci Trezza, e due vele. */
  private creaFaraglioni() {
    const posti: { m: THREE.Matrix4; c: THREE.Color }[] = []
    const g = new THREE.CylinderGeometry(0.1, 0.24, 1, 40, 24).translate(0, 0.5, 0)
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i))
      // Colonne di basalto, con la cima arrotondata
      const k = (0.86 + 0.14 * Math.abs(Math.cos(a * 5.0)) + (rumore(Math.cos(a) * 2 + 4, Math.sin(a) * 2 + y * 4) - 0.5) * 0.55) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, y - 0.55) / 0.46, 2)))
      p.setX(i, p.getX(i) * k + y * 0.05)
      p.setZ(i, p.getZ(i) * k)
    }
    g.computeVertexNormals()
    const o = new THREE.Object3D()
    for (const [x, z, h, l] of [[0, 0, 0.72, 1.05], [0.28, 0.51, 0.46, 0.85], [-0.2, -0.45, 0.3, 0.7], [0.5, -0.15, 0.2, 0.55], [0.1, 1, 0.16, 0.6], [-0.35, 0.25, 0.13, 0.5]]) {
      o.position.set(ACI[0] + x, -0.02, ACI[1] + z)
      o.scale.set(l, h, l)
      o.rotation.y = x * 7
      o.updateMatrix()
      posti.push({ m: o.matrix.clone(), c: C("#70555a") })
    }
    this.ripeti(g, posti, `vec3 t = mix(vC, vec3(.40, .46, .18), smoothstep(.55, .8, n.y) * smoothstep(.12, .2, vP.y)); c = tempera(mix(t * .55, t, smoothstep(.02, .06, vP.y)), n, 1.0);`)

    const vela = new THREE.Shape([new THREE.Vector2(0.012, 0.03), new THREE.Vector2(0.012, 0.3), new THREE.Vector2(0.14, 0.03)])
    const fiocco = new THREE.Shape([new THREE.Vector2(-0.006, 0.03), new THREE.Vector2(-0.006, 0.25), new THREE.Vector2(-0.09, 0.03)])
    const scafo = new THREE.SphereGeometry(0.11, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.24, 0.3).translate(0.01, 0.026, 0)
    const barca = this.unisci([new THREE.ShapeGeometry(vela), new THREE.ShapeGeometry(vela).rotateY(Math.PI).scale(-1, 1, 1), new THREE.ShapeGeometry(fiocco), new THREE.ShapeGeometry(fiocco).rotateY(Math.PI).scale(-1, 1, 1), scafo])
    const vele = [[0.9, -1.25, 0.9], [1.4, 2.05, 0.6], [0.7, -3.75, 0.3]].map(([x, z, a]) => {
      o.position.set(ACI[0] + x, 0.012, ACI[1] + z)
      o.scale.setScalar(1)
      o.rotation.y = Math.PI / 2 + a
      o.updateMatrix()
      return { m: o.matrix.clone(), c: C("#fbf3ea") }
    })
    const barche = this.ripeti(barca, vele, `c = mix(vec3(.62, .22, .12), vC, step(.029, vY)) * (uAmb * .9 + uSoleCol * .75);`, `vP.y += sin(uT * 1.2 + vP.z) * .008;`)
    this.naviga([barche], [ACI[0] + 1.7, ACI[1] - 0.9], [0.75, 2.7], 0.05, [2.6, 5.6, 0.7], 0.012, 1, Math.PI)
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
        c.y += uLava * (sqrt(v) * 1.1 + v * .5);
        float r = .09 + v * (.8 + uLava * .35);
        vU = position.xy; vK = aK; vP = c;
        vA = smoothstep(0.0, .06, v) * pow(1.0 - v, 1.6);
        vec4 e = viewMatrix * vec4(c, 1.0); e.xy += position.xy * r * vec2(1.25, .8);
        gl_Position = projectionMatrix * e;
      }`,
      `varying vec2 vU; varying float vA; varying vec3 vK, vP;
      void main(){
        float d = length(vU);
        float f = rumore(vU * 2.0 + vK.yz * 40.0 + uT * .05) * .6 + rumore(vU * 4.6 + vK.zy * 30.0) * .4;
        float a = smoothstep(1.0, .1, d + (f - .5) * .9) * vA * .62;
        vec3 v = normalize(vP - cameraPosition);
        vec3 c = mix(uAmb * 1.25 + uSoleCol * (.38 + .5 * pow(max(dot(v, uSole), 0.0), 3.0)) + vU.y * uSoleCol * .12, cielo(v), .3);
        c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, .7) * 1.08;
        c += vec3(1.0, .24, .06) * uLava * exp(-length(vP - vec3(${CIMA.map((x) => x.toFixed(2)).join(", ")})) * 2.6) * .9;
        c = c / (c * .2 + .84);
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

  /**
   * L'eruzione di fine giornata. Tutto si muove nella scheda grafica (il processore non fa nulla) ed esiste solo di notte:
   * una fontana di lava a botti, le bombe con la scia che ricadono sui fianchi, la nube di cenere illuminata da sotto,
   * i fulmini dentro la nube, l'onda d'urto e l'alone sul cielo. Il ritmo dei botti è BOTTO, lo stesso che scuote la camera.
   */
  private creaEruzione() {
    const [x, z] = CRATERI[3], y = this.quota(x, z)
    const bocca = `vec3(${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)})`
    const botta = `exp(-fract(uT / ${BOTTO.toFixed(1)}) * 5.0)`
    const punti = (n: number, seme: number) => {
      const g = new THREE.BufferGeometry()
      g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3))
      g.setAttribute("aK", new THREE.Float32BufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => caso(i, seme)), 4))
      return g
    }
    const luce = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }
    const tondo = `
      varying float vE, vA;
      void main(){
        float d = length(gl_PointCoord - .5) * 2.0;
        vec3 c = mix(vec3(1.0, .80, .36), vec3(1.0, .17, .03), smoothstep(.0, .55, vE)) + vec3(.5) * (1.0 - smoothstep(.0, .35, d)) * (1.0 - vE);
        gl_FragColor = vec4(c, (1.0 - smoothstep(.35, 1.0, d)) * vA);
        #include <colorspace_fragment>
      }`
    const fontana = this.mat(
      `attribute vec4 aK; uniform vec2 uSchermo; varying float vE, vA;
      void main(){
        float giro = uT * (.55 + aK.y * .2) + aK.x, v = fract(giro), t = v * 2.3;
        float forza = (.5 + .5 * rumore(vec2(floor(giro) * 3.7 + aK.x * 2.0, uT * .5))) * (.55 + aK.z * .65) * (1.0 + .45 * ${botta}) * smoothstep(.15, 1.0, uLava);
        float a = aK.w * 6.283, largo = (.04 + aK.y * aK.y * .62) * forza;
        vec3 p = ${bocca} + vec3(cos(a) * largo * t, 2.6 * forza * t - 1.1 * t * t, sin(a) * largo * t);
        vE = v; vA = smoothstep(.1, .4, uLava) * (1.0 - smoothstep(.7, 1.0, v)) * .68;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        gl_PointSize = uSchermo.y * mix(.038, .018, v) * (.55 + aK.z * .9) * 2.4 / gl_Position.w;
      }`,
      tondo, luce,
    )
    // Le bombe: 44 massi, ognuno seguito dalla sua scia (gli stessi semi, un attimo dopo)
    const n = DEBOLE ? 26 : 44, code = 9
    const semi = new Float32Array(n * code * 4), ritardo = new Float32Array(n * code)
    for (let i = 0; i < n * code; i++) {
      for (let k = 0; k < 4; k++) semi[i * 4 + k] = caso(Math.floor(i / code) * 4 + k, 77)
      ritardo[i] = (i % code) / code
    }
    const sassi = new THREE.BufferGeometry()
    sassi.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * code * 3), 3))
    sassi.setAttribute("aK", new THREE.BufferAttribute(semi, 4))
    sassi.setAttribute("aCoda", new THREE.BufferAttribute(ritardo, 1))
    const bombe = this.mat(
      `attribute vec4 aK; attribute float aCoda; uniform vec2 uSchermo; varying float vE, vA;
      void main(){
        float v = fract(uT * (.24 + aK.y * .12) + aK.x - aCoda * .045), t = v * 2.6;
        float a = aK.w * 6.283, largo = (.45 + aK.z * .75) * smoothstep(.3, 1.0, uLava);
        vec3 p = ${bocca} + vec3(cos(a) * largo * t, (1.5 + aK.y * 1.2) * t - 1.0 * t * t, sin(a) * largo * t);
        vE = aCoda * .8 + v * .2; vA = smoothstep(.3, .7, uLava) * (1.0 - smoothstep(.82, 1.0, v)) * (1.0 - aCoda * .85) * step(aCoda * .045, v + .02);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        gl_PointSize = uSchermo.y * .042 * (1.0 - aCoda * .65) * (.7 + aK.z * .6) * 2.4 / gl_Position.w;
      }`,
      tondo, luce,
    )
    // La nube di cenere: sale, si allarga a fungo, rossa sotto, e si accende a ogni fulmine
    const nube = DEBOLE ? 20 : 34
    const g = new THREE.InstancedBufferGeometry()
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3))
    g.setIndex([0, 1, 2, 0, 2, 3])
    g.setAttribute("aK", new THREE.InstancedBufferAttribute(Float32Array.from({ length: nube * 3 }, (_, i) => (i % 3 ? caso(i, 91) : i / 3 / nube)), 3))
    g.instanceCount = nube
    const lampo = `(step(fract(uT * .83), .09) * step(.35, fract(uT * 23.0)) + step(fract(uT * .47 + .5), .06))`
    const cenere = this.mat(
      `attribute vec3 aK; varying vec2 vU; varying float vA, vV; varying vec2 vK;
      void main(){
        float v = fract(aK.x + uT * .07), fungo = smoothstep(.55, 1.0, v);
        float a = aK.y * 6.283 + uT * .12;
        vec3 c = ${bocca} + vec3(cos(a), 0.0, sin(a)) * (.08 + fungo * (.3 + aK.z * .9)) + vec3(v * .6, .3 + pow(v, .7) * 1.75, 0.0);
        vU = position.xy; vK = aK.yz; vV = v;
        vA = smoothstep(.0, .12, v) * (1.0 - smoothstep(.75, 1.0, v)) * smoothstep(.35, .9, uLava);
        vec4 e = viewMatrix * vec4(c, 1.0); e.xy += position.xy * (.2 + v * .7 + fungo * .3);
        gl_Position = projectionMatrix * e;
      }`,
      `varying vec2 vU; varying float vA, vV; varying vec2 vK;
      void main(){
        float f = rumore(vU * 2.2 + vK * 40.0 - vec2(0.0, uT * .25)) * .65 + rumore(vU * 5.0 + vK.yx * 30.0) * .35;
        float a = smoothstep(1.0, .15, length(vU) + (f - .5) * 1.1) * vA * .9;
        vec3 c = mix(vec3(.10, .06, .12), vec3(.26, .17, .25), f);
        c += vec3(1.0, .30, .07) * (1.0 - smoothstep(.0, .55, vV)) * (1.0 - vU.y * .7) * .62;
        c += vec3(.62, .58, .95) * ${lampo} * smoothstep(.4, .9, f) * smoothstep(.3, .8, vV);
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
      { transparent: true, depthWrite: false },
    )
    // I fulmini: tre zig zag dalla nube al cratere, nuovi a ogni lampo
    const PEZZI = 11, fili: number[] = [], indici: number[] = []
    for (let b = 0; b < 3; b++)
      for (let i = 0; i <= PEZZI; i++) {
        fili.push(b, i / PEZZI, -1, b, i / PEZZI, 1)
        const k = b * (PEZZI + 1) * 2 + i * 2
        if (i < PEZZI) indici.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
      }
    const zig = new THREE.BufferGeometry()
    zig.setAttribute("position", new THREE.Float32BufferAttribute(fili, 3))
    zig.setIndex(indici)
    const fulmini = this.mat(
      `varying float vA, vL;
      void main(){
        float b = position.x, k = position.y, ritmo = uT * .83 + b * .31, quale = floor(ritmo);
        float acceso = step(fract(ritmo), .11) * step(.3, fract(uT * 19.0 + b));
        float a = rumore(vec2(quale * 7.3 + b * 3.1, 2.0)) * 6.283, raggio = .45 + .6 * rumore(vec2(quale * 1.7, b * 9.0));
        vec3 da = ${bocca} + vec3(cos(a) * raggio + .35, 2.0, sin(a) * raggio), fino = ${bocca} + vec3(cos(a) * .2, .35 + b * .5, sin(a) * .2);
        float storto = (rumore(vec2(k * 9.0 + quale * 13.0, b * 5.0)) - .5) * 1.1 * sin(k * 3.14159);
        vec4 e = viewMatrix * vec4(mix(da, fino, k), 1.0);
        e.x += storto + position.z * .028;
        vA = acceso * smoothstep(.5, 1.0, uLava); vL = position.z;
        gl_Position = projectionMatrix * e;
      }`,
      `varying float vA, vL;
      void main(){
        gl_FragColor = vec4(mix(vec3(.55, .45, 1.0), vec3(1.0), 1.0 - abs(vL)), (1.0 - abs(vL) * .7) * vA);
        #include <colorspace_fragment>
      }`,
      { ...luce, side: THREE.DoubleSide },
    )
    // Un solo quadrato davanti al cratere: l'alone che pulsa e l'onda d'urto che si allarga a ogni botto
    const alone = this.mat(
      `varying vec2 vU; void main(){ vU = position.xy; vec4 e = viewMatrix * vec4(${bocca} + vec3(0.0, .5, 0.0), 1.0); e.xy += position.xy * 3.8; gl_Position = projectionMatrix * e; }`,
      `varying vec2 vU; void main(){
        float d = length(vU), f = fract(uT / ${BOTTO.toFixed(1)}), b = ${botta};
        float onda = exp(-pow((d - .06 - f * .9) * 28.0, 2.0)) * pow(1.0 - f, 2.0);
        vec3 c = vec3(1.0, .30, .08) * exp(-d * 4.0) * (.65 + .65 * b) + vec3(1.0, .86, .6) * exp(-d * 17.0) * (.1 + .35 * b) + vec3(1.0, .68, .45) * onda * .55;
        c += vec3(.35, .3, .6) * exp(-d * 2.2) * ${lampo} * .5;
        gl_FragColor = vec4(c * pow(max(1.0 - d, 0.0), 1.3) * uLava, 1.0);
        #include <colorspace_fragment>
      }`,
      { ...luce, depthTest: false },
    )
    const quadro = new THREE.PlaneGeometry(2, 2)
    const pezzi = [
      [new THREE.Mesh(quadro, alone), 3], [new THREE.Mesh(g, cenere), 4], [new THREE.Mesh(zig, fulmini), 5],
      [new THREE.Points(punti(DEBOLE ? 550 : 1000, 71), fontana), 6], [new THREE.Points(sassi, bombe), 7],
    ] as const
    for (const [o, ordine] of pezzi) {
      o.frustumCulled = false
      o.renderOrder = ordine
      this.s.add(o)
      this.eruzione.push(o)
    }
  }

  private linea() {
    const a = (VERSANTE * Math.PI) / 180
    const curva = new THREE.CatmullRomCurve3(CAMMINO.map(([d, l]) => new THREE.Vector3(CIMA[0] + Math.cos(a) * d - Math.sin(a) * l, 0, CIMA[2] + Math.sin(a) * d + Math.cos(a) * l)))
    const vie = curva.getSpacedPoints(PUNTI)
    this.tappe = SOSTE.map((k) => {
      const lontano = vie.map((p) => p.distanceTo(curva.points[k]))
      return lontano.indexOf(Math.min(...lontano)) / PUNTI
    })
    return vie
  }

  /** Una linea d'oro posata sul rilievo, larga sempre uguale sullo schermo. */
  private creaSentiero() {
    this.vie = this.linea()
    const y = this.vie.map((p) => this.quota(p.x, p.z))
    this.vie.forEach((p, i) => {
      // Altezza media dei passi vicini: la linea scorre senza scalini
      const v = y.slice(Math.max(0, i - 4), i + 5)
      p.y = Math.max(y[i], v.reduce((a, b) => a + b) / v.length) + 0.035
    })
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
      `varying vec2 vL; uniform float uVia;
      void main(){
        float d = abs(vL.x) * 9.0;
        float testa = exp(-(uVia - vL.y) * 26.0) * step(uVia, .999);
        float a = (1.0 - smoothstep(1.4, 2.6, d)) + exp(-d * .42) * (.38 + testa * .5);
        vec3 c = mix(vec3(.93, .60, .20), vec3(1.0, .93, .78), testa);
        gl_FragColor = vec4(c, min(a, 1.0) * step(vL.y, uVia));
        #include <colorspace_fragment>
      }`,
      { transparent: true, depthWrite: false, side: THREE.DoubleSide },
    )
    const f = new THREE.Mesh(g, m)
    f.frustumCulled = false
    f.renderOrder = 1
    this.s.add(f)
  }

  /** Dove cade sullo schermo un punto del sentiero, in px. */
  punto(k: number) {
    const v = this.vie[Math.round(k * PUNTI)].clone()
    v.project(this.cam)
    return [(v.x * 0.5 + 0.5) * this.largo, (0.5 - v.y * 0.5) * this.alto]
  }

  /** Le tavole da SUP fra i faraglioni, con chi pagaia. */
  private creaSup() {
    const tavola = new THREE.SphereGeometry(0.16, 20, 8).scale(1, 0.07, 0.24).translate(0, 0.012, 0)
    const gamba = (z: number) => new THREE.CapsuleGeometry(0.011, 0.045, 3, 8).translate(0, 0.055, z)
    const busto = new THREE.CapsuleGeometry(0.021, 0.04, 4, 10).rotateZ(-0.12).translate(0.003, 0.125, 0)
    const testa = new THREE.SphereGeometry(0.0185, 12, 10).translate(0.012, 0.188, 0)
    const pagaia = this.unisci([new THREE.CylinderGeometry(0.0035, 0.0035, 0.2, 6), new THREE.SphereGeometry(0.02, 8, 6).scale(0.35, 1.2, 0.8).translate(0, -0.105, 0)]).rotateZ(-0.3).rotateX(0.16).translate(0.055, 0.095, 0.045)
    const braccio = (z: number, y: number) => new THREE.CapsuleGeometry(0.007, 0.05, 3, 6).rotateZ(1.15).translate(0.034, y, z)
    const g = this.unisci([tavola, gamba(0.014), gamba(-0.014), busto, testa, pagaia, braccio(0.018, 0.14), braccio(-0.012, 0.158)])
    const o = new THREE.Object3D()
    const posti = [[0.95, -0.07, 0.5, "#e9c46a"], [1.12, 0.27, 0.8, "#e9c46a"], [1.25, 0.75, 0.4, "#f2673a"], [0.8, 0.97, 0.7, "#fbf3ea"]].map(([x, z, a, c]) => {
      o.position.set(ACI[0] + (x as number), 0.014, ACI[1] + (z as number))
      o.scale.setScalar(0.95)
      o.rotation.y = 1.9 + (a as number)
      o.updateMatrix()
      return { m: o.matrix.clone(), c: C(c as string) }
    })
    // Chi pagaia gira il busto a ogni colpo; dietro la tavola resta la scia
    const sup = this.ripeti(g, posti, `vec3 t = vY < .024 ? vec3(.96, .86, .66) : vY < .092 ? vec3(.23, .12, .18) : vY < .166 ? vC : vec3(.42, .24, .15);
      c = tempera(t, n, 1.0) + t * uSoleCol * .12;`, `vP.y += sin(uT * 1.4 + float(gl_InstanceID) * 2.0) * .006;`,
      `if (q.y > .024 || abs(q.z) > .04) { float a = sin(uT * 2.6 + float(gl_InstanceID) * 1.7) * .55 * smoothstep(.0, .12, q.y); q.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.xz; q.x += abs(sin(uT * 2.6 + float(gl_InstanceID) * 1.7)) * q.y * .14; }`)
    const scia = new THREE.PlaneGeometry(0.8, 0.22, 1, 1).rotateX(-Math.PI / 2).translate(-0.5, 0.006, 0)
    const scie = new THREE.InstancedMesh(scia, this.mat(
      `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }`,
      `varying vec2 vU; void main(){
        // Una V che si allarga e si spegne
        float k = 1.0 - vU.x, d = abs(abs(vU.y - .5) - k * .42);
        float a = (1.0 - smoothstep(.03, .09, d)) * (1.0 - k) * smoothstep(.2, .5, rumore(vec2(vU.x * 9.0 + uT * 1.6, vU.y * 4.0)));
        gl_FragColor = vec4(min(uAmb * .6 + uSoleCol * .9, vec3(1.0)), a * .75);
        #include <colorspace_fragment>
      }`,
      { transparent: true, depthWrite: false },
    ), posti.length)
    scie.frustumCulled = false
    this.s.add(scie)
    this.naviga([sup, scie], [ACI[0] + 1.0, ACI[1] + 0.35], [0.3, 1.05], 0.16, [0.2, 1.7, 3.3, 4.9], 0.014, 0.95)
  }

  /** Gabbiani in cerchio sopra i faraglioni. */
  private creaGabbiani() {
    const posti = Array.from({ length: 9 }, () => ({ m: new THREE.Matrix4(), c: C("#ffffff") }))
    const g = this.ripeti(gabbiano(), posti, `c = vec3(.98, .96, .94) * (uAmb * .8 + uSoleCol * .7);`, "", `q.y += sin(uT * 6.0 + float(gl_InstanceID) * 2.3) * abs(q.z) * .5;`)
    ;(g.material as THREE.ShaderMaterial).side = THREE.DoubleSide
    const o = new THREE.Object3D()
    this.mobili.push((t) => {
      for (let i = 0; i < 9; i++) {
        const a = caso(i, 81) * 6.28 + t * (0.32 + caso(i, 82) * 0.18), r = 0.45 + caso(i, 83) * 0.75
        o.position.set(ACI[0] + 0.35 + Math.cos(a) * r, 0.75 + caso(i, 84) * 0.55 + Math.sin(a * 2) * 0.06, ACI[1] + 0.2 + Math.sin(a) * r * 1.2)
        o.rotation.set(0.3, Math.atan2(-Math.cos(a), -Math.sin(a)), 0)
        o.scale.setScalar(0.075 + caso(i, 85) * 0.03)
        o.updateMatrix()
        g.setMatrixAt(i, o.matrix)
      }
      g.instanceMatrix.needsUpdate = true
    })
  }

  /** Tre delfini che saltano al largo, uno dopo l'altro. */
  private creaDelfini() {
    const corpo = new THREE.SphereGeometry(1, 14, 10).scale(0.15, 0.036, 0.034)
    const pinna = new THREE.ConeGeometry(0.018, 0.05, 5).rotateZ(0.5).translate(-0.02, 0.05, 0)
    const coda = new THREE.SphereGeometry(1, 8, 6).scale(0.03, 0.007, 0.055).translate(-0.16, 0, 0)
    const muso = new THREE.SphereGeometry(1, 8, 6).scale(0.045, 0.014, 0.014).translate(0.15, -0.006, 0)
    const posti = [0, 1, 2].map(() => ({ m: new THREE.Matrix4(), c: C("#5f7f93") }))
    const d = this.ripeti(this.unisci([corpo, pinna, coda, muso]), posti, `c = tempera(mix(vec3(.82, .86, .86), vC, smoothstep(-.012, .008, vY)), n, 1.0) + uSoleCol * .06;`, "", `q.y -= q.x * q.x * 1.6;`)
    const o = new THREE.Object3D()
    this.mobili.push((t) => {
      for (let i = 0; i < 3; i++) {
        // Un salto ogni quattro secondi e mezzo, poi sott'acqua
        const v = ((t + 40 - i * 0.45) % 4.5) / 1.5, s = Math.min(1, v)
        o.position.set(ACI[0] + 1.55 + i * 0.13, v > 1 ? -1 : Math.sin(s * Math.PI) * 0.34 - 0.06, ACI[1] + 0.95 - s * 0.95 + i * 0.12)
        o.rotation.set(0, Math.PI / 2, (0.5 - s) * 2.1)
        o.scale.setScalar(0.85)
        o.updateMatrix()
        d.setMatrixAt(i, o.matrix)
      }
      d.instanceMatrix.needsUpdate = true
    })
  }

  /** Vero se la montagna copre quel punto del sentiero. */
  coperto(k: number) {
    const p = this.vie[Math.round(k * PUNTI)], c = this.cam.position
    for (let i = 1; i < 40; i++) {
      const f = (i / 40) ** 1.5
      if (this.quota(p.x + (c.x - p.x) * f, p.z + (c.z - p.z) * f) > p.y + 0.06 + (c.y - p.y) * f) return true
    }
    return false
  }

  misura(w: number, h: number) {
    this.largo = w
    this.alto = h
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, DEBOLE ? 1.25 : w < 700 ? 2 : 1.5) * this.qualita)
    this.r.setSize(w, h, false)
    this.u.uSchermo.value.set(w, h)
    this.cam.aspect = w / h
  }

  /**
   * cap = inquadratura con decimali (0.5 = a metà fra alba e Aci Trezza), t = ora solare 0..1, tempo = secondi.
   * via = quanto sentiero è già disegnato, 0..1.
   */
  disegna(cap: number, t: number, tempo: number, via: number) {
    const u = this.u
    let i = 0
    while (i < LUCI.length - 2 && LUCI[i + 1].t < t) i++
    const a = LUCI[i], b = LUCI[i + 1]
    const k = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)))
    u.uAlto.value.lerpColors(a.alto, b.alto, k)
    u.uBasso.value.lerpColors(a.basso, b.basso, k)
    u.uSoleCol.value.lerpColors(a.sole, b.sole, k)
    u.uAmb.value.lerpColors(a.amb, b.amb, k)
    u.uMare.value.setRGB(0.02, 0.2, 0.27).multiplyScalar(0.25 + u.uAmb.value.b * 0.9 + u.uSoleCol.value.g * 0.75)
    u.uFoschia.value = a.foschia + (b.foschia - a.foschia) * k
    // Il sole d'estate: sorge dal mare verso nord-est, a mezzogiorno è a sud, tramonta dietro il fianco dell'Etna.
    const ang = ((-62 + 273 * t) * Math.PI) / 180, su = Math.sin(t * Math.PI)
    // Prima dell'alba e dopo il tramonto il sole è sotto l'orizzonte
    const altezza = Math.sign(su) * Math.pow(Math.abs(su), 1.25) * 1.05
    u.uSole.value.set(Math.cos(ang), altezza, Math.sin(ang)).normalize()
    u.uNotte.value = Math.max(passo(1.02, 1.15, t), passo(-0.045, -0.13, t))
    u.uT.value = tempo
    for (const m of this.mobili) m(tempo)
    u.uLava.value = passo(2.45, 2.98, cap)
    u.uVia.value = via
    for (const o of this.eruzione) o.visible = u.uLava.value > 0.01

    const j = Math.min(VISTE.length - 2, Math.max(0, Math.floor(cap)))
    const f = passo(0, 1, cap - j)
    const alto = this.alto > this.largo
    const fra = (p: Vista, q: Vista, k: number): Vista => {
      const m = (x: number, y: number) => x + (y - x) * k
      return { ang: m(p.ang, q.ang), r: m(p.r, q.r), y: m(p.y, q.y), mira: [0, 1, 2].map((i) => m(p.mira[i], q.mira[i])) as Vista["mira"] }
    }
    const v = fra(alto && !j ? ALBA_STRETTA : VISTE[j], VISTE[j + 1], f)
    const g = ((v.ang + this.giro + Math.sin(tempo * 0.3) * 2) * Math.PI) / 180
    const r = v.r * (alto ? 1.1 : 1.17)
    const x = Math.cos(g) * r, z = Math.sin(g) * r
    this.cam.position.set(x, Math.max(v.y, this.quota(x, z) + 0.35), z)
    // Sugli schermi larghi la vista d'insieme sta più indietro, per tenere dentro i faraglioni
    // Il botto dell'eruzione si sente: la camera trema un istante
    const scossa = u.uLava.value * Math.exp(-((tempo / BOTTO) % 1) * 7)
    this.cam.position.x += Math.sin(tempo * 61) * 0.035 * scossa
    this.cam.position.y += Math.sin(tempo * 47) * 0.045 * scossa
    this.cam.lookAt(v.mira[0], v.mira[1] - (alto ? 0 : 0.14), v.mira[2])
    this.cam.fov = alto ? 46 : 34
    // La scena sta un po' più in alto (o a destra), per lasciare posto al riquadro.
    this.cam.setViewOffset(this.largo, this.alto, alto ? 0 : -this.largo * 0.07, alto ? this.alto * 0.13 : 0, this.largo, this.alto)
    this.cam.updateProjectionMatrix()
    this.r.render(this.s, this.cam)
  }

  chiudi() {
    this.r.dispose()
  }
}
