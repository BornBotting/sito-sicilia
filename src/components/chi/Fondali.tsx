// I fondali delle vignette di Chi siamo: ognuno è un luogo preciso, con la sua luce. Tutti 320x240, ancorati in basso.
import type { ReactNode } from "react"

/** tinte = colori del cielo dall'alto in basso. */
export const Fondale = ({ id, tinte, children }: { id: string; tinte: string[]; children: ReactNode }) => (
  <svg className="fondo" viewBox="0 0 320 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id={"f-" + id} x1="0" y1="0" x2="0" y2=".8">
        {tinte.map((c, k) => <stop key={c} offset={k / (tinte.length - 1)} stopColor={c} />)}
      </linearGradient>
    </defs>
    <rect width="320" height="240" style={{ fill: `url(#f-${id})` }} />
    {children}
  </svg>
)

/** L'Etna in fondo, con un lato in ombra e la neve in cima. */
const Vulcano = ({ luce, ombra, neve = "#fbeee6", buio = "#d9c3d6", fumo = "#fff" }: { luce: string; ombra: string; neve?: string; buio?: string; fumo?: string }) => (
  <g>
    <g className="fumo" fill={fumo} opacity=".5">
      <circle cx="166" cy="99" r="5" /><circle cx="175" cy="91" r="7.500" /><circle cx="188" cy="84" r="10" /><circle cx="205" cy="79" r="8" />
    </g>
    <path d="M-30 206C30 196 66 172 96 148q14-12 22-24l12-14 9 6 8-3 6-8 10 7 8-2 14 20q16 20 34 30l13-3 11 9 13-1q38 30 96 41z" fill={luce} />
    <path d="M153 105l10 7 8-2 14 20q16 20 34 30l13-3 11 9 13-1q38 30 96 41H176q14-26 2-46-14-20-10-34-10-8-15-21z" fill={ombra} />
    <path d="M112 132l18-22 9 6 8-3 6-8 10 7 8-2 13 19-11-4-6 9-9-11-7 14-8-13-10 9-5-9z" fill={neve} />
    <path d="M153 105l10 7 8-2 13 19-11-4-6 9-9-11-1 2q-6-10-4-20z" fill={buio} />
  </g>
)
const stelle = (n: number, alto: number) => Array.from({ length: n }, (_, k) => [(k * 73 + 11) % 320, (k * 47 + 7) % alto, k % 4 ? 0.8 : 1.4])

/** Animali: la notte in tenda sotto le stelle. */
export const Tenda = () => (
  <Fondale id="tenda" tinte={["#101a44", "#2c3f8a", "#7a62b0", "#e58d92"]}>
    <defs><radialGradient id="f-caldo"><stop stopColor="#ffd27a" stopOpacity=".75" /><stop offset="1" stopColor="#ffb35c" stopOpacity="0" /></radialGradient></defs>
    {stelle(46, 130).map(([x, y, r], k) => <circle key={k} className={k % 5 ? undefined : "stella"} cx={x} cy={y} r={r} fill="#fff6df" style={{ animationDelay: `${-k * 0.3}s` }} />)}
    <path d="M70 18a19 19 0 1 0 17 27a15 15 0 1 1-17-27z" fill="#ffeec2" />
    <Vulcano luce="#6d63ad" ombra="#4d4a90" neve="#e9e6ff" buio="#b3aede" fumo="#d9d4ff" />
    <path d="M0 188l8-22 8 22zM14 190l10-32 11 32zM36 190l8-22 8 22zM300 188l10-30 12 30z" fill="#1c2f4f" />
    <path d="M0 188q80-14 160-2t160-4v58H0z" fill="#2c5558" />
    <path d="M0 212q90-14 170 0t150-4v32H0z" fill="#1f4247" />
    <ellipse cx="262" cy="188" rx="92" ry="58" fill="url(#f-caldo)" />
    <path d="M214 206l44-66 52 60z" fill="#f2873a" /><path d="M258 140l52 60-14 5z" fill="#b94a2c" />
    <path d="M238 206q12-34 20-60q8 34 18 58z" fill="#ffe08a" /><path d="M258 146q8 34 18 58l-8 1q-2-30-10-59z" fill="#7a3324" />
    <path d="M258 140l-2-7M214 206l-8 5M310 200l8 5" stroke="#ffe3b8" strokeWidth="1.600" strokeLinecap="round" />
    {/* la lanterna */}
    <circle cx="36" cy="206" r="30" fill="url(#f-caldo)" />
    <path d="M30 200h12v14H30z" fill="#ffe08a" /><path d="M28 197h16v4H28zM28 213h16v4H28z" fill="#3b1e2e" /><path d="M31 197q5-10 10 0" fill="none" stroke="#3b1e2e" strokeWidth="1.600" />
    {[[70, 176], [104, 164], [206, 170], [226, 120], [180, 196], [20, 160]].map(([x, y], k) => <circle key={x} className="lucciola" cx={x} cy={y} r="2" fill="#fff19a" style={{ animationDelay: `${-k * 0.7}s` }} />)}
  </Fondale>
)

