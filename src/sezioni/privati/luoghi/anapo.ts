// La valle dell'Anapo a Pantalica: gole di calcare a gradoni con le tombe scavate nella roccia, il fiume in fondo.
// Si muovono solo l'acqua e i fiori: orchidee selvatiche ed erica rupicola, che dondolano o volano col vento (andrea, 29/12).
import * as THREE from "three"
import { DEBOLE } from "@/servizi/leggero"
import { caso, passo, rumore } from "@/sezioni/privati/scena3d/stile"
import { erica, orchidea, petalo } from "./fiori"
import { FONDO, Gola } from "./gola"
import { unisci, type Posto } from "./paesaggio"

const fiume = (z: number) => 0.62 * Math.sin(z * 0.62 + 0.5) + 0.24 * Math.sin(z * 1.35 + 1.9)

export class Scena extends Gola {
  protected forma = {
    fiume, mezza: () => 0.17, livello: () => 0, lago: () => 0,
    profilo: [[0, -0.04, 0], [0.18, 0.06, 0], [0.6, 0.13, 0], [0.88, 0.34, 1], [0.93, 0.8, 1], [1.28, 1.02, 2], [1.33, 1.5, 2], [1.75, 1.72, 3], [1.8, 2.12, 3], [2.5, 2.28, 0], [9, 2.7, 0]],
    pareti: [0.18, 1.25] as [number, number], tombe: true,
  }
  protected viste = {
    stretta: { da: [fiume(5.05), 1.62, 5.05], mira: [fiume(1.2) * 0.45, 0.98, 0], fov: 50 },
    larga: { da: [fiume(5.05), 1.62, 5.05], mira: [fiume(1.2) * 0.45, 0.92, 0], fov: 36 },
  } as Gola["viste"]

  protected costruisci() {
    this.creaVersanti()
    this.creaFiume()
    this.creaVerde()
    this.creaFiori()
  }

  /** Platani e salici lungo l'acqua, lecci e macchia sui gradoni, cuscini di erica ai piedi e in cima alle pareti, massi nel fiume. */
  private creaVerde() {
    const alberi: Posto[] = [], macchia: Posto[] = [], cuscini: Posto[] = [], massi: Posto[] = []
    const z = (i: number, k: number) => 4.6 + (FONDO - 4.6) * Math.pow(caso(i, k), 1.5)
    for (let i = 0; i < (DEBOLE ? 60 : 110); i++) {
      const q = z(i, 1), k = 0.75 + caso(i, 3) * 0.6
      if (q > 3.6) continue
      alberi.push({ p: this.suolo(i % 2 ? 1 : -1, q, 1, 0.25 + caso(i, 2) * 0.7), s: [0.085 * k, 0.11 * k], r: caso(i, 4) * 6, c: ["#8aa544", "#a3b552", "#6f9040", "#7b9a4a"][i % 4] })
    }
    for (let i = 0; i < (DEBOLE ? 420 : 900); i++) {
      const q = z(i, 11), tratto = [2, 4, 6, 8, 9][Math.floor(caso(i, 12) * 5)], p = this.suolo(i % 2 ? 1 : -1, q, tratto, tratto === 9 ? caso(i, 13) * 0.4 : 0.1 + caso(i, 13) * 0.8)
      if (rumore(p[0] * 2.4 + 9, q * 2.4) < 0.4) continue
      const k = 0.55 + caso(i, 14) * 0.9
      macchia.push({ p, s: [0.05 * k, 0.048 * k], r: caso(i, 15) * 6, c: ["#4f6a35", "#5f7a3e", "#73874a", "#3f5a34", "#8d9a5c"][Math.floor(caso(i, 16) * 5)] })
    }
    for (let i = 0; i < (DEBOLE ? 70 : 130); i++) {
      // Rupicola: sta sull'orlo dei gradoni, appena sopra o sotto la parete
      const q = z(i, 21), tratto = [2, 4, 6, 8][Math.floor(caso(i, 22) * 4)], k = 0.7 + caso(i, 24) * 0.7
      cuscini.push({ p: this.suolo(i % 2 ? 1 : -1, q, tratto, caso(i, 23) < 0.5 ? 0.04 : 0.94), s: [0.042 * k, 0.03 * k], r: caso(i, 25) * 6, c: ["#d8558f", "#e77fae", "#c4457f"][i % 3] })
    }
    for (let i = 0; i < 46; i++) {
      const q = 4.8 - caso(i, 31) * 10, v = i % 2 ? 1 : -1, k = 0.4 + caso(i, 33) * 0.9
      const riva = this.suolo(v, q, 0, 0.1 + caso(i, 32) * 0.7)
      massi.push({ p: [riva[0], 0.0, q], s: [0.05 * k, 0.034 * k], r: caso(i, 34) * 6, c: ["#d9cdb2", "#c4b799", "#aaa08a"][i % 3] })
    }
    this.chiome(alberi)
    this.chiome(macchia)
    // L'erica: rosa con il verde che traspare
    this.chiome(cuscini, "c = mix(c, vec3(.20, .30, .12), smoothstep(.56, .62, rumore(vP.xy * 90.0 + vP.z * 70.0)) * .7);")
    this.massi(massi)
  }

