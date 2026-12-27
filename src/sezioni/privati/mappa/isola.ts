// La Sicilia illustrata, nello stesso stile di etna.ts: altezze vere (Terrain Tiles, dati SRTM/GMTED2010/ETOPO1), esagerate in verticale.
// sicilia.webp: rosso = radice dell'altezza (0..3400 m), verde = distanza dalla riva (0.5 = riva, sopra = mare).
// Usata da Mappa.tsx, che la scarica solo quando la sezione sta per comparire.
import * as THREE from "three"
import mappa from "./sicilia.webp?inline"
import { DEBOLE } from "@/servizi/leggero"
import { caso, gabbiano, passo, rumore, RUMORE } from "@/sezioni/privati/scena3d/stile"

const LON = [12.2, 15.8]
const LAT = [36.5, 38.5]
const LARGO = 10
const PROFONDO = (LARGO * (LAT[1] - LAT[0])) / ((LON[1] - LON[0]) * Math.cos((37.5 * Math.PI) / 180))
/** Altezza di 3400 metri nella scena, in unità. */
const ALTO = 0.62
/** L'Etna, a coordinate della scena. È alzata oltre il vero, perché si veda da lontano e venga voglia di toccarla. */
const ETNA = { x: ((14.995 - LON[0]) / (LON[1] - LON[0]) - 0.5) * LARGO, z: ((LAT[1] - 37.751) / (LAT[1] - LAT[0]) - 0.5) * PROFONDO }
/** Il cono in più, solo sulla terra (riva = distanza dalla riva, 0.5 sul mare), con la cima tronca e la bocca. Uguale a "alto" in TERRENO. */
const cono = (x: number, z: number, riva: number) => {
  const d = Math.hypot(x - ETNA.x, z - ETNA.z)
  return (1.28 * Math.pow(Math.max(0, 1 - Math.max(d, 0.085) / 1.05), 1.45) - 0.1 * Math.exp(-((d / 0.05) ** 2))) * passo(0.5, 0.4, riva)
}

/** Le nuvole: x di partenza, z, grandezza. Vanno da ovest a est e ricominciano. */
const NUVOLE = [[-4.6, -1.5, 1.05], [-1.4, 0.7, 0.8], [1.1, -2.3, 1.15], [3.0, 2.3, 0.85], [-3.2, 2.7, 1.1], [5.2, -1.1, 0.8]]
const VIAGGIO = "mod(centro + 6.5 + uT * .16, 13.0) - 6.5"

/** Luce di metà mattina, con gli stessi colori della scena dell'Etna. */
const LUCE = /* glsl */ `
  const vec3 SOLE = vec3(-.62, .58, .53);
  vec3 tempera(vec3 t, vec3 n){
    float l = dot(n, normalize(SOLE)), r = smoothstep(.0, .16, l) * .42 + smoothstep(.34, .66, l) * .58;
    return t * (vec3(.219, .319, .479) * (.72 + .4 * n.y) + vec3(.913, .73, .47) * r * 1.12);
  }`
const FINE = /* glsl */ `
  c = c / (c * .2 + .84);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>`
const TERRENO = /* glsl */ `
  uniform sampler2D uMappa;
  float alto(vec2 p){
    vec2 u = p / vec2(${LARGO.toFixed(3)}, ${PROFONDO.toFixed(3)}) + .5, e = p - vec2(${ETNA.x.toFixed(3)}, ${ETNA.z.toFixed(3)});
    vec2 m = texture2D(uMappa, u).rg; float d = length(e);
    float pieghe = 1.0 + (abs(rumore(e / (d + .01) * 5.0 + 9.0) * 2.0 - 1.0) - .5) * .3 * smoothstep(.1, .3, d);
    return m.r * ${ALTO.toFixed(3)} * (1.0 - .6 * smoothstep(.8, .1, d)) + (1.28 * pow(max(0.0, 1.0 - max(d, .085) / 1.05), 1.45) * pieghe - .1 * exp(-d * d / .0025)) * smoothstep(.5, .4, m.g);
  }`
const VERTICI = /* glsl */ `
  ${RUMORE} ${TERRENO} varying vec3 vP;
  void main(){ vP = position; if (abs(vP.x) < ${(LARGO / 2 + 0.01).toFixed(2)} && abs(vP.z) < ${(PROFONDO / 2 + 0.01).toFixed(2)}) vP.y += alto(vP.xz); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`
