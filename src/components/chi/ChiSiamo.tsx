// Chi siamo: Anna e Andre, ognuno con tre scene animate da sfogliare. Le figure sono quelle dei personaggini (Figure.tsx).
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Andre, Anna } from "../../anteprima/guide/Figure"
import "../../anteprima/guide/guide.css"
import { cs, tr, type Lang, type T } from "../../i18n"
import { segna } from "../../segna"
import { Cratere, Faraglioni, Prato, Sentiero, Tenda } from "./Fondali"
import "./chi.css"


/** dura = quanto resta in vista prima di passare da sola alla prossima (ms). */
type Scena = { id: string; titolo: T; testo: T; disegno: (l: Lang) => ReactNode; dura?: number }

const Cielo = ({ a, b }: { a: string; b: string }) => <rect width="320" height="240" style={{ fill: `url(#c-${a.slice(1)}-${b.slice(1)})` }} />
const Sfondo = ({ a, b, children }: { a: string; b: string; children: ReactNode }) => (
  <svg className="fondo" viewBox="0 0 320 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id={`c-${a.slice(1)}-${b.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={a} />
        <stop offset="1" stopColor={b} />
      </linearGradient>
    </defs>
    <Cielo a={a} b={b} />
    {children}
  </svg>
)
/** Una volpe seduta: coda che si muove, orecchie ritte. */
const Volpe = () => (
  <svg className="volpe" viewBox="0 0 80 70" aria-hidden="true">
    <ellipse cx="40" cy="66" rx="26" ry="3" fill="#000" opacity=".16" />
    <g className="coda">
      <path d="M52 58q26 6 24-22q-3 12-14 12t-14 4z" fill="#d9662f" />
      <path d="M76 36q2 9-2 15l-7-4q7-3 9-11z" fill="#fbf3ea" />
    </g>
    <path d="M24 64q-3-28 14-30t18 30z" fill="#e2793a" />
    <path d="M30 64q0-20 8-23t9 23z" fill="#fbf3ea" />
    <g className="muso">
      <path d="M10 6l12 8h10l12-8-2 20q-4 12-15 16q-11-4-15-16z" fill="#e2793a" />
      <path d="M12 26q6-4 11 3l4 5 4-5q5-7 11-3q-4 12-15 16q-11-4-15-16z" fill="#fbf3ea" />
      <path d="M13 10l6 6-5 3zM41 10l-6 6 5 3z" fill="#2b1712" />
      {/* occhi chiusi, contenta per le carezze */}
      <path d="M18 24q3-3 6 0M30 24q3-3 6 0" fill="none" stroke="#2b1712" strokeWidth="2" strokeLinecap="round" />
      <circle cx="27" cy="36" r="2.4" fill="#2b1712" />
    </g>
  </svg>
)

