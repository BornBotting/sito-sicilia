// Sul telefono Anna e Andre hanno un posto fisso in ogni sezione, appoggiato alla pagina come un'immagine: scorre con lei e non sparisce mai.
// Lo spazio lo tiene libero guide.css (html[data-guide]). Cambiano posto solo quando quello di prima è uscito dallo schermo.
import type { Riga } from "./posto"

/** Nome (è anche la scena), elemento, bordo su cui poggiano, quanto più in basso, se stanno a destra, da che distanza arrivano camminando. */
const PALCHI: [string, string, "top" | "bottom", number, boolean, number][] = [
  ["mappa", ".pv-riquadro", "bottom", -8, false, 90],
  ["carosello", ".pv", "bottom", -8, true, -110],
  ["cestino", ".couples .pp-link", "top", 2, true, -110],
  ["uscite", ".outing", "top", 2, true, -110],
  ["gruppi", "#gruppi", "bottom", -8, true, -60],
  ["come", ".how", "bottom", -8, true, -110],
  ["chiSiamo", ".person", "top", 2, true, -110],
  ["fiducia", ".trust li", "top", 2, false, 110],
  ["contatti", ".foot .legal", "top", 54, true, -110],
]

export type Posto = { nome: string; riga: Riga; y: number; visto: boolean }

/** Dove stanno adesso. prima = il nome del palco di prima, che resta il loro finché si vede; w, h = misure della coppia. */
export function palcoOra(prima: string, w: number, h: number): Posto | null {
  const alto = document.querySelector(".nv")?.getBoundingClientRect().bottom ?? 0
  let meglio: Posto | null = null, costo = Infinity
  for (const [nome, q, lato, giu, destra, da] of PALCHI) {
    let el = document.querySelector(q), l = lato, g = giu
    if (!el) continue
    let y = el.getBoundingClientRect()[l] + g
    if (nome === "mappa" && el.getAttribute("data-vista") === "etna") {
      // Dentro l'Etna stanno sul riquadro del tour, appena il riquadro si è aperto abbastanza
      const pannello = el.querySelector(".gi-pannello"), su = pannello?.getBoundingClientRect().top ?? Infinity
      if (pannello && su < y) [el, l, g, y] = [pannello, "top", 0, su]
    }
    const visto = y > alto && y - h < innerHeight
    const x = destra ? innerWidth - w - 14 : 12
    const p: Posto = { nome, riga: { el, lato: l, giu: g, x, da: x + da, bolla: null }, y, visto }
    if (nome === prima && visto) return p
    const c = Math.abs(y - innerHeight * 0.7) + (visto ? 0 : 1e5)
    if (c < costo) [meglio, costo] = [p, c]
  }
  return meglio
}
