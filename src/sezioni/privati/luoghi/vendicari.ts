// Vendicari: le vecchie saline con i fenicotteri, la tonnara in rovina con la ciminiera, la torre e il mare (andrea, 29/12).
// Si muovono gli uccelli, poche increspature e la riva del mare.
import * as THREE from "three"
import { DEBOLE } from "@/servizi/leggero"
import { caso, FINE, gabbiano, rumore } from "@/sezioni/privati/scena3d/stile"
import { Paesaggio, unisci, type Posto } from "./paesaggio"

/** Le vasche: larghezza e profondità, e di quanto è girata la scacchiera. Da VICINO alla riva della terra (LONTANO). */
const VASCA = [1.35, 0.78]
const LONTANO = 0.25
const MARE = -2.75
/** Coordinate della scacchiera di un punto, e ritorno. */
const GIRO = 0.12
const inVasca = (x: number, z: number) => [(x * Math.cos(GIRO) - z * Math.sin(GIRO)) / VASCA[0], (x * Math.sin(GIRO) + z * Math.cos(GIRO)) / VASCA[1]]
const daVasca = (u: number, v: number) => {
  const a = u * VASCA[0], b = v * VASCA[1]
  return [a * Math.cos(GIRO) + b * Math.sin(GIRO), -a * Math.sin(GIRO) + b * Math.cos(GIRO)]
}
const argine = (x: number, z: number) => {
  const [u, v] = inVasca(x, z)
  return Math.min((0.5 - Math.abs(((u % 1) + 1) % 1 - 0.5)) * VASCA[0], (0.5 - Math.abs(((v % 1) + 1) % 1 - 0.5)) * VASCA[1])
}

const SUOLO = /* glsl */ `
  varying vec3 vP;
  float taglio(float a, float v){ float f = max(fwidth(v), .004); return smoothstep(a - f, a + f, v); }
  void main(){
    float dist = length(vP - cameraPosition), vicino = exp(-dist * .10);
    float g1 = rumore(vP.xz * 2.4 + 5.0), g2 = rumore(vP.xz * 9.0), g3 = rumore(vP.xz * 32.0);
    // Le vasche: ognuna col suo colore, dall'azzurro al rosa del sale
    vec2 q = vec2(vP.x * ${Math.cos(GIRO).toFixed(4)} - vP.z * ${Math.sin(GIRO).toFixed(4)}, vP.x * ${Math.sin(GIRO).toFixed(4)} + vP.z * ${Math.cos(GIRO).toFixed(4)}) / vec2(${VASCA[0]}, ${VASCA[1]});
    vec2 k = floor(q), f = (.5 - abs(fract(q) - .5)) * vec2(${VASCA[0]}, ${VASCA[1]});
    float bordo = min(f.x, f.y) + (g2 - .5) * .035 + (g3 - .5) * .015, tinta = caso(k + 4.0);
    vec3 acqua = tinta < .34 ? vec3(.36, .64, .68) : tinta < .62 ? vec3(.80, .56, .52) : tinta < .82 ? vec3(.52, .72, .68) : vec3(.86, .70, .60);
    vec3 v = normalize(vP - cameraPosition);
    acqua = mix(acqua, cielo(abs(v.y) + .05), .22 + .3 * pow(1.0 - abs(v.y), 3.0));
    float o = rumore(vec2(vP.x * 5.0 + uT * .16, vP.z * 17.0)) * .6 + rumore(vec2(vP.x * 11.0 - uT * .22, vP.z * 34.0)) * .4;
    acqua = mix(acqua, acqua * 1.16 + .02, smoothstep(.57, .62, o) * vicino);
    acqua = mix(acqua, acqua * .88, smoothstep(.40, .35, o) * vicino);
    // La crosta di sale lungo gli argini
    acqua = mix(acqua, vec3(.97, .93, .86), (1.0 - smoothstep(.07, .14, bordo + (g2 - .5) * .06)) * .8);
    vec3 terra = mix(vec3(.74, .62, .42), vec3(.62, .52, .32), taglio(.52, g2 * .6 + g1 * .4));
    terra = mix(terra, vec3(.58, .28, .22), taglio(.62, rumore(vP.xz * 6.0 + 40.0) * .7 + g3 * .3) * .7);
    vec3 c = mix(terra, acqua, taglio(.05, bordo));
    // La lingua di terra della tonnara: sabbia e macchia bassa
    float lido = taglio(0.0, ${LONTANO.toFixed(2)} - vP.z + (g1 - .5) * .22);
    vec3 prato = mix(vec3(.84, .74, .52), vec3(.52, .54, .24), taglio(.5, g1 * .55 + g2 * .45));
    prato = mix(vec3(.90, .82, .64), prato, smoothstep(0.0, .35, vP.z - (${MARE.toFixed(2)}) + (g2 - .5) * .2));
    c = mix(c, tempera(prato * 1.05, vec3(0.0, 1.0, 0.0)), lido);
    if (bordo < .05 && lido < .5) c = tempera(c * 1.15, vec3(0.0, 1.0, 0.0));
    // Il mare, con la riva che va e viene
    float riva = ${MARE.toFixed(2)} - vP.z + (rumore(vec2(vP.x * 1.3, 3.0)) - .5) * .4 + sin(uT * .6 + vP.x * 1.5) * .035;
    float om = rumore(vec2(vP.x * 1.6 + uT * .1, vP.z * 5.0)) * .55 + rumore(vec2(vP.x * 4.0 - uT * .2, vP.z * 12.0)) * .45;
    vec3 mare = mix(vec3(.24, .60, .60), vec3(.06, .33, .46), smoothstep(.1, 2.4, riva));
    mare = mix(mare, mare * 1.24 + .012, smoothstep(.58, .63, om) * exp(-dist * .05));
    mare = mix(mare, mare * .86, smoothstep(.38, .33, om) * exp(-dist * .05));
    mare = mix(mare, vec3(.95, .97, .92), 1.0 - smoothstep(.03, .09, abs(riva - .07)));
    c = mix(c, mare, taglio(0.0, riva));
    c = aria(c, vP);
    ${FINE}
  }`