const Stelo = ({ x, y, k, children }: { x: number; y: number; k: number; children: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="dondola" style={{ animationDelay: `${-k * 0.45}s` }}>{children}</g>
  </g>
)
const gambo = (d: string, w = 2) => <path d={d} fill="none" stroke="#4f6a30" strokeWidth={w} strokeLinecap="round" />
const giro = (n: number) => Array.from({ length: n }, (_, k) => (k * 360) / n)

/** Borragine: stelle blu che pendono, gambo peloso e foglie larghe. */
const Borragine = () => (
  <>
    {gambo("M0 30Q-2 12 0 2M-1 16q8-6 12-2", 2.400)}
    <path d="M0 26q-14-2-16-12q12-2 16 12zM0 24q12-2 15-11q-12-1-15 11z" fill="#6c8a45" />
    {[[0, 0], [12, 14]].map(([x, y]) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        {giro(5).map((r) => <path key={r} d="M0-9L3.200-2 0 0-3.200-2z" fill="#4f6fe0" transform={`rotate(${r})`} />)}
        <path d="M-1.500 0L0 6l1.500-6z" fill="#2a1520" />
      </g>
    ))}
  </>
)
/** Finocchietto: ombrelle gialle su steli sottili, foglie a fili. */
const Finocchietto = () => (
  <>
    {gambo("M0 30Q3 6 0-8")}
    {gambo("M0-8l-11-9M0-8l-4-13M0-8l4-13M0-8l11-9", 1)}
    {gambo("M1 10q-8-2-12 3M1 14q8-2 11 2M1 18q-7 0-10 5", .8)}
    {[[-11, -17], [-4, -21], [4, -21], [11, -17]].map(([x, y]) => (
      <g key={x} fill="#f0cf2e">
        <circle cx={x} cy={y} r="2.400" /><circle cx={x - 3} cy={y + 1} r="1.600" /><circle cx={x + 3} cy={y + 1} r="1.600" /><circle cx={x} cy={y - 3} r="1.600" />
      </g>
    ))}
  </>
)
/** Ginestra dell'Etna: rami sottili che ricadono, pieni di fiorellini gialli. */
const Ginestra = () => (
  <>
    {gambo("M0 30Q-4 0-26-4M0 30Q-2-6-12-22M0 30Q4-8 8-24M0 30Q6 2 26-2", 1.600)}
    {[[-26, -4], [-19, -5], [-12, -2], [-12, -22], [-9, -15], [-6, -8], [8, -24], [7, -16], [6, -8], [26, -2], [19, -3], [13, 1]].map(([x, y]) => (
      <ellipse key={x + "," + y} cx={x} cy={y} rx="2.600" ry="3.400" fill="#ffd21f" />
    ))}
  </>
)
/** Papavero: quattro grandi petali rossi e il centro nero. */
const Papavero = () => (
  <>
    {gambo("M0 30Q-5 16 0 0", 1.600)}
    {giro(4).map((r) => <path key={r} d="M0 0C-10-4-9-14 0-12C9-14 10-4 0 0z" fill={r % 180 ? "#d63a2a" : "#e8503a"} transform={`rotate(${r + 20})`} />)}
    <circle r="3.400" fill="#2a1520" />
  </>
)
/** Asfodelo: una spiga alta di stelle bianche, foglie lunghe alla base. */
const Asfodelo = () => (
  <>
    {gambo("M0 34V-20", 2.200)}
    <path d="M0 34q-4-18-16-24q4 16 16 24zM0 34q4-16 14-22q-3 16-14 22z" fill="#7a9a52" />
    {[[0, -23], [-6, -15], [6, -12], [-5, -5], [5, -1]].map(([x, y]) => (
      <g key={y} transform={`translate(${x} ${y})`}>
        {giro(6).map((r) => <ellipse key={r} cy="-3.200" rx="1.500" ry="3.200" fill="#fbf7f0" transform={`rotate(${r})`} />)}
        <circle r="1.300" fill="#d98a4a" />
      </g>
    ))}
  </>
)
/** Ciclamino: petali rosa piegati all'insù sopra foglie a cuore. */
const Ciclamino = () => (
  <>
    <path d="M0 22c-14 4-18-10-8-10q6 0 8 6q2-6 8-6c10 0 6 14-8 10z" fill="#5f7a3c" />
    {gambo("M0 20Q-1 4 4 0q4-1 5 3", 1.400)}
    <path d="M9 4q-8-6-7-18q6 6 8 14q1-10 9-13q0 11-6 17z" fill="#e0569a" />
    <circle cx="10" cy="5" r="2.600" fill="#a62f6c" />
  </>
)

/** Dove sta ogni pianta. */
const PIANTE: [number, number, () => ReactNode][] = [[28, 186, Asfodelo], [66, 196, Finocchietto], [108, 204, Borragine], [40, 214, Ciclamino], [246, 204, Papavero], [288, 200, Ginestra]]

/** Nome e curiosità di ogni fiore, nell'ordine in cui compaiono. */
const FIORI: [T, T][] = [
  [{ it: "Borragine", en: "Borage", de: "Borretsch" }, { it: "buona nelle minestre", en: "good in soups", de: "gut in Suppen" }],
  [{ it: "Finocchietto", en: "Wild fennel", de: "Wilder Fenchel" }, { it: "profuma la pasta con le sarde", en: "the scent of pasta with sardines", de: "würzt Pasta mit Sardinen" }],
  [{ it: "Ginestra dell'Etna", en: "Etna broom", de: "Ätna-Ginster" }, { it: "cresce anche sulla lava", en: "grows even on lava", de: "wächst sogar auf Lava" }],
  [{ it: "Asfodelo", en: "Asphodel", de: "Affodill" }, { it: "per i Greci fioriva nell'aldilà", en: "for the Greeks it bloomed in the afterlife", de: "blühte für die Griechen im Jenseits" }],
  [{ it: "Ciclamino", en: "Cyclamen", de: "Alpenveilchen" }, { it: "bello, ma il tubero è velenoso", en: "pretty, but the tuber is poisonous", de: "schön, aber die Knolle ist giftig" }],
]

