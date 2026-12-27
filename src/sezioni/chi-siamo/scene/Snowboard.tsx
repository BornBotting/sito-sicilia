// Andre scende con la tavola dal cratere dell'Etna innevata, sempre di fronte, e sparisce dietro ai pini.
import { useRef, type ReactNode } from "react"
import { Andre } from "@/personaggi/Figure"
import { Fermo, Mosso } from "../Fondo"
import type { Scena } from "../scena"
import { useFotogrammi } from "../useFotogrammi"
import cratere from "../sfondi/cratere.svg"
import cratereDavanti from "../sfondi/cratere-davanti.svg"
import "./snowboard.css"

/** La pista: dal cratere giù per il fianco destro, sullo sfondo, fin dietro ai pini. */
const PISTA = "M205 66C204 78 218 84 230 90S226 106 238 116S268 122 268 134S246 150 256 162S288 176 286 218"

/** L'Etna d'inverno riempie la scena; davanti ai pini c'è un secondo sfondo, che copre Andre a fine discesa. */
const Cratere = ({ children }: { children: ReactNode }) => (
  <>
    <Fermo src={cratere} />
    <Mosso>
      <g className="fumo" fill="#fff" opacity=".75"><circle cx="197" cy="38" r="6" /><circle cx="207" cy="28" r="9" /><circle cx="223" cy="19" r="13" /><circle cx="243" cy="15" r="11" /></g>
      <path className="pista-neve" d={PISTA} fill="none" stroke="none" />
      <path className="scia" d={PISTA} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <defs>
        <linearGradient id="tavola" x1="0" x2="1"><stop offset="0" stopColor="#f2673a" /><stop offset="1" stopColor="#8a3fd1" /></linearGradient>
      </defs>
      {children}
    </Mosso>
    <Fermo src={cratereDavanti} />
    <Mosso>
      {Array.from({ length: 18 }, (_, k) => <circle key={k} className="fiocco" cx={14 + ((k * 67) % 300)} cy={10 + ((k * 41) % 190)} r={k % 3 ? 1.6 : 2.6} fill="#fff" style={{ animationDelay: `${-k * 0.4}s` }} />)}
    </Mosso>
  </>
)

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

export const snowboard: Scena = {
  id: "snowboard",
  chi: "Andre",
  titolo: { it: "Snowboard", en: "Snowboard", de: "Snowboard" },
  testo: { it: "D'inverno mi trovate sulla neve, con la tavola.", en: "In winter you will find me on the snow, on my board.", de: "Im Winter findet ihr mich im Schnee, auf dem Board." },
  dura: 6000,
  disegno: () => <Cratere><Discesa /></Cratere>,
}