/* ---------- uccelli ---------- */
const palla = (rx: number, ry: number, rz: number, x: number, y: number, z = 0) => new THREE.SphereGeometry(1, 10, 7).scale(rx, ry, rz).translate(x, y, z)
const collo = (punti: number[][], r = 0.026) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti.map(([x, y]) => new THREE.Vector3(x, y, 0))), 14, r, 6)
/** Un fenicottero alto circa 1, con i piedi a y = 0 e il becco verso x. giu = con la testa nell'acqua, a cercare cibo. */
const fenicottero = (giu: boolean) => {
  const testa = giu ? [0.34, 0.1] : [0.31, 1.02]
  const zampa = (x: number, z: number): [THREE.BufferGeometry, string] => [new THREE.CylinderGeometry(0.011, 0.011, 0.5, 5).translate(x, 0.25, z), "#d9577a"]
  return unisci([
    [palla(0.21, 0.125, 0.115, 0, 0.58), "#f7b3b8"], [palla(0.15, 0.085, 0.13, -0.05, 0.6), "#ef8f9d"], [palla(0.1, 0.045, 0.05, -0.22, 0.56), "#e0607c"],
    zampa(0.02, 0.035), zampa(-0.04, -0.035),
    [collo(giu ? [[0.17, 0.6], [0.3, 0.64], [0.4, 0.46], [0.36, 0.24], testa] : [[0.17, 0.6], [0.29, 0.66], [0.24, 0.8], [0.2, 0.93], [0.25, 1.03], testa]), "#f7b3b8"],
    [palla(0.05, 0.038, 0.034, testa[0], testa[1]), "#f9c3c5"],
    [new THREE.ConeGeometry(0.022, 0.1, 6).rotateZ(giu ? 2.6 : -2.3).translate(testa[0] + (giu ? -0.03 : 0.06), testa[1] - 0.045, 0), "#3a2a30"],
  ])
}
/** Un fenicottero in volo: collo e zampe distesi, ali rosse e nere. Lungo x. */
const inVolo = () => {
  const ali = gabbiano(), p = ali.attributes.position
  ali.deleteAttribute("uv")
  const punta = ali.clone(), q = punta.attributes.position
  for (let i = 0; i < p.count; i++) q.setXYZ(i, p.getX(i) * 0.98 - 0.07, p.getY(i) - 0.004, p.getZ(i) * 0.98)
  return unisci([
    [ali.scale(1.1, 1, 0.8), "#ee6f86"], [punta, "#3a2530"], [palla(0.2, 0.06, 0.06, 0, 0), "#f7b3b8"],
    [new THREE.CylinderGeometry(0.02, 0.025, 0.5, 5).rotateZ(Math.PI / 2).translate(0.42, 0.01, 0), "#f7b3b8"], [palla(0.05, 0.03, 0.03, 0.69, 0), "#f9c3c5"],
    [new THREE.CylinderGeometry(0.01, 0.014, 0.5, 5).rotateZ(Math.PI / 2).translate(-0.42, -0.01, 0), "#d9577a"],
  ])
}

export class Scena extends Paesaggio {
  protected viste = {
    stretta: { da: [0.1, 1.05, 4.9], mira: [0.02, 0.46, -0.4], fov: 43 },
    larga: { da: [0.2, 0.95, 4.7], mira: [0.1, 0.5, -0.4], fov: 32 },
  } as Paesaggio["viste"]