/** Il cartellino di un fiore: nome e uso, a turno. */
const Cartellino = ({ nome, uso, k }: { nome: string; uso: string; k: number }) => (
  <span className="cartellino" style={{ animationDelay: `${k * 2.5}s` }}>
    <b>{nome}</b>
    {uso}
  </span>
)

/** Disegna a ogni fotogramma finché la scena è in vista; t = millisecondi passati a guardarla. */
function useFotogrammi(box: { current: Element | null }, disegna: (t: number, el: Element) => void) {
  useEffect(() => {
    const el = box.current!, figura = el.closest("figure")!
    const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches
    let visto = false, raf = 0, prima = 0, passati = 0
    const passo = (ora: number) => {
      if (figura.hasAttribute("data-on") && !document.hidden) passati += Math.min(50, ora - (prima || ora))
      prima = ora
      disegna(fermo ? 2000 : passati, el)
      if (visto && !fermo) raf = requestAnimationFrame(passo)
    }
    const occhio = new IntersectionObserver(([e]) => {
      visto = e.isIntersecting
      cancelAnimationFrame(raf)
      prima = 0
      if (visto) raf = requestAnimationFrame(passo)
    })
    disegna(fermo ? 2000 : 0, el)
    occhio.observe(figura.querySelector(".palco")!)
    return () => (occhio.disconnect(), cancelAnimationFrame(raf))
  }, [])
}

/** Quello che viene incontro lungo il sentiero: da che parte sta, quanto è lontano dal centro, che cos'è. */
const INCONTRO = [
  [-1, 128, "pino"], [1, 34, "sasso"], [1, 140, "faggio"], [-1, 22, "erba"], [-1, 96, "rosa canina"], [1, 62, "segnavia"],
  [1, 128, "rosa canina"], [-1, 44, "sasso"], [1, 26, "erba"], [-1, 150, "faggio"], [1, 122, "pino"], [-1, 64, "erba"],
] as const
const ORIZZONTE = 170

/** Cammina verso chi guarda: le gambe si alzano a turno, il peso passa da una all'altra, il sentiero gli viene incontro. */
function Camminata() {
  const box = useRef<HTMLDivElement>(null)
  useFotogrammi(box, (t, el) => {
    const uno = (q: string) => el.querySelector<SVGGElement>(q)!
    const giro = (t / 1100) % 1, onda = Math.sin(giro * 2 * Math.PI)
    ;([["sx", 1], ["dx", -1]] as const).forEach(([lato, v]) => {
      // La gamba che avanza si stacca da terra e il piede, più vicino, si vede più grande.
      const su = Math.max(0, v * onda)
      uno(".pg-gamba.pg-" + lato).style.transform = `translateY(${(-7 * su).toFixed(2)}px) rotate(${(v * 2 * su).toFixed(2)}deg)`
      uno(`.pg-gamba.pg-${lato} .pg-piede`).style.transform = `scale(${(1 + 0.14 * su).toFixed(3)})`
      // Il braccio va al contrario: avanti si vede un po' più lungo, indietro più corto.
      uno(".pg-br.pg-" + lato).style.transform = `rotate(${(v * (3 + 2 * Math.abs(onda))).toFixed(2)}deg) scaleY(${(1 - 0.09 * v * onda).toFixed(3)})`
    })
    const molla = Math.abs(Math.cos(giro * 2 * Math.PI))
    uno(".pg-su").style.transform = `translateY(${(1.8 * molla - 1.6).toFixed(2)}px) rotate(${(-2.2 * onda).toFixed(2)}deg)`
    uno(".pg-testa").style.transform = `rotate(${(1.6 * onda).toFixed(2)}deg)`

    // Il paesaggio: ogni cosa parte dall'orizzonte e si avvicina a passo costante, quindi ingrandisce sempre più in fretta.
    const cose = el.closest("figure")!.querySelectorAll<SVGGElement>(".incontro")
    const messe: [number, SVGGElement][] = []
    cose.forEach((g) => {
      const k = Number(g.dataset.k)
      const [lato, lontano] = INCONTRO[k]
      const q = (t / 7000 + k / INCONTRO.length) % 1
      const vicino = 1 / (9 - 8.35 * q)
      g.setAttribute("transform", `translate(${(160 + lato * (26 + lontano) * vicino * 1.15).toFixed(1)} ${(ORIZZONTE + 62 * vicino).toFixed(1)}) scale(${(vicino * 1.3).toFixed(3)})`)
      g.style.opacity = String(Math.min(1, q * 8))
      messe.push([q, g])
    })
    // Chi è più vicino sta davanti: si riordina solo quando l'ordine cambia.
    messe.sort((x, y) => x[0] - y[0])
    if (messe.some(([, g], i) => cose[i] !== g)) messe.forEach(([, g]) => g.parentNode!.appendChild(g))
  })
  return (
    <div className="chi cammina-andre" ref={box}>
      <Andre />
    </div>
  )
}

