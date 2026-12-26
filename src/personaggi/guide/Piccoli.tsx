// Quando far entrare Anna e Andre in piccolo. Il loro codice (Guide.tsx) si scarica solo allora.
import { useEffect, useState, type ComponentType } from "react"
import "./spazi.css"

// Anna e Andre in piccolo: per ora solo nell'anteprima ("1") e nella pagina di prova online ("online").
export const PICCOLI = !!import.meta.env.VITE_ANTEPRIMA

/** Entrano dai tour privati in giù: si scaricano solo quando manca circa una schermata, e all'inizio non pesano. */
export function Piccoli() {
  const [Guide, setGuide] = useState<ComponentType | null>(null)
  useEffect(() => {
    const arrivo = document.getElementById("privati")
    if (!arrivo) return
    const carica = () => import("./Guide").then((m) => setGuide(() => m.default), () => {}) // senza rete il sito va avanti senza di loro
    if (!("IntersectionObserver" in window)) return void carica()
    // Il margine sopra è enorme perché vale anche se la sezione è già stata superata
    const occhio = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      occhio.disconnect()
      void carica()
    }, { rootMargin: "100000px 0px 100% 0px" })
    occhio.observe(arrivo)
    return () => occhio.disconnect()
  }, [])
  return Guide && <Guide />
}

/** Lo spazio per loro c'è da subito: se arrivasse dopo, la pagina si sposterebbe sotto il dito. Da chiamare prima di mostrare la pagina. */
export const tieniSpazio = () => document.documentElement.setAttribute("data-guide", "")
