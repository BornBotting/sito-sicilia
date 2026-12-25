// Andre visto di lato, per il cammino: stessi colori del personaggino di fronte. viewBox 0 0 70 128, guarda a destra, piedi a y = 124.
// Gambe e braccia sono tratti continui che andatura() ridisegna a ogni fotogramma: si parte da dove va il piede
// e il ginocchio si calcola di conseguenza, così il piede a terra non scivola e le giunture non si staccano.
const PELLE = "#eab48d", OMBRA = "#d4946d"
const ANCA = 79, SUOLO = 117, COSCIA = 20.5, STINCO = 19.5
const FALCATA = 28, APPOGGIO = 0.6
/** Strada di un ciclo (due passi), in unità del disegno: il piede a terra va indietro esattamente così. */
export const CICLO = FALCATA / APPOGGIO

const Gamba = ({ lato, panno, scarpa }: { lato: "vicina" | "lontana"; panno: string; scarpa: string }) => (
  <g data-gamba={lato} fill="none" stroke={panno} strokeLinecap="round">
    <path data-coscia strokeWidth="10" />
    <path data-stinco strokeWidth="7.800" />
    <g data-piede>
      <path d="M-4.500-3h6l2.500 2.500q6 .5 7 4.500v2.500h-15.500z" fill={scarpa} stroke="none" />
      <path d="M-4.500 6.800h15.500" stroke="#3a2618" strokeWidth="1.800" />
    </g>
  </g>
)

const Braccio = ({ lato, manica }: { lato: "vicino" | "lontano"; manica: string }) => (
  <g data-braccio={lato} fill="none" stroke={manica} strokeLinecap="round">
    <path data-omero strokeWidth="7.400" />
    <path data-avambraccio strokeWidth="6" />
    <circle data-mano r="3.300" fill={PELLE} stroke="none" />
  </g>
)

