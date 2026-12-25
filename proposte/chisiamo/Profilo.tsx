// Andre visto di lato, per il cammino: stessi colori del personaggino di fronte. viewBox 0 0 70 128, guarda a destra, piedi a y = 124.
// Gli angoli li mette andatura() a ogni fotogramma.
const PELLE = "#eab48d", OMBRA = "#d4946d"
const COSCIA = 19, STINCO = 18, AMPIEZZA = 25, RAD = Math.PI / 180
/** Strada di un ciclo (due passi), in unità del disegno: il piede a terra va indietro esattamente così. */
export const CICLO = 4 * (COSCIA + STINCO) * Math.sin(AMPIEZZA * RAD)

const Gamba = ({ lato, panno }: { lato: "vicina" | "lontana"; panno: string }) => (
  <g data-gamba={lato}>
    <path d="M30 78h11l-1.500 22h-8z" fill={panno} />
    <g data-stinco>
      <circle cx="35.500" cy="99" r="4.200" fill={panno} />
      <path d="M31.500 99h8l-1 18h-6z" fill={panno} />
      <g data-piede>
        <path d="M31.500 115h7l2 2q6 1 6.500 4.500v2.500h-15.500z" fill="#7a5232" />
        <path d="M31 123.500h16" stroke="#3a2618" strokeWidth="1.800" />
      </g>
    </g>
  </g>
)

const Braccio = ({ lato, manica }: { lato: "vicino" | "lontano"; manica: string }) => (
  <g data-braccio={lato}>
    <path d="M35 50l-.500 14" fill="none" stroke={manica} strokeWidth="7" strokeLinecap="round" />
    <g data-avambraccio>
      <path d="M34.500 64l1 13" fill="none" stroke={manica} strokeWidth="6" strokeLinecap="round" />
      <circle cx="35.600" cy="79.500" r="3.400" fill={PELLE} />
    </g>
  </g>
)

export function AndreProfilo() {
  return (
    <svg className="profilo" viewBox="0 0 70 128" aria-hidden="true">
      <ellipse cx="36" cy="124.500" rx="18" ry="2.600" fill="#000" opacity=".18" />
      <g data-corpo>
        <Braccio lato="lontano" manica="#3f432c" />
        <Gamba lato="lontana" panno="#3a392c" />
        {/* zaino, dietro la schiena */}
        <path d="M29 46q-13 0-13 16t4 18h9z" fill="#c8453a" />
        <path d="M20 64q-4 6-1 14h8v-14z" fill="#9c2f27" />
        <path d="M28 46q9-4 14 1l2 14-1 22q-9 3-16 0l-1-24z" fill="#5d6141" />
        <path d="M42 47l2 14-1 22" fill="none" stroke="#2c2f1f" strokeWidth="1.300" />
        <path d="M29 47q4 8 9 14" fill="none" stroke="#2c2f1f" strokeWidth="2.400" />
        <Gamba lato="vicina" panno="#4d4c3c" />
        <Braccio lato="vicino" manica="#676b47" />
        <g>
          <path d="M31 36h8v9q-4 3-8 0z" fill={OMBRA} />
          {/* testa di profilo, col naso verso destra */}
          <path d="M22 26q0-15 14-15 12 0 13 12l.500 3.500 3.500 5q.500 2-3 2.500v5q-1 6.500-10 6.500-8 0-13-5t-5-14.500z" fill={PELLE} />
          <path d="M34 34q4 5 10 3.500 2.500 1 6-.500-.500 8.500-10 8-6-.500-8-5z" fill="#3f2415" opacity=".28" />
          <path d="M42.500 39.500q3 1.500 6 0" fill="none" stroke="#7a3b30" strokeWidth="1.300" strokeLinecap="round" />
          {/* capelli sulla nuca e il ciuffo che esce dall'apertura del berretto */}
          <path d="M22 24q-1 11 6 15l3-5q-4-4-3-10z" fill="#38200f" />
          <path d="M40 17q6-5 10 3-5-2-8 1z" fill="#38200f" />
          {/* berretto al contrario: la visiera sta dietro */}
          <path d="M22 23q-1-17 14-17 13 0 13.500 14-6-5-9-4 0-4-5-3.500t-5 5.500q-4 3-8.500 5z" fill="#c9a97c" />
          <path d="M23 21q-8 0-12 4.500 6 1.500 13-.500z" fill="#a8875c" />
          <path d="M36 14.500q3-2 6 1.500" fill="none" stroke="#a8875c" strokeWidth="1.600" strokeLinecap="round" />
          {/* maschera da snowboard vista di lato, con la fascia che gira dietro */}
          <path d="M22 27l18-1" stroke="#f2673a" strokeWidth="4" />
          <path d="M39 21.500q10-1 12.500 3 1 6-3 8t-9.500 0q-2-5 0-11z" fill="#2a1d24" />
          <path d="M40.500 23.300q7.500-.800 9.400 2 .5 4-2.200 5.300t-7 0q-1.500-3.300-.2-7.300z" fill="url(#profilo-specchio)" />
          <ellipse cx="31" cy="30" rx="2.600" ry="3.600" fill={PELLE} stroke={OMBRA} strokeWidth=".8" />
        </g>
      </g>
      <defs>
        <linearGradient id="profilo-specchio" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset=".45" stopColor="#f2673a" />
          <stop offset="1" stopColor="#6a2a6e" />
        </linearGradient>
      </defs>
    </svg>
  )
}

/** Mette la figura al punto fase (0..1) del cammino. */
export function andatura(svg: Element, fase: number) {
  const giro = (el: Element, gradi: number, x: number, y: number) => el.setAttribute("transform", `rotate(${gradi.toFixed(2)} ${x} ${y})`)
  let appoggio = 0
  ;(["vicina", "lontana"] as const).forEach((lato, i) => {
    const gamba = svg.querySelector(`[data-gamba=${lato}]`)!
    const f = (fase + i * 0.5) % 1
    // Prima metà: a terra, da davanti a dietro. Seconda: torna avanti piegando il ginocchio. Avanti = angolo negativo.
    const anca = -AMPIEZZA * Math.cos(f * 2 * Math.PI)
    const ginocchio = f < 0.5 ? 8 * Math.sin(f * 2 * Math.PI) : 58 * Math.sin((f - 0.5) * 2 * Math.PI)
    giro(gamba, anca, 35.5, 80)
    giro(gamba.querySelector("[data-stinco]")!, ginocchio, 35.5, 99)
    giro(gamba.querySelector("[data-piede]")!, -(anca + ginocchio) * (f < 0.5 ? 1 : 0.6), 35.5, 117)
    if (f < 0.5) appoggio = COSCIA * Math.cos(anca * RAD) + STINCO * Math.cos((anca + ginocchio) * RAD)
  })
  svg.querySelector("[data-corpo]")!.setAttribute("transform", `translate(0 ${(COSCIA + STINCO - appoggio).toFixed(2)})`)
  ;(["vicino", "lontano"] as const).forEach((lato, i) => {
    const braccio = svg.querySelector(`[data-braccio=${lato}]`)!
    // Il braccio va al contrario della gamba dello stesso lato.
    const a = 22 * Math.cos(((fase + i * 0.5) % 1) * 2 * Math.PI)
    giro(braccio, a, 35, 50)
    giro(braccio.querySelector("[data-avambraccio]")!, -14 + a * 0.4, 34.5, 64)
  })
}