  /** Le orchidee e l'erica vicine a chi guarda, che dondolano, e quelle che il vento porta in giro per la valle. */
  private creaFiori() {
    const vivo = "if (!gl_FrontFacing) n = -n; c *= .62 + .5 * smoothstep(-.3, .8, dot(n, normalize(SOLE))) + .12 * n.z;"
    const dondola = "float alza = position.y * instanceMatrix[1].y; p.x += sin(uT * 1.2 + piede.z * 4.0 + piede.x * 2.0) * alza * alza * .55 + sin(uT * 2.3 + piede.x * 7.0) * alza * .035;"
    // Una pianta di orchidea: stelo, due foglie alla base, tre fiori
    const pianta: [THREE.BufferGeometry, string][] = [[new THREE.CylinderGeometry(0.05, 0.07, 4.4, 5).translate(0, 2.2, 0), "#7f9a45"]]
    for (const g of [35, -50, 160]) pianta.push([petalo(2.1, 0.42, 0, 0, 0.7).rotateX(0.5).rotateY((g * Math.PI) / 180), "#6f9140"])
    for (const [x, y, z, k] of [[0.35, 2.7, 0.15, 0.8], [-0.35, 3.45, 0.15, 0.72], [0.12, 4.3, 0.1, 0.6]]) for (const [g, c] of orchidea()) pianta.push([g.scale(k, k, k).translate(x, y, z), c])
    const orchidee: Posto[] = [], ericaFitta: Posto[] = []
    for (let i = 0; i < 26; i++) {
      const v = i % 2 ? 1 : -1, q = 4.35 - caso(i, 41) * 2.4, k = 0.03 + caso(i, 43) * 0.016
      orchidee.push({ p: this.suolo(v, q, caso(i, 44) < 0.6 ? 1 : 2, 0.2 + caso(i, 42) * 0.75), s: [k, k], r: (caso(i, 45) - 0.5) * 1.2 })
    }
    for (let i = 0; i < 60; i++) {
      // A ciuffi di cinque rametti
      const c = Math.floor(i / 5), v = c % 2 ? 1 : -1, q = 4.3 - caso(c, 51) * 2.6, [x, y, z] = this.suolo(v, q, 2, 0.55 + caso(c, 52) * 0.4)
      ericaFitta.push({ p: [x + (caso(i, 53) - 0.5) * 0.09, y - 0.01, z + (caso(i, 54) - 0.5) * 0.09], s: [0.055 + caso(i, 55) * 0.025, 0.06 + caso(i, 56) * 0.03], r: i })
    }
    this.semina(unisci(pianta), orchidee, vivo, dondola)
    this.semina(unisci(erica()), ericaFitta, vivo, dondola)

    // Pochi fiori in volo: attraversano la valle da sinistra a destra, girando su se stessi, e ricominciano
    const n = DEBOLE ? 5 : 8
    for (const [forma, seme, grande] of [[unisci(orchidea()), 60, 0.05], [unisci(erica().map(([g, c]) => [g.translate(0, -1.1, 0), c])), 80, 0.043]] as const)
      this.vola(forma, n, vivo, "", (o, i, t) => {
        const k = (caso(i, seme) + i / n + t * (0.032 + caso(i, seme + 1) * 0.014)) % 1, lontano = caso(i, seme + 2)
        const z = 3.5 - lontano * 2.6, mezzo = 1.1 + lontano * 1.4, fase = caso(i, seme + 3) * 6
        o.position.set(fiume(z) * 0.4 + (k * 2 - 1) * mezzo, 0.95 + caso(i, seme + 4) + Math.sin(t * 0.7 + fase) * 0.13 + Math.sin(k * 7 + fase) * 0.16, z + Math.sin(k * 5 + fase) * 0.25)
        o.rotation.set(Math.sin(t * 0.6 + fase) * 0.7 - 0.2, Math.sin(t * 0.45 + fase * 2) * 0.9, fase + t * (i % 2 ? 0.5 : -0.4))
        // Nascono e svaniscono piccoli, senza comparire di colpo
        o.scale.setScalar(grande * (0.75 + caso(i, seme + 5) * 0.5) * passo(0, 0.08, k) * passo(1, 0.92, k) + 1e-5)
      })
  }
}
