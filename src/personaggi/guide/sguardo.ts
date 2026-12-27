// Cosa sta guardando la persona: da qui dipende la scena di Anna e Andre. Legge la pagina dalle sue classi, senza toccarla.

const TAPPE: Record<string, string> = { "alba-etna": "alba", "avventura-acqua": "mare", "tramonto-etna": "tramonto", "tailor-made": "sera" }

/** Sul telefono la scena è quella del loro posto (palchi.ts), quando si vede; null = resta quella di prima. */
export function scenaTelefono(posto: { nome: string; visto: boolean }): string | null {
  if (document.querySelector(".bk, .sh")) return scenaOra()
  if (!posto.visto) return null
  if (posto.nome === "mappa" && document.querySelector('.pv-riquadro[data-vista="etna"]')) return tappaOra()
  return posto.nome === "cestino" && document.querySelector(".tv[data-aperto]") ? "cestinoAperto" : posto.nome
}
const tappaOra = () => TAPPE[document.querySelector(".gi-scheda[data-on]")?.getAttribute("data-id") ?? ""] ?? "alba"

/** Cosa sta guardando la persona: prima le finestre aperte, poi ciò che sta al centro dello schermo. */
export function scenaOra(): string | null {
  if (document.querySelector(".bk-done")) return "inviato"
  if (document.querySelector(".bk")) return "modulo"
  // Con una scheda aperta restano dov'erano, dietro il velo: portarli lì sopra confondeva.
  if (document.querySelector(".sh")) return null
  const meta = innerHeight / 2
  const qui = (q: string) => {
    const r = document.querySelector(q)?.getBoundingClientRect()
    return !!r && r.top <= meta && r.bottom > meta
  }
  if (qui(".pv-riquadro")) {
    if (document.querySelector('.pv-riquadro[data-vista="etna"]')) return tappaOra()
    return "mappa"
  }
  if (qui(".pv-carosello")) return "carosello"
  // Prima della mappa non ci sono ancora: li si trova lì
  if (qui("#privati")) {
    const r = document.querySelector(".pv-riquadro")!
    return r.hasAttribute("data-chiusa") ? "carosello" : r.getBoundingClientRect().top > meta ? "prima" : "mappa"
  }
  if (qui("#coppie")) return document.querySelector(".tv[data-aperto]") ? "cestinoAperto" : "cestino"
  if (qui("#gruppi")) return "gruppi"
  if (qui(".how")) return "come"
  if (qui(".about")) return "stelle"
  if (qui(".foot")) return "contatti"
  return "prima"
}

/** Pantalica è il loro posto preferito: se la si sceglie (mappa, carosello, scheda o modulo) fanno festa. */
export function preferito(scena: string): boolean {
  const q: Record<string, string> = { modulo: ".bk", carosello: ".cf-card[data-center]", mappa: ".si-punto[data-on]" }
  return !!q[scena] && !!document.querySelector(q[scena] + '[data-id="pantalica"]')
}
