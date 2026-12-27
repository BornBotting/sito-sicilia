// Anna agronomo, in piedi tra i fiori spontanei: nella lente compare, ingrandito, il fiore di cui si parla. Solo piante originarie della Sicilia.
import type { ReactNode } from "react"
import { Anna } from "@/personaggi/Figure"
import { tr, type T } from "@/servizi/lingua"
import { Fermo, Fumo, Mosso } from "../Fondo"
import type { Scena } from "../scena"
import prato from "../sfondi/prato.svg"
import "./fiori.css"

const Farfalla = ({ x, y, c, k }: { x: number; y: number; c: string; k: number }) => (
  <g className="farfalla" style={{ animationDelay: `${-k * 1.3}s` }}>
    <g transform={`translate(${x} ${y}) rotate(-14)`}><g className="ali"><path d="M0 0Q-9-11-10-2Q-10 5 0 1Q10 5 10-2Q9-11 0 0z" fill={c} /></g><path d="M0-3v7" stroke="#2a1520" strokeWidth="1.600" strokeLinecap="round" /></g>
  </g>
)

/** Un prato di primavera sotto l'Etna, tra roverelle, pini larici e biancospino. children = i fiori in primo piano. */
const Prato = ({ children }: { children: ReactNode }) => (
  <>
    <Fermo src={prato} />
    <Mosso>
      <Fumo />
      {[212, 252, 286].map((x, k) => <ellipse key={x} className="foglia" cx={x} cy="50" rx="3" ry="2" fill="#fff" style={{ animationDelay: `${-k * 2.1}s` }} />)}
      {children}
      <Lente />
      <Farfalla x={206} y={96} c="#f7922e" k={0} /><Farfalla x={92} y={150} c="#fff" k={1} />
    </Mosso>
  </>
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

/** Scala e altezza con cui ogni fiore di FIORI, nello stesso ordine, riempie la lente. */
const NEL_VETRO: [() => ReactNode, number, number][] = [[Borragine, 1.6, 10], [Finocchietto, 1.15, 3], [Ginestra, 1.05, 1], [Asfodelo, 1.05, 4], [Ciclamino, 1.5, 6]]

/** La lente che Anna tiene di lato, col manico nella sua mano (misure del fondale, 320 × 240). */
const Lente = () => (
  <g>
    <path d="M159 119l12 11" stroke="#3b1e2e" strokeWidth="8" strokeLinecap="round" />
    <circle cx="135" cy="96" r="34" fill="#eef9ff" />
    <g clipPath="url(#cs-vetro)">
      {NEL_VETRO.map(([F, s, y], k) => (
        <g key={k} className="nel-vetro" style={{ animationDelay: `${k * 2.5}s` }}>
          <g transform={`translate(135 ${96 - y * s}) scale(${s})`}><F /></g>
        </g>
      ))}
    </g>
    <circle cx="135" cy="96" r="34" fill="none" stroke="#3b1e2e" strokeWidth="5" />
    <path d="M110 86q5-15 21-20" fill="none" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" />
    <clipPath id="cs-vetro"><circle cx="135" cy="96" r="32" /></clipPath>
  </g>
)

/** Il cartellino di un fiore: nome e uso, a turno. */
const Cartellino = ({ nome, uso, k }: { nome: string; uso: string; k: number }) => (
  <span className="cartellino" style={{ animationDelay: `${k * 2.5}s` }}>
    <b>{nome}</b>
    {uso}
  </span>
)

export const fiori: Scena = {
  id: "fiori",
  titolo: { it: "Agronomo dei fiori spontanei", en: "Agronomist of wild flowers", de: "Agronomin der Wildblumen" },
  dura: 12500,
  testo: { it: "Sono agronomo: di ogni fiore selvatico voglio sapere il nome, ogni curiosità e ogni utilizzo.", en: "I'm an agronomist: I want to know every wild flower's name, stories and uses.", de: "Ich bin Agronomin: Von jeder Wildblume will ich Namen, Geschichten und Nutzen kennen." },
  disegno: (l) => (
    <>
      <Prato>{PIANTE.map(([x, y, F], k) => <Stelo key={k} x={x} y={y} k={k}><F /></Stelo>)}</Prato>
      <div className="chi studia-fiori"><Anna /></div>
      <span className="cartellini">
        {FIORI.map(([nome, uso], k) => (
          <Cartellino key={k} k={k} nome={tr(nome, l)} uso={tr(uso, l)} />
        ))}
      </span>
    </>
  ),
}
