// Anna e Andre in piccolo: camminano sulle righe della pagina e reagiscono a quello che si guarda e si tocca.
// Solo nell'anteprima, per ora. Leggono la pagina da fuori (classi e attributi): i componenti del sito non cambiano.
import { useEffect, useRef, useState } from "react"
import type { Lang, T } from "../../i18n"
import { DEBOLE } from "../../leggero"
import { Andre, Anna, type Cosa } from "./Figure"
import { apertura, cammina as faiPasso, corri, falcata, fermo } from "./camminata"
import { ancoraLibero, angoloBolla, copreLaser, trovaBolla, trovaPosto, trovaX, type Bolla, type Linea, type Riga } from "./posto"
import { palcoOra, sottoBarra } from "./palchi"
import "./guide.css"

type Posa = "ferma" | "saluta" | "indica" | "guarda" | "festa"
type Scena = { posa: Posa; andre?: Cosa; anna?: Cosa; dove: number; testo: T }

const s = (posa: Posa, dove: number, it: string, en: string, de: string, andre: Cosa = null, anna: Cosa = null): Scena => ({ posa, dove, andre, anna, testo: { it, en, de } })

// dove: posizione sullo schermo, da 0 (sinistra) a 1 (il più a destra possibile senza coprire WhatsApp).
/** Sul telefono: una riga sola, così sta tra le teste e il laser. Il resto lo dice già il cartello dell'Etna. */
const ETNA_CORTO = { it: "Toccate l'Etna!", en: "Tap Etna!", de: "Ätna antippen!" }
const CIAO = { it: "Ciao!", en: "Hi!", de: "Hallo!" }
const SCENE: Record<string, Scena> = {
  mappa: s("indica", 0, "Toccate l'Etna: parte l'animazione!", "Tap Etna to play the animation!", "Tippt auf den Ätna: Die Animation startet!", null, "mappa"),
  alba: s("guarda", 0, "Sveglia presto, ne vale la pena.", "Early start, worth it.", "Früh raus, es lohnt sich.", "frontale", "frontale"),
  mare: s("guarda", 0.6, "Esploreremo la genesi dell'Etna, dal punto in cui è nata!", "We'll explore how Etna began, right where it was born!", "Wir erkunden, wie der Ätna entstand: dort, wo er geboren wurde!", "pagaia", "pagaia"),
  tramonto: s("guarda", 1, "Il nostro momento preferito.", "Our favourite moment.", "Unser Lieblingsmoment."),
  sera: s("festa", 0.5, "L'Etna si fa sentire!", "Etna says hello!", "Der Ätna meldet sich!"),
  carosello: s("guarda", 1, "Scegliete un posto.", "Pick a place.", "Sucht euch einen Ort aus."),
  scheda: s("ferma", 0, "Ci portiamo noi da mangiare.", "We bring the food.", "Das Essen bringen wir mit.", null, "cesto"),
  cestino: s("ferma", 1, "Aprite il cestino.", "Open the basket.", "Öffnet den Korb.", null, "cesto"),
  cestinoAperto: s("festa", 1, "Tutto fatto da noi!", "All home-made!", "Alles selbst gemacht!"),
  gruppi: s("saluta", 0, "Venite con il gruppo?", "Joining a group?", "Kommt ihr mit der Gruppe?"),
  foto: s("festa", 1, "Ecco la banda!", "Here's the gang!", "Das ist unsere Truppe!"),
  regole: s("ferma", 1, "Se piove, si sposta.", "Rain? We move it.", "Regen? Wir verschieben."),
  stelle: s("festa", 1, "Cinque stelle!", "Five stars!", "Fünf Sterne!"),
  uscite: s("saluta", 1, "Venite con il gruppo?", "Joining a group?", "Kommt ihr mit der Gruppe?"),
  come: s("saluta", 0.5, "Basta un messaggio.", "Just one message.", "Eine Nachricht genügt."),
  // Sopra i tour privati Anna e Andre ci sono già in grande: i piccoli non si vedono (vedi fuori)
  prima: s("ferma", 0.5, "", "", ""),
  contatti: s("saluta", 0.3, "A presto!", "See you soon!", "Bis bald!"),
  modulo: s("guarda", 0, "Due dati e ci siamo.", "A few details and done.", "Ein paar Angaben, fertig."),
  inviato: s("festa", 0.5, "Evviva! Vi rispondiamo presto.", "Yay! We'll reply soon.", "Juhu! Wir melden uns bald."),
}

