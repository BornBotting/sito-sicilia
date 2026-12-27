// Il puntatore laser: indica solo l'Etna sulla mappa. L'altra volta è la gag: Andre punta "Prenota" e Anna lo sgrida.
import { telefono } from "./palchi"
import type { Linea } from "./posto"

export const LASER_ETNA = '.si-punto[data-id="etna"], .si-entra'
export const LASER_PRENOTA = ".outings .o-side a"

/** Il bersaglio del laser, se si vede. */
export function bersaglio(q: string) {
  const el = document.querySelector(q)
  // la mappa chiusa esiste già, ma non si vede
  const b = el?.closest("[data-chiusa]") ? null : el?.getBoundingClientRect()
  return b && b.width && (telefono() ? b.top > 88 : b.bottom > 90) && b.top < innerHeight - 20 && b.right > 20 && b.left < innerWidth - 20 ? b : null
}

/** Dove passa (o ripasserà fra poco) il laser, così il fumetto non ci si mette sopra. Nella gag balla: contano i due estremi. */
export function percorsoLaser(due: NodeListOf<SVGSVGElement>, q: string): Linea[] {
  const b = q && due.length > 1 ? bersaglio(q) : null
  if (!b) return []
  const gag = q === LASER_PRENOTA, destra = b.left + b.width / 2 >= due[0].getBoundingClientRect().right
  const a = due[destra && !gag ? 1 : 0].getBoundingClientRect(), s = a.width / 70
  return (gag ? [0.2, 0.8] : [0.25, 0.75]).map((k) => [a.left + (destra ? 48 : 22) * s, a.top + 50 * s, b.left + b.width * k, b.top + b.height / 2])
}

/** Alza il braccio verso il bersaglio e tira il raggio dalla mano fino al suo bordo. Vero se il bersaglio si vede. */
export function mira(due: NodeListOf<SVGSVGElement>, raggio: SVGSVGElement, q: string, avanti: number, gag: boolean): boolean {
  const b = bersaglio(q)
  if (!b) return false
  // Punta chi sta dal lato del bersaglio, così il raggio non attraversa l'altro.
  const destra = b.left + b.width / 2 >= due[0].getBoundingClientRect().right
  // Nella gag è sempre Andre, di nascosto dietro la schiena di Anna.
  const chi = due[destra && !gag ? 1 : 0]
  due.forEach((pg) => pg !== chi && pg.querySelectorAll<SVGGElement>(".pg-br").forEach((br) => (br.style.transform = "")))
  const a = chi.getBoundingClientRect()
  const s = a.width / 70
  const spalla = { x: a.left + (destra ? 48 : 22) * s, y: a.top + 50 * s }
  const dentro = (v: number, da: number, fino: number) => Math.max(da, Math.min(fino, v))
  const fine = { x: dentro(spalla.x, b.left + b.width * 0.25, b.right - b.width * 0.25), y: dentro(spalla.y, b.top + b.height * 0.3, b.bottom - b.height * 0.3) }
  if (gag) {
    // Lo fa ballare sul pulsante, per farsi notare
    const t = performance.now()
    fine.x = b.left + b.width * (0.5 + 0.3 * Math.sin(t / 170))
    fine.y = b.top + b.height * (0.5 + 0.18 * Math.cos(t / 110))
  }
  const verso = Math.atan2(fine.y - spalla.y, fine.x - spalla.x)
  // A riposo il braccio punta in basso, un poco in fuori: 82 gradi a destra, 98 a sinistra.
  const braccio = chi.querySelector<SVGGElement>(destra ? ".pg-br.pg-dx" : ".pg-br.pg-sx")!
  chi.querySelector<SVGGElement>(destra ? ".pg-br.pg-sx" : ".pg-br.pg-dx")!.style.transform = ""
  braccio.style.transform = `rotate(${(verso * 180) / Math.PI - (destra ? 82 : 98)}deg)`
  const punta = { x: spalla.x + Math.cos(verso) * 36 * s, y: spalla.y + Math.sin(verso) * 36 * s }
  const k = Math.min(1, avanti)
  const x2 = punta.x + (fine.x - punta.x) * k, y2 = punta.y + (fine.y - punta.y) * k
  raggio.querySelectorAll("line").forEach((l) => {
    l.setAttribute("x1", punta.x.toFixed(1))
    l.setAttribute("y1", punta.y.toFixed(1))
    l.setAttribute("x2", x2.toFixed(1))
    l.setAttribute("y2", y2.toFixed(1))
  })
  raggio.querySelectorAll("circle").forEach((c) => {
    c.setAttribute("cx", x2.toFixed(1))
    c.setAttribute("cy", y2.toFixed(1))
  })
  const penna = raggio.querySelector("path")!
  penna.setAttribute("d", `M${spalla.x + Math.cos(verso) * 27 * s} ${spalla.y + Math.sin(verso) * 27 * s}L${punta.x} ${punta.y}`)
  penna.style.strokeWidth = String(4 * s)
  return true
}
