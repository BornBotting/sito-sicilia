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

/** Betulla dell'Etna: tronco bianco con i segni scuri. */
const Betulla = ({ x, w, piega = 0 }: { x: number; w: number; piega?: number }) => (
  <g>
    <path d={`M${x} 226Q${x + piega} 110 ${x + piega * 1.6} -4h${w * 0.7}Q${x + piega + w} 110 ${x + w} 226z`} fill="#f3e8de" />
    <path d={`M${x + w * 0.62} 226Q${x + piega + w * 0.62} 110 ${x + piega * 1.6 + w * 0.45} -4h${w * 0.25}Q${x + piega + w} 110 ${x + w} 226z`} fill="#cdb5bd" />
    {[24, 58, 83, 121, 149, 186].map((y, k) => <path key={y} d={`M${x + piega * (1.5 - y / 150) + (k % 2 ? 1 : w * 0.4)} ${y}q${w * 0.25} 2 ${w * 0.45} 0`} stroke="#4a3040" strokeWidth="2" strokeLinecap="round" fill="none" />)}
  </g>
)
const Chioma = ({ punti, tinte }: { punti: number[][]; tinte: string[] }) => <>{punti.map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} fill={tinte[k % tinte.length]} />)}</>

/** Animali, all'aperto: il bosco di betulle d'autunno, al tramonto. */
export const Bosco = () => (
  <Fondale id="bosco" tinte={["#40306b", "#b8517d", "#f79a66", "#ffd08a"]}>
    <circle cx="236" cy="50" r="34" fill="#ffe9c4" opacity=".18" />
    <circle cx="236" cy="50" r="21" fill="#ffedcf" />
    <circle cx="229" cy="45" r="4" fill="#f0d3b4" /><circle cx="243" cy="56" r="3" fill="#f0d3b4" />
    <Vulcano luce="#8a4f86" ombra="#643a72" neve="#ffd9c7" buio="#d99ab0" fumo="#ffd9c7" />
    <Chioma tinte={["#d9632f", "#e98f35", "#b5452f", "#f0b03f"]} punti={[[6, 176, 18], [34, 172, 15], [58, 180, 14], [84, 184, 11], [232, 182, 12], [256, 176, 15], [284, 170, 19], [314, 174, 18], [20, 188, 14], [300, 188, 14]]} />
    <path d="M0 190q80-14 160-2t160-4v56H0z" fill="#4c6b45" />
    <path d="M0 212q90-14 170 0t150-4v32H0z" fill="#35543f" />
    <Betulla x={10} w={13} piega={4} /><Betulla x={40} w={8} piega={-5} /><Betulla x={292} w={14} piega={-6} /><Betulla x={272} w={7} piega={5} />
    {[16, 44, 276, 299].map((x) => <path key={x} d={`M${x - 14} 230l3-9 3 6 3-11 3 9 3-12 3 11 3-8 3 7 3-6 2 13z`} fill="#35543f" />)}
    <Chioma tinte={["#e98f35", "#d9632f", "#f0b03f", "#c24f2d"]} punti={[[-2, 8, 24], [28, -2, 24], [58, 4, 17], [8, 34, 13], [76, -6, 14], [318, 10, 25], [288, -2, 22], [262, 0, 15], [312, 40, 13]]} />
    {[[22, 218], [58, 228], [96, 222], [214, 226], [244, 217], [282, 229], [176, 232]].map(([x, y], k) => <path key={x} d={`M${x} ${y}q5-6 10 0q-5 5-10 0z`} fill={k % 2 ? "#f0b03f" : "#e06a30"} transform={`rotate(${k * 37} ${x} ${y})`} />)}
    {[30, 92, 204, 262, 300].map((x, k) => <path key={x} className="foglia" d={`M${x} 40q5-6 10 0q-5 5-10 0z`} fill={k % 2 ? "#f0b03f" : "#e06a30"} style={{ animationDelay: `${-k * 1.7}s` }} />)}
  </Fondale>
)

/** Animali, raccolto: la notte in tenda sotto le stelle. */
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

