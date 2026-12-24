// Quanto può chiedere il sito a chi lo apre: si decide una volta, all'inizio.
const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } }
const memoria = n.deviceMemory ?? 8 // Safari e Firefox non la dicono
const telefono = matchMedia("(pointer: coarse)").matches

/** Rete molto lenta o risparmio dati attivo: niente scene 3D, restano le figure ferme e le foto. */
export const RISPARMIO = !!n.connection?.saveData || /2g/.test(n.connection?.effectiveType ?? "")
/** Poca memoria o poco processore: le scene 3D ci sono, più semplici e con meno fotogrammi. */
export const DEBOLE = RISPARMIO || memoria <= 2 || (n.hardwareConcurrency || 8) <= 2 || (telefono && memoria <= 4)

/** Da chiamare all'avvio: spegne via CSS gli effetti pesanti sui dispositivi deboli, e ferma le animazioni fuori dallo schermo. */
export function avviaLeggero() {
  document.documentElement.toggleAttribute("data-debole", DEBOLE)
}
/** Ferma le animazioni di questi pezzi della pagina mentre non si vedono (vedi [data-fuori] in nuove.css). */
export function fermaFuori(pezzi: Iterable<Element>) {
  if (!("IntersectionObserver" in window)) return () => {}
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.toggleAttribute("data-fuori", !e.isIntersecting)), { rootMargin: "80px 0px" })
  for (const p of pezzi) io.observe(p)
  return () => io.disconnect()
}
