// Anna e Andre in piccolo: camminano in fondo allo schermo e reagiscono a quello che si guarda e si tocca.
// Solo nell'anteprima, per ora. Leggono la pagina da fuori (classi e attributi): i componenti del sito non cambiano.
import { useEffect, useRef, useState } from "react"
import type { Lang, T } from "../../i18n"
import { Andre, Anna, type Cosa } from "./Figure"
import "./guide.css"

type Posa = "ferma" | "saluta" | "indica" | "guarda" | "festa"
type Scena = { posa: Posa; andre?: Cosa; anna?: Cosa; dove: number; testo: T }

const s = (posa: Posa, dove: number, it: string, en: string, de: string, andre: Cosa = null, anna: Cosa = null): Scena => ({ posa, dove, andre, anna, testo: { it, en, de } })

// dove: posizione sullo schermo, da 0 (sinistra) a 1 (il più a destra possibile senza coprire WhatsApp).
const SCENE: Record<string, Scena> = {
  apertura: s("saluta", 0, "Ciao! Siamo Anna e Andre.", "Hi! We're Anna and Andre.", "Hallo! Wir sind Anna und Andre."),
  mappa: s("indica", 0, "Toccate l'Etna!", "Tap Etna!", "Tippt auf den Ätna!", null, "mappa"),
  alba: s("guarda", 0, "Sveglia presto, ne vale la pena.", "Early start, worth it.", "Früh raus, es lohnt sich.", "frontale", "frontale"),
  mare: s("guarda", 0.6, "Si va sul SUP!", "SUP time!", "Ab aufs SUP!", "pagaia", "pagaia"),
  tramonto: s("guarda", 1, "Il nostro momento preferito.", "Our favourite moment.", "Unser Lieblingsmoment."),
  sera: s("festa", 0.5, "L'Etna si fa sentire!", "Etna says hello!", "Der Ätna meldet sich!"),
  carosello: s("indica", 1, "Scegliete un posto.", "Pick a place.", "Sucht euch einen Ort aus."),
  scheda: s("ferma", 0, "Ci portiamo noi da mangiare.", "We bring the food.", "Das Essen bringen wir mit.", null, "cesto"),
  cestino: s("indica", 1, "Aprite il cestino.", "Open the basket.", "Öffnet den Korb.", null, "cesto"),
  cestinoAperto: s("festa", 1, "Tutto fatto da noi!", "All home-made!", "Alles selbst gemacht!"),
  gruppi: s("saluta", 0, "Venite con il gruppo?", "Joining a group?", "Kommt ihr mit der Gruppe?"),
  come: s("indica", 0.5, "Basta un messaggio.", "Just one message.", "Eine Nachricht genügt."),
  chiSiamo: s("saluta", 0.5, "Questi siamo noi dal vivo.", "That's the real us.", "Das sind wir in echt."),
  contatti: s("saluta", 0.3, "A presto!", "See you soon!", "Bis bald!"),
  modulo: s("guarda", 0, "Due dati e ci siamo.", "A few details and done.", "Ein paar Angaben, fertig."),
  inviato: s("festa", 0.5, "Evviva! Vi rispondiamo presto.", "Yay! We'll reply soon.", "Juhu! Wir melden uns bald."),
}

const TAPPE: Record<string, string> = { "alba-etna": "alba", "avventura-acqua": "mare", "tramonto-etna": "tramonto", "tailor-made": "sera" }

/** Cosa sta guardando la persona: prima le finestre aperte, poi ciò che sta al centro dello schermo. */
function scenaOra(): string {
  if (document.querySelector(".bk-done")) return "inviato"
  if (document.querySelector(".bk")) return "modulo"
  if (document.querySelector(".sh")) return "scheda"
  const meta = innerHeight / 2
  const qui = (q: string) => {
    const r = document.querySelector(q)?.getBoundingClientRect()
    return !!r && r.top <= meta && r.bottom > meta
  }
  if (qui(".pv-riquadro")) {
    if (document.querySelector('.pv-riquadro[data-vista="etna"]')) return TAPPE[document.querySelector(".gi-scheda[data-on]")?.getAttribute("data-id") ?? ""] ?? "alba"
    return "mappa"
  }
  if (qui(".pv-carosello")) return "carosello"
  if (qui("#privati")) return "mappa"
  if (qui("#coppie")) return document.querySelector(".tv[data-aperto]") ? "cestinoAperto" : "cestino"
  if (qui("#gruppi")) return "gruppi"
  if (qui(".how")) return "come"
  if (qui("#chi-siamo")) return "chiSiamo"
  if (qui(".foot")) return "contatti"
  return "apertura"
}

