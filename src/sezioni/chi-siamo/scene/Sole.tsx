// Anna prende il sole ad Aci Trezza, davanti ai faraglioni: i raggi la caricano e lei restituisce ossigeno.
import { Anna } from "@/personaggi/Figure"
import { tr } from "@/servizi/lingua"
import { Fermo, Mosso } from "../Fondo"
import type { Scena } from "../scena"
import faraglioni from "../sfondi/faraglioni.svg"
import "./sole.css"

/** Il mare coi faraglioni e la palma nana. Il sole gira coi suoi raggi. */
const Faraglioni = () => (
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

export const sole: Scena = {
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
}
