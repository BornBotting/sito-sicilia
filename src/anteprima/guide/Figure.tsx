// I due personaggi, disegnati a mano in SVG. Ogni parte che si muove è un gruppo a sé: le pose sono in guide.css.
// viewBox 0 0 70 128, piedi a y = 124.
import type { ReactNode } from "react"

export type Cosa = "cesto" | "pagaia" | "binocolo" | "frontale" | "bastone" | "mappa" | null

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
function Bastone() {
  return (
    <g className="pg-cosa">
      <path d="M0 -4l5 52" stroke="#5a5f66" strokeWidth="2" strokeLinecap="round" />
      <path d="M0 -4l1 8" stroke="#3b1e2e" strokeWidth="3.4" strokeLinecap="round" />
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
const inMano: Partial<Record<NonNullable<Cosa>, ReactNode>> = { cesto: <Cesto />, pagaia: <Pagaia />, bastone: <Bastone />, mappa: <Cartina /> }

/** Un braccio: manica, avambraccio e mano. s = -1 sinistra, 1 destra. */
function Braccio({ s, manica, corto, cosa }: { s: -1 | 1; manica: string; corto?: boolean; cosa?: Cosa }) {
  const x = 35 + s * 13
  return (
    <g className={s < 0 ? "pg-br pg-sx" : "pg-br pg-dx"} style={{ transformOrigin: `${x}px 50px` }}>
      <path d={`M${x} 50 q${s * 5} 10 ${s * 4} 28`} fill="none" stroke={corto ? PELLE : manica} strokeWidth="6.4" strokeLinecap="round" />
      {corto && <path d={`M${x} 50 q${s * 2.6} 5 ${s * 3.4} 11`} fill="none" stroke={manica} strokeWidth="8" strokeLinecap="round" />}
      <circle cx={x + s * 4} cy="79" r="3.6" fill={PELLE} />
      {cosa && inMano[cosa] && <g transform={`translate(${x + s * 4} 79)`}>{inMano[cosa]}</g>}
    </g>
  )
}

function Viso({ donna }: { donna?: boolean }) {
  return (
    <g>
      <path d="M24.5 24.5q3-2 6-.4M39.5 24.1q3-1.6 6 .4" fill="none" stroke={SCURO} strokeWidth="1.3" strokeLinecap="round" />
      <g className="pg-occhi">
        <ellipse cx="28" cy="28.4" rx="1.7" ry="2" fill={SCURO} />
        <ellipse cx="42" cy="28.4" rx="1.7" ry="2" fill={SCURO} />
      </g>
      <path d="M35 29.5q-1 4 .8 4.6" fill="none" stroke={OMBRA} strokeWidth="1.1" strokeLinecap="round" />
      <path className="pg-bocca" d={donna ? "M31 37.6q4 3 8 0" : "M30 37q5 4.6 10 0z"} fill={donna ? "none" : "#fff"} stroke={donna ? "#b4544a" : SCURO} strokeWidth={donna ? 1.6 : 0.8} strokeLinecap="round" />
      <ellipse cx="24.5" cy="33.5" rx="3" ry="1.8" fill="#e8766a" opacity=".3" />
      <ellipse cx="45.5" cy="33.5" rx="3" ry="1.8" fill="#e8766a" opacity=".3" />
    </g>
  )
}

function Addosso({ cosa }: { cosa: Cosa }) {
  if (cosa === "binocolo")
    return (
      <g>
        <rect x="23" y="24" width="10" height="9" rx="4" fill="#22252a" />
        <rect x="37" y="24" width="10" height="9" rx="4" fill="#22252a" />
        <path d="M32 28h6" stroke="#22252a" strokeWidth="3" />
        <circle cx="28" cy="28.5" r="2.4" fill="#7fb6c9" />
        <circle cx="42" cy="28.5" r="2.4" fill="#7fb6c9" />
      </g>
    )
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
  const maglia = "#9ccc34", manica = "#4f7893"
  return (
    <svg className="pg pg-andre" viewBox="0 0 70 128" aria-hidden="true">
      <ellipse cx="35" cy="124" rx="19" ry="2.8" fill="#000" opacity=".18" />
      <g className="pg-gamba pg-sx" style={{ transformOrigin: "30px 80px" }}>
        <path d="M29 90v28" stroke={PELLE} strokeWidth="6.6" strokeLinecap="round" />
        <path d="M23.5 80h11l-1 17h-9z" fill="#232a36" />
        <path d="M24 119q5-3 9 0v4.5h-12q0-3 3-4.5z" fill="#6b4a33" />
      </g>
      <g className="pg-gamba pg-dx" style={{ transformOrigin: "40px 80px" }}>
        <path d="M41 90v28" stroke={PELLE} strokeWidth="6.6" strokeLinecap="round" />
        <path d="M35.5 80h11l-1 17h-9z" fill="#232a36" />
        <path d="M37 119q4-3 9 0 3 1.500 3 4.500h-12z" fill="#6b4a33" />
      </g>
      <g className="pg-busto">
        <path d="M22.5 48q4-4.500 12.500-4.500t12.5 4.500l-1.5 34q-11 3-22 0z" fill={maglia} />
        <path d="M29 43.5q6 5.500 12 0" fill="none" stroke="#232a36" strokeWidth="2" />
        <circle cx="42" cy="56" r="3.600" fill="#fff" />
        <path d="M40.500 57.500l1.500-4 1.500 4" fill="none" stroke="#3b1e2e" strokeWidth=".9" />
        <path d="M29 82q-2-20-4-33M41 82q2-20 4-33" fill="none" stroke="#000" strokeOpacity=".07" strokeWidth="2" />
      </g>
      <Braccio s={-1} manica={manica} corto cosa={cosa} />
      <Braccio s={1} manica={manica} corto />
      <g className="pg-testa" style={{ transformOrigin: "35px 42px" }}>
        <path d="M31.500 36h7v9q-3.500 2.500-7 0z" fill={OMBRA} />
        <ellipse cx="19.800" cy="29" rx="2.600" ry="3.600" fill={PELLE} />
        <ellipse cx="50.200" cy="29" rx="2.600" ry="3.600" fill={PELLE} />
        <path d="M20.500 25q0-15 14.500-15t14.500 15q0 9-4 14.500t-10.500 5.500q-6.500 0-10.500-5.500t-4-14.500z" fill={PELLE} />
        {/* barba corta e baffi */}
        <path d="M21.500 30q2 5 6 4.500 3-2 7.500-.500 4.500-1.500 7.500.500 4 .500 6-4.500 0 8-4.500 12.500-9 7-18 0-4.500-4.500-4.500-12.500z" fill="#4a2c1d" opacity=".34" />
        <Viso />
        <path d="M19.500 28q-3.500-18 10-21 7-5 16-1 8 1.500 7.500 9 1 6-3 13-.500-8-3.500-12-8 1.500-13.500-2.500-3 4-10 5-2.500 3.500-3.500 9.500z" fill="#38200f" />
        <path d="M30 9q8-6 18 0" fill="none" stroke="#6b432a" strokeWidth="2" strokeLinecap="round" />
        <Addosso cosa={cosa} />
      </g>
    </svg>
  )
}

export function Anna({ cosa = null }: { cosa?: Cosa }) {
  const giacca = "#1f6a73", pant = "#d9cdb8"
  return (
    <svg className="pg pg-anna" viewBox="0 0 70 128" aria-hidden="true">
      <ellipse cx="35" cy="124" rx="18" ry="2.800" fill="#000" opacity=".18" />
      <g className="pg-testa" style={{ transformOrigin: "35px 42px" }}>
        {/* capelli dietro */}
        <path d="M35 9q-19 0-18.500 22 .500 7-3 12 4 3 2 8-.500 7 7 9 6 1 6-3h13q0 4 6 3 7.500-2 7-9-2-5 2-8-3.500-5-3-12Q54 9 35 9z" fill="#4a2114" />
      </g>
      <g className="pg-gamba pg-sx" style={{ transformOrigin: "30px 80px" }}>
        <path d="M24.500 80h10.500l-1 39h-11q-.500-20 1.500-39z" fill={pant} />
        <path d="M24 119q5-3 9.500 0v4.500h-12.500q0-3 3-4.500z" fill="#5d5148" />
      </g>
      <g className="pg-gamba pg-dx" style={{ transformOrigin: "40px 80px" }}>
        <path d="M35 80h10.500q2 19 1.500 39h-11z" fill={pant} />
        <path d="M36.500 119q4.500-3 9.500 0 3 1.500 3 4.500h-12.500z" fill="#5d5148" />
        <path d="M38 95h7v7h-7z" fill="none" stroke="#b7aa93" strokeWidth=".9" />
      </g>
      <g className="pg-busto">
        <path d="M23.500 48q3.500-4.500 11.500-4.500t11.500 4.500l1 33q-12.500 4-25 0z" fill={giacca} />
        <path d="M35 46v36" stroke="#143f46" strokeWidth="1.400" />
        <path d="M29 43.500l6 8 6-8" fill="#9ccc34" />
        <path d="M23 72q12 3 24 0" fill="none" stroke="#143f46" strokeWidth="2.600" />
        <rect x="25" y="55" width="6" height="8" rx="1" fill="#e9c46a" />
      </g>
      <Braccio s={-1} manica={giacca} cosa={cosa} />
      <Braccio s={1} manica={giacca} />
      <g className="pg-testa" style={{ transformOrigin: "35px 42px" }}>
        <path d="M31.800 36h6.400v9q-3.200 2.500-6.400 0z" fill={OMBRA} />
        <path d="M21 26q0-15 14-15t14 15q0 8.500-4 13.500t-10 5.500q-6 0-10-5.500t-4-13.500z" fill="#f0bd99" />
        <Viso donna />
        {/* ciocche davanti, con la riga in mezzo */}
        <path d="M35 9.500q-17 .500-17 19-1 8-3.500 12 4.500 1 3 8 5-1 5.500-6-3-4-1.500-12 8-3 14.500-15z" fill="#5c2a17" />
        <path d="M35 9.500q17 .500 17 19 1 8 3.500 12-4.500 1-3 8-5-1-5.500-6 3-4 1.500-12-8-3-14.500-15z" fill="#5c2a17" />
        <path d="M18 40q3 3 1 8M52 40q-3 3-1 8M27 14q-5 4-7 11" fill="none" stroke="#a4532c" strokeWidth="1.400" strokeLinecap="round" />
        <circle cx="20.800" cy="35" r="1.300" fill="#e9c46a" />
        <circle cx="49.200" cy="35" r="1.300" fill="#e9c46a" />
        <Addosso cosa={cosa} />
      </g>
    </svg>
  )
}
