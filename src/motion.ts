// Piccoli strumenti per le animazioni: molla smorzata, posizioni del carosello, preferenze di movimento.
import { useEffect, useState } from "react"

/** true se il dispositivo chiede di ridurre le animazioni. */
export function useReducedMotion() {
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

/** Distanza con segno della card i dalla posizione del carosello, su un giro di n card, in [-n/2, n/2). */
export function loopOffset(i: number, pos: number, n: number) {
  return ((((i - pos) % n) + n + n / 2) % n) - n / 2
}

/** Dove sta una card sulla curva, data la distanza dal centro e lo spazio fra le vicine. */
export function cardPose(d: number, gap1: number, gap2: number) {
  const a = Math.abs(d)
  const s = d < 0 ? -1 : 1
  const x = s * (gap1 * Math.min(a, 1) + gap2 * Math.max(a - 1, 0))
  const scale = 1 - 0.14 * Math.min(a, 1) - 0.11 * Math.min(Math.max(a - 1, 0), 1.5)
  const rotate = s * (15 * Math.min(a, 1) + 5 * Math.min(Math.max(a - 1, 0), 1.5))
  const z = -a * 10
  const opacity = a <= 2.05 ? 1 : Math.max(0, 1 - (a - 2.05) / 0.35)
  return { x, scale, rotate, z, opacity }
}
