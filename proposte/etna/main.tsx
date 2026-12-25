// Proposta "Un giorno sul vulcano": la pagina è una giornata, dall'alba alla notte.
// Scorrendo (o trascinando il sole) si sposta l'ora; ogni ora ha il suo tour.
import { useEffect, useRef, useState } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/jost"
import { sunTime } from "../../src/sun"
import { Contatti, fermo, FOTO, FUOCO, Gruppi, Icon, Lingue, LOCALE, Prezzo, Privati, Regole, Stelle, tour, tr, ui, useSito, waLink } from "../comune/comune"
import noi from "../foto/taglio-etna-coppia.webp"
import anna from "../foto/boschi-coppia.webp"
import logo from "../../public/logo/anna-e-andre-bianco.svg"
import { Scena } from "./scena"
import "./stile.css"
import { testi } from "../testi"

const T = {
  h1: { it: "Un giorno sul vulcano, solo per voi due", en: "One day on the volcano, just for you two", de: "Ein Tag am Vulkan, nur für euch zwei" },
  sotto: { it: "Scorrete e passa una giornata intera. A ogni ora c'è un tour con noi.", en: "Scroll and a whole day goes by. Every hour has a tour with us.", de: "Scrollt, und ein ganzer Tag vergeht. Zu jeder Stunde gibt es eine Tour mit uns." },
  via: { it: "Fate sorgere il sole", en: "Make the sun rise", de: "Lasst die Sonne aufgehen" },
  sole: { it: "Trascinate il sole", en: "Drag the sun", de: "Zieht die Sonne" },
  passi: { it: "Come si svolge", en: "How it goes", de: "So läuft es ab" },
  notte: { it: "Il resto lo inventate voi", en: "The rest is yours to invent", de: "Den Rest erfindet ihr" },
  chi: { it: "Ogni giorno, sempre in due", en: "Every day, always the two of us", de: "Jeden Tag, immer zu zweit" },
  domani: { it: "Domani il sole sorge alle", en: "Tomorrow the sun rises at", de: "Morgen geht die Sonne auf um" },
  domani2: { it: "Voi ci siete? Scriveteci: rispondiamo di persona.", en: "Will you be there? Write to us: we answer in person.", de: "Seid ihr dabei? Schreibt uns: Wir antworten persönlich." },
  nota: { it: "L'Etna di questa pagina è un plastico inventato, non una mappa dei percorsi.", en: "The Etna on this page is an imaginary model, not a map of our routes.", de: "Der Ätna auf dieser Seite ist ein erfundenes Modell, keine Wanderkarte." },
}

/** Capitoli dopo l'apertura: il tour e l'ora solare (0 = alba, 1 = tramonto). */
const CAPITOLI = [
  { id: "alba-etna", t: 0.04 },
  { id: "picnic-boschi", t: 0.42 },
  { id: "avventura-acqua", t: 0.68 },
  { id: "tramonto-etna", t: 0.957 },
  { id: "tailor-made", t: 1.2 },
]
const TEMPI = [-0.035, ...CAPITOLI.map((c) => c.t)]

const iso = (piu = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + piu)
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")
}
const ora = (ms: number) => new Date(ms).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" })
const ALBA = +sunTime(iso(), "sunrise")
const TRAMONTO = +sunTime(iso(), "sunset")
const oraDi = (t: number) => ora(ALBA + (TRAMONTO - ALBA) * t)
const morbido = (v: number) => {
  const x = Math.min(1, Math.max(0, (v - 0.16) / 0.68))
  return x * x * (3 - 2 * x)
}