/** Le righe della pagina su cui possono stare in piedi: il bordo alto (o basso) di un pezzo della pagina. */
const RIGHE: [string, "top" | "bottom"][] = [
  [".hero", "bottom"], [".pv-riquadro[data-vista=sicilia]", "bottom"], [".pv-nota", "top"], ["#coppie .sec-head", "bottom"], [".tv", "bottom"], [".pp-links", "bottom"],
  ["#gruppi figure", "bottom"], [".outings", "bottom"], ["#gruppi .row-links", "bottom"], [".how .steps", "bottom"], [".policy", "bottom"],
  [".people", "top"], [".people", "bottom"], [".trust", "bottom"], [".rating", "bottom"], [".foot .row-links", "top"], [".foot .legal", "top"],
]
/** Le finestre e la giornata sull'Etna hanno una riga sola, obbligata. */
const FISSE: Record<string, [string, "top" | "bottom"]> = {
  alba: [".gi-pannello", "top"], mare: [".gi-pannello", "top"], tramonto: [".gi-pannello", "top"], sera: [".gi-pannello", "top"],
  scheda: [".sh-cap", "top"], inviato: [".bk", "top"],
}
/** Cosa indicano con il laser. */
const BERSAGLI: Record<string, string> = {
  mappa: '.si-punto[data-id="etna"], .si-entra',
  carosello: ".cf-card[data-center] h3",
  cestino: ".tv-invito",
  come: ".fab",
}

type Riga = { el: Element; lato: "top" | "bottom" }
/** Altezza della riga sullo schermo (senza riga: il fondo); null se i piedi non ci starebbero. */
function altezza(r: Riga | null): number | null {
  if (!r) return innerHeight - 4
  if (!r.el.isConnected) return null
  const b = r.el.getBoundingClientRect()
  const y = b[r.lato]
  return b.width && y > 150 && y < innerHeight - 3 ? y : null
}

/** Restano sulla loro riga finché si vede bene; poi scendono (o salgono) su quella più comoda. */
function scegli(scena: string, ora: Riga | null): Riga | null {
  const fissa = FISSE[scena]
  if (fissa) {
    const el = document.querySelector(fissa[0])
    const r = el ? { el, lato: fissa[1] } : null
    return r && altezza(r) !== null ? r : null
  }
  const y0 = altezza(ora)
  if (ora && y0 !== null && y0 > innerHeight * 0.45) return ora
  let meglio: Riga | null = null
  let scarto = Infinity
  for (const [q, lato] of RIGHE)
    for (const el of document.querySelectorAll(q)) {
      const r = { el, lato }
      const y = altezza(r)
      if (y === null || y < innerHeight * 0.5) continue
      const d = Math.abs(y - innerHeight * 0.82)
      if (d < scarto) [meglio, scarto] = [r, d]
    }
  return meglio
}

const uguali = (a: Riga | null, b: Riga | null) => a?.el === b?.el && a?.lato === b?.lato
const SALTO = 720

/** Alza il braccio verso il bersaglio e tira il raggio dalla mano fino al suo bordo. Vero se il bersaglio si vede. */
function mira(due: NodeListOf<SVGSVGElement>, raggio: SVGSVGElement, q: string, avanti: number): boolean {
  const b = document.querySelector(q)?.getBoundingClientRect()
  if (!b || !b.width || b.bottom < 90 || b.top > innerHeight - 20 || b.right < 20 || b.left > innerWidth - 20) return false
  // Punta chi sta dal lato del bersaglio, così il raggio non attraversa l'altro.
  const destra = b.left + b.width / 2 >= due[0].getBoundingClientRect().right
  const chi = due[destra ? 1 : 0]
  due.forEach((pg) => pg !== chi && pg.querySelectorAll<SVGGElement>(".pg-br").forEach((br) => (br.style.transform = "")))
  const a = chi.getBoundingClientRect()
  const s = a.width / 70
  const spalla = { x: a.left + (destra ? 48 : 22) * s, y: a.top + 50 * s }
  const dentro = (v: number, da: number, fino: number) => Math.max(da, Math.min(fino, v))
  const fine = { x: dentro(spalla.x, b.left + b.width * 0.25, b.right - b.width * 0.25), y: dentro(spalla.y, b.top + b.height * 0.3, b.bottom - b.height * 0.3) }
  const verso = Math.atan2(fine.y - spalla.y, fine.x - spalla.x)
  // A riposo il braccio punta in basso, un poco in fuori: 82 gradi a destra, 98 a sinistra.
  const braccio = chi.querySelector<SVGGElement>(destra ? ".pg-br.pg-dx" : ".pg-br.pg-sx")!
  chi.querySelector<SVGGElement>(destra ? ".pg-br.pg-sx" : ".pg-br.pg-dx")!.style.transform = ""
  braccio.style.transform = `rotate(${(verso * 180) / Math.PI - (destra ? 82 : 98)}deg)`
  const punta = { x: spalla.x + Math.cos(verso) * 36 * s, y: spalla.y + Math.sin(verso) * 36 * s }
  const k = Math.min(1, avanti)
  const x2 = punta.x + (fine.x - punta.x) * k, y2 = punta.y + (fine.y - punta.y) * k
  raggio.querySelectorAll("line").forEach((l) => {
    l.setAttribute("x1", punta.x.toFixed(1))
    l.setAttribute("y1", punta.y.toFixed(1))
    l.setAttribute("x2", x2.toFixed(1))
    l.setAttribute("y2", y2.toFixed(1))
  })
  raggio.querySelectorAll("circle").forEach((c) => {
    c.setAttribute("cx", x2.toFixed(1))
    c.setAttribute("cy", y2.toFixed(1))
  })
  const penna = raggio.querySelector("path")!
  penna.setAttribute("d", `M${spalla.x + Math.cos(verso) * 27 * s} ${spalla.y + Math.sin(verso) * 27 * s}L${punta.x} ${punta.y}`)
  penna.style.strokeWidth = String(4 * s)
  return true
}