const Cosetta = ({ tipo }: { tipo: (typeof INCONTRO)[number][2] }) =>
  tipo === "pino" ? (
    <g transform="scale(3.4)">
      <path d="M-3 0l1-30h4l1 30z" fill="#7a4a38" />
      <path d="M-18-8L-7-26h-6L-3-42h-5L0-60 8-42H3l10 16H7L18-8Q0-3-18-8z" fill="#2b6650" /><path d="M0-60L8-42H3l10 16H7L18-8Q9-5 2-5 6-30 0-60z" fill="#1d4d40" />
    </g>
  ) : tipo === "faggio" ? (
    <g transform="scale(3.2)">
      <path d="M-3 0q2-18 0-34h6q-2 16 1 34z" fill="#8d8078" /><path d="M0-26l-11-10M1-29l10-9" stroke="#8d8078" strokeWidth="2.200" />
      <g fill="#b5452f"><circle cx="-14" cy="-38" r="11" /><circle cx="14" cy="-38" r="11" /><circle cy="-36" r="12" /></g>
      <g fill="#df6e2f"><circle cx="-8" cy="-48" r="11" /><circle cx="9" cy="-49" r="11" /></g>
      <g fill="#f3ae42"><circle cx="-8" cy="-54" r="6" /><circle cx="5" cy="-57" r="6" /><circle cx="-18" cy="-42" r="4" /><circle cx="17" cy="-44" r="3.500" /></g>
    </g>
  ) : tipo === "rosa canina" ? (
    // d'autunno ha le bacche rosse
    <g>
      <g fill="#4f6f35"><circle cx="-14" cy="-10" r="12" /><circle cx="14" cy="-9" r="11" /><circle cy="-17" r="15" /></g>
      <g fill="#6f9145"><circle cx="-7" cy="-22" r="7" /><circle cx="8" cy="-19" r="6" /></g>
      {[[-19, -12], [-10, -7], [-12, -20], [-2, -28], [1, -12], [6, -24], [12, -9], [19, -13]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="2.600" ry="3.400" fill="#e0342c" />)}
    </g>
  ) : tipo === "segnavia" ? (
    // il segnavia bianco e rosso dei sentieri
    <g>
      <path d="M-3 0v-58h6V0z" fill="#7a4a30" /><path d="M-26-56h44l9 8-9 8h-44z" fill="#e9c493" /><path d="M-26-40h44l3-3h-47z" fill="#b98a58" />
      <path d="M-20-53h22v5h-22z" fill="#fff" /><path d="M-20-48h22v5h-22z" fill="#d6322c" />
    </g>
  ) : tipo === "sasso" ? (
    <g><path d="M-13 0q-2-11 8-12q13-3 16 6q4 6-2 6z" fill="#6b5566" /><path d="M-9-7q3-4 9-3" fill="none" stroke="#a58fa0" strokeWidth="2" strokeLinecap="round" /></g>
  ) : (
    <path d="M-10 0l-4-13 6 7 1-14 5 12 4-17 3 16 6-10-1 11 6-5-4 13z" fill="#c3cf62" />
  )

/** La pista: dal cratere giù per il fianco destro, sullo sfondo, fin dietro ai pini. */
const PISTA = "M205 66C204 78 218 84 230 90S226 106 238 116S268 122 268 134S246 150 256 162S288 176 286 218"
/** Misure delle gambe della figura di fronte e apertura delle gambe sulla tavola (gradi). */
const RAD = Math.PI / 180, STANZA = 16

