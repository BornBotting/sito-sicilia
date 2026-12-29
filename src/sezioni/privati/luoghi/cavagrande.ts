// Cavagrande del Cassibile: la gola profonda e i laghetti di acqua verde, uno sotto l'altro, uniti da cascatelle.
// Il più grande, davanti, è tondo come l'Uruvu Tunnu (andrea, 29/12). Si muovono solo l'acqua e tre libellule.
import { DEBOLE } from "@/servizi/leggero"
import { caso, passo, rumore } from "@/sezioni/privati/scena3d/stile"
import { FONDO, Gola } from "./gola"
import { libellule } from "./libellule"
import type { Posto } from "./paesaggio"

/** I laghetti: z del centro e raggio. Fra l'uno e l'altro c'è un salto: più lontano = più in alto. */
const LAGHI = [[4.5, 0.5], [2.35, 0.92], [0.66, 0.54], [-0.62, 0.5], [-1.95, 0.56], [-3.5, 0.6]]
const SALTI = LAGHI.slice(1).map(([z, r], i) => (z + r + LAGHI[i][0] - LAGHI[i][1]) / 2)
const ALTI = [0.12, 0.2, 0.15, 0.17, 0.14]
const fiume = (z: number) => 0.34 * Math.sin(z * 0.8 + 2.6) + 0.12 * Math.sin(z * 1.9)
const corda = (z: number, [c, r]: number[]) => (Math.abs(z - c) < r ? Math.sqrt(1 - ((z - c) / r) ** 2) * r : 0)

export class Scena extends Gola {
  protected forma = {
    fiume,
    mezza: (z: number) => Math.max(0.13, ...LAGHI.map((l) => corda(z, l))),
    livello: (z: number) => SALTI.reduce((y, s, i) => y + ALTI[i] * passo(s + 0.05, s - 0.05, z), 0),
    lago: (z: number) => Math.max(0, ...LAGHI.map(([c, r]) => passo(r * 1.02, r * 0.8, Math.abs(z - c)))),
    // Più stretta e più profonda dell'Anapo: lastre chiare attorno all'acqua, poi pareti alte
    profilo: [[0, -0.05, 1], [0.03, 0.07, 1], [0.34, 0.14, 0], [0.62, 0.42, 2], [0.68, 1.05, 2], [1.05, 1.42, 3], [1.12, 2.3, 3], [1.9, 2.75, 0], [9, 3.3, 0]],
    pareti: [0.45, 1.3] as [number, number],
  }
  protected viste = {
    stretta: { da: [0.05, 2.7, 5.9], mira: [0.0, 0.42, 1.0], fov: 50 },
    larga: { da: [0.05, 2.6, 6.1], mira: [0.0, 0.52, 0.9], fov: 37 },
  } as Gola["viste"]

  protected costruisci() {
    this.creaVersanti()
    this.creaFiume()
    this.creaVerde()
    libellule(this.vola.bind(this), 3, (i) => [fiume(2.35) + (i - 1) * 0.45, 0.42 + i * 0.1, 2.9 - i * 0.35])
  }

  /** Lecci fitti sui fianchi, oleandri vicino all'acqua, massi chiari sulle rive. */
  private creaVerde() {
    const lecci: Posto[] = [], oleandri: Posto[] = [], massi: Posto[] = []
    for (let i = 0; i < (DEBOLE ? 520 : 1150); i++) {
      const q = 4.4 + (FONDO - 4.4) * Math.pow(caso(i, 1), 1.45), tratto = [2, 4, 4, 6, 7][Math.floor(caso(i, 2) * 5)], v = i % 2 ? 1 : -1
      const p = this.suolo(v, q, tratto, tratto === 7 ? caso(i, 3) * 0.3 : 0.12 + caso(i, 3) * 0.8), k = 0.6 + caso(i, 4) * 0.8
      if (rumore(p[0] * 2 + 4, q * 2) < 0.34) continue
      lecci.push({ p, s: [0.062 * k, 0.064 * k], r: caso(i, 5) * 6, c: ["#3f5f33", "#4c6b38", "#5b7a40", "#6c8745", "#35532f"][Math.floor(caso(i, 6) * 5)] })
    }
    for (let i = 0; i < 34; i++) {
      const q = 4.2 - caso(i, 11) * 7, k = 0.7 + caso(i, 12) * 0.6
      oleandri.push({ p: this.suolo(i % 2 ? 1 : -1, q, 2, 0.3 + caso(i, 13) * 0.6), s: [0.055 * k, 0.07 * k], r: i, c: ["#5f8040", "#6c8c48"][i % 2] })
    }
    for (let i = 0; i < 70; i++) {
      const q = 4.8 - caso(i, 21) * 9, k = 0.35 + caso(i, 23) * 1.1
      const [x, y] = this.suolo(i % 2 ? 1 : -1, q, 1, 0.1 + caso(i, 22) * 0.8)
      massi.push({ p: [x, y + 0.005, q], s: [0.055 * k, 0.036 * k], r: caso(i, 24) * 6, c: ["#e9e0c9", "#d9cdb2", "#c9bda0"][i % 3] })
    }
    this.chiome(lecci)
    this.chiome(oleandri, "c = mix(c, vec3(.86, .30, .48), smoothstep(.60, .66, rumore(vP.xy * 70.0 + vP.z * 60.0)));")
    this.massi(massi)
  }
}
