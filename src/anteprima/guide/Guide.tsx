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
  mappa: s("indica", 0, "Toccate l'Etna!", "Tap Etna!", "Tippt auf den Ätna!", "mappa", "binocolo"),
  alba: s("guarda", 0, "Sveglia presto, ne vale la pena.", "Early start, worth it.", "Früh raus, es lohnt sich.", "frontale", "frontale"),
  mare: s("guarda", 0.6, "Si va sul SUP!", "SUP time!", "Ab aufs SUP!", "pagaia", "pagaia"),
  tramonto: s("guarda", 1, "Il nostro momento preferito.", "Our favourite moment.", "Unser Lieblingsmoment."),
  sera: s("festa", 0.5, "L'Etna si fa sentire!", "Etna says hello!", "Der Ätna meldet sich!"),
  carosello: s("indica", 1, "Scegliete un posto.", "Pick a place.", "Sucht euch einen Ort aus.", "bastone", "binocolo"),
  scheda: s("ferma", 0, "Ci portiamo noi da mangiare.", "We bring the food.", "Das Essen bringen wir mit.", null, "cesto"),
  cestino: s("ferma", 1, "Aprite il cestino.", "Open the basket.", "Öffnet den Korb.", null, "cesto"),
  cestinoAperto: s("festa", 1, "Tutto fatto da noi!", "All home-made!", "Alles selbst gemacht!"),
  gruppi: s("saluta", 0, "Venite con il gruppo?", "Joining a group?", "Kommt ihr mit der Gruppe?", "bastone", "bastone"),
  come: s("indica", 0.5, "Basta un messaggio.", "Just one message.", "Eine Nachricht genügt.", "mappa"),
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

/** Dove stanno in piedi: di norma in fondo allo schermo, altrimenti sul bordo di un pezzo della pagina. */
function appoggio(scena: string): number {
  const bordo = (q: string, lato: "top" | "bottom") => {
    const y = document.querySelector(q)?.getBoundingClientRect()[lato]
    return y !== undefined && y > 150 && y < innerHeight ? Math.round(innerHeight - y) - 4 : 0
  }
  if (["alba", "mare", "tramonto", "sera"].includes(scena)) return bordo(".gi-pannello", "top")
  if (scena === "scheda") return bordo(".sh-cap", "top")
  if (scena === "inviato") return bordo(".bk", "top")
  return 0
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
  const [cammina, setCammina] = useState(false)
  const [salto, setSalto] = useState(false)
  const [via, setVia] = useState(false)
  const [largo, setLargo] = useState(innerWidth)
  const [lang, setLang] = useState<Lang>("it")
  const [su, setSu] = useState(0)
  const [cuore, setCuore] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const x = useRef(12)

  useEffect(() => {
    const id = setInterval(() => {
      const ora = scenaOra()
      setScena(ora)
      setSu(appoggio(ora))
      setCuore(preferito(ora))
      setLang((document.documentElement.lang || "it") as Lang)
      setLargo(innerWidth)
    }, 350)
    return () => clearInterval(id)
  }, [])

  const sc = SCENE[scena]
  const due = largo >= 900 ? 120 : 84
  // A destra resta libero il tondo di WhatsApp.
  // Sul telefono, nella scheda stanno a destra: a sinistra c'è il nome del tour scritto sulla foto.
  const dove = scena === "scheda" && largo < 900 ? 1 : sc.dove
  // Sul telefono l'apertura resta com'è: entrano camminando quando si comincia a scorrere.
  const fuori = scena === "apertura" && largo < 900
  const meta = fuori ? -130 : 12 + dove * Math.max(0, Math.min(largo, 1100) - due - 96)

  useEffect(() => {
    let fine = 0
    if (Math.abs(meta - x.current) > 4) {
      x.current = meta
      setCammina(true)
      fine = window.setTimeout(() => setCammina(false), 1600)
    }
    return () => clearTimeout(fine)
  }, [meta])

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

  return (
    <div className="guide" ref={box} style={{ transform: `translate(${meta}px, ${capolino ? 40 : -su}px)`, zIndex: scena === "scheda" || scena === "inviato" ? 210 : undefined }} data-scena={scena} data-posa={salto || (cuore && !cammina) ? "festa" : cammina ? "ferma" : sc.posa} data-cammina={cammina ? "" : undefined} data-cosa={cuore ? undefined : sc.andre === "mappa" ? "mappa" : sc.anna === "binocolo" ? "binocolo" : undefined}>
      {detto && !cammina && !fuori && <p className="guide-dice" role="status" style={meta > largo / 2 ? { left: "auto", right: 0, borderRadius: "16px 16px 4px 16px" } : undefined}>{(cuore ? POSTO_PREFERITO : sc.testo)[lang]}</p>}
      {cuore && !fuori && (
        <span className="guide-cuori" aria-hidden="true">
          <i>♥</i>
          <i>♥</i>
          <i>♥</i>
        </span>
      )}
      <button type="button" className="guide-due" aria-label="Anna e Andre" onClick={() => { setSalto(true); setDetto(true) }}>
        <Andre cosa={cuore ? null : sc.andre} />
        <Anna cosa={cuore ? null : sc.anna} />
      </button>
      <button type="button" className="guide-via" aria-label="×" onClick={() => setVia(true)}>×</button>
    </div>
  )
}
