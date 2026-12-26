// La curva su cui stanno le schede del carosello.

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