  protected costruisci() {
    this.metti(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2).translate(0, 0, -18), this.mat(`varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`, SUOLO))
    this.creaTonnara()
    this.creaVerde()
    this.creaUccelli()
  }

  /** La tonnara: pilastri senza più il tetto, muri con gli archi, la ciminiera. A sinistra la torre, sul mare. */
  private creaTonnara() {
    const P = "#e3c08a", O = "#d3a873", parti: [THREE.BufferGeometry, string][] = []
    const blocco = (l: number, h: number, p: number, x: number, z: number, c = P, y = 0) => parti.push([new THREE.BoxGeometry(l, h, p).translate(x, y + h / 2, z), c])
    /** Un muro con le aperture ad arco; h1 = altezza a sinistra, h2 a destra: la cima è crollata a gradini. */
    const archi = (l: number, h: number, n: number, x: number, z: number, vano = 0.5) => {
      const s = new THREE.Shape(), passi = 9
      s.moveTo(0, 0)
      for (let i = 0; i <= passi; i++) {
        const y = h * (1 - 0.3 * rumore(i * 1.7 + x * 3, z))
        s.lineTo((l * i) / passi, y)
        if (i < passi) s.lineTo((l * (i + 1)) / passi, y)
      }
      s.lineTo(l, 0)
      for (let i = 0; i < n; i++) {
        const c = (l * (i + 0.5)) / n, m = (l / n) * vano * 0.5, a = h * 0.4, f = new THREE.Path()
        f.moveTo(c - m, 0.004)
        f.lineTo(c + m, 0.004)
        f.lineTo(c + m, a)
        f.absarc(c, a, m, 0, Math.PI, false)
        f.lineTo(c - m, 0.004)
        s.holes.push(f)
      }
      parti.push([new THREE.ExtrudeGeometry(s, { depth: 0.055, bevelEnabled: false, curveSegments: 6 }).translate(x, 0, z), P])
    }
    archi(1.75, 0.52, 6, -0.55, -1.5)
    archi(0.8, 0.36, 2, 0.95, -0.9, 0.36)
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 6; i++) {
        const h = 0.44 - 0.16 * +(caso(i, r + 3) > 0.72)
        blocco(0.062, h, 0.062, -0.42 + i * 0.26, -0.62 - r * 0.42)
        blocco(0.085, 0.022, 0.085, -0.42 + i * 0.26, -0.62 - r * 0.42, O, h)
      }
    // Le case dei pescatori, basse
    blocco(0.52, 0.24, 0.3, 1.5, -1.35, O)
    blocco(0.3, 0.3, 0.3, 1.86, -1.4)
    for (const x of [1.36, 1.6, 1.86]) blocco(0.05, 0.11, 0.01, x, x > 1.8 ? -1.245 : -1.195, "#4a3330")
    // La ciminiera
    parti.push([new THREE.CylinderGeometry(0.043, 0.07, 1.2, 12).translate(0.98, 0.66, -1.28), "#cf9a68"], [new THREE.CylinderGeometry(0.056, 0.052, 0.05, 12).translate(0.98, 1.27, -1.28), "#b97f52"])
    blocco(0.2, 0.12, 0.2, 0.98, -1.28, O)
    // La torre: un blocco alto, uno più basso, e il torrino
    blocco(0.42, 0.66, 0.42, -1.12, -1.95)
    blocco(0.26, 0.46, 0.38, -1.46, -1.95, O)
    blocco(0.16, 0.12, 0.16, -1.0, -1.98, P, 0.66)
    blocco(0.055, 0.12, 0.01, -1.16, -1.735, "#4a3330")
    blocco(0.04, 0.07, 0.01, -1.46, -1.755, "#4a3330", 0.24)
    this.semina(unisci(parti), [{ p: [0, 0, 0], s: [1, 1] }],
      `float fila = floor(vP.y * 42.0), g = caso(vec2(floor((vP.x + vP.z) * 24.0 + mod(fila, 2.0) * .5), fila)); c *= .9 + .16 * g; if (!gl_FrontFacing) n = -n; c = tempera(c, n) * (.82 + .2 * smoothstep(0.0, .25, vP.y));`)
  }

  /** Salicornia rossa e verde sugli argini, lentisco e palma nana vicino alla tonnara, l'isolotto al largo. */
  private creaVerde() {
    const salicornia: Posto[] = [], macchia: Posto[] = []
    for (let i = 0; salicornia.length < (DEBOLE ? 230 : 480) && i < 9000; i++) {
      const x = (caso(i, 1) - 0.5) * 9, z = LONTANO + caso(i, 2) * 3.9
      if (argine(x, z) > 0.045 || rumore(x * 2 + 7, z * 2) < 0.38) continue
      const k = 0.5 + caso(i, 3) * 0.8
      salicornia.push({ p: [x, 0, z], s: [0.026 * k, 0.024 * k], r: i, c: ["#b5503f", "#8f9a4a", "#c96f4a", "#77883f"][i % 4] })
    }
    for (let i = 0; i < (DEBOLE ? 150 : 300); i++) {
      const x = (caso(i, 11) - 0.5) * 11, z = 0.1 - caso(i, 12) * 2.5, k = 0.5 + caso(i, 13) * 0.9
      if ((x > -0.7 && x < 2.2 && z < -0.4 && z > -1.75) || (x < -0.75 && x > -1.8 && z < -1.5) || (Math.abs(x) < 1.6 && z > -0.45 && k > 0.8)) continue
      macchia.push({ p: [x, 0, z], s: [0.055 * k, 0.045 * k], r: i, c: ["#5f7a3e", "#73874a", "#4f6a35", "#8d9a5c"][i % 4] })
    }
    for (let i = 0; i < 26; i++) macchia.push({ p: [-3.4 + caso(i, 21) * 2.6, -0.02, -7.6 + caso(i, 22) * 0.5], s: [0.17, 0.07], r: i, c: ["#a89a6c", "#8d9a5c", "#73874a"][i % 3] })
    this.chiome(salicornia)
    this.chiome(macchia)
  }

  private creaUccelli() {
    const luce = "if (!gl_FrontFacing) n = -n; c *= .74 + .36 * smoothstep(-.3, .8, dot(n, normalize(SOLE)));"
    const o = new THREE.Object3D()
    // Fermi nell'acqua: metà con la testa alta, metà che cercano cibo. Ognuno sta nella sua vasca, col suo riflesso.
    const quanti = DEBOLE ? 7 : 11
    for (const giu of [false, true]) {
      const posti = Array.from({ length: quanti }, (_, i) => {
        // A gruppetti, dove si vedono bene anche dal telefono
        const [u, v] = inVasca((caso(i, giu ? 31 : 41) - 0.5) * 3.6, 0.5 + caso(i, giu ? 32 : 42) * 2.5), dentro = (x: number, m: number) => Math.floor(x) + m + (x - Math.floor(x)) * (1 - 2 * m)
        const [x, z] = daVasca(dentro(u, 0.2), dentro(v, 0.24))
        return { x, z, r: caso(i, 33) < 0.5 ? caso(i, 34) - 0.5 : Math.PI + caso(i, 34) - 0.5, s: 0.29 + caso(i, 35) * 0.05, f: caso(i, 36) * 6 }
      })
      const vuoti = () => posti.map(() => ({ p: [0, 0, 0], s: [1, 1] }))
      const riflesso = this.semina(fenicottero(giu), vuoti(), luce, "", { transparent: true, depthTest: false, depthWrite: false })
      const m = riflesso.material as THREE.ShaderMaterial
      m.fragmentShader = m.fragmentShader.replace("vec4(c, 1.0)", "vec4(c, .26)")
      riflesso.renderOrder = 1
      const veri = this.semina(fenicottero(giu), vuoti(), luce)
      veri.renderOrder = 2
      this.mobili.push((t) => {
        posti.forEach(({ x, z, r, s, f }, i) => {
          // Qualche passo avanti e indietro, e il dondolio di chi mangia
          const passi = Math.sin(t * 0.16 + f) * 0.05
          o.position.set(x + Math.cos(r) * passi, 0, z - Math.sin(r) * passi)
          o.rotation.set(0, r + Math.sin(t * 0.3 + f) * 0.12, giu ? Math.sin(t * 1.3 + f) * 0.035 : 0)
          o.scale.set(s, s, s)
          o.updateMatrix()
          veri.setMatrixAt(i, o.matrix)
          o.scale.y = -s
          o.updateMatrix()
          riflesso.setMatrixAt(i, o.matrix)
        })
        veri.instanceMatrix.needsUpdate = riflesso.instanceMatrix.needsUpdate = true
      })
    }
    // Uno stormo a V che attraversa il cielo, poi ricomincia
    const n = 7
    this.vola(inVolo(), n, "if (!gl_FrontFacing) n = -n; c *= .78 + .3 * abs(n.y);", "p.y += sin(uT * 5.0 + piede.z * 3.0) * abs(position.z) * .1;", (q, i, t) => {
      const fila = Math.ceil(i / 2) * (i % 2 ? 1 : -1), giro = ((t + 9) % 26) / 26
      q.position.set(-4.6 + giro * 9.2 - Math.abs(fila) * 0.3, 1.32 + Math.sin(t * 0.5) * 0.04 + fila * 0.02 + giro * 0.12, -1.5 + fila * 0.3)
      q.rotation.set(0, 0, 0)
      q.scale.setScalar(0.24)
    })
  }
}