/** Pantalica è il loro posto preferito: se la si sceglie (mappa, carosello, scheda o modulo) fanno festa. */
function preferito(scena: string): boolean {
  const q: Record<string, string> = { scheda: ".sh", modulo: ".bk", carosello: ".cf-card[data-center]", mappa: ".si-punto[data-on]" }
  return !!q[scena] && !!document.querySelector(q[scena] + '[data-id="pantalica"]')
}
const POSTO_PREFERITO: T = { it: "Pantalica! È il nostro posto preferito.", en: "Pantalica! It's our favourite place.", de: "Pantalica! Unser Lieblingsort." }

export default function Guide() {
  const [scena, setScena] = useState("apertura")
  const [detto, setDetto] = useState(true)
  const [moto, setMoto] = useState("")
  const [salto, setSalto] = useState(false)
  const [via, setVia] = useState(false)
  const [largo, setLargo] = useState(innerWidth)
  const [lang, setLang] = useState<Lang>("it")
  const [cuore, setCuore] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const raggio = useRef<SVGSVGElement>(null)
  // Dove devono andare e cosa indicare: lo legge il ciclo che li muove, senza ridisegnare il componente.
  const vai = useRef({ scena: "apertura", x: 12, fuori: false, indica: false })

  useEffect(() => {
    const id = setInterval(() => {
      const ora = scenaOra()
      setScena(ora)
      setCuore(preferito(ora))
      setLang((document.documentElement.lang || "it") as Lang)
      setLargo(innerWidth)
    }, 350)
    return () => clearInterval(id)
  }, [])

  // Il movimento: incollati alla riga mentre la pagina scorre, un saltello goffo quando cambiano riga, passetti a papera di lato.
  useEffect(() => {
    let raf = 0
    let riga: Riga | null = null
    let x = -130, y = innerHeight - 4
    let salto: { t0: number; y: number; giu: boolean } | null = null
    let prima = performance.now()
    let stato = ""
    let puntoDa = 0
    const calmi = matchMedia("(prefers-reduced-motion: reduce)").matches
    const passo = (t: number) => {
      raf = requestAnimationFrame(passo)
      const el = box.current
      const dt = Math.max(0, Math.min(64, t - prima))
      prima = t
      if (!el) return
      const v = vai.current
      if (!salto) {
        const nuova = scegli(v.scena, riga)
        const ny = altezza(nuova) ?? innerHeight - 4
        if (!uguali(nuova, riga) && Math.abs(ny - y) > 24 && !calmi) salto = { t0: t, y, giu: ny > y }
        riga = nuova
      }
      const meta = altezza(riga) ?? innerHeight - 4
      const due = el.querySelectorAll<SVGSVGElement>(".pg")
      let nuovo = ""
      y = meta
      if (salto) {
        const k = (t - salto.t0) / SALTO
        // Uno parte dopo l'altro: il volo con le braccia in aria, l'atterraggio schiacciato e il barcollo.
        due.forEach((pg, i) => {
          const q = Math.max(0, Math.min(1, (k - i * 0.22) / 0.8))
          const volo = Math.min(1, q / 0.75)
          const dy = (1 - volo * volo) * (salto!.y - meta) - Math.sin(volo * Math.PI) * (salto!.giu ? 38 : 70)
          const storto = Math.sin(volo * Math.PI) * (i ? -22 : 26)
          const botta = q > 0.75 ? Math.sin(((q - 0.75) / 0.25) * Math.PI) : 0
          pg.style.transform = `translateY(${dy.toFixed(1)}px) rotate(${(storto + botta * (i ? 7 : -9)).toFixed(1)}deg) scale(${1 + botta * 0.22}, ${1 - botta * 0.24})`
        })
        x += (v.x - x) * Math.min(1, dt / 260)
        nuovo = "salta"
        if (k >= 1.02) {
          salto = null
          due.forEach((pg) => (pg.style.transform = ""))
        }
      } else {
        const dx = v.x - x
        if (Math.abs(dx) > 2 && !calmi) {
          x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.11)
          nuovo = "cammina"
        } else x = v.x
      }
      el.style.transform = `translate(${x.toFixed(1)}px, ${(y - innerHeight + 4).toFixed(1)}px)`
      el.style.visibility = v.fuori && x < -100 ? "hidden" : ""
      const laser = raggio.current
      if (laser && due.length > 1) {
        const q = !nuovo && v.indica ? BERSAGLI[v.scena] : undefined
        if (q && !puntoDa) puntoDa = t + 250
        const acceso = !!q && t >= puntoDa && mira(due, laser, q, calmi ? 1 : (t - puntoDa) / 350)
        if (!q) puntoDa = 0
        laser.style.display = acceso ? "" : "none"
        if (!acceso) el.querySelectorAll<SVGGElement>(".pg-br").forEach((b) => (b.style.transform = ""))
      }
      if (nuovo !== stato) {
        stato = nuovo
        setMoto(nuovo)
      }
    }
    raf = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(raf)
  }, [])

  const sc = SCENE[scena]
  const due = largo >= 900 ? 120 : 84
  // A destra resta libero il tondo di WhatsApp.
  // Sul telefono, nella scheda stanno a destra: a sinistra c'è il nome del tour scritto sulla foto.
  const dove = scena === "scheda" && largo < 900 ? 1 : sc.dove
  // Sul telefono l'apertura resta com'è: entrano saltellando quando si comincia a scorrere.
  const fuori = scena === "apertura" && largo < 900
  const meta = fuori ? -130 : 12 + dove * Math.max(0, Math.min(largo, 1100) - due - 96)
  const cammina = moto !== ""

  // Il fumetto compare a ogni scena nuova e dopo poco se ne va, per non coprire la pagina.
  useEffect(() => {
    setDetto(true)
    const fine = setTimeout(() => setDetto(false), 3800)
    return () => clearTimeout(fine)
  }, [scena, cuore])

  useEffect(() => {
    if (!salto) return
    const fine = setTimeout(() => setSalto(false), 1800)
    return () => clearTimeout(fine)
  }, [salto])

  if (via) return <button type="button" className="guide-torna" onClick={() => setVia(false)}>Anna e Andre</button>
  // Nel modulo il fumetto e la figura coprirebbero i campi: restano nascosti finché non si invia.
  if (scena === "modulo" && largo < 900) return null
  // Sugli oggetti della tovaglia, sul telefono fanno solo capolino dal bordo.
  const capolino = largo < 900 && scena === "cestinoAperto"

  // In movimento hanno le mani libere.
  const mani = (c: Cosa | undefined) => (cuore || cammina ? null : c)
  const sopra = scena === "scheda" || scena === "inviato" ? 210 : undefined
  vai.current = { scena, x: meta, fuori, indica: detto && sc.posa === "indica" && !cuore }

  return (
    <>
    <svg ref={raggio} className="guide-raggio" style={{ zIndex: sopra, display: "none" }} aria-hidden="true">
      <path stroke="#1d1f22" strokeLinecap="round" />
      <line className="guide-alone" />
      <line className="guide-filo" />
      <circle className="guide-alone" r="8" />
      <circle className="guide-punto" r="3.500" />
    </svg>
    <div className="guide" ref={box} style={{ zIndex: sopra }} data-scena={scena} data-posa={moto === "salta" || salto || (cuore && !moto) ? "festa" : cammina || (sc.posa === "indica" && !detto) ? "ferma" : sc.posa} data-cammina={moto === "cammina" ? "" : undefined} data-moto={moto || undefined}>
      {detto && !cammina && !fuori && <p className="guide-dice" role="status" style={meta > largo / 2 ? { left: "auto", right: 0, borderRadius: "16px 16px 4px 16px" } : undefined}>{(cuore ? POSTO_PREFERITO : sc.testo)[lang]}</p>}
      {cuore && !fuori && (
        <span className="guide-cuori" aria-hidden="true">
          <i>♥</i>
          <i>♥</i>
          <i>♥</i>
        </span>
      )}
      <button type="button" className="guide-due" aria-label="Anna e Andre" onClick={() => { setSalto(true); setDetto(true) }}>
        <Andre cosa={mani(sc.andre)} />
        <Anna cosa={mani(sc.anna)} />
      </button>
      <button type="button" className="guide-via" aria-label="×" onClick={() => setVia(true)}>×</button>
    </div>
    </>
  )
}
