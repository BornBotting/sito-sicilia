// Anna e Andre camminano insieme verso chi guarda, nel bosco d'autunno: quello che ha superato resta indietro e si allontana.
import { useRef, type ReactNode } from "react"
import { Andre, Anna } from "@/personaggi/Figure"
import { Fermo, Fumo, Mosso } from "../Fondo"
import { ORIZZONTE } from "../misure"
import type { Scena } from "../scena"
import { useFotogrammi } from "../useFotogrammi"
import sentiero from "../sfondi/sentiero.svg"
import "./sentiero.css"

/** Il sentiero tra i faggi, con l'Etna in luce. children = quello che si lascia alle spalle. */
const Bosco = ({ children }: { children: ReactNode }) => (
  <>
    <Fermo src={sentiero} />
    <Mosso>
      <Fumo su={24} />
      {/* due falchi che girano */}
      <g className="falchi" fill="none" stroke="#3b1e2e" strokeWidth="2" strokeLinecap="round"><path d="M212 74q6-6 10 0q4-6 10 0" /><path d="M238 90q4-4 7 0q3-4 7 0" strokeWidth="1.600" /></g>
      {children}
      {[20, 74, 118, 206, 254, 304].map((x, k) => <path key={x} className="foglia" d={`M${x} 40q5-6 10 0q-5 5-10 0z`} fill={["#f0b03f", "#e06a30", "#b5452f"][k % 3]} style={{ animationDelay: `${-k * 1.4}s` }} />)}
    </Mosso>
  </>
)

/** Quello che supera lungo il sentiero: da che parte sta, quanto è lontano dal centro, che cos'è. */
const PASSATI = [
  [-1, 128, "pino"], [1, 34, "sasso"], [1, 140, "faggio"], [-1, 22, "erba"], [-1, 96, "rosa canina"], [1, 84, "segnavia"],
  [1, 128, "rosa canina"], [-1, 44, "sasso"], [1, 26, "erba"], [-1, 150, "faggio"], [1, 122, "pino"], [-1, 64, "erba"],
] as const

/** Cammina verso chi guarda: le gambe si alzano a turno, il peso passa da una all'altra, il sentiero scorre via dietro di lui. */
function Camminata({ chi }: { chi: "anna" | "andre" }) {
  const box = useRef<HTMLDivElement>(null)
  useFotogrammi(box, (t, el) => {
    // Anna ha due strati per busto e testa (i capelli dietro e il resto): si muovono insieme.
    const uno = (q: string) => el.querySelector<SVGGElement>(q)!
    const tutti = (q: string, f: (g: SVGGElement) => void) => el.querySelectorAll<SVGGElement>(q).forEach(f)
    // Anna fa il passo un attimo dopo Andre.
    const giro = (t / 1100 + (chi === "anna" ? 0.36 : 0)) % 1, onda = Math.sin(giro * 2 * Math.PI)
    ;([["sx", 1], ["dx", -1]] as const).forEach(([lato, v]) => {
      // La gamba che avanza si stacca da terra e il piede, più vicino, si vede più grande.
      const su = Math.max(0, v * onda)
      uno(".pg-gamba.pg-" + lato).style.transform = `translateY(${(-7 * su).toFixed(2)}px) rotate(${(v * 2 * su).toFixed(2)}deg)`
      uno(`.pg-gamba.pg-${lato} .pg-piede`).style.transform = `scale(${(1 + 0.14 * su).toFixed(3)})`
      // Il braccio va al contrario: avanti si vede un po' più lungo, indietro più corto.
      uno(".pg-br.pg-" + lato).style.transform = `rotate(${(v * (3 + 2 * Math.abs(onda))).toFixed(2)}deg) scaleY(${(1 - 0.09 * v * onda).toFixed(3)})`
    })
    const molla = Math.abs(Math.cos(giro * 2 * Math.PI))
    tutti(".pg-su", (g) => (g.style.transform = `translateY(${(1.8 * molla - 1.6).toFixed(2)}px) rotate(${(-2.2 * onda).toFixed(2)}deg)`))
    tutti(".pg-testa", (g) => (g.style.transform = `rotate(${(1.6 * onda).toFixed(2)}deg)`))

    // Il paesaggio lo muove uno solo dei due.
    if (chi !== "andre") return
    // Il paesaggio: lo guardiamo in faccia, quindi ogni cosa entra grande dal bordo, accanto a noi, e a passo costante rimpicciolisce fino
    // all'orizzonte. Al contrario (dall'orizzonte verso di noi) sembrerebbe che cammini all'indietro.
    const cose = el.closest("figure")!.querySelectorAll<SVGGElement>(".passato")
    const messe: [number, SVGGElement][] = []
    cose.forEach((g) => {
      const k = Number(g.dataset.k)
      const [lato, lontano] = PASSATI[k]
      // q: 0 = all'orizzonte, 1 = fuori dal bordo, dalla nostra parte
      const q = 1 - ((t / 7000 + k / PASSATI.length) % 1)
      const vicino = 1 / (9 - 8.5 * q)
      g.setAttribute("transform", `translate(${(160 + lato * (26 + lontano) * vicino * 1.15).toFixed(1)} ${(ORIZZONTE + 62 * vicino).toFixed(1)}) scale(${(vicino * 1.3).toFixed(3)})`)
      g.style.opacity = String(Math.min(1, q * 8))
      messe.push([q, g])
    })
    // Chi è più vicino sta davanti: si riordina solo quando l'ordine cambia.
    messe.sort((x, y) => x[0] - y[0])
    if (messe.some(([, g], i) => cose[i] !== g)) messe.forEach(([, g]) => g.parentNode!.appendChild(g))
  })
  return (
    <div className={"chi cammina-" + chi} ref={box}>
      {chi === "anna" ? <Anna /> : <Andre />}
    </div>
  )
}

const Cosetta = ({ tipo }: { tipo: (typeof PASSATI)[number][2] }) =>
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

export const insieme: Scena = {
  id: "outdoor",
  chi: "Anna e Andre",
  titolo: { it: "Sempre fuori", en: "Always outdoors", de: "Immer draußen" },
  testo: { it: "Se abbiamo un'ora libera, la passiamo all'aperto.", en: "If we have a free hour, we spend it outside.", de: "Haben wir eine Stunde frei, sind wir draußen." },
  disegno: () => (
    <>
      <Bosco>
        {PASSATI.map(([, , tipo], k) => (
          <g key={k} data-k={k} className="passato"><Cosetta tipo={tipo} /></g>
        ))}
      </Bosco>
      <Camminata chi="andre" />
      <Camminata chi="anna" />
    </>
  ),
}
