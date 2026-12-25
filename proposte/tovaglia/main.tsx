// Proposta "La tovaglia": i tour e gli extra sono oggetti su una tovaglia da picnic.
// Si mettono nel cesto, trascinandoli o toccandoli, e la prenotazione è già compilata.
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource/caprasimo"
import "@fontsource-variable/nunito-sans"
import { EXTRAS } from "../../src/data"
import { Contatti, COUPLE_TOURS, euro, FOTO, Gruppi, Lingue, Prezzo, Privati, Regole, Stelle, tour, tr, ui, useSito } from "../comune/comune"
import noi from "../foto/noi-volti.webp"
import anna from "../foto/taglio-anna.webp"
import andre from "../foto/taglio-andre.webp"
import fornellino from "../foto/fornellino.webp"
import gruppo from "../foto/gruppo.webp"
import foglie from "../foto/ombra-foglie.webp"
import logo from "../../public/logo/anna-e-andre-bianco.svg"
import { CestoDavanti, CestoDietro, Formica, Oggetto } from "./oggetti"
import "./stile.css"
import { testi } from "../testi"

const T = {
  h1: { it: "Apparecchiamo la Sicilia per voi due", en: "We lay the table, Sicily does the rest", de: "Sizilien deckt euch zweien den Tisch" },
  sotto: { it: "Mettete nel cesto quello che vi va: il tour lo portiamo noi.", en: "Put whatever you fancy in the basket: we'll bring the tour.", de: "Legt in den Korb, worauf ihr Lust habt: Die Tour bringen wir mit." },
  vuoto: { it: "Toccate un oggetto o trascinatelo qui", en: "Tap an object or drag it here", de: "Tippt etwas an oder zieht es hierher" },
  manca: { it: "Bello. Adesso ci vuole un tour", en: "Nice. Now it needs a tour", de: "Schön. Jetzt fehlt noch eine Tour" },
  libero: { it: "Qui decidete tutto voi", en: "Here you decide everything", de: "Hier bestimmt ihr alles" },
  come: { it: "Come si svolge", en: "How it goes", de: "So läuft es ab" },
  menu: { it: "Il menù", en: "The menu", de: "Die Speisekarte" },
  menuSotto: { it: "Cinque giornate per due, di 3-4 ore. Cuciniamo noi, e se siete vegetariani, vegani o senza glutine non cambia il prezzo.", en: "Five days out for two, 3-4 hours each. We do the cooking, and vegetarian, vegan or gluten-free costs nothing extra.", de: "Fünf Ausflüge für zwei, je 3-4 Stunden. Wir kochen, und vegetarisch, vegan oder glutenfrei kostet nichts extra." },
  tavola: { it: "A tavola con voi", en: "At the table with you", de: "Mit euch am Tisch" },
  tavolata: { it: "La tavolata", en: "The big table", de: "Die große Tafel" },
  ciao: { it: "Allora, vi teniamo un posto?", en: "So, shall we save you a seat?", de: "Also, sollen wir euch einen Platz freihalten?" },
}
const NOMI: Record<string, { it: string; en: string; de: string }> = {
  "alba-etna": { it: "Alba", en: "Sunrise", de: "Morgenrot" },
  "tramonto-etna": { it: "Tramonto", en: "Sunset", de: "Abendrot" },
  "picnic-boschi": { it: "Picnic", en: "Picnic", de: "Picknick" },
  "avventura-acqua": { it: "In acqua", en: "On water", de: "Am Wasser" },
  "tailor-made": { it: "Su misura", en: "Your idea", de: "Eure Idee" },
  kodak: { it: "Foto", en: "Photos", de: "Fotos" },
  vini: { it: "Vini", en: "Wines", de: "Weine" },
  "kit-proposta": { it: "Brindisi", en: "A toast", de: "Anstoßen" },
}

/** Posto sulla tovaglia: x, y e larghezza in % del campo, prima su telefono e poi su computer. */
const POSTI: Record<string, { tel: number[]; pc: number[]; rot: number }> = {
  "alba-etna": { tel: [17, 17, 35], pc: [9, 27, 15], rot: -9 },
  "tramonto-etna": { tel: [50, 12, 33], pc: [27, 20, 14.5], rot: 6 },
  "picnic-boschi": { tel: [82, 19, 36], pc: [73, 20, 15.5], rot: 7 },
  "avventura-acqua": { tel: [17, 56, 35], pc: [91, 28, 16], rot: -14 },
  "tailor-made": { tel: [50, 49, 30], pc: [50, 17, 13], rot: 5 },
  "kit-proposta": { tel: [82, 54, 30], pc: [83, 70, 12.5], rot: -5 },
  kodak: { tel: [14, 86, 23], pc: [12, 74, 12], rot: 10 },
  vini: { tel: [87, 84, 25], pc: [94.5, 73, 11.5], rot: 13 },
}
const TOUR = COUPLE_TOURS.map((t) => t.id)

