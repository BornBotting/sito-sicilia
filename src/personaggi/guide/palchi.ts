// Sul telefono Anna e Andre hanno un posto fisso in ogni sezione, appoggiato alla pagina come un'immagine: scorre con lei.
// Lo spazio lo tiene libero spazi.css (html[data-guide]). Quando il posto di prima è quasi fuori e quello nuovo si vede bene, ci saltano.
import type { Riga } from "./posto"

/** Sotto questa larghezza i personaggi stanno sui palchi; sopra, sulle righe libere (posto.ts). */
export const telefono = () => innerWidth < 900

/** Nome (è anche la scena), elemento, bordo su cui poggiano, quanto più in basso, se stanno a destra, fin dove passeggiano. */
const PALCHI: [string, string, "top" | "bottom", number, boolean, number][] = [
  // Entrano qui: prima ci sono Anna e Andre in grande (Chi siamo)
  ["mappa", ".pv-riquadro", "bottom", -8, false, 0],
  ["carosello", ".pv", "bottom", -8, true, -170],
  ["cestino", ".pp-picnic", "bottom", -8, true, -170],
  ["foto", "#gruppi .polaroid", "top", 4, true, -170],
  ["uscite", ".outing", "top", 2, true, -170],
  ["gruppi", "#gruppi", "bottom", -8, true, -170],
  ["regole", ".policy", "top", 2, true, -170],
  ["come", ".how", "bottom", -8, true, -170],
  ["stelle", ".about", "bottom", -8, true, -170],
  ["contatti", ".foot .legal", "top", 54, true, -170],
]

export type Posto = { nome: string; riga: Riga; y: number; visto: boolean }

/** Il bordo di sotto della barra. */
export const sottoBarra = () => document.querySelector(".nv")?.getBoundingClientRect().bottom ?? 0

/** Dove stanno adesso: al posto di prima finché va bene, o in quello nuovo che si vede meglio. null = non sono ancora entrati.
 * fermi = non si cambia posto (gag, salto); w, h = misure della coppia. */
export function palcoOra(prima: string, fermi: boolean, w: number, h: number): Posto | null {
  const alto = sottoBarra(), H = innerHeight
  // In fondo alla pagina l'ultimo posto può restare più in basso del solito
  const fondo = scrollY + H > document.documentElement.scrollHeight - 30, basso = fondo ? H : H - 10
  // Finché al posto di prima si vedono ancora, quello nuovo deve essere entrato bene nello schermo, e una volta lì ci restano finché
  // non sono usciti del tutto: chi si ferma proprio sul confine e muove appena il dito non li fa saltare avanti e indietro.
  const qui = PALCHI.find(([nome]) => nome === prima), b = qui && document.querySelector(qui[1])?.getBoundingClientRect()
  const yPrima = b ? b[qui[2]] + qui[3] : -1
  const entra = !fondo && yPrima > alto + h * 0.5 && yPrima - h < H ? H - 60 : basso
  // Alla mappa la prima volta il posto vale da poco prima che si veda: così ci cadono appena entra nello schermo.
  let ora: Posto | null = null, meglio: Posto | null = null, costo = Infinity
  for (const [nome, q, lato, giu, destra, da] of PALCHI) {
    let el = document.querySelector(q), l = lato, g = giu
    if (!el || el.hasAttribute("data-chiusa")) continue
    // Con la mappa aperta il posto sotto il carosello sparisce: coincide con quello della mappa, e lì passeggiavano mentre si sceglieva
    if (nome === "carosello" && document.querySelector(".pv-riquadro:not([data-chiusa])")) continue
    let y = el.getBoundingClientRect()[l] + g
    if (nome === "mappa" && el.getAttribute("data-vista") === "etna") {
      // Dentro l'Etna stanno sul riquadro del tour, appena il riquadro si è aperto abbastanza
      const pannello = el.querySelector(".gi-pannello"), su = pannello?.getBoundingClientRect().top ?? Infinity
      if (pannello && su < y) [el, l, g, y] = [pannello, "top", 0, su]
    }
    const x = destra ? innerWidth - w - 14 : 12
    const p: Posto = { nome, riga: { el, lato: l, giu: g, x, da: x + da, bolla: null }, y, visto: y > alto && y - h < H }
    if (nome === prima) {
      ora = p
      if (fermi || (y > (nome === "mappa" ? alto + h * 0.6 : H * 0.3) && y < H + h)) return p
    } else if (y > alto + h + 10 && y < (nome === "gruppi" ? basso : !prima && nome === "mappa" ? H + h : entra) && Math.abs(y - H * 0.6) < costo) [meglio, costo] = [p, Math.abs(y - H * 0.6)]
  }
  return meglio ?? ora
}