const TAPPE: Record<string, string> = { "alba-etna": "alba", "avventura-acqua": "mare", "tramonto-etna": "tramonto", "tailor-made": "sera" }

/** Sul telefono la scena è quella del loro posto (palchi.ts), quando si vede; null = resta quella di prima. */
function scenaTelefono(posto: { nome: string; visto: boolean }): string | null {
  if (document.querySelector(".bk, .sh")) return scenaOra()
  if (!posto.visto) return null
  if (posto.nome === "mappa" && document.querySelector('.pv-riquadro[data-vista="etna"]')) return tappaOra()
  return posto.nome === "cestino" && document.querySelector(".tv[data-aperto]") ? "cestinoAperto" : posto.nome
}
const tappaOra = () => TAPPE[document.querySelector(".gi-scheda[data-on]")?.getAttribute("data-id") ?? ""] ?? "alba"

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
    if (document.querySelector('.pv-riquadro[data-vista="etna"]')) return tappaOra()
    return "mappa"
  }
  if (qui(".pv-carosello")) return "carosello"
  // Prima della mappa non ci sono ancora: li si trova lì
  if (qui("#privati")) return document.querySelector(".pv-riquadro")!.getBoundingClientRect().top > meta ? "prima" : "mappa"
  if (qui("#coppie")) return document.querySelector(".tv[data-aperto]") ? "cestinoAperto" : "cestino"
  if (qui("#gruppi")) return "gruppi"
  if (qui(".how")) return "come"
  if (qui(".about")) return "stelle"
  if (qui(".foot")) return "contatti"
  return "prima"
}

/** Le finestre e la giornata sull'Etna hanno una riga sola, obbligata. */
const FISSE: Record<string, [string, "top" | "bottom"]> = {
  alba: [".gi-pannello", "top"], mare: [".gi-pannello", "top"], tramonto: [".gi-pannello", "top"], sera: [".gi-pannello", "top"],
  scheda: [".sh-cap", "top"], inviato: [".bk", "top"],
}
/** Il laser indica solo l'Etna sulla mappa. L'altra volta è la gag: Andre punta "Prenota" e Anna lo sgrida. */
const LASER_ETNA = '.si-punto[data-id="etna"], .si-entra'
const LASER_PRENOTA = ".outings .o-side a"

type Gag = "punta" | "sgrida" | "scappa"
/** dura in ms; 0 = finisce quando Andre è tornato. */
const GAG: Record<Gag, { dura: number; chi: "andre" | "anna"; testo: T | null }> = {
  punta: { dura: 2600, chi: "andre", testo: { it: "Psst… si prenota qui!", en: "Psst… book here!", de: "Psst… hier buchen!" } },
  sgrida: { dura: 3400, chi: "anna", testo: { it: "Andre! Il laser è per l'Etna, non per vendere!", en: "Andre! The laser is for Etna, not for selling!", de: "Andre! Der Laser ist für den Ätna, nicht zum Verkaufen!" } },
  scappa: { dura: 0, chi: "andre", testo: null },
}
const POI: Record<Gag, Gag | null> = { punta: "sgrida", sgrida: "scappa", scappa: null }
/** Prima di rifarla passa almeno questo tempo. */
const RIPOSO = 40000
/** Sul telefono si scorre in fretta: la gag ha un ritmo più svelto. */
const durata = (g: Gag) => GAG[g].dura * (telefono() ? 0.65 : 1)
/** La fuga di Andre: quanto è veloce, quanto resta nascosto e a che passo torna (px e ms). */
const FUGA = { corsa: 330, nascosto: 1300, ritorno: 105 }
const telefono = () => innerWidth < 900