export function AndreProfilo() {
  return (
    <svg className="profilo" viewBox="0 0 70 128" aria-hidden="true">
      <ellipse cx="36" cy="124.500" rx="18" ry="2.600" fill="#000" opacity=".18" />
      <Gamba lato="lontana" panno="#3a392c" scarpa="#5e3f27" />
      <g data-corpo>
        <Braccio lato="lontano" manica="#3f432c" />
      </g>
      <Gamba lato="vicina" panno="#4d4c3c" scarpa="#7a5232" />
      <g data-corpo>
        {/* zaino, dietro la schiena */}
        <path d="M31 47q-14-3-15 13t5 21q6 2 11-2z" fill="#c8453a" />
        <path d="M18.500 66q-2 9 3 14 5 1 9-1l-1-13q-6-2-11 0z" fill="#9c2f27" />
        <path d="M29 47q7-6 14 0 3.500 8 2.500 18l-1 17q-8 4.500-16 0-2-9-1.500-18t2-17z" fill="#5d6141" />
        <path d="M42 48q2 9 1 19l-1 16" fill="none" stroke="#2c2f1f" strokeWidth="1.200" />
        <path d="M30 48q3 9 11 13" fill="none" stroke="#2c2f1f" strokeWidth="2.200" />
        <Braccio lato="vicino" manica="#6f744c" />
        <g>
          <path d="M30.500 36h8.500v9q-4 3.500-8.500 0z" fill={OMBRA} />
          {/* testa di profilo, col naso verso destra */}
          <path id="profilo-testa" d="M21.500 26C21.500 16 27.500 10.500 36 10.500S49 16.500 49 24q0 2 .8 3.500l1.700 3q.8 2-1.700 2.500l-1 .3q.5 2-.2 3.700C47 41.500 43 43.500 38 43.500C28 43.500 21.500 36 21.500 26z" fill={PELLE} />
          {/* barba corta lungo la mascella e baffi */}
          <path d="M32 31q2.500 6 8 5.500q3-2 8.500-1q.3 1.300-.4 2.800C46 42 43 43.500 38 43.500q-7.500 0-12-6q3.500-1.500 6-6.500z" fill="#5a3522" opacity=".32" />
          <path d="M43 38.200q2.200 1.300 4.600-.2" fill="none" stroke="#7a3b30" strokeWidth="1.300" strokeLinecap="round" />
          {/* capelli: nuca e basetta */}
          <path d="M21.600 24q-.6 9 4.400 13.500q1-3.500 3.500-5q-2-3 0-8z" fill="#3a2012" />
          <path d="M31.500 22h3.500q.5 3-.6 4.500q-2-.3-3.400-2z" fill="#3a2012" />
          <ellipse cx="29.500" cy="28.500" rx="3" ry="3.900" fill={PELLE} />
          <path d="M29 26.500q2.200 1.800 0 4" fill="none" stroke={OMBRA} strokeWidth="1" strokeLinecap="round" />
          {/* berretto al contrario: aderisce alla testa, visiera dietro, ciuffo che esce dall'apertura davanti */}
          <path d="M20.600 25C19.800 13.500 26.500 7.500 36 7.500c8.500 0 14 5.500 13.600 14q-6-2.300-13.600-1.800q-8 .8-15.400 5.300z" fill="#c9a97c" />
          <path d="M22 21.500q-7.500.3-12 4.800q7 2 12.500-.3z" fill="#a8875c" />
          <path d="M39.500 19.700q.3-5.700 5.200-6q3.600.6 4.600 7.600q-4.800-1.800-9.800-1.600z" fill="#3a2012" />
          <path d="M39 19.800q.5-6.300 6-6.300" fill="none" stroke="#a8875c" strokeWidth="1.600" strokeLinecap="round" />
          {/* maschera da snowboard: fascia attorno al berretto e lente avvolgente sul viso */}
          <path d="M21 22.500Q30 23.500 41 24.500" fill="none" stroke="#f2673a" strokeWidth="3.600" />
          <path d="M39 21.500q7-1.800 11 .8q2 2.500 1 6q-1.500 3.500-5.500 3.200q-2 0-3-1.500q-4 0-4-4.500q0-3 .5-4z" fill="#2a1d24" />
          <path d="M40.800 23.100q5.500-1.300 8.400.5q1.300 1.800.5 4.200q-1.200 2.400-4 2.200q-1.600 0-2.600-1.500q-3 0-3-3.400q0-1.500.7-2z" fill="url(#profilo-specchio)" />
          <path d="M42 24.500l2.200-.5-2.500 3.500-.7-.8z" fill="#fff" opacity=".7" />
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

/** Il piede al punto p (0..1) del suo ciclo: dove sta la caviglia rispetto all'anca e quanto è inclinato. */
function piede(p: number) {
  const morbido = (u: number) => u * u * (3 - 2 * u)
  if (p < APPOGGIO) {
    // Appoggia di tallone, resta piatto, poi si alza sulla punta.
    const stacco = morbido(Math.max(0, (p - 0.4) / (APPOGGIO - 0.4)))
    const tallone = morbido(Math.max(0, 1 - p / 0.1))
    return { x: FALCATA * (0.5 - p / APPOGGIO), y: SUOLO - 6.5 * stacco, gradi: 32 * stacco - 16 * tallone }
  }
  const u = (p - APPOGGIO) / (1 - APPOGGIO)
  return { x: FALCATA * (morbido(u) - 0.5), y: SUOLO - 6.5 * (1 - u) * (1 - u) - 5 * Math.sin(Math.PI * u), gradi: 32 - 48 * morbido(u) }
}

/** Mette la figura al punto fase (0..1) del cammino. */
export function andatura(svg: Element, fase: number) {
  const n = (v: number) => v.toFixed(2)
  const attr = (el: Element, q: string, nome: string, v: string) => el.querySelector(q)!.setAttribute(nome, v)
  // Il corpo è più alto a metà appoggio, quando passa sopra la gamba tesa: due volte per ciclo.
  const molla = 1.6 * Math.cos(4 * Math.PI * (fase - 0.3))
  const anca = ANCA + 0.6 - molla
  ;(["vicina", "lontana"] as const).forEach((lato, i) => {
    const gamba = svg.querySelector(`[data-gamba=${lato}]`)!
    const f = piede((fase + i * 0.5) % 1)
    const dx = f.x, dy = f.y - anca
    const d = Math.min(COSCIA + STINCO - 0.05, Math.hypot(dx, dy))
    // Il ginocchio piega sempre in avanti.
    const verso = Math.atan2(dx, dy) + Math.acos((COSCIA * COSCIA + d * d - STINCO * STINCO) / (2 * COSCIA * d))
    const gx = 35.5 + COSCIA * Math.sin(verso), gy = anca + COSCIA * Math.cos(verso)
    const cx = 35.5 + (dx / Math.hypot(dx, dy)) * d, cy = anca + (dy / Math.hypot(dx, dy)) * d
    attr(gamba, "[data-coscia]", "d", `M35.500 ${n(anca)}L${n(gx)} ${n(gy)}`)
    attr(gamba, "[data-stinco]", "d", `M${n(gx)} ${n(gy)}L${n(cx)} ${n(cy)}`)
    attr(gamba, "[data-piede]", "transform", `translate(${n(cx)} ${n(cy)}) rotate(${n(f.gradi)})`)
  })
  ;(["vicino", "lontano"] as const).forEach((lato, i) => {
    const braccio = svg.querySelector(`[data-braccio=${lato}]`)!
    // Il braccio va al contrario della gamba dello stesso lato, con il gomito che si piega di più quando va avanti.
    const c = -Math.cos(2 * Math.PI * (fase + i * 0.5 - 0.04))
    const su = 0.45 * c, giu = su + 0.3 + 0.28 * Math.max(0, c)
    const gx = 36 + 14 * Math.sin(su), gy = 51 + 14 * Math.cos(su)
    const mx = gx + 13 * Math.sin(giu), my = gy + 13 * Math.cos(giu)
    attr(braccio, "[data-omero]", "d", `M36 51L${n(gx)} ${n(gy)}`)
    attr(braccio, "[data-avambraccio]", "d", `M${n(gx)} ${n(gy)}L${n(mx)} ${n(my)}`)
    attr(braccio, "[data-mano]", "cx", n(mx))
    attr(braccio, "[data-mano]", "cy", n(my + 0.8))
  })
  svg.querySelectorAll("[data-corpo]").forEach((g) => g.setAttribute("transform", `translate(0 ${n(0.6 - molla)}) rotate(4 35.500 80)`))
}
