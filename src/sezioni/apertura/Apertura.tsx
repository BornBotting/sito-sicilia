// Il benvenuto: Anna e Andre affiancati, ognuno sul suo colore, con la linea in mezzo che si trascina.
import { useRef } from "react"
import { ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import { useLinea } from "./useLinea"
import anna from "./foto/anna.webp"
import andre from "./foto/andre.webp"
import "./apertura.css"

/** Le foglie dietro Anna e le onde dietro Andre: disegni fermi, appena accennati. */
const Foglie = () => (
  <svg className="hero-segni" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {[[60, 190, 20, 1.5], [250, 40, -30, 1.1], [30, 370, -50, 1.8], [180, 470, 15, 1.2], [90, 640, 70, 1.6], [170, 300, 60, 1.3]].map(([x, y, r, s]) => (
      <g key={y} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
        <path d="M0 48C-34 26-30-16 0-46c30 30 34 72 0 94z" />
      </g>
    ))}
  </svg>
)
const Onde = () => (
  <svg className="hero-segni" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M-80 ${40 + i * 68}q40-34 80 0t80 0t80 0t80 0t80 0t80 0`} transform={`translate(${(i % 2) * 40} 0)`} />)}
  </svg>
)

export function Apertura({ lang: l, reduced }: { lang: Lang; reduced: boolean }) {
  const palco = useRef<HTMLDivElement>(null)
  const linea = useLinea(palco, reduced)
  return (
    <div className="hero" ref={palco}>
      <h1 className="hero-voce">{tr(ui.heroTitle, l)}</h1>
      <div className="hero-meta hero-andre">
        <Onde />
        <b aria-hidden="true">Andre</b>
        <img src={andre} alt="Andre" width={275} height={812} draggable={false} />
      </div>
      <div className="hero-meta hero-anna">
        <Foglie />
        <b aria-hidden="true">Anna</b>
        <img src={anna} alt="Anna" width={296} height={865} draggable={false} />
      </div>
      <span className="hero-linea" aria-hidden="true" />
      <button type="button" className="hero-manico" role="slider" aria-label={tr(ui.heroLinea, l)} aria-valuemin={26} aria-valuemax={74} aria-valuenow={50} onKeyDown={linea}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l-7 7 7 7zM15 5l7 7-7 7z" fill="currentColor" /></svg>
      </button>
      <p className="hero-ciao">{tr(ui.welcome, l)}</p>
      <div className="hero-end" aria-hidden="true" />
    </div>
  )
}
