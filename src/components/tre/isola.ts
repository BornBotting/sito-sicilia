// La Sicilia in rilievo: altezze vere (Terrain Tiles, dati SRTM/GMTED2010/ETOPO1), esagerate in verticale.
// sicilia.png: rosso = radice dell'altezza (0..3400 m), verde = distanza dalla riva (0.5 = riva, sopra = mare).
// Usata da Sicilia.tsx, che la scarica solo quando la sezione sta per comparire.
import * as THREE from "three"
import mappa from "./sicilia.png?inline"

const LON = [12.2, 15.8]
const LAT = [36.5, 38.5]
const LARGO = 10
const PROFONDO = (LARGO * (LAT[1] - LAT[0])) / ((LON[1] - LON[0]) * Math.cos((37.5 * Math.PI) / 180))
/** Altezza dell'Etna nella scena, in unità. */
const ALTO = 0.62

export type Mira = { x: number; z: number; r: number; alto: number }

const passo = (v: number) => {
  const t = Math.min(1, Math.max(0, v))
  return t * t * (3 - 2 * t)
}

export class Isola {
  private r: THREE.WebGLRenderer
  private s = new THREE.Scene()
  private cam = new THREE.PerspectiveCamera(36, 1, 0.05, 60)
  private u = { uMappa: { value: null as THREE.Texture | null }, uT: { value: 0 }, uAccesa: { value: 0 } }
  private quote = new Float32Array(0)
  private w = 0
  private h = 0
  private ora: Mira = { x: 0, z: 0, r: 1, alto: 1 }
  private da: Mira = this.ora
  private a: Mira = this.ora
  private volo = 1
  private durata = 1
  private v = new THREE.Vector3()
  /** Rotazione data dal dito, in gradi. */
  giro = 0
  /** 1 = nitidezza piena. Si abbassa da sola sui telefoni che non tengono il passo. */
  qualita = 1

  static async crea(canvas: HTMLCanvasElement) {
    const i = new Isola(canvas)
    const img = new Image()
    img.src = mappa
    await img.decode()
    i.costruisci(img)
    return i
  }