function Discesa() {
  const box = useRef<SVGGElement>(null)
  useFotogrammi(box, (t, el) => {
    const svg = el.closest("svg")!, pista = svg.querySelector<SVGPathElement>(".pista-neve")!
    const lunga = pista.getTotalLength()
    // Parte dal cratere, prende velocità e sparisce dietro ai pini.
    const q = (t % 6000) / 6000, strada = lunga * (0.75 * q + 0.25 * q * q)
    const p = pista.getPointAtLength(strada), a = pista.getPointAtLength(Math.max(0, strada - 10)), b = pista.getPointAtLength(Math.min(lunga, strada + 10))
    // Sempre di fronte: la tavola si inclina dalla parte dove va e si raddrizza a ogni curva. Più scende, più è vicino.
    const verso = (b.x - a.x) / Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)), ang = 24 * verso
    const vicino = 0.2 + 0.14 * Math.max(0, Math.min(1, (p.y - 66) / 100))
    el.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${vicino.toFixed(3)}) rotate(${ang.toFixed(1)})`)

    const uno = (s: string) => el.querySelector<SVGGElement>(s)!
    const onda = Math.sin(t / 420), piega = 0.4 + 0.25 * Math.sin(t / 420 + 1.2)
    const coscia = STANZA + 34 * piega
    const stinco = Math.asin(Math.max(-1, (37 * Math.sin(STANZA * RAD) - 19 * Math.sin(coscia * RAD)) / 18)) / RAD
    const giu = 37 * Math.cos(STANZA * RAD) - 19 * Math.cos(coscia * RAD) - 18 * Math.cos(stinco * RAD)
    ;([["sx", 1], ["dx", -1]] as const).forEach(([lato, v]) => {
      const gamba = uno(".pg-gamba.pg-" + lato)
      gamba.style.transform = `translateY(${giu.toFixed(2)}px) rotate(${(v * coscia).toFixed(1)}deg)`
      gamba.querySelector<SVGGElement>(".pg-stinco")!.style.transform = `rotate(${(v * (stinco - coscia)).toFixed(1)}deg)`
      gamba.querySelector<SVGGElement>(".pg-piede")!.style.transform = `rotate(${(-v * stinco).toFixed(1)}deg)`
    })
    // Il busto resta quasi dritto mentre la tavola segue il pendio; le braccia tengono l'equilibrio.
    uno(".pg-su").style.transform = `translateY(${giu.toFixed(2)}px) rotate(${(-ang * 0.45 + 6 * onda).toFixed(1)}deg)`
    uno(".pg-br.pg-sx").style.transform = `rotate(${(74 + 20 * onda).toFixed(1)}deg)`
    uno(".pg-br.pg-dx").style.transform = `rotate(${(-86 + 20 * onda).toFixed(1)}deg)`
    uno(".pg-testa").style.transform = `rotate(${(4 - 5 * onda).toFixed(1)}deg)`
    uno(".pg-volto").style.transform = `translate(${(2.5 * verso).toFixed(1)}px, 0)`
    svg.querySelector<SVGPathElement>(".scia")!.style.strokeDasharray = `${strada} ${lunga}`
  })
  return (
    <g ref={box}>
      {/* il riquadro dà la misura alla figura, che altrimenti si allargherebbe a tutta la scena */}
      <g className="surfista" transform="translate(-35 -126)">
        <svg width="70" height="128" viewBox="0 0 70 128" overflow="visible">
          <Andre />
        </svg>
      </g>
      {/* la neve che si alza dietro la tavola */}
      <g className="spruzzo" fill="#dbe8fb"><circle cx="-34" cy="-2" r="7" /><circle cx="-44" cy="-9" r="5" /><circle cx="34" cy="-2" r="7" /><circle cx="44" cy="-9" r="5" /></g>
      <path transform="scale(1.25)" d="M-33-6q3 3 8 3h50q5 0 8-3 2 5-5 8h-56q-7-3-5-8z" fill="url(#tavola)" />
    </g>
  )
}

/** Quello che scrive: un foglio alla volta, lettera per lettera. */
const FOGLI: Record<Lang, string[][]> = {
  it: [
    ["<ChiSiamo>", "  <Anna sole />", "  <Andre neve />", "</ChiSiamo>"],
    ["if (nevica) {", "  return tavola", "}", "// scusa, Anna"],
    ["const zaino = [", "  \"acqua\",", "  \"cannoli\",", "] // essenziali"],
    ["// bug aperto:", "// una volpe ha", "// preso la merenda"],
    ["while (anna.fiori)", "  andre.aspetta()", "// da 3 ore"],
    ["git commit -m", "  \"più Sicilia\"", "git push  // Etna"],
  ],
  en: [
    ["<AboutUs>", "  <Anna sun />", "  <Andre snow />", "</AboutUs>"],
    ["if (snowing) {", "  return board", "}", "// sorry, Anna"],
    ["const backpack = [", "  \"water\",", "  \"cannoli\",", "] // essentials"],
    ["// open bug:", "// a fox stole", "// our snack"],
    ["while (anna.flowers)", "  andre.wait()", "// 3 hours now"],
    ["git commit -m", "  \"more Sicily\"", "git push  // Etna"],
  ],
  de: [
    ["<UeberUns>", "  <Anna sonne />", "  <Andre schnee />", "</UeberUns>"],
    ["if (schnee) {", "  return board", "}", "// sorry, Anna"],
    ["const rucksack = [", "  \"wasser\",", "  \"cannoli\",", "] // das Nötigste"],
    ["// offener Bug:", "// Fuchs hat den", "// Snack geklaut"],
    ["while (anna.blumen)", "  andre.warte()", "// seit 3 Stunden"],
    ["git commit -m", "  \"mehr Sizilien\"", "git push  // Etna"],
  ],
}
const COLORI = ["#e9c46a", "#8ecbff", "#ffb48f", "#cdf06a"]

function Editor({ lang }: { lang: Lang }) {
  const box = useRef<HTMLSpanElement>(null)
  useFotogrammi(box, (t, el) => {
    const fogli = FOGLI[lang]
    const foglio = fogli[Math.floor(t / 3200) % fogli.length]
    let lettere = Math.floor((t % 3200) / 38)
    ;[...el.children].forEach((riga, k) => {
      const testo = foglio[k] ?? ""
      const visto = testo.slice(0, Math.max(0, lettere))
      if (riga.textContent !== visto) riga.textContent = visto
      riga.toggleAttribute("data-penna", lettere >= 0 && lettere <= testo.length && testo !== "")
      lettere -= testo.length + 1
    })
  })
  return (
    <span className="editor" ref={box} aria-hidden="true">
      {COLORI.map((c) => <i key={c} style={{ color: c }} />)}
    </span>
  )
}

const ANNA: Scena[] = [
  {
    id: "animali",
    titolo: { it: "Amica degli animali", en: "Friend of all animals", de: "Freundin aller Tiere" },
    testo: { it: "Pianto la tenda e gli animali vengono a salutarmi.", en: "I pitch my tent and the animals come to say hello.", de: "Kaum steht mein Zelt, kommen die Tiere und sagen Hallo." },
    disegno: (l) => (
      <>
        <Tenda />
        <div className="chi giu saluta-volpe"><Anna /></div>
        <Volpe />
        <span className="cuori" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i></span>
      </>
    ),
  },
  {
    id: "sole",
    titolo: { it: "Faccio la fotosintesi", en: "I run on photosynthesis", de: "Ich betreibe Photosynthese" },
    testo: { it: "Il sole mi riempie di energie.", en: "The sun fills me with energy.", de: "Die Sonne gibt mir Energie." },
    dura: 5600,
    disegno: (l) => (
      <>
        <Faraglioni />
        <div className="chi prende-sole"><Anna /></div>
        {[0, 1, 2, 3].map((k) => (
          <span key={k} className={"bolla b" + k} aria-hidden="true">O₂</span>
        ))}
        <span className="carica" aria-hidden="true">
          <b>{tr({ it: "Energia", en: "Energy", de: "Energie" }, l)}</b>
          <i><u /></i>
        </span>
      </>
    ),
  },
  {
    id: "fiori",
    titolo: { it: "Agronomo dei fiori spontanei", en: "Agronomist of wild flowers", de: "Agronomin der Wildblumen" },
    dura: 12500,
    testo: { it: "Sono agronomo: di ogni fiore selvatico voglio sapere il nome, ogni curiosità e ogni utilizzo.", en: "I'm an agronomist: I want to know every wild flower's name, stories and uses.", de: "Ich bin Agronomin: Von jeder Wildblume will ich Namen, Geschichten und Nutzen kennen." },
    disegno: (l) => (
      <>
        <Prato>{PIANTE.map(([x, y, F], k) => <Stelo key={k} x={x} y={y} k={k}><F /></Stelo>)}</Prato>
        <div className="chi giu studia-fiori"><Anna cosa="lente" /></div>
        <span className="cartellini">
          {FIORI.map(([nome, uso], k) => (
            <Cartellino key={k} k={k} nome={tr(nome, l)} uso={tr(uso, l)} />
          ))}
        </span>
      </>
    ),
  },
]

const ANDRE: Scena[] = [
  {
    id: "outdoor",
    titolo: { it: "Sempre fuori", en: "Always outdoors", de: "Immer draußen" },
    testo: { it: "Se ho un'ora libera, la passo all'aperto.", en: "If I have a free hour, I spend it outside.", de: "Habe ich eine Stunde frei, bin ich draußen." },
    disegno: (l) => (
      <>
        <Sentiero orizzonte={ORIZZONTE}>
          {INCONTRO.map(([, , tipo], k) => (
            <g key={k} data-k={k} className="incontro"><Cosetta tipo={tipo} /></g>
          ))}
        </Sentiero>
        <Camminata />
      </>
    ),
  },
  {
    id: "snowboard",
    titolo: { it: "Snowboard", en: "Snowboard", de: "Snowboard" },
    testo: { it: "D'inverno mi trovate sulla neve, con la tavola.", en: "In winter you will find me on the snow, on my board.", de: "Im Winter findet ihr mich im Schnee, auf dem Board." },
    dura: 6000,
    disegno: () => (
      <Cratere pista={PISTA}><Discesa /></Cratere>
    ),
  },
  {
    id: "codice",
    titolo: { it: "Programmatore", en: "Programmer", de: "Programmierer" },
    testo: { it: "E quando piove programmo: questo sito l'ho fatto io.", en: "And when it rains I code: I built this website.", de: "Und wenn es regnet, programmiere ich: Diese Website ist von mir." },
    dura: 13000,
    disegno: (l) => (
      <>
        <Sfondo a="#2a1520" b="#4d2a3c">
          <rect x="24" y="22" width="78" height="66" rx="8" fill="#16202e" stroke="#e9c46a" strokeWidth="3" />
          <path d="M63 22v66M24 55h78" stroke="#e9c46a" strokeWidth="2" />
          {Array.from({ length: 12 }, (_, k) => <path key={k} className="pioggia" d={`M${32 + ((k * 23) % 66)} ${28 + ((k * 31) % 46)}l-3 9`} stroke="#9fc4ee" strokeWidth="1.600" style={{ animationDelay: `${-k * 0.13}s` }} />)}
          <path d="M0 206h320v34H0z" fill="#2a1520" />
        </Sfondo>
        <span className="sedia" aria-hidden="true" />
        <div className="chi scrive"><Andre /></div>
        <span className="scrivania" aria-hidden="true" />
        <span className="portatile" aria-hidden="true"><b>{"</>"}</b></span>
        <span className="tazza" aria-hidden="true"><i /><i /><i /></span>
        <Editor key={l} lang={l} />
      </>
    ),
  },
]

const Segno = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** Le scene scorrono col dito; da sole avanzano solo finché si vedono e nessuno le ha toccate. */
function Scene({ scene, nome, lang: l }: { scene: Scena[]; nome: string; lang: Lang }) {
  const [ora, setOra] = useState(0)
  const pista = useRef<HTMLDivElement>(null)
  const toccato = useRef(false)
  /** Finché nessuno la usa, la freccia avanti si muove piano per farsi notare. */
  const [invito, setInvito] = useState(true)
  const fine = ora === scene.length - 1
  const avanti = useRef<HTMLButtonElement>(null)
  const da = useRef(0)
  /** Vero se lo scorrimento viene da una freccia o da un tocco, non dal dito. */
  const guidata = useRef(false)
  const sosta = useRef(0)
  const vai = (k: number) => {
    guidata.current = true
    pista.current!.scrollTo({ left: Math.max(0, Math.min(scene.length - 1, k)) * pista.current!.clientWidth, behavior: "smooth" })
  }
  /** Da qui in poi decide chi guarda: niente più avanzamento da solo. */
  const tocca = () => {
    toccato.current = true
    setInvito(false)
  }
  useEffect(() => {
    const el = pista.current!
    let visto = false
    const occhio = new IntersectionObserver(([e]) => (visto = e.isIntersecting), { threshold: 0.6 })
    occhio.observe(el)
    const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches
    // Ogni scena resta quanto serve per vederla tutta.
    let da = 0, qui = -1
    const id = setInterval(() => {
      const k = Math.round(el.scrollLeft / el.clientWidth)
      if (k !== qui) [qui, da] = [k, 0]
      if (!visto || toccato.current || fermo || document.hidden) return
      da += 200
      // Arrivate in fondo le scene si fermano: si ricomincia solo con "Da capo".
      if (k < scene.length - 1 && da >= (scene[k].dura ?? 4600)) vai(k + 1)
    }, 200)
    return () => {
      clearInterval(id)
      occhio.disconnect()
    }
  }, [scene])
  const s = () => {
    const k = Math.round(pista.current!.scrollLeft / pista.current!.clientWidth)
    if (k === ora) return
    setOra(k)
    // Chi sfoglia col dito non fa clic: si segna la scena su cui si ferma. Frecce e tocchi li conta già segna.ts.
    clearTimeout(sosta.current)
    if (toccato.current && !guidata.current) sosta.current = window.setTimeout(() => segna("trascina", `Chi siamo ${nome} · scena ${scene[k].id}`), 400)
  }
  return (
    <div className="scene" role="group" aria-label={nome}>
      <div className="quadro">
        <div
          className="pista"
          ref={pista}
          onScroll={s}
          onPointerDown={(e) => {
            da.current = e.clientX
            guidata.current = false
            tocca()
          }}
          onClick={(e) => {
            // Tocco sulla figura: avanti. Col mouse vale anche il trascinamento, nei due versi.
            const mosso = e.clientX - da.current
            if (!(e.target as Element).closest(".palco")) return
            if (mosso > 40) vai(ora - 1)
            else if (!fine) vai(ora + 1)
            // Sull'ultima non si salta alla prima a sorpresa: un cenno indica "Da capo".
            else avanti.current!.animate({ transform: ["scale(1)", "scale(1.1)", "scale(1)"] }, { duration: 420, easing: "ease-out" })
          }}
        >
          {scene.map((x, k) => (
            <figure key={x.id} data-on={k === ora || undefined} data-scena={x.id}>
              <div className="palco">{x.disegno(l)}</div>
              <figcaption>
                <b>{tr(x.titolo, l)}</b>
                {tr(x.testo, l)}
              </figcaption>
            </figure>
          ))}
        </div>
        {/* le frecce hanno una riga loro, sotto il testo: non coprono mai il disegno */}
        <div className="comandi">
          <button type="button" className="freccia prima" aria-label={tr(cs.prima, l)} disabled={ora === 0} onClick={() => (tocca(), vai(ora - 1))}>
            <Segno d="M14 5l-7 7 7 7" />
          </button>
          <span className="conta">
            <b>{ora + 1}</b> {tr(cs.di, l)} {scene.length}
          </span>
          <button type="button" ref={avanti} className="freccia dopo" data-invito={(invito && !fine) || undefined} data-fine={fine || undefined} onClick={() => (tocca(), vai(fine ? 0 : ora + 1))}>
            {tr(fine ? cs.daCapo : cs.dopo, l)}
            <Segno d={fine ? "M5 5v5h5M5.500 10a7.500 7.500 0 1 1-.8 5" : "M10 5l7 7-7 7"} />
          </button>
        </div>
      </div>
    </div>
  )
}

function Guida({ chi, nome, scene, lang }: { chi: "anna" | "andre"; nome: string; scene: Scena[]; lang: Lang }) {
  return (
    <article className={"guida cs-" + chi}>
      <header>
        <img src={`${import.meta.env.BASE_URL}foto/viso-${chi}.webp`} alt={nome} width={68} height={68} loading="lazy" />
        <div>
          <h2>{nome}</h2>
          <p>{tr(cs[chi].ruolo, lang)}</p>
        </div>
      </header>
      <p className="bio">{tr(cs[chi].testo, lang)}</p>
      <Scene scene={scene} nome={nome} lang={lang} />
    </article>
  )
}

export function ChiSiamo({ lang }: { lang: Lang }) {
  return (
    <div className="cs-due">
      <Guida chi="anna" nome="Anna" scene={ANNA} lang={lang} />
      <Guida chi="andre" nome="Andre" scene={ANDRE} lang={lang} />
    </div>
  )
}
