// Quello che le scene dei luoghi (Pantalica, Noto Antica, Cavagrande, Vendicari) hanno in comune: cielo, luce, terreno, forme ripetute, entrata.
// Lo stile è quello della mappa: luce e colori vengono da stile.ts. Sono luoghi illustrati, non il rilievo vero.
// Regola di andrea (29/12): pochi elementi che si muovono in ogni scena.
import * as THREE from "three"
import { DEBOLE } from "@/servizi/leggero"
import { FINE, LUCE, passo, rumore, RUMORE } from "@/sezioni/privati/scena3d/stile"

/** Il cielo, che è anche il colore in cui si perde la lontananza. uSu = quanto la valle è già spuntata dalla mappa (0..1). */
const COMUNE = /* glsl */ `
  uniform float uT, uSu;
  ${RUMORE} ${LUCE}
  vec3 cielo(float y){ return mix(vec3(.80, .84, .70), vec3(.20, .50, .62), smoothstep(-.02, .5, y)); }
  vec3 aria(vec3 c, vec3 p){
    vec3 v = p - cameraPosition; float d = length(v);
    return mix(c, cielo(max(0.0, v.y / d)), (1.0 - exp(-pow(max(0.0, d - 2.0) * .105, 1.7))) * .93);
  }`
/** Il terreno: prati e macchia, e le pareti di calcare. Con TOMBE le pareti hanno le tombe scavate nella roccia, come a Pantalica. */
export const TERRA = /* glsl */ `
  varying vec3 vP, vN, vR; varying float vS; // vR: parete (0 o 1), altezza dalla base della parete, altezza della parete. vS: strada lungo la parete
  float taglio(float a, float v){ float f = max(fwidth(v), .006); return smoothstep(a - f, a + f, v); }
  void main(){
    vec3 n = normalize(vN);
    float g1 = rumore(vP.xz * 2.6 + 5.0), g2 = rumore(vP.xz * 8.0), g3 = rumore(vP.xz * 30.0);
    // Prati di primavera, macchia, e il calcare che affiora
    vec3 t = mix(vec3(.36, .45, .15), vec3(.55, .56, .21), taglio(.5, g1 * .6 + g2 * .4));
    t = mix(t, vec3(.24, .35, .15), taglio(.6, rumore(vP.zx * 5.0 + 31.0) * .65 + g3 * .35));
    t = mix(t, vec3(.72, .66, .52), taglio(.70, rumore(vP.xz * vec2(7.0, 4.0) + 77.0) * .7 + g3 * .3));
    t = mix(vec3(.62, .57, .44), t, smoothstep(.02, .10, vP.y + (g2 - .5) * .05));
    if (vR.x > .5) {
      // Le pareti: strati orizzontali, colature scure, macchie d'ocra
      float strati = rumore(vec2(vS * 1.2, vP.y * 16.0)) * .6 + rumore(vec2(vS * 5.0, vP.y * 34.0)) * .4;
      vec3 r = mix(vec3(.82, .75, .60), vec3(.67, .57, .42), taglio(.54, strati));
      r = mix(r, vec3(.70, .48, .29), taglio(.66, rumore(vec2(vS, vP.y) * vec2(2.4, 3.6) + 17.0)) * .6);
      r = mix(r, vec3(.50, .47, .42), taglio(.63, rumore(vec2(vS * 13.0, vP.y * 1.6))) * .55);
      t = r;
      #ifdef TOMBE
      // Le tombe: bocche scavate a mano nella roccia, ognuna diversa, a gruppi sparsi e mai in fila perfetta
      const vec2 CELLA = vec2(.135, .15);
      float lato = step(0.0, vN.x) * 13.0;
      vec2 q = vec2(vS + (rumore(vec2(vS * 9.0, vR.y * 30.0)) - .5) * .02, vR.y - .05 + (rumore(vec2(vS * 1.4, 9.0 + lato)) - .5) * .07 + (rumore(vec2(vR.y * 40.0, vS * 40.0)) - .5) * .009) / CELLA;
      q.x += caso(vec2(floor(q.y), lato)) * 7.0;
      vec2 k = floor(q), mezza = vec2(.13 + .11 * caso(k + 3.0), .15 + .13 * caso(k + 9.0));
      vec2 f = abs(fract(q) - .5 - (vec2(caso(k + 21.0), caso(k + 27.0)) - .5) * (.86 - mezza * 2.0)), fw = fwidth(vec2(vS, vR.y) / CELLA) * .8;
      float qui = step(.5, caso(k + lato)) * step(.47, rumore(vec2(vS * .9 + lato * 3.0, 4.0 + k.y * .35))) * step(0.0, k.y) * step((k.y + 1.0) * CELLA.y + .03, vR.z);
      vec2 orlo = 1.0 - smoothstep(mezza + .05 - fw, mezza + .05 + fw, f), buco = 1.0 - smoothstep(mezza - fw, mezza + fw, f);
      r = mix(r, r * 1.13, orlo.x * orlo.y * qui);
      t = mix(r, vec3(.17, .115, .09) * (1.0 + .9 * smoothstep(.75, .25, fract(q.y))), buco.x * buco.y * qui);
      #endif
      t *= .82 + .22 * smoothstep(0.0, .16, vR.y);
    }
    t *= .93 + .14 * g3;
    vec3 c = tempera(t, n) * (.74 + .3 * smoothstep(.0, 1.2, vP.y));
    c = aria(c, vP);
    ${FINE}
  }`