function Tavola({ s }: { s: ReturnType<typeof useSito> }) {
  const { l, prenota, apri } = s
  const [scelto, setScelto] = useState<string | null>(null)
  const [extra, setExtra] = useState<string[]>([])
  const [salta, setSalta] = useState(0)
  const [preso, setPreso] = useState<string | null>(null)
  const campo = useRef<HTMLDivElement>(null)
  const cesto = useRef<HTMLDivElement>(null)

  const dentro = (id: string) => scelto === id || extra.includes(id)
  const metti = (id: string) => {
    setSalta((n) => n + 1)
    if (TOUR.includes(id)) {
      setScelto(id)
      // Nel "su misura" gli extra si raccontano a parole: il modulo non li elenca.
      if (tour(id).custom) setExtra([])
    } else {
      if (scelto && tour(scelto).custom) setScelto(null)
      setExtra((x) => (x.includes(id) ? x : [...x, id]))
    }
  }
  const togli = (id: string) => (id === scelto ? setScelto(null) : setExtra((x) => x.filter((y) => y !== id)))

  // Trascinamento: col mouse subito; col dito dopo una breve pressione, così scorrere la pagina resta facile.
  useEffect(() => {
    const c = campo.current!
    let el: HTMLElement | null = null
    let id = "", x0 = 0, y0 = 0, attivo = false, mosso = false, timer = 0, dito = false
    const prendi = () => {
      if (!el) return
      attivo = true
      setPreso(id)
      if (dito) navigator.vibrate?.(12)
    }
    const giu = (e: PointerEvent) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>(".ogg")
      if (!b || e.button) return
      el = b
      id = b.dataset.id!
      x0 = e.clientX
      y0 = e.clientY
      attivo = mosso = false
      dito = e.pointerType !== "mouse"
      if (dito) timer = window.setTimeout(prendi, 170)
    }
    const muovi = (e: PointerEvent) => {
      if (!el) return
      const dx = e.clientX - x0, dy = e.clientY - y0
      if (Math.hypot(dx, dy) > 6) {
        mosso = true
        if (!attivo) {
          // Un dito che parte di lato vuole trascinare, uno che parte in verticale vuole scorrere.
          if (!dito || Math.abs(dx) > Math.abs(dy) * 1.3) clearTimeout(timer), prendi()
          else return lascia(false)
        }
      }
      if (attivo) {
        el.style.setProperty("--dx", dx + "px")
        el.style.setProperty("--dy", dy + "px")
        const r = cesto.current!.getBoundingClientRect()
        cesto.current!.classList.toggle("sopra", e.clientY > r.top - 30 && e.clientX > r.left - 30 && e.clientX < r.right + 30)
      }
    }
    const lascia = (valido = true, e?: PointerEvent) => {
      clearTimeout(timer)
      if (el) {
        el.style.removeProperty("--dx")
        el.style.removeProperty("--dy")
        if (attivo && mosso && valido && e) {
          const r = cesto.current!.getBoundingClientRect()
          const sopra = e.clientY > r.top - 30 && e.clientX > r.left - 30 && e.clientX < r.right + 30
          fatto.current = true
          setTimeout(() => (fatto.current = false), 60)
          sopra ? agire.current.metti(id) : agire.current.togli(id)
        }
      }
      cesto.current?.classList.remove("sopra")
      el = null
      attivo = false
      setPreso(null)
    }
    const su = (e: PointerEvent) => lascia(true, e)
    const annulla = () => lascia(false)
    const fermaScroll = (e: TouchEvent) => attivo && e.preventDefault()
    const menu = (e: Event) => (e.target as HTMLElement).closest(".ogg") && e.preventDefault()
    c.addEventListener("pointerdown", giu)
    c.addEventListener("contextmenu", menu)
    c.addEventListener("touchmove", fermaScroll, { passive: false })
    addEventListener("pointermove", muovi)
    addEventListener("pointerup", su)
    addEventListener("pointercancel", annulla)
    return () => {
      c.removeEventListener("pointerdown", giu)
      c.removeEventListener("contextmenu", menu)
      c.removeEventListener("touchmove", fermaScroll)
      removeEventListener("pointermove", muovi)
      removeEventListener("pointerup", su)
      removeEventListener("pointercancel", annulla)
    }
  }, [])
  const agire = useRef({ metti, togli })
  agire.current = { metti, togli }
  const fatto = useRef(false)

  const t = scelto ? tour(scelto) : null
  const somma = EXTRAS.filter((e) => extra.includes(e.id)).reduce((n, e) => n + e.price, 0)
  // Dove finisce ogni oggetto dentro il cesto: il tour al centro, gli extra ai lati.
  const nelCesto = (id: string) => {
    if (id === scelto) return { "--cx": 0, "--giro": "4deg" }
    const k = ["kodak", "vini", "kit-proposta"].indexOf(id)
    return { "--cx": [-0.3, 0.3, -0.16][k], "--giro": ["-14deg", "12deg", "-6deg"][k] }
  }

  return (
    <div className="tavola" ref={campo}>
      <img className="foglie" src={foglie} alt="" />
      <div className="formiche" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ "--i": i } as CSSProperties}><Formica /></span>)}</div>
      <div className="campo">
        <div className="cesto-dietro" key={"d" + salta}><CestoDietro /></div>
        {Object.entries(POSTI).map(([id, p]) => {
          const ex = EXTRAS.find((e) => e.id === id)
          return (
            <button
              key={id} type="button" data-id={id} aria-pressed={dentro(id)}
              className={"ogg" + (dentro(id) ? " dentro" : "") + (preso === id ? " preso" : "") + (ex ? " extra" : "")}
              style={{ "--tx": p.tel[0], "--ty": p.tel[1], "--tl": p.tel[2], "--px": p.pc[0], "--py": p.pc[1], "--pl": p.pc[2], "--rot": p.rot + "deg", ...(dentro(id) ? nelCesto(id) : {}) } as CSSProperties}
              onClick={() => !fatto.current && (dentro(id) ? togli(id) : metti(id))}
              aria-label={ex ? tr(ex.name, l) + ", " + euro(ex.price, l) : tr(tour(id).name, l)}
            >
              <Oggetto id={id} />
              <span>{tr(NOMI[id], l)}{ex && <i> +{euro(ex.price, l)}</i>}</span>
            </button>
          )
        })}
        <div className="cesto" ref={cesto}><CestoDavanti key={salta} /></div>
      </div>
      <div className="conto" aria-live="polite">
        {t ? (
          <>
            <p>
              <b>{tr(t.name, l)}</b>
              {t.custom ? tr(T.libero, l) : extra.length > 0 ? "+ " + extra.map((e) => tr(NOMI[e], l).toLowerCase()).join(", ") : <button type="button" className="link" onClick={() => apri(t.id)}>{tr(T.come, l)}</button>}
            </p>
            <button type="button" className="btn rosso" onClick={() => prenota(t.id, extra)}>
              {tr(ui.navBook, l)}{t.price !== null && <> · {euro(t.price + somma, l)}</>}
            </button>
          </>
        ) : <p className="solo">{tr(extra.length ? T.manca : T.vuoto, l)}</p>}
      </div>
    </div>
  )
}