/** Fico d'India: pale verdi e frutti colorati. */
const Fico = ({ x, y, k = 1, v = 1 }: { x: number; y: number; k?: number; v?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k * v} ${k})`}>
    {[[0, -14, 11, 16, 0, "#2f7a4d"], [-13, -36, 9, 14, -24, "#3c9159"], [12, -38, 10, 15, 22, "#2f7a4d"], [-20, -58, 7, 11, -12, "#4aa568"], [22, -60, 8, 11, 26, "#3c9159"], [4, -60, 7, 11, 2, "#4aa568"]].map(([cx, cy, rx, ry, r, c]) => <ellipse key={cx + "" + cy} cx={cx} cy={cy} rx={rx} ry={ry} fill={c as string} transform={`rotate(${r} ${cx} ${cy})`} />)}
    {[[-24, -70, "#e0338a"], [-17, -71, "#f2673a"], [3, -73, "#e0338a"], [9, -70, "#f7b52e"], [27, -71, "#f2673a"], [32, -64, "#e0338a"], [-20, -45, "#f7b52e"]].map(([cx, cy, c]) => <ellipse key={cx + "" + cy} cx={cx} cy={cy} rx="3" ry="4.400" fill={c as string} />)}
  </g>
)

/** Sole, all'aperto: Aci Trezza, i faraglioni e i fichi d'India. */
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
    <Fico x={24} y={234} k={0.95} /><Fico x={298} y={240} k={0.72} v={-1} />
    <Raggi />
  </Fondale>
)

/** Sole, raccolto: la limonaia, un arco sul mare e il pavimento di maioliche. */
export const Limonaia = () => (
  <Fondale id="limoni" tinte={["#ffb347", "#ffd876", "#fff0b8"]}>
    <Sole />
    <path d="M60 160h260v40H60z" fill="#2467ad" /><path className="onde" d="M206 168h70M220 177h50M150 182h30" stroke="#ffe08a" strokeWidth="3" strokeLinecap="round" />
    {/* il muro con l'arco */}
    <path d="M0 0h320v206H0zM84 206V92q0-104 112-104t112 104v114z" fill="#f3dcc0" fillRule="evenodd" />
    <path d="M84 206V92q0-104 112-104t112 104v114" fill="none" stroke="#c9744a" strokeWidth="7" />
    <path d="M84 194h224v12H84z" fill="#c9744a" />
    {/* rami di limone */}
    {[[14, 14, 30], [42, -2, -20], [66, 16, 40], [22, 44, -10], [52, 42, 20], [12, 74, 34], [40, 72, -24], [90, 2, 60], [24, 100, 10], [300, 8, -40], [282, -4, 20], [312, 36, 12], [262, 2, 60], [314, 66, -20]].map(([x, y, r], k) => (
      <g key={k} transform={`translate(${x} ${y}) rotate(${r})`}>
        <path d="M-20 0Q0-15 20 0Q0 15-20 0z" fill={k % 2 ? "#1f6b46" : "#2f8a55"} /><path d="M-16 0h30" stroke="#8fd08a" strokeWidth="1" />
        <path d="M-6 12Q6-2 22 10Q8 22-6 12z" fill={k % 2 ? "#3c9f62" : "#24754c"} />
      </g>
    ))}
    {[[30, 62], [62, 34], [14, 92], [46, 96], [306, 54], [276, 16], [96, 16]].map(([x, y], k) => (
      <g key={k} className="dondola" style={{ transformOrigin: "50% 0", transformBox: "fill-box", animationDelay: `${-k * 0.5}s` }}><path d={`M${x} ${y}q9 1 9 11t-7 11l-2 3-2-3q-7-1-7-11t9-11z`} fill="#ffd21f" /><path d={`M${x + 3} ${y + 4}q4 3 3 9`} fill="none" stroke="#fff3a0" strokeWidth="1.800" strokeLinecap="round" /></g>
    ))}
    {/* maioliche */}
    <path d="M0 206h320v34H0z" fill="#f7f1e4" />
    {Array.from({ length: 22 }, (_, k) => {
      const x = (k % 11) * 32 - 16 + (k > 10 ? 16 : 0), y = k > 10 ? 232 : 214, w = 15
      return <g key={k}><path d={`M${x} ${y - 8}l${w} 8-${w} 8-${w}-8z`} fill={k % 2 ? "#2467ad" : "#1f8a86"} /><path d={`M${x} ${y - 4}l${w / 2} 4-${w / 2} 4-${w / 2}-4z`} fill="#ffd21f" /></g>
    })}
    <path d="M0 206h320" stroke="#c9744a" strokeWidth="3" />
    <Raggi />
  </Fondale>
)

const Farfalla = ({ x, y, c, k }: { x: number; y: number; c: string; k: number }) => (
  <g className="farfalla" style={{ animationDelay: `${-k * 1.3}s` }}>
    <g transform={`translate(${x} ${y}) rotate(-14)`}><g className="ali"><path d="M0 0Q-9-11-10-2Q-10 5 0 1Q10 5 10-2Q9-11 0 0z" fill={c} /></g><path d="M0-3v7" stroke="#2a1520" strokeWidth="1.600" strokeLinecap="round" /></g>
  </g>
)

/** Fiori, all'aperto: i terrazzamenti in primavera, il muro a secco e il mandorlo. */
export const Terrazze = ({ children }: { children: ReactNode }) => (
  <Fondale id="terrazze" tinte={["#5fb4e6", "#b7ddf0", "#ffd9dc"]}>
    <g fill="#fff" opacity=".85"><ellipse cx="258" cy="96" rx="22" ry="7" /><ellipse cx="248" cy="91" rx="12" ry="8" /><ellipse cx="40" cy="112" rx="20" ry="6" /><ellipse cx="50" cy="107" rx="11" ry="7" /></g>
    <Vulcano luce="#8f8fd0" ombra="#6c69b3" neve="#fff" buio="#cfd3f2" />
    <path d="M0 170q70-18 150-6t170-10v50H0z" fill="#8fbf4f" />
    <path d="M196 168q50-14 124-13v14q-70-2-124 7z" fill="#f4c52f" />
    <path d="M0 176q40-10 92-7l-4 9q-50-2-88 8z" fill="#e0508f" opacity=".85" />
    {/* il muro a secco */}
    <path d="M0 180q80-9 160-3t160-5v22H0z" fill="#8c6f63" />
    {Array.from({ length: 34 }, (_, k) => { const f = k % 2, x = Math.floor(k / 2) * 19.500 + f * 9 - 4; return <rect key={k} x={x} y={(f ? 187 : 178) - 5 * Math.sin(x / 80) + (k % 3)} width={16 + (k % 3)} height="8.500" rx="3.500" fill={["#d9b48f", "#c49a7c", "#e6c9a4", "#b38b78"][(k * 5) % 4]} /> })}
    <path d="M0 200q90-12 170 0t150-4v44H0z" fill="#5f9a45" />
    <path d="M0 222q90-10 170 0t150-4v22H0z" fill="#437a3c" />
    {Array.from({ length: 26 }, (_, k) => { const x = (k * 61 + 9) % 320, y = 205 + ((k * 29) % 32); return <g key={k}><circle cx={x} cy={y} r={k % 3 ? 2 : 2.8} fill={["#e8412f", "#fff", "#ffd21f", "#e8412f", "#c86be0"][k % 5]} /></g> })}
    {/* il ramo di mandorlo in fiore */}
    <path d="M326 34Q286 40 262 22Q246 12 222 16M290 36q-4 16-18 24M262 22q-4-10-16-16" fill="none" stroke="#5a3a3c" strokeWidth="4.500" strokeLinecap="round" />
    {[[222, 16], [236, 10], [246, 6], [250, 18], [262, 26], [276, 34], [272, 58], [280, 48], [296, 40], [308, 32], [314, 44], [270, 14], [290, 26]].map(([x, y], k) => (
      <g key={k} transform={`translate(${x} ${y}) rotate(${k * 31})`}>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cy="-4.200" rx="3" ry="4.200" fill={k % 3 ? "#ffd3e0" : "#fff"} transform={`rotate(${r})`} />)}<circle r="1.800" fill="#d6336c" /></g>
    ))}
    {[212, 252, 286].map((x, k) => <ellipse key={x} className="foglia" cx={x} cy="50" rx="3" ry="2" fill="#ffd3e0" style={{ animationDelay: `${-k * 2.1}s` }} />)}
    {children}
    <Farfalla x={206} y={96} c="#f7922e" k={0} /><Farfalla x={92} y={150} c="#fff" k={1} />
  </Fondale>
)

/** Fiori, raccolto: la serra, con le lampadine e i vasi di terracotta. */
export const Serra = ({ children }: { children: ReactNode }) => (
  <Fondale id="serra" tinte={["#f3a77a", "#fbd9a0", "#d6e6b8"]}>
    <defs><radialGradient id="f-lampo"><stop stopColor="#fff0b0" stopOpacity=".9" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></radialGradient></defs>
    <Vulcano luce="#c98a95" ombra="#a56a85" />
    <path d="M0 176q80-14 160-4t160-6v40H0z" fill="#7fa35a" />
    <path d="M0 0h320v200H0z" fill="#0f4a45" opacity=".26" />
    {/* l'ossatura di ferro */}
    <path d="M0 58Q160-52 320 58M0 104h320M0 152h320M40 34v170M100 12v192M160 3v201M220 12v192M280 34v170" fill="none" stroke="#0f3f3d" strokeWidth="4" />
    <path d="M52 100l34-52M58 102l22-34M232 148l30-40M176 98l24-40" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".35" />
    <path d="M0 0h320v60Q160-50 0 60z" fill="#0f3f3d" />
    {/* rampicanti */}
    {[[196, 6, 34], [226, 12, 52], [250, 20, 30], [276, 30, 62], [304, 42, 40]].map(([x, y, h], j) => (
      <g key={x} className="dondola" style={{ transformOrigin: "50% 0", transformBox: "fill-box", animationDelay: `${-j * 0.6}s` }}>
        <path d={`M${x} ${y}q4 ${h / 2} 0 ${h}`} fill="none" stroke="#2f7a4d" strokeWidth="2" />
        {Array.from({ length: Math.floor(h / 8) }, (_, k) => <ellipse key={k} cx={x + (k % 2 ? 6 : -4)} cy={y + 6 + k * 8} rx="6" ry="3.600" fill={k % 2 ? "#4fae6a" : "#2f8a55"} transform={`rotate(${k % 2 ? 30 : -30} ${x} ${y + 6 + k * 8})`} />)}
      </g>
    ))}
    {/* lampadine */}
    <path d="M0 66Q80 96 160 70T320 74" fill="none" stroke="#2a1520" strokeWidth="1.600" />
    {[[196, 65], [246, 63], [292, 68], [150, 73], [24, 74]].map(([x, y], k) => <g key={k}><circle cx={x} cy={y + 7} r="17" fill="url(#f-lampo)" /><circle cx={x} cy={y + 7} r="4.500" fill="#fff3c4" /><path d={`M${x} ${y}v3`} stroke="#2a1520" strokeWidth="3" /></g>)}
    {/* la mensola con i vasi */}
    {[[232, "#e0508f"], [258, "#ffd21f"], [284, "#fff"], [308, "#c86be0"]].map(([x, c], k) => <g key={k} transform={`translate(${x} 140)`}><path d="M-8 0h16l-3 12h-10z" fill="#c9623a" /><path d="M-9-2h18v4H-9z" fill="#e07a4a" /><circle cx="-5" cy="-7" r="6" fill="#2f8a55" /><circle cx="5" cy="-8" r="6.500" fill="#4fae6a" /><circle cx="-4" cy="-11" r="3" fill={c as string} /><circle cx="5" cy="-14" r="3" fill={c as string} /><circle cx="1" cy="-6" r="2.400" fill={c as string} /></g>)}
    <path d="M216 152h104v5H216z" fill="#7a4a2e" />
    <path d="M0 200h320v40H0z" fill="#a8643c" />
    <path d="M0 211h320M0 225h320M50 200v11M140 200v11M230 200v11M300 200v11M20 211v14M96 211v14M186 211v14M262 211v14M66 225v15M150 225v15M236 225v15" stroke="#83472c" strokeWidth="2" />
    {children}
  </Fondale>
)
/** Il vaso di terracotta sotto un fiore della serra. */
export const Vaso = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}><path d="M-12 0h24l-4 20H-8z" fill="#c9623a" /><path d="M2 0h10l-4 20H3z" fill="#a84a2c" /><path d="M-14-4h28v6h-28z" fill="#e58352" /></g>
)

const Pino = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-3 0v-8h6v8z" fill="#3a2430" />
    <path d="M-20-6L0-34 20-6zM-16-24L0-48 16-24zM-11-40L0-60 11-40z" fill="#1f4a55" />
    <path d="M0-34L20-6 8-10zM0-48l16 24-9-4zM0-60l11 20-7-3z" fill="#163742" />
    <path d="M-11-18L0-34l11 16-5-2-6 4-5-4zM-9-34L0-48l9 14-5-1-4 3-4-3zM-6-49L0-60l6 11-6-2z" fill="#fff" />
  </g>
)
/** Snowboard: l'Etna d'inverno riempie la scena; la discesa parte dal cratere (Discesa in ChiSiamo.tsx) e passa dietro ai pini. */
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
    <path d="M152 78q-14 32-44 58M224 96q6 28 30 54M88 162q-20 18-54 28" fill="none" stroke="#d5e1f6" strokeWidth="4" strokeLinecap="round" />
    <path className="pista-neve" d={pista} fill="none" stroke="none" />
    <path className="scia" d={pista} fill="none" stroke="#8fb2e6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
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
