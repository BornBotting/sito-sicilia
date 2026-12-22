// Il tasto "indietro" del telefono chiude la scheda o il modulo aperto invece di uscire dal sito.
import { useEffect, useRef } from "react"

type Entry = { close: () => void }
const stack: Entry[] = []
const depth = () => (history.state?.overlay as number | undefined) ?? 0

// Pagina ricaricata con una scheda aperta: la scheda non c'è più, quindi si riparte da zero.
if (typeof window !== "undefined" && depth()) history.replaceState(null, "")

// Ogni finestra aperta aggiunge un passo alla cronologia, numerato: tornando indietro si chiudono quelle in più.
if (typeof window !== "undefined") window.addEventListener("popstate", () => {
  while (stack.length > depth()) stack.pop()!.close()
})

export function useBackClose(onClose: () => void) {
  const latest = useRef(onClose)
  latest.current = onClose
  useEffect(() => {
    const me: Entry = { close: () => latest.current() }
    stack.push(me)
    history.pushState({ overlay: stack.length }, "")
    return () => {
      const i = stack.indexOf(me)
      if (i < 0) return // già chiusa con "indietro"
      stack.splice(i, 1)
      if (depth() > stack.length) history.back()
    }
  }, [])
}
