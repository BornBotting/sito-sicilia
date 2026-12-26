// I due personaggi, disegnati a mano in SVG. Ogni parte che si muove è un gruppo a sé: le pose sono in guide.css.
// viewBox 0 0 70 128, piedi a y = 124.
import type { CSSProperties, ReactNode } from "react"

export type Cosa = "cesto" | "pagaia" | "frontale" | "mappa" | "lente" | null

const PELLE = "#eab48d", OMBRA = "#d4946d", SCURO = "#2b1712"

function Cesto() {
  return (
    <g className="pg-cosa">
      <path d="M-9 8 Q0 -6 9 8" fill="none" stroke="#8a5a2b" strokeWidth="2.2" />
      <path d="M-11 8h22l-3 13h-16z" fill="#b9813f" />
      <path d="M-11 8h22v3h-22z" fill="#8a5a2b" />
      <path d="M-7 11l2 9M0 11v9M7 11l-2 9" stroke="#8a5a2b" strokeWidth="1" />
      <path d="M-8 8q4-5 8 0z" fill="#c8453a" />
    </g>
  )
}
function Pagaia() {
  return (
    <g className="pg-cosa">
      <path d="M0 -44v72" stroke="#d9c7a3" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M-5 26q5-3 10 0l-1 17q-4 3-8 0z" fill="#3b7d86" />
      <path d="M-4 -44h8" stroke="#3b1e2e" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}
function Cartina() {
  return (
    <g className="pg-cosa">
      <path d="M-14 -5l9 -3 9 3 9 -3v17l-9 3 -9 -3 -9 3z" fill="#f4e6c8" stroke="#8a6b42" strokeWidth=".8" />
      <path d="M-10 6q6-9 11-4t10-6" fill="none" stroke="#f2673a" strokeWidth="1.3" strokeDasharray="2 1.6" />
    </g>
  )
}
function Lente() {
  return (
    <g className="pg-cosa">
      <path d="M-1 1l-5 7" stroke="#3b1e2e" strokeWidth="3.200" strokeLinecap="round" />
      <circle cx="-11" cy="15" r="9" fill="#dff4ff" fillOpacity=".55" stroke="#3b1e2e" strokeWidth="2.400" />
      <path d="M-16 12q2-4 6-4" fill="none" stroke="#fff" strokeWidth="1.500" strokeLinecap="round" />
    </g>
  )
}
const inMano: Partial<Record<NonNullable<Cosa>, ReactNode>> = { cesto: <Cesto />, pagaia: <Pagaia />, mappa: <Cartina />, lente: <Lente /> }

/** Una gamba in due pezzi, con il ginocchio e la caviglia: la camminata è in camminata.ts. s = -1 sinistra, 1 destra. */
function Gamba({ s, tinta, ombra, tasca, scarpa, suola }: { s: -1 | 1; tinta: string; ombra: string; tasca: string; scarpa: string; suola: string }) {
  const x = 35 + s * 5.5
  return (
    <g className={s < 0 ? "pg-gamba pg-sx" : "pg-gamba pg-dx"} style={{ transformOrigin: `${x}px 80px`, "--tinta": tinta, "--ombra": ombra } as CSSProperties}>
      <path className="pg-panno" d={`M${x - 5.8} 79h11.600l-.6 21h-10.400z`} />
      <g className="pg-stinco" style={{ transformOrigin: `${x}px 99px` }}>
        <path className="pg-panno" d={`M${x - 5.2} 99a5.200 5 0 0 1 10.400 0l-.5 19.500h-9.400z`} />
        <path d={`M${x - 3.5} 101h7v6h-7z`} fill="none" stroke={tasca} strokeWidth=".9" />
        <g className="pg-piede" style={{ transformOrigin: `${x}px 117px` }}>
          <g className="pg-scarpa" style={{ transformOrigin: `${x}px 117px` }}>
            <g transform={`translate(${x} 0) scale(${-s} 1)`}>
              <path d="M-5.500 115h10.500v9.500h-13.500q-.500-4 3-5.500z" fill={scarpa} />
              <path d="M-8 123.200h12.800" stroke={suola} strokeWidth="1.800" />
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}

/** Un braccio: manica, avambraccio e mano. s = -1 sinistra, 1 destra. */
function Braccio({ s, manica, corto, cosa }: { s: -1 | 1; manica: string; corto?: boolean; cosa?: Cosa }) {
  const x = 35 + s * 13
  return (
    <g className={s < 0 ? "pg-br pg-sx" : "pg-br pg-dx"} style={{ transformOrigin: `${x}px 50px` }}>
      <path d={`M${x} 50 q${s * 5} 10 ${s * 4} 28`} fill="none" stroke={corto ? PELLE : manica} strokeWidth="6.4" strokeLinecap="round" />
      {corto && <path d={`M${x} 50 q${s * 2.6} 5 ${s * 3.4} 11`} fill="none" stroke={manica} strokeWidth="8" strokeLinecap="round" />}
      <path className="pg-dito" d={`M${x + s * 4} 80v7.500`} stroke={PELLE} strokeWidth="2.600" strokeLinecap="round" />
      <circle cx={x + s * 4} cy="79" r="3.6" fill={PELLE} />
      <g className="pg-pugno">
        <circle cx={x + s * 4} cy="80" r="4.700" fill={PELLE} />
        <path d={`M${x + s * 4 - 2.4} 80.500v3M${x + s * 4} 80.800v3.400M${x + s * 4 + 2.4} 80.500v3M${x + s * 4 - 3.6} 79.400h7.200`} fill="none" stroke={OMBRA} strokeWidth="1" strokeLinecap="round" />
      </g>
      {cosa && inMano[cosa] && <g transform={`translate(${x + s * 4} 79)`}>{inMano[cosa]}</g>}
    </g>
  )
}

function Viso({ donna }: { donna?: boolean }) {
  return (
    <g>
      <ellipse className="pg-grida" cx="35" cy="38" rx="3.200" ry="2.700" fill="#6b1f24" />
      <path className="pg-broncio" d="M31.500 39q3.500-3 7 0" fill="none" stroke="#7a3b30" strokeWidth="1.500" strokeLinecap="round" />
      <path className="pg-sorriso" d="M31.500 37q3.500 2.800 7 0" fill="none" stroke={donna ? "#b4544a" : "#7a3b30"} strokeWidth={donna ? 1.700 : 1.400} strokeLinecap="round" />
      <ellipse cx="24.500" cy="34.500" rx="3" ry="1.800" fill="#e8766a" opacity=".3" />
      <ellipse cx="45.500" cy="34.500" rx="3" ry="1.800" fill="#e8766a" opacity=".3" />
    </g>
  )
}

/** Maschera da snowboard: lente unica a specchio e fascia che gira sopra il cappellino. */
function Maschera() {
  return (
    <g>
      <path d="M19 27.500l4-1M51 27.500l-4-1" stroke="#f2673a" strokeWidth="4.200" />
      <path d="M22 24.500q13-4 26 0 2.500 1 2 5-1 6.500-8 6.500-3.500 0-5-2.500t-4 0q-1.500 2.500-5 2.500-7 0-8-6.500-.5-4 2-5z" fill="#2a1d24" />
      <path d="M23.800 26q11.200-3.200 22.400 0 1.500.600 1.200 3.200-.800 5-6 5-3 0-4.400-2.400-2-2-4 0-1.400 2.400-4.400 2.400-5.200 0-6-5-.3-2.600 1.200-3.200z" fill="url(#pg-specchio)" />
      <path className="pg-riflesso" d="M26 26.500l3-.6-4 7.5-1.500-1z" fill="#fff" />
    </g>
  )
}

/** Occhiali sportivi avvolgenti, viola. */
function Occhiali() {
  return (
    <g>
      <path d="M22 27l-2.500 1M48 27l2.500 1" stroke="#3a1d5c" strokeWidth="1.800" strokeLinecap="round" />
      <path d="M21.500 25.500q6-2.500 13.500-.500 7.500-2 13.500.500 1 .400.5 2.500-2 6.500-8 5.500-3-.600-4.500-3.500-1.500-1.500-3 0-1.500 2.900-4.500 3.500-6 1-8-5.500-.5-2.100.5-2.500z" fill="url(#pg-viola)" stroke="#4b2178" strokeWidth=".9" />
      <path d="M22.500 25.600q5.500-2 12.500-.200 7-1.800 12.500.200" fill="none" stroke="#2a1240" strokeWidth="1.700" strokeLinecap="round" />
      <path className="pg-riflesso" d="M24.500 27l2.500-.5-3 5.500-1.300-.8z" fill="#fff" />
    </g>
  )
}

function Addosso({ cosa }: { cosa: Cosa }) {
  if (cosa === "frontale")
    return (
      <g>
        <path className="pg-luce" d="M35 17 L-4 2 L-4 34 Z" fill="#ffe9a8" opacity=".35" />
        <path d="M20.5 19q14.5-6 29 0" fill="none" stroke="#2f3540" strokeWidth="2.6" />
        <circle cx="35" cy="16.3" r="3.4" fill="#2f3540" />
        <circle cx="35" cy="16.3" r="1.8" fill="#ffe9a8" />
      </g>
    )
  return null
}

export function Andre({ cosa = null }: { cosa?: Cosa }) {
  const giacca = "#5d6141", scuro = "#3f432c", pant = "#4d4c3c"
  return (
    <svg className="pg pg-andre" viewBox="0 0 70 128" aria-hidden="true">
      <defs>
        <linearGradient id="pg-specchio" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset=".45" stopColor="#f2673a" />
          <stop offset="1" stopColor="#6a2a6e" />
        </linearGradient>
      </defs>
      <ellipse cx="35" cy="124" rx="19" ry="2.8" fill="#000" opacity=".18" />
      <Gamba s={-1} tinta={pant} ombra="#3a392c" tasca="#35352a" scarpa="#7a5232" suola="#3a2618" />
      <Gamba s={1} tinta={pant} ombra="#3a392c" tasca="#35352a" scarpa="#7a5232" suola="#3a2618" />
      <g className="pg-su">
      <g className="pg-busto">
        <path d="M22 48q4-4.500 13-4.500t13 4.500l-1 35q-12 3.500-24 0z" fill={giacca} />
        <path d="M22 48q4-4.500 13-4.500t13 4.500l-.300 10q-12.700 3-25.400 0z" fill={scuro} opacity=".75" />
        <path d="M29 43.500l6 9 6-9z" fill="#232a2e" />
        <path d="M29 43.500l6 9-4 3-5-9zM41 43.500l-6 9 4 3 5-9z" fill={scuro} />
        <path d="M35 52.500v31" stroke="#2c2f1f" strokeWidth="1.300" />
        <path d="M25 70l5 2M45 70l-5 2" stroke="#2c2f1f" strokeWidth="1.200" strokeLinecap="round" />
        <circle cx="27" cy="57" r="3.400" fill="#e8efe2" stroke="#4f8a4a" strokeWidth="1.200" />
      </g>
      <Braccio s={-1} manica={giacca} cosa={cosa} />
      <Braccio s={1} manica={giacca} />
      <g className="pg-testa" style={{ transformOrigin: "35px 42px" }}>
        <path d="M31.500 36h7v9q-3.500 2.500-7 0z" fill={OMBRA} />
        <ellipse cx="19.800" cy="29" rx="2.600" ry="3.600" fill={PELLE} />
        <ellipse cx="50.200" cy="29" rx="2.600" ry="3.600" fill={PELLE} />
        <path d="M20.500 25q0-15 14.500-15t14.500 15q0 9-4 14.500t-10.500 5.500q-6.500 0-10.500-5.500t-4-14.500z" fill={PELLE} />
        {/* barba corta e baffi */}
        <path d="M21 29.500q2 6 6.500 5 3-2 7.500-.500 4.500-1.500 7.500.500 4.500 1 6.500-5 .500 9-4.500 13.500-9 7-19 0-5-4.500-4.500-13.500z" fill="#3f2415" opacity=".22" />
        <g className="pg-volto"><Viso /></g>
        {/* cappellino portato al contrario, con il ciuffo che esce davanti */}
        <path d="M19.500 26q-.500-5 2-9l3 2q-2.500 4-2.500 9zM50.500 26q.500-5-2-9l-3 2q2.500 4 2.500 9z" fill="#3a2012" />
        <path d="M19.500 20q-1-15 15.500-15t15.500 15q-4-3-8-3.500 0-7-7.500-7t-7.500 7q-4 .500-8 3.500z" fill="#c9a97c" />
        <path d="M27.800 17q3-6 7.200-6t7.200 6q-4-2.500-7-.500-3-2.500-7.400.500z" fill="#38200f" />
        <path d="M27.500 17q7.500-3 15 0" fill="none" stroke="#a8875c" strokeWidth="2" strokeLinecap="round" />
        <g className="pg-volto"><Maschera /></g>
        <path className="pg-goccia" d="M52 14q-4 6 0 7t0-7z" fill="#7cc4e8" />
        <Addosso cosa={cosa} />
      </g>
      </g>
    </svg>
  )
}

/** I capelli di Anna: un rosso solo, appena più scuro dietro. */
const ROSSO = "#a63a1c", ROSSO_DIETRO = "#993418"

/** Le maglie di una treccia, dal nodo alla punta: si stringono scendendo e si aprono un poco in fuori, così spuntano dietro le braccia. */
const MAGLIE = Array.from({ length: 7 }, (_, i) => {
  const q = i / 7, w = 4.8 * (1 - 0.3 * q), x = 6.5 * Math.sin((q * Math.PI) / 2), y = i * 3.6
  return [-1, 1].map((d) => {
    const p = (dx: number, dy: number) => `${(x + d * w * dx).toFixed(2)} ${(y + dy).toFixed(2)}`
    return `M${p(0.12, 6.3)}C${p(-0.35, 3.5)} ${p(0.2, -0.2)} ${p(0.75, 0)}C${p(1.2, 1.9)} ${p(0.95, 4.5)} ${p(0.12, 6.3)}z`
  }).join("")
})
/** Una treccia con l'elastico e il ciuffo. s = -1 sinistra, 1 destra. */
function Treccia({ s }: { s: -1 | 1 }) {
  return (
    <g transform={`translate(${35 + s * 15} 40) scale(${s} 1)`}>
      <g className="pg-treccia">
        <g fill={ROSSO} stroke="#822811" strokeWidth=".45" strokeLinejoin="round">
          {MAGLIE.map((d) => <path key={d} d={d} />)}
        </g>
        <path d="M4.600 28q-1.800 4 2.700 8.500q3.500-4.500 1.500-8.500z" fill={ROSSO} />
        <rect x="4.100" y="26.400" width="4.900" height="2.300" rx="1.100" fill="#e9c46a" />
      </g>
    </g>
  )
}

export function Anna({ cosa = null }: { cosa?: Cosa }) {
  const giacca = "#155a66", pant = "#c9b595"
  return (
    <svg className="pg pg-anna" viewBox="0 0 70 128" aria-hidden="true">
      <defs>
        <linearGradient id="pg-viola" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d59cff" />
          <stop offset=".5" stopColor="#8a3fd1" />
          <stop offset="1" stopColor="#3d1a6e" />
        </linearGradient>
      </defs>
      <ellipse cx="35" cy="124" rx="18" ry="2.800" fill="#000" opacity=".18" />
      <g className="pg-su">
      <g className="pg-testa" style={{ transformOrigin: "35px 42px" }}>
        {/* capelli raccolti in due trecce, che scendono dietro le spalle */}
        <Treccia s={-1} />
        <Treccia s={1} />
        <path d="M35 8q-17 0-18.500 17q-3 5-1 10q-2 6 3 10q6 5 16.500 5t16.500-5q5-4 3-10q2-5-1-10Q52 8 35 8z" fill={ROSSO_DIETRO} />
      </g>
      </g>
      <Gamba s={-1} tinta={pant} ombra="#a8946f" tasca="#a08d6e" scarpa="#6e5440" suola="#35281e" />
      <Gamba s={1} tinta={pant} ombra="#a8946f" tasca="#a08d6e" scarpa="#6e5440" suola="#35281e" />
      <g className="pg-su">
      <g className="pg-busto">
        <path d="M23.500 48q3.500-4.500 11.500-4.500t11.500 4.500l1 34q-12.500 4-25 0z" fill={giacca} />
        <path d="M29.500 43.500l5.500 8 5.500-8z" fill="#f0bd99" />
        <path d="M29.500 43.500l5.500 8-4 2.500-5-8zM40.500 43.500l-5.500 8 4 2.500 5-8z" fill="#0f464f" />
        <path d="M35 51.500v31" stroke="#0c3a42" strokeWidth="1.300" />
        <path d="M26 70l5-2M44 70l-5-2" stroke="#0c3a42" strokeWidth="1.200" strokeLinecap="round" />
        <path d="M38.500 58q3.500 1 5-2.500l1.500 1.200 2.500-.200-3 2q-1 3-4 3.500l1-2.500z" fill="#eef4ee" />
      </g>
      <Braccio s={-1} manica={giacca} cosa={cosa} />
      <Braccio s={1} manica={giacca} />
      <g className="pg-testa" style={{ transformOrigin: "35px 42px" }}>
        <path d="M31.800 36h6.400v9q-3.200 2.500-6.400 0z" fill={OMBRA} />
        <path d="M21 26q0-15 14-15t14 15q0 8.500-4 13.500t-10 5.500q-6 0-10-5.500t-4-13.500z" fill="#f0bd99" />
        <g className="pg-volto"><Viso donna /></g>
        {/* ciocche ricce davanti, con la riga di lato */}
        <path d="M35 9q-17 1-17.500 17q-3 3-.500 6.500q-3 3.500.500 6.500q-2 4 2.500 6q4-1 2.500-5q3.500-2.500.5-6q3-3 1-6.500q9-6 12.500-18.500z" fill={ROSSO} />
        <path d="M35 9q17 1 17.500 17q3 3 .500 6.500q3 3.500-.500 6.500q2 4-2.500 6q-4-1-2.500-5q-3.500-2.500-.5-6q-3-3-1-6.500q-9-6-12.500-18.500z" fill={ROSSO} />
        <g className="pg-volto"><Occhiali /></g>
        <path className="pg-rabbia" d="M55 8l5-5M57 13l7-1M50 5l1-7" stroke="#f2673a" strokeWidth="2.400" strokeLinecap="round" />
        <Addosso cosa={cosa} />
      </g>
      </g>
    </svg>
  )
}