function Pagina() {
  const s = useSito()
  const { l, setL, prenotaPrivato, apri, finestre } = s
  return (
    <>
      <header className="alto">
        <div className="barra">
          <span className="logo"><img src={logo} alt="" />Anna e Andre</span>
          <Lingue l={l} setL={setL} />
        </div>
        <div className="titolo">
          <div>
            <h1>{tr(T.h1, l)}</h1>
            <p>{tr(T.sotto, l)}</p>
          </div>
          <figure className="pola"><img src={noi} alt="Anna e Andre" /></figure>
        </div>
      </header>
      <main>
        <Tavola s={s} />

        <section className="menu" id="coppie">
          <div className="menu-foglio">
            <h2>{tr(T.menu, l)}</h2>
            <p className="menu-sotto">{tr(T.menuSotto, l)}</p>
            <ul>
              {COUPLE_TOURS.map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => apri(t.id)}>
                    <span className="menu-ogg"><Oggetto id={t.id} /></span>
                    <span className="menu-riga"><strong>{tr(t.name, l)}</strong><em><Prezzo t={t} l={l} /></em></span>
                    <span className="menu-testo">{tr(t.text, l)}{t.badge && <b> {tr(t.badge, l)}.</b>}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <figure className="pola p1"><img src={FOTO["picnic-boschi"]} alt="" loading="lazy" /></figure>
          <figure className="pola p2"><img src={fornellino} alt={tr(ui.photoCooked, l)} loading="lazy" /></figure>
        </section>

        <section className="chi" id="chi-siamo">
          <h2>{tr(T.tavola, l)}</h2>
          <div className="posto posto-anna">
            <div className="piatto"><img src={anna} alt="Anna" loading="lazy" /></div>
            <h3>Anna</h3><p>{tr(testi.annaText, l)}</p>
          </div>
          <div className="posto posto-andre">
            <div className="piatto"><img src={andre} alt="Andre" loading="lazy" /></div>
            <h3>Andre</h3><p>{tr(testi.andreText, l)}</p>
          </div>
          <Stelle l={l} />
        </section>

        <Privati l={l} prenota={prenotaPrivato} />
        <div className="tavolata">
          <img src={gruppo} alt={tr(ui.photoGroup, l)} loading="lazy" />
          <Gruppi l={l} titolo={tr(T.tavolata, l)} />
        </div>
        <Regole l={l} />
      </main>
      <Contatti l={l} titolo={tr(T.ciao, l)} />
      {finestre}
    </>
  )
}

createRoot(document.getElementById("root")!).render(<Pagina />)