/** Il bersaglio del laser, se si vede. */
function bersaglio(q: string) {
  const b = document.querySelector(q)?.getBoundingClientRect()
  return b && b.width && (telefono() ? b.top > 88 : b.bottom > 90) && b.top < innerHeight - 20 && b.right > 20 && b.left < innerWidth - 20 ? b : null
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
/** Sul telefono si scorre in fretta: salto (ms) e pochi passi, poi sono al loro posto. */
const SALTO_TELEFONO = 620
const arriva = (r: Riga) => r.x + (r.da - r.x) * 0.25
/** Sul computer, per quanto Anna indica l'Etna (ms). */
const INDICA = 5000
/** La prima volta, arrivati alla mappa, salutano; dopo poco Anna indica l'Etna (ms). */
const SALUTO = 2200

/** Dove passa (o ripasserà fra poco) il laser, così il fumetto non ci si mette sopra. Nella gag balla: contano i due estremi. */
function percorsoLaser(due: NodeListOf<SVGSVGElement>, q: string): Linea[] {
  const b = q && due.length > 1 ? bersaglio(q) : null
  if (!b) return []
  const gag = q === LASER_PRENOTA, destra = b.left + b.width / 2 >= due[0].getBoundingClientRect().right
  const a = due[destra && !gag ? 1 : 0].getBoundingClientRect(), s = a.width / 70
  return (gag ? [0.2, 0.8] : [0.25, 0.75]).map((k) => [a.left + (destra ? 48 : 22) * s, a.top + 50 * s, b.left + b.width * k, b.top + b.height / 2])
}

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
  const [scena, setScena] = useState("prima")
  const [detto, setDetto] = useState(true)
  const [moto, setMoto] = useState("")
  const [salto, setSalto] = useState(false)
  const [largo, setLargo] = useState(innerWidth)
  const [lang, setLang] = useState<Lang>("it")
  const [cuore, setCuore] = useState(false)
  /** Anna ha già indicato l'Etna almeno una volta. */
  const [indicata, setIndicata] = useState(false)
  const indicataOra = useRef(false)
  const box = useRef<HTMLDivElement>(null)
  const raggio = useRef<SVGSVGElement>(null)
  // Dove devono andare e cosa indicare: lo legge il ciclo che li muove, senza ridisegnare il componente.
  const vai = useRef({ scena: "prima", x: 12, fuori: false, laser: "", gag: null as Gag | null, parla: false })
  const tornato = useRef(() => {})
  const avvia = useRef(() => {})
  /** Il loro posto sul telefono. */
  const palco = useRef({ nome: "", visto: false })
  /** Quando si sono fermati al posto di adesso. */
  const arrivo = useRef(0)
  const guarda = useRef(() => {})
  const sveglia = useRef(() => {})
  const [bolla, setBolla] = useState<Bolla | "zitti" | null>("sx")
  const [gag, setGag] = useState<Gag | null>(null)
  const ultimaGag = useRef(-RIPOSO)
  const prontiOra = useRef((): boolean => false)

  useEffect(() => {
    guarda.current = () => {
      let ora = telefono() ? scenaTelefono(palco.current) : scenaOra()
      // Chi scende un poco verso il carosello vede ancora l'Etna: Anna finisce di indicarla.
      if (!telefono() && ora === "carosello" && vai.current.laser === LASER_ETNA && bersaglio(LASER_ETNA) && performance.now() - arrivo.current < INDICA) ora = "mappa"
      if (ora) {
        setScena(ora)
        // Prima di festeggiare Pantalica, davanti alla mappa Anna indica l'Etna
        setCuore(preferito(ora) && (ora !== "mappa" || indicataOra.current))
      }
      setLang((document.documentElement.lang || "it") as Lang)
      setLargo(innerWidth)
    }
    const id = setInterval(() => {
      if (document.hidden) return
      sveglia.current()
      guarda.current()
    }, 350)
    return () => clearInterval(id)
  }, [])

  // Il movimento: incollati alla riga mentre la pagina scorre, un saltello goffo quando cambiano riga, passi veri di lato.
  // Il ciclo gira solo quando serve: se non si muove niente si spegne, e lo riaccendono lo scorrimento o il controllo qui sopra.
  useEffect(() => {
    let raf = 0
    let riga: Riga | null = null
    let x = -130, y = innerHeight - 4
    /** su = quanto sopra (o sotto) il posto nuovo comincia il salto: lo usa il telefono, dove la pagina intanto scorre. */
    let salto: { t0: number; y: number; giu: boolean; x: number; su?: number } | null = null
    /** Sul telefono: quando si sono fermati, e se la passeggiata li ha portati dall'altra parte. */
    let fermiDa = 0, arrivati = 0, lontani = false
    let prima = 0, finoA = 0
    let stato = ""
    let puntoDa = 0, giaIndicata = false
    let posto = "", mosso: HTMLElement | null = null
    let cercato = 0, nascosti = false, via = true
    let fase = 0, corsa = 0, vel = 0, braccia = false
    let scrollPrima = scrollY
    /** La fuga: spostamento di Andre dal suo posto, e a che punto è. */
    let fuga: { dx: number; verso: number; via: number; fase: number; passo: number } | null = null
    let parlato = 0
    /** Sul computer: dove si è spostato il fumetto per non coprire il laser. Finché il laser è acceso resta lì, non saltella. */
    let spostata: Bolla | "zitti" | null = null
    /** Sul pannello dell'Etna, sul telefono: la x che non copre i nomi delle tappe. */
    let largoX: { scena: string; x: number; t: number } | null = null
    const calmi = matchMedia("(prefers-reduced-motion: reduce)").matches
    const libera = (voglio: number, y: number, t: number) => {
      const el = box.current!, scena = vai.current.scena
      if (!telefono() || !["alba", "mare", "tramonto", "sera"].includes(scena)) return voglio
      const w = el.offsetWidth, h = el.offsetHeight
      if (largoX?.scena !== scena || (t - largoX.t > 500 && !ancoraLibero(w, h, largoX.x, y))) largoX = { scena, x: trovaX(w, h, y, voglio), t }
      else if (t - largoX.t > 500) largoX.t = t
      return largoX.x
    }
    const passo = (t: number) => {
      raf = 0
      const el = box.current
      if (!el) return
      if (DEBOLE && t - prima < 30) return void (raf = requestAnimationFrame(passo))
      const dt = prima && t - prima < 1000 ? Math.min(120, t - prima) : 16
      prima = t
      const v = vai.current
      const tel = telefono()
      const scorsi = scrollY - scrollPrima
      scrollPrima = scrollY
      // Dove poggiano i piedi, sul telefono: serve anche fuori dallo schermo, così sono già al loro posto quando ci si arriva.
      let piedi: number | null = null
      if (tel) {
        const finestra = obbligata(v.scena === "scheda" || v.scena === "inviato" ? v.scena : "")
        const p = finestra ? null : palcoOra(palco.current.nome, !!v.gag || !!salto, el.offsetWidth, el.offsetHeight)
        if (finestra) {
          riga = finestra
          salto = null
          piedi = finestra.el.getBoundingClientRect()[finestra.lato]
        } else if (p) {
          riga = p.riga
          piedi = p.y
          if (p.nome !== palco.current.nome) {
            corsa = 0
            lontani = false
            // Al palco della gag sono già pronti: si passa in fretta e un arrivo a passi la farebbe perdere.
            if (calmi || p.nome === "gruppi") x = p.riga.x
            // Sulla mappa la prima volta sono già al loro posto
            else if (!palco.current.nome) x = p.nome === "mappa" ? p.riga.x : innerWidth - 24
            else {
              // Scendono (o salgono) con la pagina: dal posto di prima se si vede ancora, se no dal bordo dello schermo.
              const h = el.offsetHeight, alto = sottoBarra(), ultimo = y - scorsi
              const visti = ultimo > alto + h * 0.4 && ultimo - h < innerHeight
              // Se il posto di prima non si vede più basta un saltello lì vicino: dal bordo la caduta sarebbe lunga
              const da = visti ? ultimo : p.y - Math.sign(p.y - ultimo) * 120
              if (!visti) x = arriva(p.riga)
              salto = { t0: t, y: da, giu: p.y > da, x: arriva(p.riga), su: da - p.y }
            }
            setBolla(null)
            parlato = 0
          }
          // Ogni tanto fanno una passeggiata lungo la loro riga; davanti alla mappa invece usano il laser.
          if (!p.visto || salto || stato || v.gag || v.parla || calmi) fermiDa = t
          else if (p.nome !== "mappa" && t - fermiDa > 5000) {
            lontani = !lontani
            fermiDa = t
          }
          if (lontani && !v.gag) riga = { ...p.riga, x: p.riga.da }
          if (v.gag && (!p.visto || p.nome !== "gruppi")) interrompi.current()
          const cambiato = p.nome !== palco.current.nome
          palco.current = { nome: p.nome, visto: p.visto }
          // La scena nuova parte con il salto, senza aspettare il controllo a intervalli
          if (cambiato) guarda.current()
          if (p.nome === "gruppi" && !v.gag && !salto) avvia.current()
        }
        nascosti = piedi === null
      } else if (!salto) {
        let nuova = riga
        const fissa = obbligata(v.scena), qui = altezza(riga)
        const w = el.offsetWidth, h = el.offsetHeight
        if (v.gag && qui === null) interrompi.current()
        if (v.fuori) nuova = null
        // Durante la gag non si cambia posto.
        else if (riga && qui !== null && v.gag) nuova = riga
        else if (FISSE[v.scena]) {
          nuova = fissa && altezza(fissa) !== null ? fissa : null
          nascosti = false
        } else if (t - cercato > 340 || !riga || qui === null || riga.x < 0) {
          // Restano sulla loro riga finché si vede bene ed è libera; poi scendono (o salgono) su un'altra.
          const comoda = riga && riga.x >= 0 && qui !== null && qui > innerHeight * 0.36 && ancoraLibero(w, h, riga.x, qui)
          if (!comoda && t - cercato > 120) nuova = trovaPosto(w, h, x, v.x, v.scena === "mappa" && !giaIndicata ? ".pv-riquadro" : "")
          if (t - cercato > 120) {
            cercato = t
            nascosti = !nuova
          }
        }
        const ny = altezza(nuova) ?? innerHeight - 4
        if (nuova && !uguali(nuova, riga) && !calmi) {
          // Davanti alla mappa atterrano già al loro posto: prima arrivano, prima Anna indica l'Etna.
          const qui = nuova.x < 0 ? v.x : v.scena === "mappa" ? nuova.x : nuova.da
          // Se erano nascosti piovono dall'alto, dritti al loro posto: così non attraversano i testi.
          if (via) {
            x = qui
            // Sulla mappa la prima volta compaiono già in piedi
            y = v.scena === "mappa" && !giaIndicata ? ny : ny - 90
          }
          if (Math.abs(ny - y) > 14) salto = { t0: t, y, giu: ny > y, x: qui }
        }
        riga = nuova
      }
      // Senza un posto libero spariscono, e tornano appena ce n'è uno.
      via = v.fuori || nascosti
      const meta = via ? y : piedi ?? altezza(riga) ?? innerHeight - 4
      const etna = tel && !!riga?.el.matches(".gi-pannello")
      const metaX = via ? x : riga && riga.x >= 0 && !etna ? riga.x : libera(v.x, meta, t)
      const due = el.querySelectorAll<SVGSVGElement>(".pg")
      let nuovo = ""
      if (Math.abs(meta - y) > 0.5) finoA = t + 300
      y = meta
      if (salto) {
        const k = (t - salto.t0) / (tel ? SALTO_TELEFONO : SALTO), alza = salto.su ?? salto.y - meta
        // Uno parte dopo l'altro: il volo con le braccia in aria, l'atterraggio schiacciato e il barcollo.
        due.forEach((pg, i) => {
          if (stato === "cammina") fermo(pg)
          const q = Math.max(0, Math.min(1, (k - i * 0.22) / 0.8))
          const volo = Math.min(1, q / 0.75)
          const dy = (1 - volo * volo) * alza - Math.sin(volo * Math.PI) * (salto!.giu ? 38 : 70)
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
        if (v.gag === "scappa" && due.length > 1) {
          if (calmi) tornato.current()
          else {
            const u = due[0].clientWidth / 70 || 1
            // Scappa dalla parte dove c'è più strada, finché esce dallo schermo; poi torna piano piano.
            fuga ??= { dx: 0, verso: x > innerWidth * 0.3 ? -1 : 1, via: 0, fase: 0, passo: 0 }
            const qui = x + fuga.dx, sparito = qui < -90 || qui > innerWidth + 30
            if (!fuga.via && !sparito) {
              const strada = (Math.max(FUGA.corsa * u * 1.5, innerWidth / 2) * dt) / 1000
              fuga.dx += fuga.verso * strada
              fuga.fase = (fuga.fase + strada / u / 130) % 1
              corri(due[0], fuga.fase, fuga.verso)
              el.dataset.verso = fuga.verso > 0 ? "dx" : "sx"
              nuovo = "scappa"
            } else {
              fuga.via ||= t
              nuovo = "scappa"
              if (t - fuga.via > FUGA.nascosto * (tel ? 0.5 : 1)) {
                fuga.passo ||= Math.max(FUGA.ritorno * u, Math.abs(fuga.dx) / 2.4)
                const strada = Math.min(Math.abs(fuga.dx), (fuga.passo * dt) / 1000), a = apertura(fuga.passo / u)
                fuga.dx += -Math.sign(fuga.dx) * strada
                fuga.fase = (fuga.fase + strada / u / falcata(a)) % 1
                faiPasso(due[0], fuga.fase, -fuga.verso, a)
                el.dataset.verso = fuga.verso > 0 ? "sx" : "dx"
                nuovo = "torna"
              }
            }
            due[0].style.transform = `translateX(${fuga.dx.toFixed(1)}px)`
            if (nuovo === "torna" && Math.abs(fuga.dx) < 0.5) {
              fuga = null
              nuovo = ""
              due[0].style.transform = ""
              fermo(due[0])
              tornato.current()
            }
          }
        } else if (fuga) {
          // Interrotta: la pagina è scorsa via
          fuga = null
          due[0].style.transform = ""
          fermo(due[0])
        } else
        if (resta > 1 && !calmi && due.length > 1) {
          const u = due[0].clientWidth / 70 || 1, verso = Math.sign(dx)
          // Se la strada è lunga allungano il passo; partono e si fermano dolcemente.
          if (!corsa) {
            // Nella giornata sull'Etna ogni tappa dura pochi secondi: ci arrivano di corsa.
            const svelti = v.parla && (tel || !!FISSE[v.scena])
            corsa = svelti ? Math.max(150, Math.min(240, resta / u / 1.1)) : Math.max(82, Math.min(190, resta / u / 3.4))
            vel = svelti ? 90 : 20
          }
          vel = Math.min(corsa, vel + dt * 0.28, (v.parla && tel ? 60 : 16) + (resta / u) * (v.parla && tel ? 5 : 3.2))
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
      // Sul telefono sono appoggiati alla pagina e scorrono con lei, senza rincorrerla.
      const qui = tel ? `translate(${x.toFixed(1)}px, ${(y + scrollY - el.offsetHeight).toFixed(1)}px)` : `translate(${x.toFixed(1)}px, ${(y - innerHeight + 4).toFixed(1)}px)`
      if (qui !== posto || el !== mosso) {
        el.style.transform = posto = qui
        mosso = el
      }
      if (!tel) {
        if (!v.laser || !v.parla || nuovo) spostata = null
        const solita = riga?.bolla ?? (riga && riga.x >= 0 ? null : metaX > innerWidth / 2 ? "dx" : "sx")
        const f = v.laser && el.querySelector<HTMLElement>(".guide-dice"), linee = f ? percorsoLaser(due, v.laser) : []
        const w = el.offsetWidth, h = el.offsetHeight
        // Se il posto solito sta sul laser se ne cerca un altro; se non c'è, stanno zitti: l'invito è già scritto sulla mappa.
        const ora = spostata ?? solita ?? "sx"
        if (f && ora !== "zitti" && copreLaser(linee, ...angoloBolla(ora, w, h, metaX, y, f.offsetWidth, f.offsetHeight), f.offsetWidth, f.offsetHeight, spostata ? -6 : 5))
          setBolla(spostata = trovaBolla(w, h, metaX, y, f.offsetWidth, f.offsetHeight, linee) ?? "zitti")
        else if (!spostata) setBolla(solita)
      }
      else if (nuovo !== "salta" && v.parla && t - parlato > 300) {
        // Il fumetto si misura e si mette dove non copre niente; se non c'è posto, stanno zitti.
        parlato = t
        const f = el.querySelector<HTMLElement>(".guide-dice")
        if (f) setBolla(trovaBolla(el.offsetWidth, el.offsetHeight, metaX, y, f.offsetWidth, f.offsetHeight, percorsoLaser(due, v.laser)))
      }
      el.toggleAttribute("data-via", via)
      if (via && v.gag) interrompi.current()
      const laser = raggio.current
      let acceso = false
      if (laser && due.length > 1) {
        // Sul telefono il laser torna a intervalli finché si guarda la mappa, non solo appena arrivati.
        // Sul computer una volta sola, contata da quando arrivano e non da quando si vede la mappa.
        const da = t - arrivati - (giaIndicata ? 0 : SALUTO)
        const mostra = v.laser !== LASER_ETNA || (da >= 0 && (tel ? palco.current.nome === "mappa" && da % 9000 < 6500 : da < INDICA))
        const punta = mostra ? v.laser : ""
        const q = nuovo || via ? "" : punta
        if (q && !puntoDa) puntoDa = t + (tel ? 60 : 250)
        acceso = !!q && t >= puntoDa && mira(due, laser, q, calmi ? 1 : (t - puntoDa) / 350, q === LASER_PRENOTA)
        if (!q) puntoDa = 0
        if (acceso && q === LASER_ETNA && !giaIndicata) {
          // Da qui il cartello dell'Etna diventa l'invito (Mappa.tsx)
          giaIndicata = true
          arrivati = t
          // La frase nuova cerca il suo posto prima di farsi vedere
          if (tel) setBolla(null)
          parlato = 0
          indicataOra.current = true
          setIndicata(true)
          window.dispatchEvent(new Event("indica-etna"))
        }
        // Sul telefono anche il raggio è appoggiato alla pagina: resta attaccato mentre si scorre
        if (acceso) laser.style.transform = tel ? `translateY(${scrollY}px)` : ""
        laser.style.display = acceso ? "" : "none"
        if (acceso) braccia = true
        else if (braccia && !nuovo) {
          braccia = false
          el.querySelectorAll<SVGGElement>(".pg-br").forEach((b) => (b.style.transform = ""))
        }
      }
      // Sul telefono sono già al loro posto prima che si vedano: il saluto parte quando li si vede
      if (nuovo || via || (tel && !!riga && palco.current.nome === "mappa" && !obbligata(v.scena) && y - el.offsetHeight * 0.4 > innerHeight)) arrivo.current = arrivati = t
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

  // Se la pagina scorre via a metà, la gag si interrompe.
  const interrompi = useRef(() => {})
  interrompi.current = () => {
    // Non l'hanno vista tutta: la prossima volta riparte subito
    if (gag) ultimaGag.current = -RIPOSO
    setGag(null)
  }
  avvia.current = () => {
    if (gag || performance.now() - ultimaGag.current < RIPOSO || !prontiOra.current()) return
    ultimaGag.current = performance.now()
    setScena("gruppi")
    setGag("punta")
  }

  // La gag parte quando sono fermi accanto alle uscite di gruppo e il pulsante "Prenota" si vede.
  useEffect(() => {
    if (scena !== "gruppi") return setGag(null)
    const id = setInterval(() => {
      if (document.hidden || box.current?.dataset.moto || box.current?.hasAttribute("data-via") || performance.now() - ultimaGag.current < RIPOSO || !prontiOra.current()) return
      ultimaGag.current = performance.now()
      setGag("punta")
    }, 500)
    return () => clearInterval(id)
  }, [scena])
  useEffect(() => {
    if (!gag || !GAG[gag].dura) return
    const fine = setTimeout(() => setGag(POI[gag]), durata(gag))
    return () => clearTimeout(fine)
  }, [gag])

  // Finché ci sono, la pagina tiene libero il loro palco.
  useEffect(() => {
    document.documentElement.setAttribute("data-guide", "")
    return () => document.documentElement.removeAttribute("data-guide")
  }, [])

  const sc = SCENE[scena]
  const due = largo >= 900 ? 120 : 72
  // A destra resta libero il tondo di WhatsApp.
  // Sul telefono, nella scheda stanno a destra: a sinistra c'è il nome del tour scritto sulla foto.
  const dove = scena === "scheda" && largo < 900 ? 1 : scena === "mare" && largo < 900 ? 0 : sc.dove
  // Nella scheda coprirebbero la foto: si affacciano solo per festeggiare Pantalica.
  const fuori = (largo < 900 && scena === "scheda" && !cuore) || scena === "prima"
  const meta = fuori ? -130 : 12 + dove * Math.max(0, Math.min(largo, 1100) - due - 96)
  const cammina = moto !== ""
  /** Alla mappa, finché Anna non ha indicato l'Etna la prima volta. */
  const saluto = scena === "mappa" && !indicata && !cuore
  tornato.current = () => setGag((g) => (g === "scappa" ? POI.scappa : g))
  // Sul telefono la gag si fa solo sul suo palco: altrove non c'è posto per correre.
  const pronti = () => !!bersaglio(LASER_PRENOTA) && (!telefono() || (palco.current.nome === "gruppi" && document.querySelector("#gruppi")!.getBoundingClientRect().bottom < innerHeight + 4))
  prontiOra.current = pronti
  const tocca = () => {
    if (gag) return
    // Toccati accanto alle uscite di gruppo, rifanno la gag.
    if (scena === "gruppi" && !cammina && pronti()) {
      ultimaGag.current = performance.now()
      return setGag("punta")
    }
    setSalto(true)
    setDetto(true)
  }

  // Il fumetto compare a ogni scena nuova e dopo poco se ne va, per non coprire la pagina.
  useEffect(() => {
    setDetto(true)
    const fine = setTimeout(() => setDetto(false), telefono() || scena === "mappa" || scena === "mare" ? 6500 : 3800)
    return () => clearTimeout(fine)
  }, [scena, cuore, indicata])

  useEffect(() => {
    if (!salto) return
    const fine = setTimeout(() => setSalto(false), 1800)
    return () => clearTimeout(fine)
  }, [salto])

  // Nel modulo il fumetto e la figura coprirebbero i campi: restano nascosti finché non si invia.
  if (scena === "modulo" && largo < 900) return null
  // In movimento hanno le mani libere.
  const mani = (c: Cosa | undefined) => (cuore || cammina || saluto ? null : c)
  const sopra = scena === "scheda" || scena === "inviato" ? 210 : undefined
  const testo = gag ? GAG[gag].testo : cuore ? POSTO_PREFERITO : !detto ? null : saluto ? CIAO : scena === "mappa" && largo < 900 ? ETNA_CORTO : sc.testo
  // Parlano già mentre camminano; durante il salto e la fuga no
  const parla = !!testo && (moto === "" || moto === "cammina") && !fuori
  vai.current = { scena, x: meta, fuori, laser: gag === "punta" ? LASER_PRENOTA : scena === "mappa" && !cuore ? LASER_ETNA : "", gag, parla }

  return (
    <>
    <svg ref={raggio} className="guide-raggio" style={{ zIndex: sopra }} aria-hidden="true">
      <path stroke="#1d1f22" strokeLinecap="round" />
      <line className="guide-alone" />
      <line className="guide-filo" />
      <circle className="guide-alone" r="8" />
      <circle className="guide-punto" r="3.500" />
    </svg>
    <div className="guide-campo">
    <div className="guide" ref={box} data-via="" data-detto={detto || gag ? "" : undefined} style={{ zIndex: sopra }} data-scena={scena} data-posa={moto === "salta" || salto || (cuore && !moto) ? "festa" : cammina || gag || (sc.posa === "indica" && !detto) ? "ferma" : saluto ? "saluta" : sc.posa} data-gag={gag && (!moto || gag === "scappa") ? gag : undefined}>
      {parla && <p key={gag ?? (saluto ? "ciao" : scena)} className="guide-dice" data-dove={bolla ?? (largo >= 900 && (gag || scena === "mappa") ? "sx" : "zitti")} role="status">{testo[lang]}</p>}
      {cuore && !fuori && (
        <span className="guide-cuori" aria-hidden="true">
          <i>♥</i>
          <i>♥</i>
          <i>♥</i>
        </span>
      )}
      <button type="button" className="guide-due" aria-label="Anna e Andre" onClick={tocca}>
        <Andre cosa={mani(sc.andre)} />
        <Anna cosa={mani(sc.anna)} />
      </button>
    </div>
    </div>
    </>
  )
}
