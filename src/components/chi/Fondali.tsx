// I fondali delle vignette di Chi siamo: ognuno è un luogo preciso, con la sua luce. Quello che sta fermo è un'immagine sola
// (sfondi/*.svg, fatta da scripts/vignette/Fermi.tsx); qui c'è solo quello che si muove, sopra. Tutti 320x240, ancorati in basso.
import type { ReactNode } from "react"
import { STELLE } from "./misure"
import cratere from "./sfondi/cratere.svg"
import cratereDavanti from "./sfondi/cratere-davanti.svg"
import faraglioni from "./sfondi/faraglioni.svg"
import prato from "./sfondi/prato.svg"
import sentiero from "./sfondi/sentiero.svg"
import stanza from "./sfondi/stanza.svg"
import tenda from "./sfondi/tenda.svg"

const Fermo = ({ src }: { src: string }) => <img className="fondo" src={src} alt="" width={320} height={240} decoding="sync" draggable={false} />
const Mosso = ({ children }: { children: ReactNode }) => (
  <svg className="fondo mosso" viewBox="0 0 320 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{children}</svg>
)
/** Il fumo dell'Etna in lontananza. */
const Fumo = ({ tinta = "#fff", su = 0 }: { tinta?: string; su?: number }) => (
  <g transform={`translate(0 ${-su})`}>
    <g className="fumo" fill={tinta} opacity=".5"><circle cx="166" cy="97" r="4" /><circle cx="175" cy="91" r="7.500" /><circle cx="188" cy="84" r="10" /><circle cx="205" cy="79" r="8" /></g>
  </g>
)

/** Animali: la notte in tenda sotto le stelle. */
export const Tenda = () => (
  <>
    <Fermo src={tenda} />
    <Mosso>
      {STELLE.map(({ x, y, r, brilla }, k) => brilla && <circle key={k} className="stella" cx={x} cy={y} r={r} fill="#fff6df" style={{ animationDelay: `${-k * 0.3}s` }} />)}
      <Fumo tinta="#d9d4ff" />
      {[[70, 176], [104, 164], [206, 170], [226, 120], [180, 196], [20, 160]].map(([x, y], k) => <circle key={x} className="lucciola" cx={x} cy={y} r="2" fill="#fff19a" style={{ animationDelay: `${-k * 0.7}s` }} />)}
    </Mosso>
  </>
)

/** Sole: Aci Trezza, i faraglioni e la palma nana. Il sole gira coi suoi raggi. */
export const Faraglioni = () => (
  <>
    <Fermo src={faraglioni} />
    <Mosso>
      <circle className="alone" cx="248" cy="56" r="44" fill="#fff6cf" />
      <g className="raggi" stroke="#fff6cf" strokeWidth="4" strokeLinecap="round">
        {Array.from({ length: 12 }, (_, k) => <path key={k} d="M248 4v14" transform={`rotate(${k * 30} 248 56)`} />)}
        <circle cx="248" cy="56" r="30" fill="#ffd84d" stroke="none" />
      </g>
      <g className="onde" fill="none" strokeLinecap="round">
        <path d="M212 166h66M224 173h48M206 181h60M232 189h36" stroke="#ffe08a" strokeWidth="3" />
        <path d="M10 176q8 4 16 0t16 0 16 0M68 178q8 4 16 0t16 0" stroke="#d8f1ff" strokeWidth="2" />
      </g>
      {/* una barca da pesca, coi colori di qui */}
      <g className="barca"><path d="M262 190h44q-4 13-11 14h-24q-7-2-9-14z" fill="#e8f0f4" /><path d="M262 190h44l-1.500 5h-41z" fill="#e0402f" /><path d="M264 196h40l-1.800 4h-36z" fill="#f7c52e" /><path d="M284 190v-24l15 21z" fill="#fff" /></g>
      {/* tre raggi che scendono su di lei */}
      {[0, 1, 2].map((k) => (
        <path key={k} className="raggio-lungo" d={`M${228 - k * 6} ${74 + k * 12}L${168 - k * 4} ${108 + k * 22}`} stroke="#fff3a8" strokeWidth="5" strokeLinecap="round" style={{ animationDelay: `${k * 0.3}s` }} />
      ))}
    </Mosso>
  </>
)

const Farfalla = ({ x, y, c, k }: { x: number; y: number; c: string; k: number }) => (
  <g className="farfalla" style={{ animationDelay: `${-k * 1.3}s` }}>
    <g transform={`translate(${x} ${y}) rotate(-14)`}><g className="ali"><path d="M0 0Q-9-11-10-2Q-10 5 0 1Q10 5 10-2Q9-11 0 0z" fill={c} /></g><path d="M0-3v7" stroke="#2a1520" strokeWidth="1.600" strokeLinecap="round" /></g>
  </g>
)
/** Fiori: un prato di primavera sotto l'Etna, tra roverelle, pini larici e biancospino. children = i fiori in primo piano. */
export const Prato = ({ children }: { children: ReactNode }) => (
  <>
    <Fermo src={prato} />
    <Mosso>
      <Fumo />
      {[212, 252, 286].map((x, k) => <ellipse key={x} className="foglia" cx={x} cy="50" rx="3" ry="2" fill="#fff" style={{ animationDelay: `${-k * 2.1}s` }} />)}
      {children}
      <Farfalla x={206} y={96} c="#f7922e" k={0} /><Farfalla x={92} y={150} c="#fff" k={1} />
    </Mosso>
  </>
)

/** Sempre fuori: il sentiero tra i faggi d'autunno, con l'Etna in luce. children = quello che gli viene incontro. */
export const Sentiero = ({ children }: { children: ReactNode }) => (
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

/** Snowboard: l'Etna d'inverno riempie la scena; Andre è piccolo, sul fianco destro (Discesa in ChiSiamo.tsx), e sparisce dietro ai pini. */
export const Cratere = ({ pista, children }: { pista: string; children: ReactNode }) => (
  <>
    <Fermo src={cratere} />
    <Mosso>
      <g className="fumo" fill="#fff" opacity=".75"><circle cx="197" cy="38" r="6" /><circle cx="207" cy="28" r="9" /><circle cx="223" cy="19" r="13" /><circle cx="243" cy="15" r="11" /></g>
      <path className="pista-neve" d={pista} fill="none" stroke="none" />
      <path className="scia" d={pista} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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

/** Programmatore: fuori piove. */
export const Stanza = () => (
  <>
    <Fermo src={stanza} />
    <Mosso>
      {Array.from({ length: 12 }, (_, k) => <path key={k} className="pioggia" d={`M${32 + ((k * 23) % 66)} ${28 + ((k * 31) % 46)}l-3 9`} stroke="#9fc4ee" strokeWidth="1.600" style={{ animationDelay: `${-k * 0.13}s` }} />)}
    </Mosso>
  </>
)
