// Una gola iblea: due versanti a gradoni di calcare e il fiume in mezzo. La usano Pantalica (anapo.ts) e Cavagrande (cavagrande.ts).
import * as THREE from "three"
import { DEBOLE } from "@/servizi/leggero"
import { FINE, rumore } from "@/sezioni/privati/scena3d/stile"
import { Paesaggio } from "./paesaggio"

/** La gola va da z = DAVANTI (alle spalle di chi guarda) a z = FONDO. */
const DAVANTI = 6.4
export const FONDO = -13

const ACQUA = /* glsl */ `
  varying vec3 vP; varying float vL, vG, vF; // vL: -1 e 1 sulle rive; vG: quanto è un laghetto; vF: cascatella
  void main(){
    float riva = abs(vL), z = vP.z - uT * .34;
    // Pennellate lunghe che scendono con la corrente, più svelte in mezzo; nei laghetti l'acqua è quasi ferma
    float o = mix(rumore(vec2(vL * 4.0 + 3.0, z * 2.6)) * .5 + rumore(vec2(vL * 9.0, (vP.z - uT * .5) * 6.0)) * .5,
      rumore(vec2(vP.x * 5.0 + sin(uT * .3) * .4, vP.z * 9.0 - uT * .25)) * .6 + rumore(vec2(vP.x * 11.0, vP.z * 19.0 - uT * .5)) * .4, vG);
    vec3 c = mix(mix(vec3(.05, .34, .36), vec3(.02, .40, .42), vG), mix(vec3(.24, .58, .48), vec3(.36, .74, .62), vG), smoothstep(.25, 1.0, riva));
    c = mix(c, c * 1.45 + .03, smoothstep(.55, .6, o) * mix(1.0, .55, vG));
    c = mix(c, c * .78, smoothstep(.40, .35, o) * mix(1.0, .6, vG));
    // Le rapide: qua e là l'acqua si increspa di bianco
    float rapida = smoothstep(.56, .74, rumore(vec2(vP.z * 1.1 + 8.0, 2.0))) * (1.0 - vG);
    c = mix(c, vec3(.90, .95, .88), smoothstep(.62, .68, rumore(vec2(vL * 7.0, (vP.z - uT * .62) * 9.0))) * rapida * .85);
    c = mix(c, vec3(.86, .92, .82), smoothstep(.80, .9, riva + (rumore(vec2(vP.z * 13.0 - uT * .8, 1.0)) - .5) * .22) * .6 * (1.0 - vG * .6));
    // Le cascatelle fra un laghetto e l'altro, e la schiuma ai loro piedi
    float fili = rumore(vec2(vP.x * 26.0, vP.y * 5.0 + uT * 2.4)) * .6 + rumore(vec2(vP.x * 55.0, vP.y * 9.0 + uT * 3.2)) * .4;
    c = mix(c, mix(vec3(.38, .68, .68), vec3(.95, .98, .95), smoothstep(.36, .54, fili)), smoothstep(.1, .5, vF));
    c = aria(c, vP);
    ${FINE}
  }`

type Punto = [number, number]
export type Forma = {
  /** x del fiume a una certa z. */
  fiume: (z: number) => number
  /** Mezza larghezza dell'acqua, e quota dell'acqua. */
  mezza: (z: number) => number
  livello: (z: number) => number
  /** 0 = acqua che corre, 1 = laghetto. */
  lago: (z: number) => number
  /** Il profilo di un versante, dall'acqua all'altopiano: distanza dalla riva, altezza, gradone (0 = nessuno).
   * Fra due punti dello stesso gradone c'è una parete di roccia, altrove il terreno è verde. */
  profilo: number[][]
  /** Quanto le pareti cambiano altezza lungo la gola: la più bassa e la più alta, rispetto al profilo. */
  pareti: [number, number]
  tombe?: boolean
}

export abstract class Gola extends Paesaggio {
  protected abstract forma: Forma