const Sole = () => (
  <>
    <circle className="alone" cx="248" cy="56" r="44" fill="#fff6cf" />
    <g className="raggi" stroke="#fff6cf" strokeWidth="4" strokeLinecap="round">
      {Array.from({ length: 12 }, (_, k) => <path key={k} d="M248 4v14" transform={`rotate(${k * 30} 248 56)`} />)}
    </g>
    <circle cx="248" cy="56" r="30" fill="#ffd84d" />
  </>
)
/** Tre raggi che scendono su di lei. */
const Raggi = () => (
  <>
    {[0, 1, 2].map((k) => (
      <path key={k} className="raggio-lungo" d={`M${228 - k * 6} ${74 + k * 12}L${168 - k * 4} ${108 + k * 22}`} stroke="#fff3a8" strokeWidth="5" strokeLinecap="round" style={{ animationDelay: `${k * 0.3}s` }} />
    ))}
  </>
)

/** Palma nana, l'unica palma spontanea in Sicilia, tra gli scogli di lava. */
const PalmaNana = ({ x, y, k = 1, v = 1 }: { x: number; y: number; k?: number; v?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k * v} ${k})`}>
    <path d="M-34 4q4-18 18-20l12 5 14-7q18 4 24 22z" fill="#54324a" /><path d="M10-18q18 4 24 22H8q6-10 2-22z" fill="#3d2338" />
    {[[-3, -16, -62, 0.8], [2, -16, 58, 0.85], [-2, -18, -30, 1], [3, -18, 26, 1.05], [0, -20, -3, 1.15]].map(([px, py, r, g], j) => (
      <g key={j} transform={`translate(${px} ${py}) rotate(${r}) scale(${g})`}>
        <path d="M0 0V-20" stroke="#5f7a3c" strokeWidth="2" />
        {[-80, -60, -40, -20, 0, 20, 40, 60, 80].map((a, n) => <path key={a} d="M-2.200 0Q-1.800-13 0-22Q1.800-13 2.200 0z" fill={(n + j) % 2 ? "#3c9159" : "#2b7348"} transform={`translate(0 -19) rotate(${a})`} />)}
      </g>
    ))}
  </g>
)

/** Sole: Aci Trezza, i faraglioni e la palma nana. */
export const Faraglioni = () => (
  <Fondale id="mare" tinte={["#f0646e", "#ff9a5e", "#ffd27a", "#fff0b8"]}>
    <Sole />
    <path d="M0 160h320v80H0z" fill="#2467ad" />
    <path d="M0 172q40-5 80 0t80 0 80 0 80 0v68H0z" fill="#2f86c4" />
    <path className="onde" d="M212 166h66M224 173h48M206 181h60M232 189h36" stroke="#ffe08a" strokeWidth="3" strokeLinecap="round" />
    <path d="M12 170l8-38 9-16 8 10 6-4 10 22 7 26z" fill="#6b3f52" /><path d="M29 116l8 10 6-4 10 22 7 26H40q2-30-11-54z" fill="#472a40" />
    <path d="M70 172l6-30 7-10 8 14 6 26z" fill="#6b3f52" /><path d="M83 132l8 14 6 26H86q3-20-3-40z" fill="#472a40" />
    <path d="M100 173l4-14 5-4 6 18z" fill="#54324a" />
    <path className="onde" d="M10 176q8 4 16 0t16 0 16 0M68 178q8 4 16 0t16 0" fill="none" stroke="#d8f1ff" strokeWidth="2" strokeLinecap="round" />
    {/* una barca da pesca, coi colori di qui */}
    <g className="barca"><path d="M262 190h44q-4 13-11 14h-24q-7-2-9-14z" fill="#e8f0f4" /><path d="M262 190h44l-1.500 5h-41z" fill="#e0402f" /><path d="M264 196h40l-1.800 4h-36z" fill="#f7c52e" /><path d="M284 190v-24l15 21z" fill="#fff" /></g>
    <path d="M0 214q60-16 130-8t190-4v38H0z" fill="#e8a95a" />
    <path d="M0 226q90-12 170-2t150-6v22H0z" fill="#cf8544" />
    <PalmaNana x={26} y={236} k={0.95} /><PalmaNana x={300} y={242} k={0.72} v={-1} />
    <Raggi />
  </Fondale>
)

/** Roverella: chioma larga e tonda. */
const Roverella = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-3.500 0q2-14 0-26h7q-2 12 1 26z" fill="#6b4634" /><path d="M0-20l-9-9M1-22l9-8" stroke="#6b4634" strokeWidth="2.400" strokeLinecap="round" />
    <g fill="#2f7a45"><circle cx="-14" cy="-32" r="12" /><circle cx="15" cy="-31" r="12" /><circle cx="1" cy="-30" r="13" /></g>
    <g fill="#4b9c50"><circle cx="-9" cy="-42" r="12" /><circle cx="9" cy="-43" r="12" /></g>
    <g fill="#74bb5c"><circle cx="-8" cy="-48" r="6" /><circle cx="5" cy="-51" r="6" /><circle cx="-18" cy="-37" r="4" /></g>
  </g>
)
/** Pino laricio dell'Etna: tronco alto, chioma a palchi. */
const Larice = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-2.500 0l1-50h3l1 50z" fill="#8a5640" />
    <path d="M-17-14Q0-36 17-14Q0-9-17-14zM-14-29Q0-50 14-29Q0-24-14-29zM-10-44Q0-68 10-44Q0-40-10-44z" fill="#235f4c" />
    <path d="M0-26Q9-25 17-14Q8-11 0-11zM0-41Q8-39 14-29Q6-26 0-26zM0-58Q6-54 10-44Q5-42 0-42z" fill="#1a4a40" />
  </g>
)
const Farfalla = ({ x, y, c, k }: { x: number; y: number; c: string; k: number }) => (
  <g className="farfalla" style={{ animationDelay: `${-k * 1.3}s` }}>
    <g transform={`translate(${x} ${y}) rotate(-14)`}><g className="ali"><path d="M0 0Q-9-11-10-2Q-10 5 0 1Q10 5 10-2Q9-11 0 0z" fill={c} /></g><path d="M0-3v7" stroke="#2a1520" strokeWidth="1.600" strokeLinecap="round" /></g>
  </g>
)

/** Fiori: un prato di primavera sotto l'Etna, tra roverelle, pini larici e biancospino. */
export const Prato = ({ children }: { children: ReactNode }) => (
  <Fondale id="prato" tinte={["#5fb4e6", "#b7ddf0", "#ffd9dc"]}>
    <g fill="#fff" opacity=".85"><ellipse cx="258" cy="96" rx="22" ry="7" /><ellipse cx="248" cy="91" rx="12" ry="8" /><ellipse cx="40" cy="112" rx="20" ry="6" /><ellipse cx="50" cy="107" rx="11" ry="7" /></g>
    <Vulcano luce="#8f8fd0" ombra="#6c69b3" neve="#fff" buio="#cfd3f2" />
    <path d="M0 170q70-18 150-6t170-10v50H0z" fill="#8fbf4f" />
    <path d="M196 168q50-14 124-13v14q-70-2-124 7z" fill="#f4c52f" />
    <path d="M0 176q40-10 92-7l-4 9q-50-2-88 8z" fill="#e0508f" opacity=".85" />
    {/* il bosco: una fila lontana, poi gli alberi più vicini */}
    {Array.from({ length: 22 }, (_, k) => <circle key={k} cx={k * 15.500 - 2} cy={172 - 6 * Math.sin(k * 0.9) - (k % 3) * 2} r={9 + (k * 5) % 5} fill={["#3f7f4a", "#4f9150", "#37703f"][k % 3]} />)}
    <path d="M0 178q80-9 160-3t160-5v70H0z" fill="#78b04a" />
    <Larice x={84} y={186} k={0.92} /><Larice x={300} y={186} k={1.15} /><Larice x={226} y={182} k={0.8} />
    <Roverella x={54} y={190} k={0.8} /><Roverella x={14} y={196} k={1.15} /><Roverella x={262} y={192} k={1.05} />
    <path d="M0 200q90-12 170 0t150-4v44H0z" fill="#5f9a45" />
    <path d="M0 222q90-10 170 0t150-4v22H0z" fill="#437a3c" />
    {Array.from({ length: 26 }, (_, k) => { const x = (k * 61 + 9) % 320, y = 205 + ((k * 29) % 32); return <g key={k}><circle cx={x} cy={y} r={k % 3 ? 2 : 2.8} fill={["#e8412f", "#fff", "#ffd21f", "#e8412f", "#c86be0"][k % 5]} /></g> })}
    {/* un ramo di biancospino in fiore */}
    <path d="M326 34Q286 40 262 22Q246 12 222 16M290 36q-4 16-18 24M262 22q-4-10-16-16" fill="none" stroke="#5a3a3c" strokeWidth="4.500" strokeLinecap="round" />
    {[[222, 16], [236, 10], [246, 6], [250, 18], [262, 26], [276, 34], [272, 58], [280, 48], [296, 40], [308, 32], [314, 44], [270, 14], [290, 26]].map(([x, y], k) => (
      <g key={k} transform={`translate(${x} ${y}) rotate(${k * 31})`}>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cy="-4.200" rx="3" ry="4.200" fill={k % 3 ? "#fff" : "#ffe3ea"} transform={`rotate(${r})`} />)}<circle r="1.800" fill="#d6336c" /></g>
    ))}
    {[212, 252, 286].map((x, k) => <ellipse key={x} className="foglia" cx={x} cy="50" rx="3" ry="2" fill="#fff" style={{ animationDelay: `${-k * 2.1}s` }} />)}
    {children}
    <Farfalla x={206} y={96} c="#f7922e" k={0} /><Farfalla x={92} y={150} c="#fff" k={1} />
  </Fondale>
)

/** Sempre fuori: il sentiero tra i faggi d'autunno, con l'Etna in luce. children = quello che gli viene incontro. */
export const Sentiero = ({ orizzonte: y, children }: { orizzonte: number; children: ReactNode }) => (
  <Fondale id="sentiero" tinte={["#1f8fa8", "#7fcac4", "#ffeab8"]}>
    <circle cx="66" cy="74" r="46" fill="#fff6d0" opacity=".3" /><circle cx="66" cy="74" r="22" fill="#fff3bf" />
    <g fill="#fff" opacity=".8"><ellipse cx="262" cy="50" rx="26" ry="8" /><ellipse cx="250" cy="44" rx="14" ry="9" /><ellipse cx="120" cy="34" rx="20" ry="6" /><ellipse cx="129" cy="29" rx="11" ry="7" /></g>
    <g transform="translate(0 -24)"><Vulcano luce="#8d6aa6" ombra="#654a86" neve="#fff4e4" buio="#d8c4e4" /></g>
    {/* due falchi che girano */}
    <g className="falchi" fill="none" stroke="#3b1e2e" strokeWidth="2" strokeLinecap="round"><path d="M212 74q6-6 10 0q4-6 10 0" /><path d="M238 90q4-4 7 0q3-4 7 0" strokeWidth="1.600" /></g>
    <path d={`M-10 ${y + 10}V${y - 18}q40-16 84-4t80 14 80-10 96 2v30z`} fill="#b58a5a" />
    <path d={`M-10 ${y + 10}V${y - 8}q60-12 120 0t110 0 110-2v22z`} fill="#8a9a4a" />
    {/* la faggeta ai due lati */}
    {Array.from({ length: 52 }, (_, k) => {
      const dietro = k < 26, n = k % 13, f = (k % 26) < 13, d = n * 10 + (dietro ? 5 : 0), r = (dietro ? 12 : 9.5) - n * 0.42 + ((k * 7) % 4)
      return <circle key={k} cx={f ? d - 3 : 323 - d} cy={y + 3 - r * (dietro ? 1.5 : 0.7) - ((k * 5) % 6)} r={r} fill={(dietro ? ["#a8432c", "#8f3a34", "#b9652f"] : ["#df6e2f", "#eb9a38", "#c9542f", "#f3b645", "#9aa046"])[(k * 7) % (dietro ? 3 : 5)]} />
    })}
    <path d={`M0 ${y + 4}q80-10 160-4t160 0v80H0z`} fill="#8fa045" />
    <path d={`M0 ${y + 24}q50-14 116-14L40 240H0zM320 ${y + 22}q-50-12-114-12l72 60h42z`} fill="#6f8a3c" />
    {/* il sentiero, con i bordi in ombra e i sassi di lava */}
    <path d={`M151 ${y}h18L276 240H44z`} fill="#8a5c3c" /><path d={`M153 ${y}h14L262 240H58z`} fill="#d9aa70" /><path d={`M158 ${y}h5L196 240h-60z`} fill="#e8c088" />
    {children}
    {[20, 74, 118, 206, 254, 304].map((x, k) => <path key={x} className="foglia" d={`M${x} 40q5-6 10 0q-5 5-10 0z`} fill={["#f0b03f", "#e06a30", "#b5452f"][k % 3]} style={{ animationDelay: `${-k * 1.4}s` }} />)}
  </Fondale>
)

const Pino = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-3 0v-8h6v8z" fill="#3a2430" />
    <path d="M-20-6L0-34 20-6zM-16-24L0-48 16-24zM-11-40L0-60 11-40z" fill="#1f4a55" />
    <path d="M0-34L20-6 8-10zM0-48l16 24-9-4zM0-60l11 20-7-3z" fill="#163742" />
    <path d="M-11-18L0-34l11 16-5-2-6 4-5-4zM-9-34L0-48l9 14-5-1-4 3-4-3zM-6-49L0-60l6 11-6-2z" fill="#fff" />
  </g>
)
/** La funivia dell'Etna: tre piloni e le cabine che vanno su e giù. */
const Funivia = () => (
  <g>
    <path d="M52 190L160 88" stroke="#6b5a78" strokeWidth="1.200" />
    {[[78, 165.5, 1], [108, 137, 0.8], [136, 110.7, 0.62]].map(([x, y, k]) => <path key={x} transform={`translate(${x} ${y}) scale(${k})`} d="M-7 0H7M0 0l-3 22M0 0l3 22M-2 9h4M-2.500 15h5" fill="none" stroke="#6b5a78" strokeWidth="1.800" strokeLinecap="round" />)}
    {[0, 1, 2].map((k) => (
      <g key={k} className="cabina" style={{ animationDelay: `${-k * 4}s` }}><path d="M0 0v5" stroke="#6b5a78" strokeWidth="1.400" /><rect x="-6" y="5" width="12" height="10" rx="3" fill="#f2673a" /><rect x="-4" y="7" width="8" height="4" rx="1" fill="#fff3c4" /></g>
    ))}
    <path d="M153 86l8-6 9 6v11h-17z" fill="#7a4030" /><path d="M150 87l11-9 12 9" fill="none" stroke="#c9d8f2" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" />
  </g>
)
/** Snowboard: l'Etna d'inverno riempie la scena; Andre è piccolo, sul fianco destro (Discesa in ChiSiamo.tsx), e sparisce dietro ai pini. */
export const Cratere = ({ pista, children }: { pista: string; children: ReactNode }) => (
  <Fondale id="cratere" tinte={["#2f62b8", "#6fb0e6", "#ffd9c0", "#ffc09a"]}>
    <circle cx="46" cy="96" r="40" fill="#fff3d0" opacity=".3" /><circle cx="46" cy="96" r="20" fill="#fff0c0" />
    {/* il mare e la costa, lontani */}
    <path d="M0 138h320v102H0z" fill="#3f7fc0" /><path d="M20 142h52M30 147h34M24 153h46" stroke="#ffe3b0" strokeWidth="2" strokeLinecap="round" />
    <path d="M0 150q30-9 62-4t50 14v80H0z" fill="#6b86b8" />
    <g className="fumo" fill="#fff" opacity=".75"><circle cx="196" cy="34" r="7" /><circle cx="207" cy="26" r="10" /><circle cx="223" cy="19" r="13" /><circle cx="243" cy="15" r="11" /></g>
    {/* il cono: neve in luce, ombre azzurre, lava scoperta */}
    <path d="M-20 208Q44 184 88 142Q126 106 152 62l8-10 10-6 9 6 10-3 9 5 9 14 8 4 9-8 9 3 8 13Q262 116 288 134q26 18 52 26v86H-20z" fill="#fdfdff" />
    <path d="M198 54l9 14 8 4 9-8 9 3 8 13Q262 116 288 134q26 18 52 26v86H252q-2-40-22-72-22-34-18-66-10-28-14-50z" fill="#b9cdf0" />
    <path d="M157 57l3-5 10-6 9 6 10-3 9 5 5 8-12 4-13 1-14-3z" fill="#5a4058" /><path d="M213 72l11-8 9 3 5 8-10 3-10-1z" fill="#6d5470" /><path d="M168 57q12 5 26 1l-6-4-9 1-8-2z" fill="#f2673a" />
    <path d="M141 80l8-7-1 13-10 11zM116 113l12-9-5 13-14 9zM238 96l12 10 5 15-12-9zM268 126l16 9 10 13-17-7zM84 146l14-9-8 13-15 7z" fill="#8b7391" />
    <path d="M152 78q-14 32-44 58M88 162q-20 18-54 28M176 84q-4 34-22 62M190 112q2 34-10 62M130 158q-12 18-32 30" fill="none" stroke="#d5e1f6" strokeWidth="4" strokeLinecap="round" />
    <path className="pista-neve" d={pista} fill="none" stroke="none" />
    <Funivia />
    <path className="scia" d={pista} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <defs>
      <linearGradient id="tavola" x1="0" x2="1"><stop offset="0" stopColor="#f2673a" /><stop offset="1" stopColor="#8a3fd1" /></linearGradient>
    </defs>
    {children}
    {/* davanti: il rifugio con la luce accesa, i pini carichi di neve */}
    <path d="M-10 214q50-14 110 0t110 8 120-10v40H-10z" fill="#e4edfb" />
    <g transform="translate(34 186)"><path d="M-20 0h44v30h-44z" fill="#7a4030" /><path d="M2 0h22v30H2z" fill="#5c2d28" /><path d="M-27 3L2-20 31 3l-4 4L2-13-23 7z" fill="#fff" /><path d="M14-12v-10h6v14z" fill="#5c2d28" /><path d="M-14 8h11v10h-11zM8 8h10v10H8z" fill="#ffd56a" /></g>
    <Pino x={86} y={226} k={0.8} /><Pino x={284} y={232} k={1.25} /><Pino x={312} y={226} k={0.9} /><Pino x={252} y={234} k={0.75} />
    <path d="M-10 230q80-10 170-2t170-4v20H-10z" fill="#fff" />
    {Array.from({ length: 18 }, (_, k) => <circle key={k} className="fiocco" cx={14 + ((k * 67) % 300)} cy={10 + ((k * 41) % 190)} r={k % 3 ? 1.6 : 2.6} fill="#fff" style={{ animationDelay: `${-k * 0.4}s` }} />)}
  </Fondale>
)
