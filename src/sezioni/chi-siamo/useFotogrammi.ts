import { useEffect } from "react"

/** Disegna a ogni fotogramma finché la scena è in vista; t = millisecondi passati a guardarla. */
export function useFotogrammi(box: { current: Element | null }, disegna: (t: number, el: Element) => void) {
  useEffect(() => {
    const el = box.current!, figura = el.closest("figure")!
    const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches
    let visto = false, raf = 0, prima = 0, passati = 0
    const passo = (ora: number) => {
      if (figura.hasAttribute("data-on") && !document.hidden) passati += Math.min(50, ora - (prima || ora))
      prima = ora
      disegna(fermo ? 2000 : passati, el)
      if (visto && !fermo) raf = requestAnimationFrame(passo)
    }
    const occhio = new IntersectionObserver(([e]) => {
      visto = e.isIntersecting
      cancelAnimationFrame(raf)
      prima = 0
      if (visto) raf = requestAnimationFrame(passo)
    })
    disegna(fermo ? 2000 : 0, el)
    occhio.observe(figura.querySelector(".palco")!)
    return () => (occhio.disconnect(), cancelAnimationFrame(raf))
  }, [])
}