/** Un posto per una forma ripetuta: dove, quanto grande (largo, alto), girata di quanto, di che colore. */
export type Posto = { p: number[]; s: number[]; r?: number; c?: string }
/** Mette insieme forme semplici, ognuna col suo colore. */
export const unisci = (parti: [THREE.BufferGeometry, string][]) => {
  const pos: number[] = [], nor: number[] = [], col: number[] = []
  for (const [p, c] of parti) {
    const q = p.index ? p.toNonIndexed() : p, tinta = new THREE.Color(c).toArray()
    pos.push(...(q.attributes.position.array as Float32Array))
    nor.push(...(q.attributes.normal.array as Float32Array))
    for (let i = 0; i < q.attributes.position.count; i++) col.push(...tinta)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute("aCol", new THREE.Float32BufferAttribute(col, 3))
  return g
}

/** Una riga del terreno: i punti del profilo a una certa strada lungo la parete. */
export type Riga = { lungo: number; p: number[][] }
/** Da dove si guarda: posizione, punto guardato, apertura. */
type Vista = { da: [number, number, number]; mira: [number, number, number]; fov: number }

export abstract class Paesaggio {
  private r: THREE.WebGLRenderer
  protected s = new THREE.Scene()
  private cam = new THREE.PerspectiveCamera(40, 1, 0.05, 60)
  private u = { uT: { value: 0 }, uSu: { value: 1 } }
  /** Quello che si sposta: a ogni disegno riceve i secondi e rimette a posto i suoi pezzi. */
  protected mobili: ((t: number) => void)[] = []
  private largo = 1
  private alto = 1
  /** Rotazione data dal dito, in gradi. */
  giro = 0
  /** 1 = nitidezza piena. Si abbassa da sola sui telefoni che non tengono il passo. */
  qualita = 1
  /** Le inquadrature: schermo stretto (telefono) e largo. */
  protected abstract viste: { stretta: Vista; larga: Vista }

  constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: !DEBOLE, powerPreference: DEBOLE ? "default" : "high-performance" })
    this.r.outputColorSpace = THREE.SRGBColorSpace
  }

  protected abstract costruisci(): void

  async prepara() {
    this.creaCielo()
    this.costruisci()
    await this.r.compileAsync(this.s, this.cam)
    return this
  }

  protected mat(vs: string, fs: string, extra: THREE.ShaderMaterialParameters = {}) {
    return new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: COMUNE + vs, fragmentShader: COMUNE + fs, ...extra })
  }
  protected metti(g: THREE.BufferGeometry, m: THREE.Material) {
    const o = new THREE.Mesh(g, m)
    o.frustumCulled = false
    this.s.add(o)
    return o
  }

  private creaCielo() {
    const m = this.mat(
      `varying vec3 vD; void main(){ vD = position; gl_Position = (projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0)).xyww; }`,
      `varying vec3 vD; void main(){
        vec3 d = normalize(vD), c = cielo(max(0.0, d.y));
        // Nuvole lunghe e piatte, ferme
        vec2 p = vec2(atan(d.x, -d.z) * 1.6, d.y * 9.0);
        c = mix(c, vec3(.97, .94, .86), smoothstep(.56, .62, rumore(p + 3.0) * .62 + rumore(p * 2.6 + 7.0) * .38) * .6 * smoothstep(.05, .16, d.y));
        ${FINE}
      }`,
      { side: THREE.BackSide, depthWrite: false, depthTest: false },
    )
    this.metti(new THREE.SphereGeometry(20, 24, 16), m).renderOrder = -1
  }

  /** Il terreno a strisce, una per tratto del profilo: così lo spigolo fra prato e parete resta netto. pareti = quali tratti sono di roccia. */
  protected terreno(gruppi: { righe: Riga[]; rovescia?: boolean }[], pareti: boolean[], tombe = false) {
    const pos: number[] = [], roc: number[] = [], nor: number[] = [], lun: number[] = [], ind: number[] = []
    gruppi.forEach(({ righe, rovescia }, seme) => pareti.forEach((parete, tratto) => {
      const n = parete ? 2 : 5, qui: number[] = [], lati: number[] = [], inizio = pos.length / 3
      righe.forEach(({ lungo, p }, j) => {
        const a = p[tratto], b = p[tratto + 1], su = b[1] - a[1]
        for (let i = 0; i <= n; i++) {
          const t = i / n, gobba = parete ? 0 : (rumore(lungo * 3 + seme * 18, tratto * 5 + t * 3) - 0.5) * 0.09 * Math.sin(t * Math.PI)
          qui.push(a[0] + (b[0] - a[0]) * t, a[1] + su * t + gobba, a[2] + (b[2] - a[2]) * t)
          roc.push(parete ? 1 : 0, su * t, su)
          lun.push(lungo)
          if (j < righe.length - 1 && i < n) {
            const k = j * (n + 1) + i, giu = k + n + 1
            lati.push(...(rovescia ? [k, giu, k + 1, k + 1, giu, giu + 1] : [k, k + 1, giu, k + 1, giu + 1, giu]))
          }
        }
      })
      const g = new THREE.BufferGeometry()
      g.setAttribute("position", new THREE.Float32BufferAttribute(qui, 3))
      g.setIndex(lati)
      g.computeVertexNormals()
      for (const v of qui) pos.push(v)
      for (const v of g.attributes.normal.array) nor.push(v)
      for (const v of lati) ind.push(v + inizio)
    }))
    const g = new THREE.BufferGeometry()
    for (const [nome, dati, n] of [["position", pos, 3], ["normal", nor, 3], ["aRoccia", roc, 3], ["aLungo", lun, 1]] as const) g.setAttribute(nome, new THREE.Float32BufferAttribute(dati, n))
    g.setIndex(ind)
    this.metti(g, this.mat(
      `attribute vec3 aRoccia; attribute float aLungo; varying vec3 vP, vN, vR; varying float vS;
      void main(){ vP = position; vN = normal; vR = aRoccia; vS = aLungo; vec4 p = vec4(vP, 1.0); p.y *= uSu; gl_Position = projectionMatrix * viewMatrix * p; }`,
      (tombe ? "\n#define TOMBE\n" : "") + TERRA, { side: THREE.DoubleSide }))
  }

  /** Una forma ripetuta, con colore e luce propri. extra = come si muove (p nella scena, position nella forma). */
  protected semina(g: THREE.BufferGeometry, posti: Posto[], corpo: string, extra = "", altro: THREE.ShaderMaterialParameters = {}) {
    const f = new THREE.InstancedMesh(g, this.mat(
      `attribute vec3 aTinta; ${g.attributes.aCol ? "attribute vec3 aCol;" : ""} varying vec3 vP, vN, vC; varying float vY;
      void main(){
        vC = aTinta${g.attributes.aCol ? " * aCol" : ""}; vY = position.y; vN = normalize(mat3(instanceMatrix) * normal);
        vec4 p = instanceMatrix * vec4(position, 1.0); vec3 piede = instanceMatrix[3].xyz; ${extra}
        vP = p.xyz; p.y += piede.y * (uSu - 1.0); p.xyz = mix(vec3(piede.x, piede.y * uSu, piede.z), p.xyz, smoothstep(.55, 1.0, uSu));
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
      `varying vec3 vP, vN, vC; varying float vY; void main(){ vec3 c = vC, n = normalize(vN); ${corpo} c = aria(c, vP); ${FINE} }`,
      { side: g.attributes.aCol ? THREE.DoubleSide : THREE.FrontSide, ...altro },
    ), posti.length)
    const o = new THREE.Object3D(), tinte = new Float32Array(posti.length * 3)
    posti.forEach((q, i) => {
      o.position.set(q.p[0], q.p[1], q.p[2])
      o.scale.set(q.s[0], q.s[1], q.s[0])
      o.rotation.y = q.r ?? 0
      o.updateMatrix()
      f.setMatrixAt(i, o.matrix)
      new THREE.Color(q.c ?? "#ffffff").toArray(tinte, i * 3)
    })
    g.setAttribute("aTinta", new THREE.InstancedBufferAttribute(tinte, 3))
    f.frustumCulled = false
    this.s.add(f)
    return f
  }

  /** Quello che vola: posa rimette a posto ogni pezzo a ogni disegno. */
  protected vola(g: THREE.BufferGeometry, quanti: number, corpo: string, extra: string, posa: (o: THREE.Object3D, i: number, t: number) => void) {
    const f = this.semina(g, Array.from({ length: quanti }, () => ({ p: [0, 0, 0], s: [1, 1] })), corpo, extra), o = new THREE.Object3D()
    this.mobili.push((t) => {
      for (let i = 0; i < quanti; i++) {
        posa(o, i, t)
        o.updateMatrix()
        f.setMatrixAt(i, o.matrix)
      }
      f.instanceMatrix.needsUpdate = true
    })
  }

  /** Alberi e cespugli: ciuffi di palle, più chiari in cima. */
  protected chiome(posti: Posto[], corpo = "") {
    const palla = (r: number, x: number, y: number, z: number): [THREE.BufferGeometry, string] => [new THREE.SphereGeometry(r, 8, 6).translate(x, y, z), "#ffffff"]
    const g = unisci([palla(1, 0, 0.9, 0), palla(0.72, 0.68, 0.66, 0.3), palla(0.68, -0.6, 0.7, -0.3), palla(0.6, 0.05, 1.5, 0.1)])
    g.deleteAttribute("aCol")
    return this.semina(g, posti, corpo + "c = tempera(c, normalize(n + vec3(0.0, .25, 0.0))) * mix(.62, 1.08, smoothstep(.1, 1.9, vY));")
  }
  protected massi(posti: Posto[]) {
    return this.semina(new THREE.IcosahedronGeometry(1, 1), posti, "c = tempera(c, n);")
  }

  misura(w: number, h: number) {
    this.largo = w
    this.alto = h
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, DEBOLE ? 1.25 : w < 700 ? 2 : 1.5) * this.qualita)
    this.r.setSize(w, h, false)
    this.cam.aspect = w / h
  }

  /** tempo = secondi; entrata = 0..1: si parte dall'alto, sulla mappa piatta, poi il luogo spunta e la camera ci scende dentro. */
  disegna(tempo: number, entrata: number) {
    this.u.uT.value = tempo
    for (const m of this.mobili) m(tempo)
    const k = passo(0, 1, entrata), stretta = this.alto > this.largo, v = stretta ? this.viste.stretta : this.viste.larga
    this.u.uSu.value = 0.02 + 0.98 * passo(0.05, 0.75, entrata)
    const fra = (a: number, b: number) => a + (b - a) * k
    const mira = [v.mira[0], fra(0, v.mira[1]), fra(v.mira[2] + 2.4, v.mira[2])]
    const g = ((this.giro + Math.sin(tempo * 0.25) * 1.6 * k) * Math.PI) / 180, dx = fra(0, v.da[0] - mira[0]), dz = fra(v.da[2] + 1.2, v.da[2]) - mira[2]
    this.cam.position.set(mira[0] + dx * Math.cos(g) + dz * Math.sin(g), fra(v.da[1] + 4, v.da[1]), mira[2] + dz * Math.cos(g) - dx * Math.sin(g))
    this.cam.lookAt(mira[0], mira[1], mira[2])
    this.cam.fov = v.fov
    // La scena sta un po' più in alto (o a destra), per lasciare posto alla scheda.
    this.cam.setViewOffset(this.largo, this.alto, stretta ? 0 : -this.largo * 0.07, stretta ? this.alto * 0.12 : 0, this.largo, this.alto)
    this.cam.updateProjectionMatrix()
    this.r.render(this.s, this.cam)
  }

  chiudi() {
    this.s.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.geometry.dispose()
      ;(o.material as THREE.Material).dispose()
    })
    this.r.dispose()
    // Il luogo si ricostruisce a ogni visita: il telefono deve liberare subito la memoria.
    this.r.forceContextLoss()
  }
}
