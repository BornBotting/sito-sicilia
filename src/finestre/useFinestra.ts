// Quello che fanno tutte le finestre aperte sopra la pagina: si chiudono con Esc e con "indietro", intanto la pagina sotto sta ferma,
// e chiudendosi riportano il fuoco dov'era (chi usa la tastiera non ricomincia dalla cima).
import { useEffect } from "react"
import { useIndietro } from "./useIndietro"
import "./finestre.css"

/** onClose deve restare la stessa funzione (useCallback). attiva = false quando sopra ce n'è un'altra: Esc deve chiudere solo quella. */
export function useFinestra(onClose: () => void, attiva = true) {
  useIndietro(onClose)
  useEffect(() => {
    const prima = document.activeElement as HTMLElement | null
    return () => prima?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    if (!attiva) return
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", key)
    const html = document.documentElement
    const was = html.style.overflow
    html.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", key)
      html.style.overflow = was
    }
  }, [onClose, attiva])
}
