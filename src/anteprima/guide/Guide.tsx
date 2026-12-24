// Anna e Andre in piccolo: camminano sulle righe della pagina e reagiscono a quello che si guarda e si tocca.
// Solo nell'anteprima, per ora. Leggono la pagina da fuori (classi e attributi): i componenti del sito non cambiano.
import { useEffect, useRef, useState } from "react"
import type { Lang, T } from "../../i18n"
import { DEBOLE } from "../../leggero"
import { Andre, Anna, type Cosa } from "./Figure"
import { apertura, cammina as faiPasso, falcata, fermo } from "./camminata"
import { ancoraLibero, trovaPosto, type Riga } from "./posto"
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
  carosello: s("guarda", 1, "Scegliete un posto.", "Pick a place.", "Sucht euch einen Ort aus."),
  scheda: s("ferma", 0, "Ci portiamo noi da mangiare.", "We bring the food.", "Das Essen bringen wir mit.", null, "cesto"),
  cestino: s("ferma", 1, "Aprite il cestino.", "Open the basket.", "Öffnet den Korb.", null, "cesto"),
  cestinoAperto: s("festa", 1, "Tutto fatto da noi!", "All home-made!", "Alles selbst gemacht!"),
  gruppi: s("saluta", 0, "Venite con il gruppo?", "Joining a group?", "Kommt ihr mit der Gruppe?"),
  come: s("saluta", 0.5, "Basta un messaggio.", "Just one message.", "Eine Nachricht genügt."),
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

/** Le finestre e la giornata sull'Etna hanno una riga sola, obbligata. */
const FISSE: Record<string, [string, "top" | "bottom"]> = {
  alba: [".gi-pannello", "top"], mare: [".gi-pannello", "top"], tramonto: [".gi-pannello", "top"], sera: [".gi-pannello", "top"],
  scheda: [".sh-cap", "top"], inviato: [".bk", "top"],
}
/** Il laser indica solo l'Etna sulla mappa. L'altra volta è la gag: Andre punta "Prenota" e Anna lo sgrida. */
const LASER_ETNA = '.si-punto[data-id="etna"], .si-entra'
const LASER_PRENOTA = ".outings .o-side a"

type Gag = "punta" | "sgrida" | "scusa"
const GAG: Record<Gag, { dura: number; chi: "andre" | "anna"; testo: T }> = {
  punta: { dura: 2600, chi: "andre", testo: { it: "Psst… si prenota qui!", en: "Psst… book here!", de: "Psst… hier buchen!" } },
  sgrida: { dura: 3400, chi: "anna", testo: { it: "Andre! Il laser è per l'Etna, non per vendere!", en: "Andre! The laser is for Etna, not for selling!", de: "Andre! Der Laser ist für den Ätna, nicht zum Verkaufen!" } },
  scusa: { dura: 2200, chi: "andre", testo: { it: "Scusa…", en: "Sorry…", de: "'tschuldigung…" } },
}
const POI: Record<Gag, Gag | null> = { punta: "sgrida", sgrida: "scusa", scusa: null }
/** Prima di rifarla passa almeno questo tempo. */
const RIPOSO = 40000

/** Il bersaglio del laser, se si vede. */
function bersaglio(q: string) {
  const b = document.querySelector(q)?.getBoundingClientRect()
  return b && b.width && b.bottom > 90 && b.top < innerHeight - 20 && b.right > 20 && b.left < innerWidth - 20 ? b : null
}

/** Altezza della riga sullo schermo (senza riga: il fondo); null se non si vede più bene. */
function altezza(r: Riga | null): number | null {
  if (!r) return innerHeight - 4
  if (!r.el.isConnected) return null
  const b = r.el.getBoundingClientRect()
  const y = b[r.lato] + r.giu
  return b.width && y > 150 && y < innerHeight - 3 ? y : null
}
/** La riga obbligata di una scena, se ce l'ha. x = null: ci si mette dove dice la scena. */
function obbligata(scena: string): Riga | null {
  const el = FISSE[scena] && document.querySelector(FISSE[scena][0])
  return el ? { el, lato: FISSE[scena][1], giu: 0, x: -1, da: -1, bolla: null } : null
}

