// Misure delle vignette che servono sia alle parti ferme (scripts/vignette/Fermi.tsx) sia a quelle che si muovono (Fondali.tsx).

/** Da dove parte il sentiero di Andre. */
export const ORIZZONTE = 170
/** Le stelle sopra la tenda: qualcuna, in alto nel cielo, brilla. */
export const STELLE = Array.from({ length: 46 }, (_, k) => {
  const x = (k * 73 + 11) % 320, y = (k * 47 + 7) % 130
  return { x, y, r: k % 4 ? 0.8 : 1.4, brilla: k % 5 === 0 && y < 95 }
})
