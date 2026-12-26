// I due strati di ogni vignetta. Quello che sta fermo è un'immagine sola (sfondi/*.svg, fatta da scripts/vignette/Fermi.tsx);
// quello che si muove sta sopra, su un foglio suo. Tutti 320x240, ancorati in basso.
import type { ReactNode } from "react"
// Qui e non nel lettore: gli stili comuni vanno caricati prima di quelli delle singole scene, che li ritoccano.
import "./vignette.css"

export const Fermo = ({ src }: { src: string }) => <img className="fondo" src={src} alt="" width={320} height={240} decoding="sync" draggable={false} />
export const Mosso = ({ children }: { children: ReactNode }) => (
  <svg className="fondo mosso" viewBox="0 0 320 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{children}</svg>
)
/** Il fumo dell'Etna in lontananza. */
export const Fumo = ({ tinta = "#fff", su = 0 }: { tinta?: string; su?: number }) => (
  <g transform={`translate(0 ${-su})`}>
    <g className="fumo" fill={tinta} opacity=".5"><circle cx="166" cy="97" r="4" /><circle cx="175" cy="91" r="7.500" /><circle cx="188" cy="84" r="10" /><circle cx="205" cy="79" r="8" /></g>
  </g>
)
