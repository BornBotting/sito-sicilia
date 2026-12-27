// La tovaglia: al centro un cestino chiuso e vuoto. Aprendolo spuntano le cose da metterci, toccandole o trascinandole,
// e sotto la scelta del menù. Niente è obbligatorio. Quello che si sceglie lo tiene la scheda (finestre/coppia).
import { useEffect, useRef, useState, type CSSProperties, type Dispatch, type SetStateAction } from "react"
import { tv } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import foglie from "./ombra-foglie.webp"
import { CestoDavanti, CestoDietro, Formica, Oggetto, Tovagliolo } from "./oggetti"
import "./tovaglia.css"

export type Cesto = { cose: string[]; menu: "" | "vegano" | "vegetariano"; glutine: boolean }
export const CESTO_VUOTO: Cesto = { cose: [], menu: "", glutine: false }

/** Posto sulla tovaglia: x, y e larghezza in % del campo, prima su telefono e poi su computer. Dove finisce nel cesto: cx e giro. */
const POSTI: Record<keyof typeof tv.names, { tel: number[]; pc: number[]; rot: number; cx: number; giro: number }> = {
  "kit-proposta": { tel: [17, 12, 23], pc: [13, 27, 11], rot: -5, cx: -0.3, giro: -13 },
  vini: { tel: [50, 11, 20], pc: [31, 20, 10], rot: 4, cx: -0.15, giro: -6 },
  calici: { tel: [83, 12, 23], pc: [69, 20, 11], rot: 4, cx: 0.02, giro: 4 },
  antipasti: { tel: [27, 41, 30], pc: [87, 27, 13], rot: -4, cx: 0.18, giro: 8 },
  kodak: { tel: [77, 41, 21], pc: [85, 70, 10.5], rot: 8, cx: 0.31, giro: 14 },
}
/** Quanto si può sbagliare la mira lasciando un oggetto vicino al cesto, in px. */
const MARGINE = 30