function Pagina() {
  const { l, setL, prenota, prenotaPrivato, apri, finestre } = useSito()
  const tela = useRef<HTMLCanvasElement>(null)
  const coppia = useRef<HTMLImageElement>(null)
  const cursore = useRef<HTMLInputElement>(null)
  const orologio = useRef<HTMLElement>(null)
  const barra = useRef<HTMLDivElement>(null)
  const [senza3d, setSenza3d] = useState(false)

  useEffect(() => {
    const c = tela.current!
    let scena: Scena
    try {
      scena = new Scena(c)
    } catch {
      return setSenza3d(true)
    }
    const quieto = fermo()
    const tappe = Array.from(document.querySelectorAll<HTMLElement>("[data-cap]"))
    const mostra = () => {
      scena.misura(c.clientWidth, c.clientHeight)
      sporco = true
    }
    let sporco = true, raf = 0, cap = -1, ultimoGiro = 0
    const inizio = performance.now()
    let ultimo = 0, lenti = 0

    // Dove siamo nella pagina: 0 apertura, 1 alba, … 5 notte, 6 il giorno dopo.
    const posizione = () => {
      const m = innerHeight / 2
      let prima = 0
      for (let i = 0; i < tappe.length; i++) {
        const r = tappe[i].getBoundingClientRect()
        const y = r.top + r.height / 2
        if (y > m) {
          if (i === 0) return 0
          return i - 1 + (m - prima) / (y - prima)
        }
        prima = y
      }
      return tappe.length - 1
    }
    const giro = (adesso: number) => {
      raf = requestAnimationFrame(giro)
      if (document.hidden) return
      const nuovo = posizione()
      const fine = tappe[5].getBoundingClientRect()
      const coda = tappe[6].getBoundingClientRect()
      const coperto = fine.bottom < 0 && coda.top > innerHeight
      const mosso = Math.abs(nuovo - cap) > 0.0002 || Math.abs(scena.giro) > 0.01 || scena.giro !== ultimoGiro
      barra.current!.classList.toggle("via", fine.bottom < innerHeight * 0.6)
      if (coperto || (!mosso && quieto && !sporco)) return void (ultimo = 0)
      if (!tocco) scena.giro *= 0.93
      // Fotogrammi lenti per un po' di fila: meno pixel, stessa scena.
      lenti = ultimo && adesso - ultimo > 30 ? lenti + 1 : Math.max(0, lenti - 1)
      ultimo = adesso
      if (lenti > 24 && scena.qualita > 0.5) {
        scena.qualita *= 0.8
        lenti = 0
        scena.misura(c.clientWidth, c.clientHeight)
      }
      ultimoGiro = scena.giro
      cap = nuovo
      sporco = false
      const dopo = cap > 5.5
      const j = Math.min(4, Math.floor(cap))
      const f = morbido(cap - j)
      const t = dopo ? -0.02 : TEMPI[j] + (TEMPI[j + 1] - TEMPI[j]) * f
      scena.disegna(dopo ? 6 : Math.min(5, j + f), t, quieto ? 3 : (adesso - inizio) / 1000)
      if (coppia.current) coppia.current.style.transform = `translate3d(-50%, ${(cap * 90).toFixed(1)}%, 0) scale(${(1 + cap * 0.25).toFixed(3)})`
      if (orologio.current) orologio.current.textContent = oraDi(t)
      if (cursore.current && document.activeElement !== cursore.current) cursore.current.value = String(Math.min(5, cap))
      if (cursore.current) cursore.current.style.setProperty("--q", String(Math.min(5, cap) / 5))
    }

    // Il dito che si muove di lato gira attorno al vulcano; in verticale la pagina scorre come sempre.
    let tocco = false, x0 = 0, g0 = 0
    const giu = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button, a, input, img")) return
      tocco = true
      x0 = e.clientX
      g0 = scena.giro
    }
    const muovi = (e: PointerEvent) => {
      if (tocco) scena.giro = Math.max(-70, Math.min(70, g0 + (e.clientX - x0) * 0.16))
    }
    const su = () => (tocco = false)
    const palco = document.querySelector<HTMLElement>(".giorno")!
    palco.addEventListener("pointerdown", giu)
    addEventListener("pointermove", muovi)
    addEventListener("pointerup", su)
    addEventListener("pointercancel", su)
    const ro = new ResizeObserver(() => {
      mostra()
    })
    ro.observe(c)
    mostra()
    raf = requestAnimationFrame(giro)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      palco.removeEventListener("pointerdown", giu)
      removeEventListener("pointermove", muovi)
      removeEventListener("pointerup", su)
      removeEventListener("pointercancel", su)
      scena.chiudi()
    }
  }, [])

  const vai = (v: number, dolce = true) => {
    const tappe = Array.from(document.querySelectorAll<HTMLElement>("[data-cap]"))
    const y = (i: number) => {
      const r = tappe[i].getBoundingClientRect()
      return r.top + scrollY + r.height / 2 - innerHeight / 2
    }
    const i = Math.min(4, Math.floor(v))
    scrollTo({ top: y(i) + (y(i + 1) - y(i)) * (v - i), behavior: dolce && !fermo() ? "smooth" : "instant" })
  }

  return (
    <>
      <canvas ref={tela} className={"tela" + (senza3d ? " piatta" : "")} aria-hidden="true" />
      <header className="cima">
        <a href="#inizio" className="logo" onClick={(e) => (e.preventDefault(), vai(0))}><img src={logo} alt="" /><b>Anna e Andre</b></a>
        <Lingue l={l} setL={setL} />
      </header>

      <main>
        <div className="giorno">
          <section className="apri" id="inizio" data-cap="0">
            <div className="apri-testo">
              <h1>{tr(T.h1, l)}</h1>
              <p>{tr(T.sotto, l)}</p>
            </div>
            <img ref={coppia} className="noi" src={noi} alt="Anna e Andre" />
            <button type="button" className="btn sole" onClick={() => vai(1)}>{tr(T.via, l)}<Icon name="arrow" /></button>
          </section>

          {CAPITOLI.map((c, i) => {
            const t = tour(c.id)
            return (
              <section className="cap" key={c.id} data-cap={i + 1} aria-labelledby={"t-" + c.id}>
                <div className="cap-in">
                  <button type="button" className="cap-foto" onClick={() => apri(c.id)} aria-label={tr(T.passi, l) + ": " + tr(t.name, l)}>
                    <img src={FOTO[c.id]} alt="" style={{ objectPosition: FUOCO[c.id] ?? t.focus }} />
                  </button>
                  <h2 id={"t-" + c.id}>{t.custom ? tr(T.notte, l) : tr(t.name, l)}</h2>
                  <p>{tr(t.text, l)}</p>
                  <p className="cap-prezzo"><Prezzo t={t} l={l} />{t.badge && <em>{tr(t.badge, l)}</em>}</p>
                  <p className="cap-bott">
                    <button type="button" className="btn sole" onClick={() => prenota(c.id)}>{t.custom ? tr(ui.requestQuote, l) : tr(ui.navBook, l)}</button>
                    <button type="button" className="btn vetro" onClick={() => apri(c.id)}>{tr(T.passi, l)}</button>
                  </p>
                </div>
              </section>
            )
          })}
        </div>

        <div className="carta">
          <section className="noi-due">
            <img src={anna} alt="Anna e Andre" />
            <div>
              <h2>{tr(T.chi, l)}</h2>
              <h3>Anna</h3><p>{tr(testi.annaText, l)}</p>
              <h3>Andre</h3><p>{tr(testi.andreText, l)}</p>
              <Stelle l={l} />
            </div>
          </section>
          <Privati l={l} prenota={prenotaPrivato} />
          <Gruppi l={l} />
          <Regole l={l} />
        </div>

        <div className="domani" data-cap="6">
          <Contatti l={l} titolo={tr(T.domani, l) + " " + new Date(+sunTime(iso(1), "sunrise")).toLocaleTimeString(LOCALE[l], { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" })} testo={tr(T.domani2, l)} />
          <p className="nota">{tr(T.nota, l)}</p>
        </div>
      </main>

      <div className="ore" ref={barra}>
        <b ref={orologio as never}>{oraDi(TEMPI[0])}</b>
        <input ref={cursore} id="ora" type="range" min={0} max={5} step={0.01} defaultValue={0} aria-label={tr(T.sole, l)}
          onInput={(e) => vai(+e.currentTarget.value, false)} onPointerUp={(e) => e.currentTarget.blur()} />
        <a href={waLink(l)} target="_blank" rel="noopener" aria-label={tr(ui.heroCta2, l)}><Icon name="whatsapp" /></a>
      </div>
      {finestre}
    </>
  )
}

createRoot(document.getElementById("root")!).render(<Pagina />)