  /** Il profilo a una certa z, irregolare come la roccia vera. verso = -1 riva sinistra, 1 riva destra. */
  private versante(z: number, verso: number): Punto[] {
    const { profilo, pareti: [bassa, alta] } = this.forma, seme = verso > 0 ? 40 : 0, gradoni = [0, 1, 2, 3]
    const largo = gradoni.map((g) => (g ? (rumore(z * 0.8 + seme, g * 7.3) - 0.5) * 0.62 + (rumore(z * 4.5 + seme, g * 3.1) - 0.5) * 0.13 + (rumore(z * 14 + seme, g) - 0.5) * 0.035 : 0))
    // Qua e là la parete si abbassa e lascia passare il verde
    const parete = gradoni.map((g) => Math.min(alta, Math.max(bassa, rumore(z * 0.55 + seme, g * 11.7 + 3) * 2.1 - 0.15)))
    const m = this.forma.mezza(z), l = this.forma.livello(z)
    let prima = 0
    return profilo.map(([d, h, g], i) => {
      let y = h + (i > 1 ? (rumore(z * 0.6 + seme, i * 1.7) - 0.5) * 0.12 : 0)
      if (i && g && profilo[i - 1][2] === g) y = prima + (h - profilo[i - 1][1]) * parete[g]
      prima = y
      // Vicino all'acqua il terreno segue la forma della riva, più su sempre meno
      return [d + largo[g] + m * Math.max(0.35, 1 - i * 0.12) + (i ? 0 : (rumore(z * 2.4 + seme, 5) - 0.5) * 0.1), y + l]
    })
  }
  /** Un punto del terreno: riva, z, tratto del profilo e quanto si è avanti nel tratto (0..1). */
  protected suolo(verso: number, z: number, tratto: number, t: number): [number, number, number] {
    const p = this.versante(z, verso), [a, b] = [p[tratto], p[tratto + 1]]
    return [this.forma.fiume(z) + verso * (a[0] + (b[0] - a[0]) * t), a[1] + (b[1] - a[1]) * t, z]
  }

  protected creaVersanti() {
    const n = DEBOLE ? 220 : 400, { profilo } = this.forma
    this.terreno([-1, 1].map((verso) => ({
      rovescia: verso < 0,
      righe: Array.from({ length: n + 1 }, (_, j) => {
        // Più fitto vicino a chi guarda
        const z = DAVANTI + (FONDO - DAVANTI) * Math.pow(j / n, 1.25), x = this.forma.fiume(z)
        return { lungo: z, p: this.versante(z, verso).map(([d, h]) => [x + verso * d, h, z]) }
      }),
    })), profilo.slice(1).map((p, i) => p[2] > 0 && p[2] === profilo[i][2]), this.forma.tombe)
  }

  protected creaFiume() {
    const righe = 420, pos: number[] = [], lat: number[] = [], che: number[] = [], ind: number[] = [], { fiume, livello, lago } = this.forma
    for (let j = 0; j <= righe; j++) {
      const z = DAVANTI + (FONDO - DAVANTI) * Math.pow(j / righe, 1.2), y = livello(z), cade = Math.abs(livello(z + 0.02) - livello(z - 0.02)) / 0.04
      const riva = [this.versante(z, -1)[0][0] + 0.07, this.versante(z, 1)[0][0] + 0.07]
      for (let i = 0; i <= 6; i++) {
        const l = i / 3 - 1
        pos.push(fiume(z) + l * riva[l < 0 ? 0 : 1], y + 0.004, z)
        lat.push(l)
        che.push(lago(z), cade)
        if (j < righe && i < 6) ind.push(j * 7 + i, j * 7 + i + 1, j * 7 + i + 7, j * 7 + i + 1, j * 7 + i + 8, j * 7 + i + 7)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute("aLato", new THREE.Float32BufferAttribute(lat, 1))
    g.setAttribute("aChe", new THREE.Float32BufferAttribute(che, 2))
    g.setIndex(ind)
    this.metti(g, this.mat(
      `attribute float aLato; attribute vec2 aChe; varying vec3 vP; varying float vL, vG, vF;
      void main(){ vP = position; vL = aLato; vG = aChe.x; vF = aChe.y; gl_Position = projectionMatrix * viewMatrix * vec4(position.x, position.y * uSu, position.z, 1.0); }`, ACQUA))
  }
}
