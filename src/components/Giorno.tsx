// "Un giorno sul vulcano": si tocca l'Etna e compare un sentiero con una tappa per ogni tour. Scegliendo una tappa
// la scena va alla sua ora, dall'alba alla notte. Da lì si può anche trascinare il sole.
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { COUPLE_TOURS } from "../data"
import { gi, tr, tv, ui, type Lang } from "../i18n"
import { sunTime } from "../sun"
import { euro } from "./Booking"
import { Foto } from "./Foto"
import { regolatore, useVicinanza } from "./tre/usaScena"

/** Tour e ora solare (0 = alba, 1 = tramonto). L'ordine segue le inquadrature di tre/etna.ts, da 1 a 5. */
const ORE = [
  { id: "alba-etna", t: 0.04 },
  { id: "picnic-boschi", t: 0.42 },
  { id: "avventura-acqua", t: 0.68 },
  { id: "tramonto-etna", t: 0.957 },
  { id: "tailor-made", t: 1.2 },
].map((o) => ({ ...o, tour: COUPLE_TOURS.find((t) => t.id === o.id)! }))
const FINE = ORE.length - 1
/** Le tappe lungo il sentiero, dal mare in su: indici in ORE. */
const SENTIERO = [2, 1, 4, 3, 0]
/** Ora solare della vista d'insieme: mezzogiorno, con il sole da sud che disegna la Valle del Bove. */
const INSIEME = 0.5

const oggi = () => {
  const d = new Date()
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")
}
/** Trascinando il sole ogni ora resta ferma per un tratto, poi si passa alla successiva. */
const morbido = (v: number) => {
  const x = Math.min(1, Math.max(0, (v - 0.22) / 0.56))
  return x * x * (3 - 2 * x)
}