const uguali = (a: Riga | null, b: Riga | null) => a?.el === b?.el && a?.lato === b?.lato && Math.abs((a?.giu ?? 0) - (b?.giu ?? 0)) < 4
const SALTO = 720

/** Alza il braccio verso il bersaglio e tira il raggio dalla mano fino al suo bordo. Vero se il bersaglio si vede. */
function mira(due: NodeListOf<SVGSVGElement>, raggio: SVGSVGElement, q: string, avanti: number, gag: boolean): boolean {
  const b = bersaglio(q)
  if (!b) return false
  // Punta chi sta dal lato del bersaglio, così il raggio non attraversa l'altro.
  const destra = b.left + b.width / 2 >= due[0].getBoundingClientRect().right
  // Nella gag è sempre Andre, di nascosto dietro la schiena di Anna.
  const chi = due[destra && !gag ? 1 : 0]
  due.forEach((pg) => pg !== chi && pg.querySelectorAll<SVGGElement>(".pg-br").forEach((br) => (br.style.transform = "")))
  const a = chi.getBoundingClientRect()
  const s = a.width / 70
  const spalla = { x: a.left + (destra ? 48 : 22) * s, y: a.top + 50 * s }
  const dentro = (v: number, da: number, fino: number) => Math.max(da, Math.min(fino, v))
  const fine = { x: dentro(spalla.x, b.left + b.width * 0.25, b.right - b.width * 0.25), y: dentro(spalla.y, b.top + b.height * 0.3, b.bottom - b.height * 0.3) }
  if (gag) {
    // Lo fa ballare sul pulsante, per farsi notare
    const t = performance.now()
    fine.x = b.left + b.width * (0.5 + 0.3 * Math.sin(t / 170))
    fine.y = b.top + b.height * (0.5 + 0.18 * Math.cos(t / 110))
  }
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
  const vai = useRef({ scena: "apertura", x: 12, fuori: false, laser: "" })
  const sveglia = useRef(() => {})
  const [bolla, setBolla] = useState<Riga["bolla"]>("sx")
  const [zitti, setZitti] = useState(false)
  const [gag, setGag] = useState<Gag | null>(null)
  const ultimaGag = useRef(-RIPOSO)

  useEffect(() => {
    const id = setInterval(() => {
      if (document.hidden) return
      sveglia.current()
      const ora = scenaOra()
      setScena(ora)
      setCuore(preferito(ora))
      setLang((document.documentElement.lang || "it") as Lang)
      setLargo(innerWidth)
    }, 350)
    return () => clearInterval(id)
  }, [])

  // Il movimento: incollati alla riga mentre la pagina scorre, un saltello goffo quando cambiano riga, passi veri di lato.
  // Il ciclo gira solo quando serve: se non si muove niente si spegne, e lo riaccendono lo scorrimento o il controllo qui sopra.
  useEffect(() => {
    let raf = 0
    let riga: Riga | null = null
    let x = -130, y = innerHeight - 4
    let salto: { t0: number; y: number; giu: boolean; x: number } | null = null
    let prima = 0, finoA = 0
    let stato = "", posto = ""
    let puntoDa = 0
    let cercato = 0, nascosti = false, via = true
    let fase = 0, corsa = 0, vel = 0, braccia = false
    const calmi = matchMedia("(prefers-reduced-motion: reduce)").matches
    const passo = (t: number) => {
      raf = 0
      const el = box.current
      if (!el) return
      if (DEBOLE && t - prima < 30) return void (raf = requestAnimationFrame(passo))
      const dt = prima && t - prima < 200 ? t - prima : 16
      prima = t
      const v = vai.current
      if (!salto) {
        let nuova = riga
        const fissa = obbligata(v.scena), qui = altezza(riga)
        const w = el.offsetWidth, h = el.offsetHeight
        if (v.fuori) nuova = null
        else if (FISSE[v.scena]) {
          nuova = fissa && altezza(fissa) !== null ? fissa : null
          nascosti = false
        } else if (t - cercato > 340 || !riga || qui === null || riga.x < 0) {
          // Restano sulla loro riga finché si vede bene ed è libera; poi scendono (o salgono) su un'altra.
          const comoda = riga && riga.x >= 0 && qui !== null && qui > innerHeight * 0.36 && ancoraLibero(w, h, riga.x, qui)
          if (!comoda && t - cercato > 120) nuova = trovaPosto(w, h, x, v.x)
          if (t - cercato > 120) {
            cercato = t
            nascosti = !nuova
          }
        }
        const ny = altezza(nuova) ?? innerHeight - 4
        if (nuova && !uguali(nuova, riga) && !calmi) {
          const arriva = nuova.x < 0 ? v.x : nuova.da
          // Se erano nascosti piovono dall'alto, dritti al loro posto: così non attraversano i testi.
          if (via) {
            x = arriva
            y = ny - 90
          }
          if (Math.abs(ny - y) > 14) salto = { t0: t, y, giu: ny > y, x: arriva }
        }
        riga = nuova
      }
      // Senza un posto libero spariscono, e tornano appena ce n'è uno.
      via = v.fuori || nascosti
      const meta = via ? y : altezza(riga) ?? innerHeight - 4
      const metaX = via ? x : riga && riga.x >= 0 ? riga.x : v.x
      const due = el.querySelectorAll<SVGSVGElement>(".pg")
      let nuovo = ""
      if (Math.abs(meta - y) > 0.5) finoA = t + 300
      y = meta
      if (salto) {
        const k = (t - salto.t0) / SALTO
        // Uno parte dopo l'altro: il volo con le braccia in aria, l'atterraggio schiacciato e il barcollo.
        due.forEach((pg, i) => {
          if (stato === "cammina") fermo(pg)
          const q = Math.max(0, Math.min(1, (k - i * 0.22) / 0.8))
          const volo = Math.min(1, q / 0.75)
          const dy = (1 - volo * volo) * (salto!.y - meta) - Math.sin(volo * Math.PI) * (salto!.giu ? 38 : 70)
          const storto = Math.sin(volo * Math.PI) * (i ? -22 : 26)
          const botta = q > 0.75 ? Math.sin(((q - 0.75) / 0.25) * Math.PI) : 0
          pg.style.transform = `translateY(${dy.toFixed(1)}px) rotate(${(storto + botta * (i ? 7 : -9)).toFixed(1)}deg) scale(${1 + botta * 0.22}, ${1 - botta * 0.24})`
        })
        x += (salto.x - x) * Math.min(1, dt / 200)
        nuovo = "salta"
        corsa = 0
        if (k >= 1.02) {
          salto = null
          due.forEach((pg) => (pg.style.transform = ""))
        }
      } else {
        const dx = metaX - x, resta = Math.abs(dx)
        if (resta > 1 && !calmi && due.length > 1) {
          const u = due[0].clientWidth / 70 || 1, verso = Math.sign(dx)
          // Se la strada è lunga allungano il passo; partono e si fermano dolcemente.
          if (!corsa) {
            corsa = Math.max(82, Math.min(190, (resta / u) / 3.4))
            vel = 20
          }
          vel = Math.min(corsa, vel + dt * 0.28, 16 + (resta / u) * 3.2)
          const strada = Math.min(resta, (vel * u * dt) / 1000), a = apertura(vel)
          x += verso * strada
          fase = (fase + strada / u / falcata(a)) % 1
          due.forEach((pg, i) => faiPasso(pg, fase + i * 0.36, verso, a))
          el.dataset.verso = verso > 0 ? "dx" : "sx"
          nuovo = "cammina"
        } else {
          x = metaX
          corsa = 0
          if (stato === "cammina") due.forEach(fermo)
        }
      }
      const qui = `translate(${x.toFixed(1)}px, ${(y - innerHeight + 4).toFixed(1)}px)`
      if (qui !== posto) el.style.transform = posto = qui
      setBolla(riga?.bolla ?? (metaX > innerWidth / 2 ? "dx" : "sx"))
      setZitti(!!riga && riga.x >= 0 && !riga.bolla)
      el.toggleAttribute("data-via", via)
      const laser = raggio.current
      let acceso = false
      if (laser && due.length > 1) {
        const q = nuovo || via ? "" : v.laser
        if (q && !puntoDa) puntoDa = t + 250
        acceso = !!q && t >= puntoDa && mira(due, laser, q, calmi ? 1 : (t - puntoDa) / 350, q === LASER_PRENOTA)
        if (!q) puntoDa = 0
        laser.style.display = acceso ? "" : "none"
        if (acceso) braccia = true
        else if (braccia && !nuovo) {
          braccia = false
          el.querySelectorAll<SVGGElement>(".pg-br").forEach((b) => (b.style.transform = ""))
        }
      }
      if (nuovo !== stato) {
        el.dataset.moto = nuovo
        stato = nuovo
        setMoto(nuovo)
      }
      if (nuovo || puntoDa || t < finoA) raf = requestAnimationFrame(passo)
    }
    const su = () => {
      if (!raf) raf = requestAnimationFrame(passo)
    }
    const scorre = () => {
      finoA = performance.now() + 200
      su()
    }
    sveglia.current = su
    su()
    window.addEventListener("scroll", scorre, { passive: true })
    window.addEventListener("resize", scorre)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", scorre)
      window.removeEventListener("resize", scorre)
    }
  }, [])

  // La gag parte quando sono fermi accanto alle uscite di gruppo e il pulsante "Prenota" si vede.
  useEffect(() => {
    if (scena !== "gruppi") return setGag(null)
    const id = setInterval(() => {
      if (document.hidden || box.current?.dataset.moto || box.current?.hasAttribute("data-via") || performance.now() - ultimaGag.current < RIPOSO || !bersaglio(LASER_PRENOTA)) return
      ultimaGag.current = performance.now()
      setGag("punta")
    }, 500)
    return () => clearInterval(id)
  }, [scena])
  useEffect(() => {
    if (!gag) return
    const fine = setTimeout(() => setGag(POI[gag]), GAG[gag].dura)
    return () => clearTimeout(fine)
  }, [gag])

  const sc = SCENE[scena]
  const due = largo >= 900 ? 120 : 72
  // A destra resta libero il tondo di WhatsApp.
  // Sul telefono, nella scheda stanno a destra: a sinistra c'è il nome del tour scritto sulla foto.
  const dove = scena === "scheda" && largo < 900 ? 1 : sc.dove
  // Sul telefono l'apertura resta com'è: entrano saltellando quando si comincia a scorrere.
  // Nella scheda coprirebbero la foto: si affacciano solo per festeggiare Pantalica.
  const fuori = largo < 900 && (scena === "apertura" || (scena === "scheda" && !cuore))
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
  vai.current = { scena, x: meta, fuori, laser: gag === "punta" ? LASER_PRENOTA : scena === "mappa" && detto && !cuore ? LASER_ETNA : "" }

  return (
    <>
    <svg ref={raggio} className="guide-raggio" style={{ zIndex: gag ? 37 : sopra }} aria-hidden="true">
      <path stroke="#1d1f22" strokeLinecap="round" />
      <line className="guide-alone" />
      <line className="guide-filo" />
      <circle className="guide-alone" r="8" />
      <circle className="guide-punto" r="3.500" />
    </svg>
    <div className="guide" ref={box} data-detto={detto || gag ? "" : undefined} style={{ zIndex: sopra }} data-scena={scena} data-posa={moto === "salta" || salto || (cuore && !moto) ? "festa" : cammina || gag || (sc.posa === "indica" && !detto) ? "ferma" : sc.posa} data-gag={gag && !moto ? gag : undefined}>
      {(detto || gag) && (!zitti || gag || scena === "mappa") && !cammina && !fuori && <p key={gag ?? scena} className="guide-dice" data-chi={gag ? GAG[gag].chi : undefined} role="status" style={bolla === "dx" ? { left: "auto", right: 0, borderRadius: "16px 16px 4px 16px" } : undefined}>{(gag ? GAG[gag].testo : cuore ? POSTO_PREFERITO : sc.testo)[lang]}</p>}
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
