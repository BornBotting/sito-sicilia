// La linea tra Anna e Andre si trascina col dito o col mouse (e con le frecce della tastiera). All'inizio dondola una volta, per farsi capire.
import { useCallback, useEffect, useRef, type KeyboardEvent, type RefObject } from "react"

const MIN = 0.26, MAX = 0.74

export function useLinea(palco: RefObject<HTMLDivElement | null>, reduced: boolean) {
  const ora = useRef(0.5)
  const toccata = useRef(false)
  const metti = useCallback((v: number) => {
    const p = palco.current!
    ora.current = Math.min(MAX, Math.max(MIN, v))
    p.style.setProperty("--s", ora.current.toFixed(3))
    p.querySelector(".hero-manico")!.setAttribute("aria-valuenow", String(Math.round(ora.current * 100)))
  }, [palco])

  useEffect(() => {
    const p = palco.current!
    let x0 = 0, s0 = 0, id = -1, preso = false
    const giu = (e: PointerEvent) => {
      if (e.button) return
      ;[id, x0, s0, preso, toccata.current] = [e.pointerId, e.clientX, ora.current, false, true]
      p.removeAttribute("data-dondola")
    }
    const sposta = (e: PointerEvent) => {
      if (e.pointerId !== id || (!preso && Math.abs(e.clientX - x0) < 6)) return
      preso = true
      p.setAttribute("data-preso", "")
      metti(s0 + (e.clientX - x0) / p.clientWidth)
    }
    const su = () => {
      id = -1
      p.removeAttribute("data-preso")
    }
    p.addEventListener("pointerdown", giu)
    addEventListener("pointermove", sposta)
    addEventListener("pointerup", su)
    addEventListener("pointercancel", su)
    const giri = reduced ? [] : [[900, 0.6], [1600, 0.41], [2300, 0.5]].map(([ms, v]) => setTimeout(() => !toccata.current && metti(v), ms))
    if (!reduced) p.setAttribute("data-dondola", "")
    const fine = setTimeout(() => p.removeAttribute("data-dondola"), 3200)
    return () => {
      giri.forEach(clearTimeout)
      clearTimeout(fine)
      p.removeEventListener("pointerdown", giu)
      removeEventListener("pointermove", sposta)
      removeEventListener("pointerup", su)
      removeEventListener("pointercancel", su)
    }
  }, [palco, reduced, metti])

  return (e: KeyboardEvent) => {
    const passo = e.key === "ArrowLeft" ? -0.08 : e.key === "ArrowRight" ? 0.08 : 0
    if (!passo) return
    e.preventDefault()
    toccata.current = true
    metti(ora.current + passo)
  }
}