export function Tovaglia({ lang: l, scelto, onScelto }: { lang: Lang; scelto: Cesto; onScelto: Dispatch<SetStateAction<Cesto>> }) {
  const [aperto, setAperto] = useState(false)
  const [salta, setSalta] = useState(0)
  const [preso, setPreso] = useState<string | null>(null)
  const campo = useRef<HTMLDivElement>(null)
  const cesto = useRef<HTMLDivElement>(null)

  const dentro = (id: string) => scelto.cose.includes(id)
  const metti = (id: string) => {
    setSalta((n) => n + 1)
    onScelto((c) => (c.cose.includes(id) ? c : { ...c, cose: [...c.cose, id] }))
  }
  const togli = (id: string) => onScelto((c) => ({ ...c, cose: c.cose.filter((y) => y !== id) }))
  const apri = () => {
    setAperto(true)
    // Il pulsante sparisce: chi usa la tastiera riparte dal cestino.
    campo.current!.querySelector<HTMLElement>(".tv-apri")!.focus({ preventScroll: true })
  }
  const chiudi = () => {
    setAperto(false)
    // La tovaglia si accorcia: se l'inizio è uscito dalla scheda che la contiene, lo si riporta in vista.
    const scheda = campo.current!.closest<HTMLElement>("[data-scorre]")!
    const alto = campo.current!.getBoundingClientRect().top - scheda.getBoundingClientRect().top
    if (alto < 0) scheda.scrollBy({ top: alto - 20, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
    campo.current!.querySelector<HTMLElement>(".tv-apri")!.focus({ preventScroll: true })
  }
  const agire = useRef({ metti, togli })
  agire.current = { metti, togli }
  /** true subito dopo un trascinamento: il "click" che segue non deve contare. */
  const fatto = useRef(false)

  // Trascinamento: col mouse subito; col dito dopo una breve pressione, così scorrere la pagina resta facile.
  useEffect(() => {
    const c = campo.current!
    let el: HTMLElement | null = null
    let id = "", x0 = 0, y0 = 0, attivo = false, mosso = false, timer = 0, dito = false
    const sopraCesto = (e: PointerEvent) => {
      const r = cesto.current!.getBoundingClientRect()
      return e.clientY > r.top - MARGINE && e.clientX > r.left - MARGINE && e.clientX < r.right + MARGINE
    }
    const prendi = () => {
      if (!el) return
      attivo = true
      setPreso(id)
      if (dito) navigator.vibrate?.(12)
    }
    const lascia = (e?: PointerEvent) => {
      clearTimeout(timer)
      if (el) {
        el.style.removeProperty("--dx")
        el.style.removeProperty("--dy")
        if (attivo && mosso && e) {
          fatto.current = true
          setTimeout(() => (fatto.current = false), 60)
          if (sopraCesto(e)) agire.current.metti(id)
          else agire.current.togli(id)
        }
      }
      cesto.current?.classList.remove("tv-sopra")
      el = null
      attivo = false
      setPreso(null)
    }
    const giu = (e: PointerEvent) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>(".tv-ogg")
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
          if (dito && Math.abs(dx) <= Math.abs(dy) * 1.3) return lascia()
          clearTimeout(timer)
          prendi()
        }
      }
      if (!attivo) return
      el.style.setProperty("--dx", dx + "px")
      el.style.setProperty("--dy", dy + "px")
      cesto.current!.classList.toggle("tv-sopra", sopraCesto(e))
    }
    const su = (e: PointerEvent) => lascia(e)
    const annulla = () => lascia()
    const fermaScroll = (e: TouchEvent) => {
      if (attivo) e.preventDefault()
    }
    const menu = (e: Event) => {
      if ((e.target as HTMLElement).closest(".tv-ogg")) e.preventDefault()
    }
    c.addEventListener("pointerdown", giu)
    c.addEventListener("contextmenu", menu)
    c.addEventListener("touchmove", fermaScroll, { passive: false })
    window.addEventListener("pointermove", muovi)
    window.addEventListener("pointerup", su)
    window.addEventListener("pointercancel", annulla)
    return () => {
      clearTimeout(timer)
      c.removeEventListener("pointerdown", giu)
      c.removeEventListener("contextmenu", menu)
      c.removeEventListener("touchmove", fermaScroll)
      window.removeEventListener("pointermove", muovi)
      window.removeEventListener("pointerup", su)
      window.removeEventListener("pointercancel", annulla)
    }
  }, [])

  return (
    <div className="tv" ref={campo} data-aperto={aperto ? "" : undefined}>
      <img className="tv-foglie" src={foglie} alt="" loading="lazy" decoding="async" />
      <div className="tv-formiche" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <span key={i} style={{ "--i": i } as CSSProperties}><Formica /></span>
        ))}
      </div>
      <div className="tv-campo">
        <div className="tv-cesto tv-dietro" key={"d" + salta}><CestoDietro /></div>
        {Object.entries(POSTI).map(([id, p], i) => {
          const nome = tr(tv.names[id as keyof typeof tv.names], l)
          return (
            <button
              key={id}
              type="button"
              data-id={id}
              aria-pressed={dentro(id)}
              className={"tv-ogg tv-extra" + (dentro(id) ? " tv-dentro" : "") + (preso === id ? " tv-preso" : "")}
              style={{ "--tx": p.tel[0], "--ty": p.tel[1], "--tl": p.tel[2], "--px": p.pc[0], "--py": p.pc[1], "--pl": p.pc[2], "--rot": p.rot + "deg", "--i": i, ...(dentro(id) ? { "--cx": p.cx, "--giro": p.giro + "deg" } : {}) } as CSSProperties}
              onClick={() => {
                if (fatto.current) return
                if (dentro(id)) togli(id)
                else metti(id)
              }}
              aria-label={nome.replace("\n", " ")}
            >
              <Oggetto id={id} />
              <span>{nome}</span>
            </button>
          )
        })}
        <div className="tv-cesto tv-telo"><Tovagliolo /></div>
        <div className="tv-cesto tv-davanti" ref={cesto}>
          <button type="button" className="tv-apri" aria-expanded={aperto} aria-label={tr(aperto ? tv.close : tv.open, l)} onClick={aperto ? chiudi : apri}>
            <CestoDavanti key={salta} />
          </button>
          <p className="tv-cartellino">
            <b>{tr(tv.included, l)}</b>
            {tr(tv.food, l) + ", " + tr(tv.rest, l)}
          </p>
        </div>
        <button type="button" className="btn btn-lava tv-invito" onClick={apri}>{tr(tv.open, l)}</button>
      </div>
      {aperto && (
        <div className="tv-piede">
          <fieldset className="tv-menu">
            <legend><span>{tr(tv.menu, l)}</span></legend>
            {/* Vegano o vegetariano: uno solo, e toccandolo di nuovo si toglie. Senza glutine si aggiunge a parte. */}
            {(["vegano", "vegetariano", "glutine"] as const).map((m) => {
              const su = m === "glutine" ? scelto.glutine : scelto.menu === m
              return (
                <button key={m} type="button" aria-pressed={su} onClick={() => onScelto((c) => (m === "glutine" ? { ...c, glutine: !c.glutine } : { ...c, menu: c.menu === m ? "" : m }))}>
                  <Oggetto id={m} />
                  <span>{tr(tv[m], l)}</span>
                </button>
              )
            })}
          </fieldset>
          {!scelto.cose.length && <p>{tr(tv.empty, l)}</p>}
          <button type="button" className="tv-chiudi" onClick={chiudi} aria-label={tr(tv.close, l)}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
            {tr(tv.shut, l)}
          </button>
        </div>
      )}
    </div>
  )
}
