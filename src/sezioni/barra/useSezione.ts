import { useEffect, useState } from "react"
import { VOCI } from "./voci"

/** Dove si è nella pagina: active = la sezione corrente, compact = l'apertura è passata e la barra si chiude. */
export function useSezione() {
  const [compact, setCompact] = useState(false)
  const [active, setActive] = useState("")
  useEffect(() => {
    const end = document.querySelector(".hero-end")
    if (!end) return
    // Sezione corrente: l'ultima il cui inizio ha superato una linea poco sotto la barra.
    // Calcolata a ogni scroll (non con IntersectionObserver), cosi' una sezione corta
    // o uno schermo alto non lasciano evidenziata la sezione successiva.
    let raf = 0
    const spy = () => {
      raf = 0
      // Il segnaposto in fondo all'apertura è passato sotto la barra: vale anche con scorrimenti molto veloci.
      // Sul telefono la barra si chiude subito, altrimenti i pulsanti le passano sotto e non si legge niente.
      const fine = end.getBoundingClientRect().top
      // Una volta chiusa si riapre solo proprio in cima: muovendo appena il dito non deve accendersi e spegnersi.
      setCompact((compatta) => fine < 100 || (window.innerWidth < 980 && window.scrollY > (compatta ? 4 : 24)))
      const line = Math.min(window.innerHeight * 0.3, 260)
      let cur = ""
      for (const x of VOCI) {
        const el = document.getElementById(x.id)
        if (!el) continue
        const r = el.getBoundingClientRect()
        if (r.top <= line && r.bottom > 0) cur = x.id
      }
      setActive(cur)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(spy)
    }
    spy()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])
  return { active, compact }
}