const SUOLO = /* glsl */ `
  uniform float uT; varying vec3 vP;
  ${RUMORE} ${LUCE} ${TERRENO}
  float taglio(float a, float v){ float f = max(fwidth(v), .006); return smoothstep(a - f, a + f, v); }
  void main(){
    vec2 fuori = vP.xz / vec2(${LARGO.toFixed(3)}, ${PROFONDO.toFixed(3)}) + .5, u = clamp(fuori, 0.0, 1.0), m = texture2D(uMappa, u).rg;
    float d = (m.g - .5) * 2.0 + length(fuori - u) * 5.0, E = max(.014, fwidth(vP.x) * 1.2);
    float re = length(vP.xz - vec2(${ETNA.x.toFixed(3)}, ${ETNA.z.toFixed(3)})), etna = 1.0 - smoothstep(.62, .95, re);
    float a = mix(m.r * 3400.0, alto(vP.xz) * 2250.0, etna);
    vec3 n = normalize(vec3(alto(vP.xz - vec2(E, 0.0)) - alto(vP.xz + vec2(E, 0.0)), E * 1.15, alto(vP.xz - vec2(0.0, E)) - alto(vP.xz + vec2(0.0, E))));
    float g1 = rumore(vP.xz * 3.1 + 5.0), g2 = rumore(vP.xz * 11.0), g3 = rumore(vP.xz * 34.0), b = a + (g1 - .5) * 420.0 + (g2 - .5) * 200.0;

    // Pianure di erba secca, macchia e ginestre; colline verdi; boschi sui monti
    vec3 t = mix(vec3(.45, .50, .20), vec3(.74, .62, .28), taglio(.5, rumore(vP.xz * 2.2 + 13.0) * .6 + g2 * .4));
    t = mix(t, vec3(.33, .42, .19), taglio(.6, rumore(vP.zx * 5.0 + 31.0) * .65 + g3 * .35));
    t = mix(t, vec3(.47, .52, .20), taglio(430.0, b));
    t = mix(t, mix(vec3(.27, .33, .13), vec3(.58, .32, .12), smoothstep(.45, .7, g1)), taglio(760.0, b) * .85);
    // Sull'Etna: lava, ruggine, cenere, neve
    t = mix(t, vec3(.23, .15, .18), taglio(1420.0, b) * etna);
    t = mix(t, vec3(.42, .19, .14), taglio(.56, g2 * .6 + g1 * .4) * taglio(1500.0, b) * etna * .8);
    t = mix(t, vec3(.36, .26, .31), taglio(2150.0, b) * etna);
    vec2 e = vP.xz - vec2(${ETNA.x.toFixed(3)}, ${ETNA.z.toFixed(3)});
    t = mix(t, vec3(.97, .93, .90), taglio(.52, rumore(vec2(atan(e.y, e.x) * 5.0, re * 5.0)) + (a - 2650.0) * .0007) * step(2350.0, a) * etna);
    t = mix(t, vec3(1.0, .42, .12) * (1.7 + .7 * sin(uT * 2.1) * sin(uT * .9)), 1.0 - smoothstep(.03, .06, re));
    t *= .93 + .14 * g3;
    vec3 c = tempera(t, n);
    float ombra = 0.0, centro;
    ${NUVOLE.map(([x, z, k]) => `centro = ${x.toFixed(2)}; ombra = max(ombra, 1.0 - smoothstep(.2, .42, length((vP.xz - vec2(${VIAGGIO} + .55, ${(z - 0.45).toFixed(2)})) * vec2(.8, 1.5)) / ${k.toFixed(2)}));`).join("\n    ")}

    // Mare a pennellate, più chiaro vicino a riva
    float o = rumore(vec2(vP.x * 2.2 + uT * .1, vP.z * 6.0)) * .55 + rumore(vec2(vP.x * 5.0 - uT * .22, vP.z * 15.0)) * .45;
    vec3 mare = mix(vec3(.17, .50, .56), vec3(.06, .29, .42), smoothstep(.0, .55, d));
    mare = mix(mare, mare * 1.24 + .012, smoothstep(.6, .64, o));
    mare = mix(mare, mare * .84, smoothstep(.36, .32, o));
    float fg = max(fwidth(m.g), 1e-4);
    float onda = d * 24.0 - uT * .16;
    mare += vec3(.5, .55, .5) * (1.0 - smoothstep(.0, .16, abs(fract(onda) - .5))) * exp(-d * 13.0) * .35 * step(.35, rumore(vP.xz * 6.0));
    c = mix(c, mare, smoothstep(-fg, fg, m.g - .5));
    c *= 1.0 - ombra * .26;
    c = mix(c, vec3(.93, .88, .76), (1.0 - smoothstep(.6, 1.7, abs(m.g - .5) / fg)) * .75);
    // Foschia chiara verso il fondo
    c = mix(c, vec3(.62, .78, .76), smoothstep(-2.4, -9.0, vP.z) * .9);
    ${FINE}
  }`

