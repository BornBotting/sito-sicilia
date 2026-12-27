// Anna in tenda sotto le stelle, seduta sul prato con la volpe che viene a farsi accarezzare.
import { Anna } from "@/personaggi/Figure"
import { Fermo, Fumo, Mosso } from "../Fondo"
import { STELLE } from "../misure"
import type { Scena } from "../scena"
import tenda from "../sfondi/tenda.svg"
import "./animali.css"

/** La notte in tenda. */
const Tenda = () => (
  <>
    <Fermo src={tenda} />
    <Mosso>
      {STELLE.map(({ x, y, r, brilla }, k) => brilla && <circle key={k} className="stella" cx={x} cy={y} r={r} fill="#fff6df" style={{ animationDelay: `${-k * 0.3}s` }} />)}
      <Fumo tinta="#d9d4ff" />
      {[[70, 176], [104, 164], [206, 170], [226, 120], [180, 196], [20, 160]].map(([x, y], k) => <circle key={x} className="lucciola" cx={x} cy={y} r="2" fill="#fff19a" style={{ animationDelay: `${-k * 0.7}s` }} />)}
    </Mosso>
  </>
)

/** Le gambe incrociate di chi sta seduto per terra, nelle misure di Figure.tsx: il terreno qui è a y = 102. */
const Sedute = () => (
  <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    <ellipse cx="35" cy="101.5" rx="31" ry="3" fill="#000" opacity=".18" />
    <path d="M47 98h7" stroke="#6e5440" strokeWidth="8" />
    <path d="M31 83L13 92Q26 98 46 97" stroke="#a8946f" strokeWidth="12" />
    <path d="M31 83L13 92Q26 98 46 97" stroke="#c9b595" strokeWidth="10.4" />
    <path d="M23 98.500h-7" stroke="#6e5440" strokeWidth="8" />
    <path d="M39 83L57 92Q44 99 24 98" stroke="#a8946f" strokeWidth="12" />
    <path d="M39 83L57 92Q44 99 24 98" stroke="#c9b595" strokeWidth="10.4" />
  </g>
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

export const animali: Scena = {
  id: "animali",
  titolo: { it: "Amica degli animali", en: "Friend of all animals", de: "Freundin aller Tiere" },
  testo: { it: "Pianto la tenda e gli animali vengono a salutarmi.", en: "I pitch my tent and the animals come to say hello.", de: "Kaum steht mein Zelt, kommen die Tiere und sagen Hallo." },
  disegno: () => (
    <>
      <Tenda />
      {/* Anna dopo la volpe: la mano sta sopra la testa, non dietro */}
      <Volpe />
      <div className="chi saluta-volpe"><Anna gambe={<Sedute />} /></div>
      <span className="cuori" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i></span>
    </>
  ),
}
