// Piccoli strumenti per le animazioni: molla smorzata e preferenze di movimento.
import { useEffect, useState } from "react"

/** true se il dispositivo chiede di ridurre le animazioni. */
export function useMenoMoto() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)")
    const f = () => setReduced(m.matches)
    f()
    m.addEventListener("change", f)
    return () => m.removeEventListener("change", f)
  }, [])
  return reduced
}

/** Un passo di una molla smorzata (Eulero semi-implicito). Restituisce [posizione, velocità]. */
export function springStep(x: number, v: number, target: number, dt: number, k = 170, c = 24): [number, number] {
  const nv = v + ((target - x) * k - v * c) * dt
  return [x + nv * dt, nv]
}
