import { useLayoutEffect, type RefObject } from "react"

/**
 * Tiene su una riga sola il titolo e la frase dell'apertura: se non ci stanno, i caratteri si stringono quanto basta (--riga in apertura.css).
 * Si misura sullo schermo, perché chi ingrandisce i caratteri del telefono ha meno posto di quanto dica la larghezza.
 */
export function useUnaRiga(box: RefObject<HTMLElement | null>, lang: string) {
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const largo = (n: Node) => {
      const r = document.createRange()
      r.selectNodeContents(n)
      return r.getBoundingClientRect().width
    }
    const titolo = el.querySelector<HTMLElement>("h1")!, frase = el.querySelector<HTMLElement>(".hero-frase")!
    const misura = () => {
      const adatta = (e: HTMLElement, quanto: () => number) => {
        e.style.setProperty("--riga", "1")
        e.style.setProperty("--riga", Math.min(1, (e.clientWidth - 2) / quanto()).toFixed(3))
      }
      adatta(titolo, () => Math.max(...[...titolo.children].map(largo)))
      // La frase cambia: conta la più lunga, così la misura dei caratteri non salta.
      adatta(frase, () => largo(frase.firstElementChild!) + Math.max(...[...frase.querySelectorAll(".mp-measure > span")].map(largo)))
    }
    misura()
    document.fonts?.ready.then(misura)
    window.addEventListener("resize", misura)
    return () => window.removeEventListener("resize", misura)
  }, [box, lang])
}