export type Mira = { x: number; z: number; r: number; alto: number }


export class Isola {
  private r: THREE.WebGLRenderer
  private s = new THREE.Scene()
  private cam = new THREE.PerspectiveCamera(36, 1, 0.05, 60)
  private u = { uMappa: { value: null as THREE.Texture | null }, uT: { value: 0 }, uPx: { value: 1 } }
  private quote = new Float32Array(0)
  private riva = new Float32Array(0)
  private w = 0
  private h = 0
  private ora: Mira = { x: 0, z: 0, r: 1, alto: 1 }
  private da: Mira = this.ora
  private a: Mira = this.ora
  private volo = 1
  private durata = 1
  private v = new THREE.Vector3()
  /** 1 = nitidezza piena. Si abbassa da sola sui telefoni che non tengono il passo. */
  qualita = 1

  static async crea(canvas: HTMLCanvasElement) {
    const i = new Isola(canvas)
    const img = new Image()
    img.src = mappa
    await img.decode()
    i.costruisci(img)
    // Il programma della scheda grafica si prepara senza bloccare la pagina.
    await i.r.compileAsync(i.s, i.cam)
    return i
  }

  private constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: !DEBOLE, powerPreference: DEBOLE ? "default" : "high-performance" })
    this.r.outputColorSpace = THREE.SRGBColorSpace
  }

  private costruisci(img: HTMLImageElement) {
    const c = document.createElement("canvas")
    const w = (this.w = c.width = img.width), h = (this.h = c.height = img.height)
    const g = c.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" })!
    g.drawImage(img, 0, 0)
    const px = g.getImageData(0, 0, w, h).data
    const q = (this.quote = new Float32Array(w * h))
    const riva = (this.riva = new Float32Array(w * h))
    const dati = new Uint16Array(w * h * 2)
    const grezza = (x: number, y: number) => {
      const v = px[(Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))) * 4] / 255
      return v * v
    }
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        // Una media leggera toglie gli scalini degli 8 bit, senza spianare i canyon.
        const v = grezza(x, y) * 0.4 + (grezza(x - 1, y) + grezza(x + 1, y) + grezza(x, y - 1) + grezza(x, y + 1)) * 0.15
        const i = y * w + x
        q[i] = v
        riva[i] = px[i * 4 + 1] / 255
        dati[i * 2] = THREE.DataUtils.toHalfFloat(v)
        dati[i * 2 + 1] = THREE.DataUtils.toHalfFloat(px[i * 4 + 1] / 255)
      }
    const t = new THREE.DataTexture(dati, w, h, THREE.RGFormat, THREE.HalfFloatType)
    t.minFilter = t.magFilter = THREE.LinearFilter
    t.needsUpdate = true
    this.u.uMappa.value = t

    // Il plastico dell'isola, e sotto un mare che arriva oltre i bordi.
    const terra = new THREE.PlaneGeometry(LARGO, PROFONDO, DEBOLE ? 210 : 420, DEBOLE ? 146 : 292).rotateX(-Math.PI / 2)
    const mare = new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2).translate(0, -0.012, 0)
    const m = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VERTICI, fragmentShader: SUOLO })
    this.s.add(new THREE.Mesh(mare, m), new THREE.Mesh(terra, m))
    this.creaVerde()
    this.creaFaraglioni()
    this.creaVele()
    this.creaFumo()
    this.creaNuvole()
    this.creaGabbiani()
  }

  /** Altezza nella scena, a coordinate della scena. */
  private suolo(x: number, z: number) {
    const u = x / LARGO + 0.5, v = z / PROFONDO + 0.5
    if (u < 0 || v < 0 || u > 1 || v > 1) return 0
    const i = Math.round(v * (this.h - 1)) * this.w + Math.round(u * (this.w - 1))
    return this.quote[i] * ALTO * (1 - 0.6 * passo(0.8, 0.1, Math.hypot(x - ETNA.x, z - ETNA.z))) + cono(x, z, this.riva[i])
  }

  private tempera(extra: string, corpo: string) {
    return new THREE.ShaderMaterial({
      uniforms: this.u,
      vertexShader: `attribute vec3 aTinta; varying vec3 vN, vC; varying float vY; uniform float uT;
        void main(){ vN = normalize(mat3(instanceMatrix) * normal); vC = aTinta; vY = position.y; vec4 p = instanceMatrix * vec4(position, 1.0); ${extra} gl_Position = projectionMatrix * viewMatrix * p; }`,
      fragmentShader: `${LUCE} varying vec3 vN, vC; varying float vY; void main(){ vec3 c = vC; ${corpo} c = tempera(c, normalize(vN)); ${FINE} }`,
    })
  }
  private semina(g: THREE.BufferGeometry, m: THREE.Material, posti: { p: number[]; s: number[]; r?: number; c: string }[]) {
    const f = new THREE.InstancedMesh(g, m, posti.length), o = new THREE.Object3D(), tinte = new Float32Array(posti.length * 3)
    posti.forEach((q, i) => {
      o.position.set(q.p[0], q.p[1], q.p[2])
      o.scale.set(q.s[0], q.s[1], q.s[0])
      o.rotation.y = q.r ?? 0
      o.updateMatrix()
      f.setMatrixAt(i, o.matrix)
      new THREE.Color(q.c).toArray(tinte, i * 3)
    })
    g.setAttribute("aTinta", new THREE.InstancedBufferAttribute(tinte, 3))
    f.frustumCulled = false
    this.s.add(f)
  }

  /** Pini sui monti, querce d'autunno più in basso, macchia e ulivi in pianura. */
  private creaVerde() {
    const pini: Parameters<Isola["semina"]>[2] = [], chiome: typeof pini = []
    for (let i = 0; i < (DEBOLE ? 4500 : 9000); i++) {
      const x = (caso(i, 1) - 0.5) * LARGO, z = (caso(i, 2) - 0.5) * PROFONDO, h = this.suolo(x, z)
      const re = Math.hypot(x - ETNA.x, z - ETNA.z), a = re < 0.95 ? h * 2250 : (h / ALTO) * 3400, k = 0.7 + caso(i, 3) * 0.6
      if (a < 25) continue
      const n = rumore(x * 2.6 + 9, z * 2.6), monte = a + (n - 0.5) * 500
      if (monte > 780 && a < (re < 0.95 ? 1450 : 2200) && n > 0.42) pini.push({ p: [x, h - 0.006, z], s: [0.03 * k, 0.1 * k], c: ["#3f6146", "#4c7048", "#35553f"][i % 3] })
      else if (a < 1100 && n > 0.56 && caso(i, 5) < 0.62) {
        const alto = a > 480
        chiome.push({ p: [x, h + 0.012, z], s: [0.031 * k, 0.027 * k], c: (alto ? ["#b9622f", "#d08a3a", "#66743c", "#7e8a46"] : ["#6f7f4a", "#7f8c5c", "#8d9a68", "#d9b13c"])[Math.floor(caso(i, 6) * 4)] })
      }
    }
    this.semina(new THREE.ConeGeometry(1, 1, 6).translate(0, 0.5, 0), this.tempera("", "c *= .72 + .5 * vY;"), pini)
    this.semina(new THREE.SphereGeometry(1, 7, 5), this.tempera("", "c *= .85 + .25 * vY;"), chiome)
  }

  /** I faraglioni di Aci Trezza, fuori scala perché si riconoscano. */
  private creaFaraglioni() {
    const p = this.punto(15.163, 37.562)
    this.semina(new THREE.ConeGeometry(1, 1, 7).translate(0, 0.5, 0), this.tempera("", ""), [[0.17, 0.02, 0.055, 0.17], [0.25, 0.1, 0.04, 0.11], [0.12, 0.13, 0.035, 0.08]].map(([x, z, r, h], i) => ({ p: [p.x + x, -0.01, p.z + z], s: [r, h], r: i, c: "#4f383d" })))
  }

  private creaVele() {
    const vela = new THREE.BufferGeometry()
    vela.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.12, 0, 0, 1, 0, 0.55, 0.14, 0, -0.06, 0.14, 0, -0.06, 0.86, 0, -0.42, 0.14, 0, -0.5, 0.08, 0.02, 0.62, 0.08, 0.02, 0.05, -0.05, 0.02], 3))
    vela.setAttribute("normal", new THREE.Float32BufferAttribute(Array.from({ length: 27 }, (_, i) => [0, 0.8, 0.6][i % 3]), 3))
    const m = this.tempera("p.y += sin(uT * 1.3 + instanceMatrix[3].x * 5.0) * .012; p.x += sin(uT * .2 + instanceMatrix[3].z * 3.0) * .5;", "if (vY < .1) c = vec3(.62, .27, .14);")
    m.side = THREE.DoubleSide
    this.semina(vela, m, [[4.35, 1.15], [3.95, 2.75], [-1.9, 1.95], [0.2, -2.35], [-3.9, 1.1]].map(([x, z], i) => ({ p: [x, 0, z], s: [0.2, 0.22], r: (i % 3) * 0.3 - 0.3, c: "#fbf3ea" })))
  }

  /** Nuvole a batuffoli che attraversano l'isola col vento; la loro ombra la disegna SUOLO. */
  private creaNuvole() {
    const posti = NUVOLE.flatMap(([x, z, k], i) =>
      [[0, 0, 0.2], [0.2, 0.03, 0.15], [-0.21, -0.02, 0.14], [0.08, 0.09, 0.14], [-0.36, 0.03, 0.09], [0.36, -0.02, 0.09]].map(([dx, dz, r], j) => ({ p: [x + dx * k, 1.25 + r * 0.25 * k + caso(i, j) * 0.02, z + dz * k], s: [r * k, r * 0.62 * k], c: "#ffffff" })),
    )
    const m = this.tempera(`float n = ${VIAGGIO}; p.x += n - centro; p.xyz = mix(vec3(n, p.y, p.z), p.xyz, smoothstep(6.4, 5.2, abs(n)));`, "c = vec3(1.02, .99, .96);")
    // Il centro della nuvola di ogni batuffolo
    const g = new THREE.SphereGeometry(1, 12, 8)
    g.setAttribute("aCentro", new THREE.InstancedBufferAttribute(Float32Array.from({ length: posti.length }, (_, i) => NUVOLE[Math.floor(i / 6)][0]), 1))
    m.vertexShader = "attribute float aCentro;\n" + m.vertexShader.replace("float n =", "float centro = aCentro; float n =")
    this.semina(g, m, posti)
  }

  private creaGabbiani() {
    const m = this.tempera("float f = uT * .5 + instanceMatrix[3].y * 9.0; p.xz += vec2(sin(f), cos(f) * .6) * .55; p.y += (.5 + .5 * sin(uT * 7.0 + instanceMatrix[3].x * 9.0)) * abs(position.z) * .07 + sin(f * 1.7) * .05;", "c = vec3(1.1);")
    m.side = THREE.DoubleSide
    this.semina(gabbiano(), m, [[4.2, 0.2], [4.45, 0.35], [4.05, 0.5], [3.6, 2.9], [3.8, 3.05], [-2.2, 1.4], [-2.0, 1.55], [-2.6, -1.9]].map(([x, z], i) => ({ p: [x, 0.55 + caso(i, 8) * 0.25, z], s: [0.11, 0.11], r: caso(i, 9) * 6, c: "#ffffff" })))
  }

  private creaFumo() {
    const n = 34, g = new THREE.BufferGeometry()
    const cima = this.punto(15.0, 37.752)
    g.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => [cima.x, cima.y, cima.z][i % 3]), 3))
    g.setAttribute("aK", new THREE.Float32BufferAttribute(Array.from({ length: n }, (_, i) => i / n), 1))
    const m = new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: `attribute float aK; uniform float uT, uPx; varying float vK; void main(){ vK = fract(aK + uT * .035); float s = fract(aK * 7.31) - .5;
        vec3 p = position + vec3(vK * 1.5 + s * .14 * vK, .03 + sqrt(vK) * .72 + s * .14 * vK, -vK * .3);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); gl_PointSize = uPx * (.12 + vK * .5) / gl_Position.w; }`,
      fragmentShader: `varying float vK; void main(){ float d = length(gl_PointCoord - .5) * 2.0; float a = (1.0 - smoothstep(.35, 1.0, d)) * smoothstep(0.0, .06, vK) * (1.0 - vK) * .46; gl_FragColor = vec4(mix(vec3(.93, .74, .66), vec3(.97, .95, .95), vK), a); #include <colorspace_fragment>
      }`.replace("; #include", ";\n#include"),
    })
    const f = new THREE.Points(g, m)
    f.frustumCulled = false
    this.s.add(f)
  }

  /** Punto della scena per una longitudine e una latitudine. */
  punto(lon: number, lat: number) {
    const u = (lon - LON[0]) / (LON[1] - LON[0]), v = (LAT[1] - lat) / (LAT[1] - LAT[0])
    const x = (u - 0.5) * LARGO, z = (v - 0.5) * PROFONDO
    return new THREE.Vector3(x, this.suolo(x, z), z)
  }

  misura(w: number, h: number) {
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, DEBOLE ? 1.25 : 2) * this.qualita)
    this.r.setSize(w, h, false)
    this.cam.aspect = w / h
    this.u.uPx.value = (h * this.r.getPixelRatio()) / (2 * Math.tan((this.cam.fov * Math.PI) / 360)) / 1
  }

  /** L'inquadratura che fa stare tutta l'isola nello schermo. sposta = quanto lasciare libero a destra (0..1). */
  intera(sposta: number): Mira {
    const mezza = Math.tan((this.cam.fov * Math.PI) / 360)
    const r = Math.max(8.6 / (2 * mezza * this.cam.aspect * (1 - sposta)), 6.4 / (2 * mezza) / 1.05)
    return { x: 0.1 + (sposta * r * mezza * this.cam.aspect), z: 0.15, r, alto: 0.86 }
  }

  /** Sullo schermo stretto l'isola intera sarebbe un francobollo: si inquadra la parte est, dove stanno i posti. */
  stretta(): Mira {
    const mezza = Math.tan((this.cam.fov * Math.PI) / 360)
    const r = Math.max(4.2 / (2 * mezza * this.cam.aspect), 3.9 / (2 * mezza))
    const c = this.punto(15.0, 37.27)
    return { x: c.x, z: c.z, r, alto: 0.9 }
  }

  /** Vola verso un'inquadratura; durata in secondi, 0 = subito. */
  vai(m: Mira, durata: number) {
    this.da = { ...this.ora }
    this.a = m
    this.durata = durata
    this.volo = durata ? 0 : 1
    if (!durata) this.ora = { ...m }
  }
  get inVolo() {
    return this.volo < 1
  }

  disegna(tempo: number, dt: number) {
    if (this.volo < 1) {
      this.volo = Math.min(1, this.volo + dt / this.durata)
      const k = passo(0, 1, this.volo)
      const m = (p: number, q: number) => p + (q - p) * k
      // Negli spostamenti lunghi la camera si alza un po' a metà strada.
      const lontano = Math.hypot(this.a.x - this.da.x, this.a.z - this.da.z)
      const arco = Math.sin(k * Math.PI) * Math.min(1.4, lontano * 0.35)
      this.ora = { x: m(this.da.x, this.a.x), z: m(this.da.z, this.a.z), r: m(this.da.r, this.a.r) + arco, alto: m(this.da.alto, this.a.alto) }
    }
    const { x, z, r, alto } = this.ora
    // La vista è fissa: a muoversi sono mare, nuvole, vele e fumo
    this.cam.position.set(x, Math.sin(alto) * r, z + Math.cos(alto) * r)
    this.cam.lookAt(x, 0.1, z)
    this.cam.updateProjectionMatrix()
    this.u.uT.value = tempo
    this.r.render(this.s, this.cam)
  }

  /** Posizione di un punto sullo schermo, da 0 a 1. */
  proietta(p: THREE.Vector3) {
    this.v.copy(p).project(this.cam)
    return { x: (this.v.x + 1) / 2, y: (1 - this.v.y) / 2 }
  }

  chiudi() {
    this.r.dispose()
  }
}
