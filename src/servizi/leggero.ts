// Quanto può chiedere il sito a chi lo apre: si decide una volta, all'inizio.
import "@/comuni/leggero.css"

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
/** Ferma le animazioni di questi pezzi della pagina mentre non si vedono ([data-fuori] in comuni/leggero.css), e segna quelli a più di mezzo
 * schermo di distanza ([data-lontano]): le loro scene non si disegnano (vignette.css). */
export function fermaFuori(pezzi: Iterable<Element>) {
  if (!("IntersectionObserver" in window)) return () => {}
  const occhi = [["data-fuori", "80px 0px"], ["data-lontano", "50% 0px"]].map(([segno, rootMargin]) => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.toggleAttribute(segno, !e.isIntersecting)), { rootMargin })
    for (const p of pezzi) io.observe(p)
    return io
  })
  return () => occhi.forEach((io) => io.disconnect())
}
