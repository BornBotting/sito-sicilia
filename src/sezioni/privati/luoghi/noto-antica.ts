// Noto Antica: il laghetto tondo con la cascata, nella Cava Carosello, chiuso da un anfiteatro di calcare e verde (andrea, 29/12).
// Sull'altopiano, una torre in rovina ricorda la città vecchia. Si muovono solo l'acqua e tre libellule.
import * as THREE from "three"
import { DEBOLE } from "@/servizi/leggero"
import { caso, FINE, passo, rumore } from "@/sezioni/privati/scena3d/stile"
import { libellule } from "./libellule"
import { Paesaggio, unisci, type Posto } from "./paesaggio"

/** Raggio del laghetto, e centro in z. */
const R = 1.12
const Z = 0.2
/** Da che parte cade l'acqua: 0 = in fondo, davanti a chi guarda; positivo = a destra. In radianti. */
const SALTO = -0.16
/** Irregolarità attorno al laghetto: gira su un cerchio, così il punto dove il giro si chiude non si vede. */
const giro = (a: number, k: number, seme: number) => rumore(seme + Math.sin(a) * k, seme * 2 + Math.cos(a) * k) - 0.5
/** L'altezza della parete a un certo angolo: alta in fondo e ai lati, bassa davanti, dove si sta a guardare. */
const alta = (a: number) => {
  const davanti = passo(2.0, 1.25, Math.abs(a)), tacca = 0.24 * Math.exp(-(((a - SALTO) / 0.13) ** 2))
  return 0.1 + davanti * (1.38 + giro(a, 3, 9) * 0.5 - tacca)
}
const PROFILO = [[0, -0.05], [0.09, 0.07], [0.3, 0.17], [0.36, 1], [0.72, 1.12], [0.79, 1.5], [1.5, 1.66], [9, 2.0]]
const PARETI = [false, false, true, false, true, false, false]
const profilo = (a: number) => {
  const h = alta(a), dentro = passo(0.5, 0.1, Math.abs(a - SALTO))
  const largo = giro(a, 2.2, 20) * 0.3 + giro(a, 9, 20) * 0.1
  return PROFILO.map(([d, y], i) => {
    // Il secondo gradone sta sopra il primo e davanti sparisce anche lui
    const q = i < 3 ? y : i === 3 ? h : h + (y - 1) * passo(0.2, 1.1, h)
    // Dietro la cascata la parete rientra e la riva non c'è: l'acqua cade nel laghetto
    return [R + d * (i < 3 ? 1 - dentro * 0.75 : 1) + (i > 1 ? largo * (1 - dentro) : 0), q]
  })
}
const punto = (a: number, d: number, y: number): [number, number, number] => [Math.sin(a) * d, y, Z - Math.cos(a) * d]

const LAGO = /* glsl */ `
  varying vec3 vP;
  void main(){
    float r = length(vP.xz - vec2(0.0, ${Z.toFixed(2)})) / ${R.toFixed(2)}, d = length((vP.xz - PIEDE) * vec2(1.0, 1.25));
    vec3 c = mix(vec3(.02, .36, .38), vec3(.33, .70, .56), smoothstep(.55, 1.02, r + (rumore(vP.xz * 5.0) - .5) * .12));
    // L'ombra della parete, in fondo
    c *= mix(.72, 1.0, smoothstep(-.9, -.1, vP.z));
    float o = rumore(vec2(vP.x * 5.0 + sin(uT * .3) * .4, vP.z * 10.0 - uT * .3)) * .6 + rumore(vec2(vP.x * 12.0, vP.z * 22.0 - uT * .6)) * .4;
    c = mix(c, c * 1.4 + .03, smoothstep(.57, .61, o) * .6);
    // I cerchi che partono da dove cade l'acqua
    float onda = d * 5.5 - uT * .85 + (rumore(vP.xz * 7.0) - .5) * .5;
    c = mix(c, vec3(.80, .95, .88), (1.0 - smoothstep(.05, .13, abs(fract(onda) - .5))) * exp(-d * 1.9) * .75);
    c = mix(c, vec3(.96, .99, .95), smoothstep(.34, .10, d + (rumore(vP.xz * 20.0 + uT * vec2(.7, 1.3)) - .5) * .2));
    c = mix(c, vec3(.86, .92, .82), smoothstep(.985, 1.0, r + (rumore(vec2(atan(vP.x, vP.z) * 9.0, uT * .5)) - .5) * .03) * .5);
    c = aria(c, vP);
    ${FINE}
  }`

