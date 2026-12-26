// I marker del modulo (vedi src/servizi/segna.ts): aperto, campi toccati (mai cosa ci si scrive) e, se si rinuncia, l'ultimo campo.
import { useEffect, useRef, type FocusEvent } from "react"
import { segna } from "@/servizi/segna"

/** Come si chiamano i campi nei marker. */
const CAMPI: Record<string, string> = {
  "bk-tour": "tour", "bk-variant": "attività", "bk-date": "data", "bk-date2": "data di riserva", "bk-lang": "lingua", "bk-occ": "occasione", "bk-fit": "allenamento",
  "bk-diet": "dieta", "bk-name": "nome", "bk-phone": "telefono", "bk-quiet": "riservatezza", "bk-about": "note",
}

/** toccato va su onFocus del modulo; spedito diventa vero quando parte il messaggio. */
export function usePassi() {
  const campo = useRef("nessuno")
  const spedito = useRef(false)
  useEffect(() => {
    segna("modulo", "aperto")
    return () => {
      if (!spedito.current) segna("modulo", "lasciato dopo: " + campo.current)
    }
  }, [])
  const toccato = (e: FocusEvent) => {
    const el = e.target as HTMLInputElement
    const nome = CAMPI[el.id || el.name] ?? (el.type === "checkbox" ? "extra" : "")
    if (!nome || nome === campo.current) return
    campo.current = nome
    segna("modulo", "campo: " + nome)
  }
  return { toccato, spedito }
}
