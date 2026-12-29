// Le righe della pagina su cui poggiano i piedi: a che altezza sono adesso, e quali sono obbligate.
import type { Riga } from "./posto"

/** Le finestre e la giornata sull'Etna hanno una riga sola, obbligata. */
export const FISSE: Record<string, [string, "top" | "bottom"]> = {
  alba: [".gi-pannello", "top"], mare: [".gi-pannello", "top"], tramonto: [".gi-pannello", "top"], sera: [".gi-pannello", "top"],
  luogo: ['[data-di="luogo"] .gi-pannello', "top"],
  inviato: [".bk", "top"],
  // Sulla mappa stanno sempre a sinistra, dove arrivano la prima volta: chi sta scegliendo non deve vederli girare.
  mappa: [".pv-riquadro", "top"],
  // Il picnic: hanno il loro spazio sotto proposta e regalo
  cestino: [".pp-picnic", "bottom"],
}

/** Altezza della riga sullo schermo (senza riga: il fondo); null se non si vede più bene. */
export function altezza(r: Riga | null): number | null {
  if (!r) return innerHeight - 4
  if (!r.el.isConnected) return null
  const b = r.el.getBoundingClientRect()
  const y = b[r.lato] + r.giu
  return b.width && y > 150 && y < innerHeight - 3 ? y : null
}
/** La riga obbligata di una scena, se ce l'ha. x = null: ci si mette dove dice la scena. */
export function obbligata(scena: string): Riga | null {
  const el = FISSE[scena] && document.querySelector(FISSE[scena][0])
  if (!el) return null
  // Sulla mappa i piedi poggiano sul mare, a due terzi d'altezza
  const giu = scena === "mappa" ? Math.round(el.getBoundingClientRect().height * 0.66) : 0
  return { el, lato: FISSE[scena][1], giu, x: -1, da: -1, bolla: null }
}

export const uguali = (a: Riga | null, b: Riga | null) => a?.el === b?.el && a?.lato === b?.lato && Math.abs((a?.giu ?? 0) - (b?.giu ?? 0)) < 4