export class Scena extends Paesaggio {
  protected viste = {
    stretta: { da: [0.25, 1.35, 4.75], mira: [-0.05, 0.78, 0], fov: 46 },
    larga: { da: [0.35, 1.3, 4.9], mira: [-0.05, 0.86, 0], fov: 34 },
  } as Paesaggio["viste"]

  protected costruisci() {
    const n = DEBOLE ? 220 : 380
    this.terreno([{ rovescia: true, righe: Array.from({ length: n + 1 }, (_, j) => {
      const a = -Math.PI + (j / n) * Math.PI * 2
      return { lungo: a * 1.6, p: profilo(a).map(([d, y]) => punto(a, d, y)) }
    }) }], PARETI)
    this.creaAcqua()
    this.creaVerde()
    this.creaTorre()
    libellule(this.vola.bind(this), 3, (i) => [(i - 1) * 0.5, 0.3 + i * 0.09, 0.75 - i * 0.15])
  }

  private creaAcqua() {
    const h = profilo(SALTO)[3][1], piede = punto(SALTO, R - 0.02, 0)
    const lago = new THREE.CircleGeometry(R + 0.12, 72).rotateX(-Math.PI / 2).translate(0, 0.006, Z)
    this.metti(lago, this.mat(`varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      LAGO.replace("PIEDE", `vec2(${piede[0].toFixed(3)}, ${(piede[2] + 0.02).toFixed(3)})`)))
    // La cascata: arriva da dietro lungo la tacca, si piega sull'orlo e scende allargandosi
    const g = new THREE.PlaneGeometry(1, 1, 8, 40), p = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i) - 0.5, v = 1 - uv.getY(i), giu = Math.max(0, (v - 0.22) / 0.78)
      const d = v < 0.22 ? R + 0.36 + (0.22 - v) * 1.9 : R + 0.36 - 0.36 * Math.pow(giu, 0.5) - 0.02, largo = 0.16 + giu * 0.12
      const [x, y, z] = punto(SALTO + (u * largo) / R, d - Math.cos(u * 5) * 0.02, v < 0.22 ? h + 0.03 + (0.22 - v) * 0.1 : (h + 0.03) * (1 - giu * giu * 0.55 - giu * 0.45))
      p.setXYZ(i, x, y, z)
    }
    this.metti(g, this.mat(
      `varying vec3 vP; varying vec2 vU; void main(){ vP = position; vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position.x, position.y * uSu, position.z, 1.0); }`,
      `varying vec3 vP; varying vec2 vU; void main(){
        float v = 1.0 - vU.y, corre = pow(v, .7) * 3.4 - uT * .95, lato = abs(vU.x - .5) * 2.0;
        float o = rumore(vec2(vU.x * 13.0, corre * 1.6)) * .6 + rumore(vec2(vU.x * 27.0, corre * 3.4)) * .4;
        if (lato + (o - .5) * .5 > .93) discard;
        vec3 c = mix(vec3(.50, .78, .80), vec3(.95, .99, .97), smoothstep(.36, .56, o + v * .12));
        c = mix(c, vec3(.36, .66, .70), smoothstep(.36, .3, o) * .6);
        c = aria(c, vP);
        ${FINE}
      }`, { side: THREE.DoubleSide }))
  }

  /** Bosco in alto, edera e capelvenere che pendono dalle pareti, oleandri e massi attorno all'acqua. */
  private creaVerde() {
    const bosco: Posto[] = [], edera: Posto[] = [], oleandri: Posto[] = [], massi: Posto[] = []
    const su = (a: number, tratto: number, t: number) => {
      const p = profilo(a), [q, w] = [p[tratto], p[tratto + 1]]
      return punto(a, q[0] + (w[0] - q[0]) * t, q[1] + (w[1] - q[1]) * t)
    }
    for (let i = 0; i < (DEBOLE ? 380 : 760); i++) {
      const a = (caso(i, 1) - 0.5) * 5.2, tratto = [3, 5, 6, 6][i % 4], t = tratto === 6 ? caso(i, 2) ** 2 * 0.55 : 0.1 + caso(i, 2) * 0.85, k = 0.6 + caso(i, 3) * 0.8
      // Il corso dell'acqua, in alto, resta libero. Davanti niente alberi: coprirebbero il laghetto.
      if (Math.abs(a - SALTO) < (tratto === 3 ? 0.2 : 0.13) || Math.abs(a) > 1.9) continue
      bosco.push({ p: su(a, tratto, t), s: [0.075 * k, 0.082 * k], r: caso(i, 4) * 6, c: ["#4c6b38", "#5b7a40", "#6f8c46", "#3f5f33", "#8aa04e"][Math.floor(caso(i, 5) * 5)] })
    }
    for (let i = 0; i < (DEBOLE ? 130 : 240); i++) {
      // A colate: fitte vicino alla cascata e in certi punti della parete
      const a = i % 3 ? SALTO + (i % 2 ? 1 : -1) * (0.17 + caso(i, 11) * 0.3) : (caso(i, 11) - 0.5) * 3
      if (i % 3 === 0 && rumore(a * 4, 8) < 0.5) continue
      const [x, y, z] = su(a, 2, 1 - caso(i, 12) ** 1.6 * 0.85), k = 0.5 + caso(i, 13) * 0.7
      edera.push({ p: [x, y - 0.03, z + 0.015], s: [0.04 * k, 0.05 * k], r: caso(i, 14) * 6, c: ["#5f8f3c", "#4a7a36", "#7ba348"][i % 3] })
    }
    for (let i = 0; i < 26; i++) {
      const a = (i % 2 ? 1 : -1) * (0.6 + caso(i, 21) * 1.9), k = 0.7 + caso(i, 22) * 0.6
      oleandri.push({ p: su(a, 1, 0.3 + caso(i, 23) * 0.6), s: [0.05 * k, 0.062 * k], r: i, c: "#5f8040" })
    }
    for (let i = 0; i < 60; i++) {
      const a = (caso(i, 31) - 0.5) * 6.2, k = 0.4 + caso(i, 32) * 1.1
      if (Math.abs(a - SALTO) < 0.25) continue
      const [x, y, z] = su(a, i % 3 ? 0 : 1, caso(i, 33))
      massi.push({ p: [x, Math.max(0, y), z], s: [0.065 * k, 0.045 * k], r: caso(i, 34) * 6, c: ["#ddd2b8", "#c8bb9d", "#aba288"][i % 3] })
    }
    this.chiome(bosco)
    this.chiome(edera)
    this.chiome(oleandri, "c = mix(c, vec3(.86, .30, .48), smoothstep(.60, .66, rumore(vP.xy * 70.0 + vP.z * 60.0)));")
    this.massi(massi)
  }

  /** La torre tonda del castello, mezza crollata, e due pezzi di mura. */
  private creaTorre() {
    const torre = new THREE.CylinderGeometry(0.2, 0.23, 0.62, 18, 6, true), p = torre.attributes.position
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.05) p.setY(i, p.getY(i) - (0.18 + 0.16 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 1 + 0.6)) * ((p.getY(i) - 0.05) / 0.26))
    torre.computeVertexNormals()
    const muro = (l: number, h: number, x: number, z: number, r: number): [THREE.BufferGeometry, string] => [new THREE.BoxGeometry(l, h, 0.07).rotateY(r).translate(x, h / 2 - 0.31, z), "#d9bd8c"]
    this.semina(unisci([[torre, "#dcc293"], muro(0.42, 0.3, 0.42, 0.02, 0.2), muro(0.26, 0.2, 0.78, 0.1, 0.35), muro(0.22, 0.36, -0.33, -0.05, -0.2)]), [{ p: [0.92, 1.98, -2.35], s: [1.05, 1.05] }],
      "if (!gl_FrontFacing) { n = -n; c *= .6; } c *= .88 + .2 * rumore(vec2(vP.x * 40.0, vP.y * 60.0)); c = tempera(c, n);")
  }
}