  private constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" })
    this.r.outputColorSpace = THREE.SRGBColorSpace
  }

  private costruisci(img: HTMLImageElement) {
    const c = document.createElement("canvas")
    const w = (this.w = c.width = img.width), h = (this.h = c.height = img.height)
    const g = c.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" })!
    g.drawImage(img, 0, 0)
    const px = g.getImageData(0, 0, w, h).data
    const q = (this.quote = new Float32Array(w * h))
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
        dati[i * 2] = THREE.DataUtils.toHalfFloat(v)
        dati[i * 2 + 1] = THREE.DataUtils.toHalfFloat(px[i * 4 + 1] / 255)
      }
    const t = new THREE.DataTexture(dati, w, h, THREE.RGFormat, THREE.HalfFloatType)
    t.minFilter = t.magFilter = THREE.LinearFilter
    t.needsUpdate = true
    this.u.uMappa.value = t

    const geo = new THREE.PlaneGeometry(LARGO, PROFONDO, 420, 292)
    geo.rotateX(-Math.PI / 2)
    const m = new THREE.ShaderMaterial({
      uniforms: this.u,
      transparent: true,
      vertexShader: /* glsl */ `
        uniform sampler2D uMappa; varying vec2 vU; varying vec3 vP;
        void main(){
          vU = vec2(uv.x, 1.0 - uv.y);
          vec3 p = position; p.y = texture2D(uMappa, vU).r * ${ALTO.toFixed(2)};
          vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMappa; uniform float uT, uAccesa; varying vec2 vU; varying vec3 vP;
        const vec2 PX = vec2(${(1 / w).toFixed(7)}, ${(1 / h).toFixed(7)});
        float q(vec2 u){ return texture2D(uMappa, u).r; }
        void main(){
          vec2 m = texture2D(uMappa, vU).rg;
          float a = m.r * 3400.0;
          // Pendenza presa dalla mappa intera: i canyon si leggono anche dove la rete di punti è più larga.
          // Da lontano il passo cresce con i pixel, così i monti non diventano rumore.
          float s = max(1.0, fwidth(vU.x) / PX.x * 1.4);
          float dx = (q(vU + vec2(PX.x * s, 0.0)) - q(vU - vec2(PX.x * s, 0.0))) / s;
          float dy = (q(vU + vec2(0.0, PX.y * s)) - q(vU - vec2(0.0, PX.y * s))) / s;
          vec3 n = normalize(vec3(-dx * 34.0, 1.0, -dy * 34.0));
          vec3 sole = normalize(vec3(-.72, .5, -.42));
          float luce = max(dot(n, sole), 0.0);

          vec3 terra = mix(vec3(.80, .60, .36), vec3(.52, .50, .27), smoothstep(40.0, 420.0, a));
          terra = mix(terra, vec3(.36, .33, .20), smoothstep(500.0, 1000.0, a));
          terra = mix(terra, vec3(.42, .19, .15), smoothstep(1300.0, 2000.0, a));
          terra = mix(terra, vec3(.98, .93, .87), smoothstep(2450.0, 2900.0, a));
          vec3 col = terra * (vec3(.30, .20, .27) + vec3(1.35, 1.02, .70) * luce);

          // Curve di livello dorate, ogni 200 metri
          float k = a / 200.0, f = fwidth(k);
          float riga = 1.0 - smoothstep(0.0, 1.1, abs(fract(k - .5) - .5) / max(f, 1e-4));
          col += vec3(.91, .77, .42) * riga * .16 * (1.0 - smoothstep(.25, .7, f)) * step(60.0, a);

          // Mare: vino, con linee di costa come sulle carte antiche
          float d = (m.g - .5) * 2.0;
          vec3 mare = mix(vec3(.38, .20, .27), vec3(.231, .118, .18), smoothstep(0.0, .5, d));
          float onde = d * 26.0 - uT * .12, fo = fwidth(d * 26.0);
          float anello = 1.0 - smoothstep(0.0, 1.2, abs(fract(onde - .5) - .5) / max(fo, 1e-4));
          mare += vec3(.91, .66, .36) * anello * .30 * exp(-d * 7.0) * (1.0 - smoothstep(.3, .8, fo));
          float fg = max(fwidth(m.g), 1e-4);
          float acqua = smoothstep(-fg, fg, m.g - .5);
          col = mix(col, mare, acqua);
          col += vec3(.95, .72, .40) * (1.0 - smoothstep(0.0, 1.6, abs(m.g - .5) / fg)) * .5;

          // Il cratere acceso
          float c = length((vU - vec2(${((14.995 - LON[0]) / (LON[1] - LON[0])).toFixed(4)}, ${((LAT[1] - 37.751) / (LAT[1] - LAT[0])).toFixed(4)})) * vec2(1.0, .7));
          col += vec3(1.0, .34, .10) * (exp(-c * 190.0) * 1.3 + exp(-c * 45.0) * .22) * (.85 + .15 * sin(uT * 1.7));

          // I bordi del plastico sfumano nel colore della pagina
          vec2 b = min(vU, 1.0 - vU);
          float bordo = smoothstep(0.0, .09, b.x) * smoothstep(0.0, .11, b.y);
          gl_FragColor = vec4(pow(col, vec3(1.0)), bordo * uAccesa);
        }`,
    })
    this.s.add(new THREE.Mesh(geo, m))
  }

  /** Punto della scena per una longitudine e una latitudine. */
  punto(lon: number, lat: number) {
    const u = (lon - LON[0]) / (LON[1] - LON[0]), v = (LAT[1] - lat) / (LAT[1] - LAT[0])
    const q = this.quote[Math.round(v * (this.h - 1)) * this.w + Math.round(u * (this.w - 1))] ?? 0
    return new THREE.Vector3((u - 0.5) * LARGO, q * ALTO, (v - 0.5) * PROFONDO)
  }

  misura(w: number, h: number) {
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * this.qualita)
    this.r.setSize(w, h, false)
    this.cam.aspect = w / h
  }

  /** L'inquadratura che fa stare tutta l'isola nello schermo. sposta = quanto lasciare libero a destra (0..1). */
  intera(sposta: number): Mira {
    const mezza = Math.tan((this.cam.fov * Math.PI) / 360)
    const r = Math.max(8.6 / (2 * mezza * this.cam.aspect * (1 - sposta)), 6.4 / (2 * mezza) / 1.05)
    return { x: 0.1 + (sposta * r * mezza * this.cam.aspect), z: 0.15, r, alto: this.cam.aspect < 1.2 ? 1.2 : 1.02 }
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
      const k = passo(this.volo)
      const m = (p: number, q: number) => p + (q - p) * k
      // Negli spostamenti lunghi la camera si alza un po' a metà strada.
      const lontano = Math.hypot(this.a.x - this.da.x, this.a.z - this.da.z)
      const arco = Math.sin(k * Math.PI) * Math.min(1.4, lontano * 0.35)
      this.ora = { x: m(this.da.x, this.a.x), z: m(this.da.z, this.a.z), r: m(this.da.r, this.a.r) + arco, alto: m(this.da.alto, this.a.alto) }
    }
    const { x, z, r, alto } = this.ora
    const g = (this.giro * Math.PI) / 180
    this.cam.position.set(x + Math.sin(g) * Math.cos(alto) * r, Math.sin(alto) * r, z + Math.cos(g) * Math.cos(alto) * r)
    this.cam.lookAt(x, 0.1, z)
    this.cam.updateProjectionMatrix()
    this.u.uT.value = tempo
    this.u.uAccesa.value = Math.min(1, this.u.uAccesa.value + dt * 1.2)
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
