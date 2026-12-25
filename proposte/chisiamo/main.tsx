// Demo della nuova sezione "Chi siamo" in cima alla pagina. Solo da guardare: il sito non cambia.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { createRoot } from "react-dom/client"
import { Andre, Anna } from "../../src/anteprima/guide/Figure"
import { AndreProfilo, andatura, CICLO } from "./Profilo"
import "../../src/index.css"
import "../../src/anteprima/guide/guide.css"
import "./stile.css"
import noi from "./foto/noi.webp"
import fotoAnna from "./foto/anna.webp"
import fotoAndre from "./foto/andre.webp"

type Scena = { id: string; breve: string; titolo: string; testo: string; disegno: ReactNode; dura?: number }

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
/** L'Etna in fondo, sempre lo stesso: larga, con i crateri in cima e il pennacchio. */
const Etna = ({ colore = "#6b4a5e", neve = true, fumo = true }) => (
  <g>
    <g className="fumo" fill="#fff" opacity={fumo ? 0.32 : 0}>
      <circle cx="166" cy="99" r="5" />
      <circle cx="174" cy="92" r="7" />
      <circle cx="185" cy="86" r="9" />
    </g>
    <path d="M-30 206C30 196 66 172 96 148q14-12 22-24l12-14 9 6 8-3 6-8 10 7 8-2 14 20q16 20 34 30l13-3 11 9 13-1q38 30 96 41z" fill={colore} />
    {neve && <path d="M112 132l18-22 9 6 8-3 6-8 10 7 8-2 13 19-11-4-6 9-9-11-7 14-8-13-10 9-5-9z" fill="#f6ece4" />}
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

/** Cammina di lato, con il prato che scorre sotto alla stessa velocità del piede a terra. */
function Camminata() {
  const box = useRef<HTMLDivElement>(null)
  useFotogrammi(box, (t, el) => {
    const figura = el.querySelector(".profilo")!, palco = el.closest("figure")!.querySelector(".palco")!
    const cicli = t / 1100
    andatura(figura, cicli % 1)
    const k = figura.getBoundingClientRect().height / 128 / Math.max(palco.clientWidth / 320, palco.clientHeight / 240)
    palco.querySelectorAll<SVGGElement>(".scorre").forEach((g) => g.setAttribute("transform", `translate(${-((cicli * CICLO * k * Number(g.dataset.v)) % 320)} 0)`))
  })
  return (
    <div className="chi cammina-andre" ref={box}>
      <AndreProfilo />
    </div>
  )
}

/** La pista, con un dosso che fa da trampolino. */
const PISTA = "M-60 92C10 98 45 122 82 143S140 172 182 178S250 188 290 205S350 222 400 226"
/** Dove comincia la salita del trampolino, dove stacca e dove atterra (x), quanto è alto il labbro e quanto si sale in volo. */
const RAMPA = 128, STACCO = 172, ATTERRA = 262, LABBRO = 15, VOLO = 40
/** Misure delle gambe della figura di fronte e apertura delle gambe sulla tavola (gradi). */
const RAD = Math.PI / 180, STANZA = 16

function Discesa() {
  const box = useRef<SVGGElement>(null)
  const suolo = useRef<number[]>([])
  useFotogrammi(box, (t, el) => {
    const svg = el.closest("svg")!, pista = svg.querySelector<SVGPathElement>(".pista-neve")!
    // L'altezza della neve per ogni x, letta una volta sola.
    if (!suolo.current.length) {
      const lunga = pista.getTotalLength()
      for (let d = 0; d <= lunga; d += 1) {
        const p = pista.getPointAtLength(d)
        suolo.current[Math.round(p.x) + 60] = p.y
      }
      for (let i = 1; i < 461; i++) suolo.current[i] ??= suolo.current[i - 1]
    }
    const neve = (x: number) => suolo.current[Math.max(0, Math.min(460, Math.round(x) + 60))]
    const rampa = (x: number) => neve(x) - LABBRO * Math.max(0, (x - RAMPA) / (STACCO - RAMPA)) ** 2
    // Parte da fuori a sinistra e accelera.
    const q = (t % 3900) / 3900, x = -40 + 420 * (0.7 * q + 0.3 * q * q)
    const pendio = (f: (x: number) => number, x: number) => Math.atan2(f(x + 7) - f(x - 7), 14) / RAD
    const u = (x - STACCO) / (ATTERRA - STACCO)
    let y: number, ang: number, piega = 0.3 + 0.18 * Math.sin(t / 190), presa = 0
    if (x < STACCO) {
      const f = x < RAMPA ? neve : rampa
      ;[y, ang] = [f(x), pendio(f, Math.min(x, STACCO - 8))]
      if (x > RAMPA - 30) piega = Math.min(0.85, 0.3 + (x - RAMPA + 30) / 55)
    } else if (u < 1) {
      // In aria: si raccoglie, afferra la tavola e la raddrizza per atterrare.
      y = rampa(STACCO) + (neve(ATTERRA) - rampa(STACCO)) * u - VOLO * 4 * u * (1 - u)
      const su = pendio(rampa, STACCO - 8), giu = pendio(neve, ATTERRA)
      ang = su + (giu - su) * u - 16 * Math.sin(Math.PI * u)
      presa = Math.sin(Math.PI * Math.min(1, u * 1.15))
      piega = 0.2 + 0.8 * presa
    } else {
      ;[y, ang] = [neve(x), pendio(neve, x)]
      // Atterrando le ginocchia assorbono il colpo.
      piega = Math.max(piega, 1 - (x - ATTERRA) / 50)
    }
    el.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})`)

    const uno = (q: string) => el.querySelector<SVGGElement>(q)!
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
    const onda = Math.sin(t / 260)
    uno(".pg-su").style.transform = `translateY(${giu.toFixed(2)}px) rotate(${(-ang * 0.45 + 6 * onda + 14 * presa).toFixed(1)}deg)`
    uno(".pg-br.pg-sx").style.transform = `rotate(${(74 + 24 * onda + (150 - 74 - 24 * onda) * presa).toFixed(1)}deg)`
    uno(".pg-br.pg-dx").style.transform = `rotate(${(-86 + 22 * Math.sin(t / 310) + 92 * presa).toFixed(1)}deg)`
    uno(".pg-testa").style.transform = `rotate(${(4 - 5 * onda - 8 * presa).toFixed(1)}deg)`
    uno(".pg-volto").style.transform = "translate(2.500px, 0)"
    svg.querySelector<SVGPathElement>(".scia")!.style.clipPath = `inset(0 ${Math.max(0, 100 - ((Math.min(x, STACCO) + 60) / 460) * 100)}% 0 0)`
  })
  return (
    <g ref={box}>
      {/* il riquadro dà la misura alla figura, che altrimenti si allargherebbe a tutta la scena */}
      <g className="surfista" transform="translate(-28 -101) scale(.8)">
        <svg width="70" height="128" viewBox="0 0 70 128" overflow="visible">
          <Andre />
        </svg>
      </g>
      <path d="M-33-6q3 3 8 3h50q5 0 8-3 2 5-5 8h-56q-7-3-5-8z" fill="url(#tavola)" />
    </g>
  )
}

/** Un pezzo di paesaggio ripetuto due volte, che scorre senza fine. */
const Nastro = ({ v, children }: { v: number; children: ReactNode }) => (
  <g className="scorre" data-v={v}>
    {children}
    <g transform="translate(320 0)">{children}</g>
  </g>
)

/** Quello che scrive: un foglio alla volta, lettera per lettera. */
const FOGLI = [
  ["<ChiSiamo>", "  <Anna sole />", "  <Andre neve />", "</ChiSiamo>"],
  ["if (nevica) {", "  return tavola", "}", "// scusa, Anna"],
  ["const zaino = [", "  \"acqua\",", "  \"cannoli\",", "] // essenziali"],
  ["// bug aperto:", "// una volpe ha", "// preso la merenda"],
  ["while (anna.fiori)", "  andre.aspetta()", "// da 3 ore"],
  ["git commit -m", "  \"più Sicilia\"", "git push  // Etna"],
]
const COLORI = ["#e9c46a", "#8ecbff", "#ffb48f", "#cdf06a"]

function Editor() {
  const box = useRef<HTMLSpanElement>(null)
  useFotogrammi(box, (t, el) => {
    const foglio = FOGLI[Math.floor(t / 3200) % FOGLI.length]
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
    breve: "Animali",
    titolo: "Amica degli animali",
    testo: "Se c'è un animale sul sentiero, mi fermo. Sempre.",
    disegno: (
      <>
        <Sfondo a="#f7c59f" b="#fbe7cf">
          <Etna />
          <path d="M0 196q80-22 160-4t160-6v54H0z" fill="#7d8a4e" />
          <path d="M0 214q90-16 170 0t150-4v30H0z" fill="#5f6a38" />
        </Sfondo>
        <div className="chi giu saluta-volpe"><Anna /></div>
        <Volpe />
        <span className="cuori" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i></span>
      </>
    ),
  },
  {
    id: "sole",
    breve: "Fotosintesi",
    titolo: "Faccio la fotosintesi",
    testo: "Il sole mi riempie di energie.",
    dura: 5600,
    disegno: (
      <>
        <Sfondo a="#f7a65a" b="#ffe3a3">
          <circle className="alone" cx="248" cy="56" r="44" fill="#fff6cf" />
          <g className="raggi" stroke="#fff6cf" strokeWidth="4" strokeLinecap="round">
            {Array.from({ length: 12 }, (_, k) => <path key={k} d="M248 4v14" transform={`rotate(${k * 30} 248 56)`} />)}
          </g>
          <circle cx="248" cy="56" r="30" fill="#ffd84d" />
          <path d="M0 176q52-8 104 0t108 0 108 0v64H0z" fill="#3b8fa0" />
          <path className="onde" d="M14 188q10 4 20 0M250 192q10 4 20 0M282 182q10 4 20 0M40 202q10 4 20 0" fill="none" stroke="#bfe6ea" strokeWidth="2" strokeLinecap="round" />
          <path d="M0 208q80-22 172-12t148-4v48H0z" fill="#98a662" />
          <path d="M0 224q90-14 170-2t150-6v24H0z" fill="#7d8a4e" />
          {/* tre raggi che scendono su di lei */}
          {[0, 1, 2].map((k) => (
            <path key={k} className="raggio-lungo" d={`M${228 - k * 6} ${74 + k * 12}L${168 - k * 4} ${108 + k * 22}`} stroke="#fff3a8" strokeWidth="5" strokeLinecap="round" style={{ animationDelay: `${k * 0.3}s` }} />
          ))}
        </Sfondo>
        <div className="chi prende-sole"><Anna /></div>
        {[0, 1, 2, 3].map((k) => (
          <span key={k} className={"bolla b" + k} aria-hidden="true">O₂</span>
        ))}
        <span className="carica" aria-hidden="true">
          <b>Energia</b>
          <i><u /></i>
        </span>
      </>
    ),
  },
  {
    id: "fiori",
    breve: "Fiori",
    titolo: "Agronomo dei fiori spontanei",
    dura: 12500,
    testo: "Sono agronomo: di ogni fiore selvatico voglio sapere il nome, ogni curiosità e ogni utilizzo.",
    disegno: (
      <>
        <Sfondo a="#bfe0e3" b="#eef4e2">
          <Etna colore="#7b7190" />
          <path d="M0 184q70-20 150-6t170-10v72H0z" fill="#98a662" />
          <path d="M0 208q90-14 170 0t150-4v36H0z" fill="#7d8a4e" />
          <Stelo x={28} y={186} k={0}><Asfodelo /></Stelo>
          <Stelo x={66} y={196} k={1}><Finocchietto /></Stelo>
          <Stelo x={108} y={204} k={2}><Borragine /></Stelo>
          <Stelo x={40} y={214} k={3}><Ciclamino /></Stelo>
          <Stelo x={246} y={204} k={4}><Papavero /></Stelo>
          <Stelo x={288} y={200} k={5}><Ginestra /></Stelo>
        </Sfondo>
        <div className="chi giu studia-fiori"><Anna cosa="lente" /></div>
        <span className="cartellini">
          <Cartellino k={0} nome="Borragine" uso="buona nelle minestre" />
          <Cartellino k={1} nome="Finocchietto" uso="profuma la pasta con le sarde" />
          <Cartellino k={2} nome="Ginestra dell'Etna" uso="cresce anche sulla lava" />
          <Cartellino k={3} nome="Asfodelo" uso="per i Greci fioriva nell'aldilà" />
          <Cartellino k={4} nome="Ciclamino" uso="bello, ma il tubero è velenoso" />
        </span>
      </>
    ),
  },
]

const ANDRE: Scena[] = [
  {
    id: "outdoor",
    breve: "In cammino",
    titolo: "Sempre fuori",
    testo: "Se ho un'ora libera, la passo all'aperto.",
    disegno: (
      <>
        <Sfondo a="#9fd0d8" b="#f6e3c5">
          <Etna fumo={false} />
          <Nastro v={0.25}>
            <path d="M0 196q80-22 160-8t160 8v44H0z" fill="#98a662" />
            <path d="M40 190l11-28 11 28zM60 192l9-22 9 22zM236 190l12-30 12 30z" fill="#5f6a38" />
          </Nastro>
          <Nastro v={1}>
            <path d="M0 214q80-14 160 0t160 0v26H0z" fill="#5f6a38" />
            <path d="M22 228l3-8 3 8zM96 222l3-9 3 9zM178 232l3-8 3 8zM268 224l3-9 3 9z" fill="#98a662" />
            <ellipse cx="140" cy="230" rx="7" ry="3" fill="#8c7b66" />
            <ellipse cx="300" cy="234" rx="5" ry="2.500" fill="#8c7b66" />
          </Nastro>
        </Sfondo>
        <Camminata />
      </>
    ),
  },
  {
    id: "snowboard",
    breve: "Snowboard",
    titolo: "Snowboard",
    testo: "D'inverno mi trovate sulla neve, con la tavola.",
    dura: 6000,
    disegno: (
      <Sfondo a="#6fa8d8" b="#dbeefa">
        <Etna colore="#8c86a6" />
        <path d={PISTA + "V260H-60z"} fill="#fff" />
        <path d="M-60 170C60 182 120 214 210 216S320 232 400 238V260H-60z" fill="#e6f0f9" />
        <path d="M262 176l12-30 12 30zM290 190l10-24 10 24z" fill="#35584a" />
        <path className="pista-neve" d={PISTA} fill="none" stroke="#c3d9ee" strokeWidth="2" />
        <path d="M128 168Q158 168 174 159L178 181Q152 180 128 172z" fill="#f4f9fe" stroke="#b9d4ee" strokeWidth="1.500" />
        <path className="scia" d={PISTA} fill="none" stroke="#7fa9d6" strokeWidth="3" strokeLinecap="round" />
        <defs>
          <linearGradient id="tavola" x1="0" x2="1">
            <stop offset="0" stopColor="#f2673a" />
            <stop offset="1" stopColor="#8a3fd1" />
          </linearGradient>
        </defs>
        {Array.from({ length: 18 }, (_, k) => <circle key={k} className="fiocco" cx={14 + ((k * 67) % 300)} cy={10 + ((k * 41) % 150)} r={k % 3 ? 2 : 3} fill="#fff" style={{ animationDelay: `${-k * 0.4}s` }} />)}
        <Discesa />
      </Sfondo>
    ),
  },
  {
    id: "codice",
    breve: "Codice",
    titolo: "Programmatore",
    testo: "E quando piove programmo: questo sito l'ho fatto io.",
    dura: 13000,
    disegno: (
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
        <Editor />
      </>
    ),
  },
]

/** Le scene scorrono col dito; da sole avanzano solo finché si vedono e nessuno le ha toccate. */
function Scene({ scene, nome }: { scene: Scena[]; nome: string }) {
  const [ora, setOra] = useState(0)
  const pista = useRef<HTMLDivElement>(null)
  const toccato = useRef(false)
  const [fermata, setFermata] = useState(false)
  const da = useRef(0)
  const vai = (k: number) => pista.current!.scrollTo({ left: ((k + scene.length) % scene.length) * pista.current!.clientWidth, behavior: "smooth" })
  /** Da qui in poi decide chi guarda: niente più avanzamento da solo. */
  const tocca = () => {
    toccato.current = true
    setFermata(true)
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
      if (da >= (scene[k]?.dura ?? 4600)) vai((k + 1) % scene.length)
    }, 200)
    return () => {
      clearInterval(id)
      occhio.disconnect()
    }
  }, [scene])
  const s = () => setOra(Math.round(pista.current!.scrollLeft / pista.current!.clientWidth))
  return (
    <div className="scene" aria-roledescription="carosello" aria-label={"Cosa fa " + nome}>
      <div className="quadro">
        <div
          className="pista"
          ref={pista}
          onScroll={s}
          onPointerDown={(e) => {
            da.current = e.clientX
            tocca()
          }}
          onClick={(e) => {
            // Tocco sulla figura: avanti. Col mouse vale anche il trascinamento, nei due versi.
            const mosso = e.clientX - da.current
            if ((e.target as Element).closest(".palco")) vai(ora + (mosso > 40 ? -1 : 1))
          }}
        >
          {scene.map((x, k) => (
            <figure key={x.id} data-on={k === ora || undefined} data-scena={x.id}>
              <div className="palco">{x.disegno}</div>
              <figcaption>
                <b>{x.titolo}</b>
                {x.testo}
              </figcaption>
            </figure>
          ))}
        </div>
        {([[-1, "Scena prima", "M14 5l-7 7 7 7"], [1, "Scena dopo", "M10 5l7 7-7 7"]] as const).map(([v, nomeFreccia, d]) => (
          <button key={v} type="button" className={"freccia " + (v < 0 ? "prima" : "dopo")} aria-label={nomeFreccia} onClick={() => (tocca(), vai(ora + v))}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={d} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ))}
      </div>
      <div className="nomi" data-fermata={fermata || undefined}>
        {scene.map((x, k) => (
          <button key={x.id} type="button" aria-current={k === ora} onClick={() => (tocca(), vai(k))} style={{ "--dura": `${x.dura ?? 4600}ms` } as CSSProperties}>
            {x.breve}
          </button>
        ))}
      </div>
    </div>
  )
}

function Guida({ nome, ruolo, testo, foto, scene }: { nome: string; ruolo: string; testo: string; foto: string; scene: Scena[] }) {
  return (
    <article className="guida">
      <header>
        <img src={foto} alt={nome} width={68} height={68} />
        <div>
          <h3>{nome}</h3>
          <p>{ruolo}</p>
        </div>
      </header>
      <p className="bio">{testo}</p>
      <Scene scene={scene} nome={nome} />
    </article>
  )
}

function Demo() {
  return (
    <>
      <p className="avviso">Demo della nuova sezione. Il resto del sito verrà sotto.</p>
      <nav className="barra">
        <b>Anna e Andre</b>
        <ul>
          <li data-qui>Chi siamo</li>
          <li>Privati</li>
          <li>Coppie</li>
          <li>Gruppi</li>
        </ul>
      </nav>
      <main id="chi-siamo">
        <section className="noi">
          <img src={noi} alt="Anna e Andre sull'Etna al tramonto" />
          <div>
            <h1>
              Siamo{" "}{"Anna\u00a0e\u00a0Andre."}
              <em>Siciliani, fino in fondo.</em>
            </h1>
            <p>Amiamo la nostra terra e ogni momento libero lo passiamo in natura. Con noi la vedete come la viviamo noi.</p>
          </div>
        </section>
        <section className="due">
          <Guida nome="Anna" ruolo="Agronomo e guida naturalistica" foto={fotoAnna} testo="Fiori, animali e sole: sono le tre cose che mi fanno uscire di casa." scene={ANNA} />
          <Guida nome="Andre" ruolo="Guida, snowboarder, programmatore" foto={fotoAndre} testo="Vivo la natura in movimento: a piedi, in acqua o sulla neve." scene={ANDRE} />
        </section>
        <p className="sotto">
          Poi, come adesso: tour privati, coppie, gruppi <span aria-hidden="true">↓</span>
        </p>
      </main>
    </>
  )
}

createRoot(document.getElementById("root")!).render(<Demo />)