export function Giorno({ lang: l, reduced, paused, onOpen, onBook }: { lang: Lang; reduced: boolean; paused: boolean; onOpen: (id: string, foto: HTMLElement) => void; onBook: (id: string) => void }) {
  const sezione = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const sole = useRef<HTMLInputElement>(null)
  const orologio = useRef<HTMLElement>(null)
  const { vicina, visibile } = useVicinanza(sezione)
  const [stato, setStato] = useState<"attesa" | "pronta" | "senza">("attesa")
  const [aperto, setAperto] = useState(false)
  /** Tappa scelta (indice in ORE), o null davanti al sentiero intero. */
  const [ora, setOra] = useState<number | null>(null)
  const cima = useRef<HTMLButtonElement>(null)
  const nomi = useRef<(HTMLButtonElement | null)[]>([])
  /** Dove si sta andando, letto a ogni fotogramma: p = ora (0..4, con decimali mentre si trascina il sole). */
  const meta = useRef({ aperto: false, dentro: false, p: 0 })
  const trascinato = useRef(false)
  const acceso = useRef(false)
  acceso.current = visibile && !paused

  useEffect(() => {
    if (!vicina) return
    let vivo = true
    let spegni = () => {}
    const box = sezione.current!, c = tela.current!
    const alba = +sunTime(oggi(), "sunrise"), tramonto = +sunTime(oggi(), "sunset")

    const avvia = (scena: import("./tre/etna").Scena | null, tappe: number[]) => {
      const misura = () => scena?.misura(c.clientWidth, c.clientHeight)
      const regola = scena && regolatore(scena, misura)
      const inizio = performance.now()
      let raf = 0, tocco = false, x0 = 0, g0 = 0, prima = "", ultimo = inizio
      let apre = 0, entra = 0, via = 0, p = 0
      const giro = (adesso: number) => {
        raf = requestAnimationFrame(giro)
        if (!acceso.current || document.hidden) return
        const m = meta.current
        const dt = Math.min(0.05, (adesso - ultimo) / 1000)
        ultimo = adesso
        const verso = (v: number, a: number, durata: number) => (reduced ? a : v < a ? Math.min(a, v + dt / durata) : Math.max(a, v - dt / durata))
        // Dal sentiero si va dritti all'ora scelta; fra una tappa e l'altra il giorno scorre.
        if (entra === 0 || reduced) p = m.p
        else p += (m.p - p) * (1 - Math.exp(-dt * 3.2))
        apre = verso(apre, m.aperto ? 1 : 0, 1.6)
        entra = verso(entra, m.dentro ? 1 : 0, 2)
        if (apre > 0.35) via = verso(via, 1, 2.6)
        const j = Math.min(FINE - 1, Math.floor(p))
        const cap = j + morbido(p - j)
        const te = ORE[j].t + (ORE[j + 1].t - ORE[j].t) * (cap - j)
        const t = INSIEME + (te - INSIEME) * entra * entra * (3 - 2 * entra)
        if (orologio.current) orologio.current.textContent = new Date(alba + (tramonto - alba) * te).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" })
        if (sole.current) {
          if (document.activeElement !== sole.current) sole.current.value = String(p)
          sole.current.setAttribute("aria-valuetext", orologio.current?.textContent ?? "")
        }
        if (!scena) return
        if (!tocco) scena.giro *= 0.93
        const ora = [cap, apre, entra, via, scena.giro].map((x) => x.toFixed(3)).join()
        if (reduced && ora === prima) return
        prima = ora
        regola!(adesso)
        scena.disegna(cap + 1, t, reduced ? 3 : (adesso - inizio) / 1000, apre, entra, via)
        const posa = (el: HTMLElement | null, [x, y]: number[]) => el && (el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`)
        posa(cima.current, scena.punto())
        tappe.forEach((k, i) => {
          const p = scena.punto(k)
          posa(nomi.current[i], p)
          nomi.current[i]?.toggleAttribute("data-sinistra", p[0] > innerWidth - 150)
          nomi.current[i]?.toggleAttribute("data-su", via >= k - 0.001 && p[0] < innerWidth - 12 && !scena.coperto(k))
        })
      }
      // Il dito che si muove di lato gira attorno al vulcano; in verticale la pagina scorre come sempre.
      const giu = (e: PointerEvent) => {
        if (!scena || (e.target as HTMLElement).closest("button, a, input")) return
        tocco = true
        trascinato.current = false
        x0 = e.clientX
        g0 = scena.giro
      }
      const muovi = (e: PointerEvent) => {
        if (!tocco || !scena) return
        scena.giro = Math.max(-28, Math.min(28, g0 + (e.clientX - x0) * 0.16))
        if (Math.abs(e.clientX - x0) > 8) trascinato.current = true
      }
      const su = () => (tocco = false)
      box.addEventListener("pointerdown", giu)
      window.addEventListener("pointermove", muovi)
      window.addEventListener("pointerup", su)
      window.addEventListener("pointercancel", su)
      const ro = new ResizeObserver(() => {
        misura()
        prima = ""
      })
      ro.observe(c)
      misura()
      raf = requestAnimationFrame(giro)
      setStato(scena ? "pronta" : "senza")
      spegni = () => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        box.removeEventListener("pointerdown", giu)
        window.removeEventListener("pointermove", muovi)
        window.removeEventListener("pointerup", su)
        window.removeEventListener("pointercancel", su)
        scena?.chiudi()
      }
    }
    import("./tre/etna")
      .then(async (m) => ({ s: await m.Scena.crea(c), tappe: m.TAPPE }))
      .catch(() => ({ s: null, tappe: [] })) // Niente WebGL o niente rete: restano le foto, una per ora.
      .then(({ s, tappe }) => (vivo ? avvia(s, tappe) : s?.chiudi()))
    return () => {
      vivo = false
      spegni()
    }
  }, [vicina, reduced])

  const fuoco = (scelta: string) => requestAnimationFrame(() => sezione.current?.querySelector<HTMLElement>(scelta)?.focus({ preventScroll: true }))
  /** La scena riempie lo schermo solo se la sezione è allineata in alto. */
  const allinea = () => window.scrollTo({ top: sezione.current!.getBoundingClientRect().top + scrollY, behavior: reduced ? "instant" : "smooth" })
  const apri = () => {
    allinea()
    meta.current.aperto = true
    setAperto(true)
    fuoco(".gi-palco")
  }
  const scegli = (i: number) => {
    allinea()
    Object.assign(meta.current, { dentro: true, p: i })
    setOra(i)
    fuoco(".gi-indietro")
  }
  const indietro = () => {
    meta.current.dentro = false
    setOra(null)
    fuoco(".gi-palco")
  }

  return (
    <section className="gi" id="etna" aria-labelledby="gi-title">
      <div className="wrap gi-testa" data-rv="">
        <h2 id="gi-title">{tr(gi.title, l)}</h2>
        <p>{tr(gi.text, l)}</p>
      </div>
      <div className="gi-corsa" ref={sezione}>
        <div className="gi-palco" tabIndex={-1} data-stato={stato} data-fase={!aperto ? "chiuso" : ora === null ? "sentiero" : "tappa"} onClick={() => !aperto && !trascinato.current && apri()}>
          {stato === "senza" && ORE.map((o, i) => <Foto key={o.id} className="gi-foto" data-on={i === (ora ?? 3) ? "" : undefined} src={o.tour.img} sizes="100vw" alt="" style={{ objectPosition: o.tour.focus }} />)}
          <canvas ref={tela} aria-hidden="true" />
          <button type="button" className="gi-cima" ref={cima} aria-label={tr(gi.touch, l)} />
          <div className="gi-tappe" role="group" aria-label={tr(gi.pick, l)}>
            {SENTIERO.map((i, k) => (
              <button key={i} type="button" data-on={i === ora ? "" : undefined} style={{ "--i": k } as CSSProperties} ref={(el) => void (nomi.current[k] = el)} onClick={() => scegli(i)}>
                <i />
                <span>{ORE[i].id === "avventura-acqua" ? "Aci Trezza" : tr(tv.names[ORE[i].id as keyof typeof tv.names], l)}</span>
              </button>
            ))}
          </div>
          <div className="gi-guida">
            {!aperto ? <button type="button" className="btn btn-lava">{tr(gi.touch, l)}</button> : ora === null && <p>{tr(gi.pick, l)}</p>}
          </div>
          <div className="gi-pannello">
          {ora !== null && (
            <button type="button" className="gi-indietro" onClick={indietro} aria-label={tr(gi.back, l)}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          )}
          <div className="gi-ore" ref={(el) => el?.toggleAttribute("inert", ora === null)}>
            <b ref={orologio as never} aria-hidden="true" />
            <input ref={sole} id="gi-sole" type="range" min={0} max={FINE} step={0.01} defaultValue={0} aria-label={tr(gi.sun, l)} onInput={(e) => {
              const v = +e.currentTarget.value
              meta.current.p = v
              setOra(Math.round(v))
            }} onPointerUp={(e) => e.currentTarget.blur()} />
          </div>
          <div className="gi-schede">
            {ORE.map(({ id, tour: t }, i) => (
              <article key={id} className="gi-scheda" data-on={i === ora ? "" : undefined} ref={(el) => el?.toggleAttribute("inert", i !== ora)}>
                <button type="button" className="gi-mini" onClick={(e) => onOpen(id, e.currentTarget)} aria-label={tr(tv.how, l) + ": " + tr(t.name, l)}>
                  <Foto src={t.img} sizes="160px" alt="" style={{ objectPosition: t.focus }} loading="lazy" />
                </button>
                <div className="gi-nome">
                <h3>{t.custom ? tr(gi.night, l) : tr(t.name, l)}</h3>
                <p className="gi-prezzo">
                  {t.price === null ? <b>{tr(ui.onRequest, l)}</b> : <><span>{tr(ui.from, l)}</span> <b>{euro(t.price, l)}</b> <span>{tr(ui.perCouple, l)}</span></>}
                  {t.badge && <em>{tr(t.badge, l)}</em>}
                </p>
                </div>
                <p className="gi-testo">{tr(t.text, l)}</p>
                <div className="row-links">
                  <button type="button" className="btn btn-lava" onClick={() => onBook(id)}>{t.custom ? tr(gi.idea, l) : tr(ui.navBook, l)}</button>
                  <button type="button" className="btn btn-ghost" onClick={(e) => onOpen(id, e.currentTarget.closest("article")!.querySelector<HTMLElement>(".gi-mini")!)}>{tr(tv.how, l)}</button>
                </div>
              </article>
            ))}
          </div>
          </div>
        </div>
      </div>
      <p className="wrap gi-nota">{tr(gi.note, l)}</p>
    </section>
  )
}
