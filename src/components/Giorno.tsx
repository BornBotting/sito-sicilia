// "Un giorno sul vulcano": la sezione resta ferma mentre si scorre e passa una giornata sull'Etna,
// dall'alba alla notte. A ogni ora il suo tour. Si può anche trascinare il sole.
import { useEffect, useRef, useState } from "react"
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

const oggi = () => {
  const d = new Date()
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")
}
/** Ogni ora resta ferma per un tratto di scorrimento, poi si passa alla successiva. */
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
  const [ora, setOra] = useState(0)
  const acceso = useRef(false)
  acceso.current = visibile && !paused

  useEffect(() => {
    if (!vicina) return
    let vivo = true
    let spegni = () => {}
    const box = sezione.current!, c = tela.current!
    const alba = +sunTime(oggi(), "sunrise"), tramonto = +sunTime(oggi(), "sunset")

    const avvia = (scena: import("./tre/etna").Scena | null) => {
      const misura = () => scena?.misura(c.clientWidth, c.clientHeight)
      const regola = scena && regolatore(scena, misura)
      const inizio = performance.now()
      let raf = 0, tocco = false, x0 = 0, g0 = 0, prima = -1
      const giro = (adesso: number) => {
        raf = requestAnimationFrame(giro)
        if (!acceso.current || document.hidden) return
        const r = box.getBoundingClientRect()
        const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))) * FINE
        const j = Math.min(FINE - 1, Math.floor(p))
        const cap = j + morbido(p - j)
        setOra(Math.round(p))
        const t = ORE[j].t + (ORE[j + 1].t - ORE[j].t) * (cap - j)
        if (orologio.current) orologio.current.textContent = new Date(alba + (tramonto - alba) * t).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" })
        if (sole.current) {
          if (document.activeElement !== sole.current) sole.current.value = String(p)
          sole.current.setAttribute("aria-valuetext", orologio.current?.textContent ?? "")
        }
        if (!scena) return
        if (!tocco) scena.giro *= 0.93
        if (reduced && Math.abs(cap - prima) < 0.0002 && Math.abs(scena.giro) < 0.01) return
        prima = cap
        regola!(adesso)
        scena.disegna(cap + 1, t, reduced ? 3 : (adesso - inizio) / 1000)
      }
      // Il dito che si muove di lato gira attorno al vulcano; in verticale la pagina scorre come sempre.
      const giu = (e: PointerEvent) => {
        if (!scena || (e.target as HTMLElement).closest("button, a, input")) return
        tocco = true
        x0 = e.clientX
        g0 = scena.giro
      }
      const muovi = (e: PointerEvent) => {
        if (tocco && scena) scena.giro = Math.max(-70, Math.min(70, g0 + (e.clientX - x0) * 0.16))
      }
      const su = () => (tocco = false)
      box.addEventListener("pointerdown", giu)
      window.addEventListener("pointermove", muovi)
      window.addEventListener("pointerup", su)
      window.addEventListener("pointercancel", su)
      const ro = new ResizeObserver(() => {
        misura()
        prima = -1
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
      .then((m) => new m.Scena(c))
      .catch(() => null) // Niente WebGL o niente rete: restano le foto, una per ora.
      .then((s) => (vivo ? avvia(s) : s?.chiudi()))
    return () => {
      vivo = false
      spegni()
    }
  }, [vicina, reduced])

  const vai = (v: number, dolce: boolean) => {
    const r = sezione.current!.getBoundingClientRect()
    window.scrollTo({ top: r.top + scrollY + (v / FINE) * (r.height - innerHeight), behavior: dolce && !reduced ? "smooth" : "instant" })
  }

  return (
    <section className="gi" id="etna" aria-labelledby="gi-title">
      <div className="wrap gi-testa" data-rv="">
        <h2 id="gi-title">{tr(gi.title, l)}</h2>
        <p>{tr(gi.text, l)}</p>
      </div>
      <div className="gi-corsa" ref={sezione} style={{ height: ORE.length * 95 + "svh" }}>
        <div className="gi-palco" data-stato={stato}>
          {stato === "senza" && ORE.map((o, i) => <Foto key={o.id} className="gi-foto" data-on={i === ora ? "" : undefined} src={o.tour.img} sizes="100vw" alt="" style={{ objectPosition: o.tour.focus }} />)}
          <canvas ref={tela} aria-hidden="true" />
          <div className="wrap gi-schede">
            {ORE.map(({ id, tour: t }, i) => (
              <article key={id} className="gi-scheda" data-on={i === ora ? "" : undefined} ref={(el) => el?.toggleAttribute("inert", i !== ora)}>
                <button type="button" className="gi-mini" onClick={(e) => onOpen(id, e.currentTarget)} aria-label={tr(tv.how, l) + ": " + tr(t.name, l)}>
                  <Foto src={t.img} sizes="160px" alt="" style={{ objectPosition: t.focus }} loading="lazy" />
                </button>
                <h3>{t.custom ? tr(gi.night, l) : tr(t.name, l)}</h3>
                <p>{tr(t.text, l)}</p>
                <p className="gi-prezzo">
                  {t.price === null ? <b>{tr(ui.onRequest, l)}</b> : <><span>{tr(ui.from, l)}</span> <b>{euro(t.price, l)}</b> <span>{tr(ui.perCouple, l)}</span></>}
                  {t.badge && <em>{tr(t.badge, l)}</em>}
                </p>
                <div className="row-links">
                  <button type="button" className="btn btn-lava" onClick={() => onBook(id)}>{t.custom ? tr(ui.requestQuote, l) : tr(ui.navBook, l)}</button>
                  <button type="button" className="btn btn-ghost" onClick={(e) => onOpen(id, e.currentTarget.closest("article")!.querySelector<HTMLElement>(".gi-mini")!)}>{tr(tv.how, l)}</button>
                </div>
              </article>
            ))}
          </div>
          <div className="wrap gi-ore">
            <b ref={orologio as never} aria-hidden="true" />
            <input ref={sole} id="gi-sole" type="range" min={0} max={FINE} step={0.01} defaultValue={0} aria-label={tr(gi.sun, l)} onInput={(e) => vai(+e.currentTarget.value, false)} onPointerUp={(e) => e.currentTarget.blur()} />
          </div>
        </div>
      </div>
      <p className="wrap gi-nota">{tr(gi.note, l)}</p>
    </section>
  )
}
