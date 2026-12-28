// Il benvenuto: Anna e Andre scontornati, ognuno sul colore della sua lineetta in "Chi siamo", e la linea ferma al centro.
import { ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import anna from "./foto/anna.webp"
import andre from "./foto/andre.webp"
import "./apertura.css"

/** Le foglie dietro Anna e, specchiate, dietro Andre: un disegno fermo, appena accennato. */
const Foglie = () => (
  <svg className="hero-segni" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {[[60, 190, 20, 1.5], [250, 40, -30, 1.1], [30, 370, -50, 1.8], [180, 470, 15, 1.2], [90, 640, 70, 1.6], [170, 300, 60, 1.3]].map(([x, y, r, s]) => (
      <g key={y} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
        <path d="M0 48C-34 26-30-16 0-46c30 30 34 72 0 94z" />
      </g>
    ))}
  </svg>
)
export function Apertura({ lang: l }: { lang: Lang }) {
  return (
    <div className="hero">
      <h1 className="hero-voce">{tr(ui.heroTitle, l)}</h1>
      <div className="hero-meta hero-andre">
        <Foglie />
        <b aria-hidden="true">Andre</b>
        <img src={andre} alt="Andre" width={175} height={633} draggable={false} />
      </div>
      <div className="hero-meta hero-anna">
        <Foglie />
        <b aria-hidden="true">Anna</b>
        <img src={anna} alt="Anna" width={296} height={865} draggable={false} />
      </div>
      <span className="hero-linea" aria-hidden="true" />
      <p className="hero-ciao">{tr(ui.welcome, l)}</p>
      <div className="hero-end" aria-hidden="true" />
    </div>
  )
}
