import { useLayoutEffect, type RefObject } from "react"

/**
 * Ogni riga del titolo resta una riga sola: se non ci sta, i caratteri si stringono quanto basta (--riga in apertura.css).
 * Si misura sullo schermo, perché chi ingrandisce i caratteri del telefono ha meno posto di quanto dica la larghezza.
 */
export function useUnaRiga(titolo: RefObject<HTMLElement>, lang: string) {
  useLayoutEffect(() => {
    const el = titolo.current
    if (!el) return
    const largo = (n: Node) => {
      const r = document.createRange()
      r.selectNodeContents(n)
      return r.getBoundingClientRect().width
    }
    const misura = () => {
      el.style.setProperty("--riga", "1")
      let k = 1
      // Due giri: rimpicciolendo, le lettere di Fraunces si allargano un po' e il primo conto non basta.
      for (let i = 0; i < 2; i++) {
        // La frase cambia: conta la più lunga, così la misura dei caratteri non salta.
        const lunga = Math.max(largo(el.firstElementChild!), ...[...el.querySelectorAll(".mp-measure > span")].map(largo))
        k = Math.min(1, (k * (el.clientWidth - 2)) / lunga)
        el.style.setProperty("--riga", k.toFixed(3))
      }
    }
    misura()
    document.fonts?.ready.then(misura)
    window.addEventListener("resize", misura)
    return () => window.removeEventListener("resize", misura)
  }, [titolo, lang])
}
