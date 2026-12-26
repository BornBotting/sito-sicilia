import { useEffect, type RefObject } from "react"

/** Scorrendo, la foto dell'apertura scende più piano della pagina e si ingrandisce appena. */
export function useParallasse(foto: RefObject<HTMLDivElement>, reduced: boolean) {
  useEffect(() => {
    let raf = 0, primaY = -1
    const frame = () => {
      raf = 0
      const img = foto.current
      if (img && !reduced) {
        const r = (img.closest(".hero") as HTMLElement).getBoundingClientRect()
        const y = Math.min(Math.max(-r.top, 0), r.height)
        if (y !== primaY) img.style.transform = "translate3d(0," + (y * 0.3).toFixed(1) + "px,0) scale(" + (1 + y / r.height / 12).toFixed(4) + ")"
        primaY = y
      }
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    frame()
    window.addEventListener("scroll", on, { passive: true })
    window.addEventListener("resize", on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", on)
      window.removeEventListener("resize", on)
    }
  }, [foto, reduced])
}
