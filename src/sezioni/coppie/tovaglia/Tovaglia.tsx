// La tovaglia: al centro un cestino chiuso. Aprendolo spuntano i tour di coppia e gli extra, da rimettere nel cesto
// toccandoli o trascinandoli, e quello che è già incluso. Il modulo di prenotazione si apre già compilato.
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { COUPLE_TOURS, EXTRAS } from "@/dati/tour"
import { tv, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import { euro } from "@/servizi/prezzi"
import { Foto } from "@/comuni/Foto"
import foglie from "./ombra-foglie.webp"
import { CestoDavanti, CestoDietro, Formica, Oggetto, Tovagliolo } from "./oggetti"
import "./tovaglia.css"

/** Posto sulla tovaglia: x, y e larghezza in % del campo, prima su telefono e poi su computer. Il SUP non c'è: in acqua non si fa il picnic. */
const POSTI: Record<string, { tel: number[]; pc: number[]; rot: number }> = {
  "alba-etna": { tel: [17, 12, 24], pc: [12, 25, 12], rot: -5 },
  "tramonto-etna": { tel: [50, 12, 24], pc: [32, 20, 12], rot: 4 },
  "picnic-boschi": { tel: [83, 12, 24], pc: [68, 20, 12], rot: 4 },
  "tailor-made": { tel: [29, 39, 23], pc: [88, 25, 12], rot: -4 },
  "kit-proposta": { tel: [71, 39, 22], pc: [79, 70, 11], rot: -4 },
  kodak: { tel: [13, 75, 19], pc: [13, 72, 10.5], rot: 8 },
  vini: { tel: [88, 75, 20], pc: [93, 71, 10.5], rot: 10 },
}
const TOUR = COUPLE_TOURS.map((t) => t.id).filter((id) => id in POSTI)
const tour = (id: string) => COUPLE_TOURS.find((t) => t.id === id)!
const INCLUSI = ["incluso-cibo", "incluso-fornello", "incluso-menu"]
const EXTRA = Object.keys(POSTI).filter((id) => !TOUR.includes(id))
/** Quanto si può sbagliare la mira lasciando un oggetto vicino al cesto, in px. */
const MARGINE = 30

export function Tovaglia({ lang: l, onOpen, onBook }: { lang: Lang; onOpen: (id: string, foto: HTMLElement, extra: string[]) => void; onBook: (id: string, extra: string[]) => void }) {
  const [aperto, setAperto] = useState(false)
  const [scelto, setScelto] = useState<string | null>(null)
  const [extra, setExtra] = useState<string[]>([])
  const [salta, setSalta] = useState(0)
  const [preso, setPreso] = useState<string | null>(null)
  const campo = useRef<HTMLDivElement>(null)
  const cesto = useRef<HTMLDivElement>(null)
  const foto = useRef<HTMLButtonElement>(null)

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

  const t = scelto ? tour(scelto) : null
  const somma = EXTRAS.filter((e) => extra.includes(e.id)).reduce((n, e) => n + e.price, 0)
  // Dove finisce ogni oggetto dentro il cesto: il tour al centro, gli extra ai lati.
  const nelCesto = (id: string) => {
    if (id === scelto) return { "--cx": 0, "--giro": "4deg" }
    const k = EXTRA.indexOf(id)
    return { "--cx": [-0.17, -0.3, 0.3][k], "--giro": ["-6deg", "-14deg", "12deg"][k] }
  }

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
        {INCLUSI.map((id, i) => <div key={id} className="tv-incluso" style={{ "--i": i } as CSSProperties} aria-hidden="true"><Oggetto id={id} /></div>)}
        {Object.entries(POSTI).map(([id, p], i) => {
          const ex = EXTRAS.find((e) => e.id === id)
          return (
            <button
              key={id}
              type="button"
              data-id={id}
              aria-pressed={dentro(id)}
              className={"tv-ogg" + (dentro(id) ? " tv-dentro" : "") + (preso === id ? " tv-preso" : "") + (ex ? " tv-extra" : "")}
              style={{ "--tx": p.tel[0], "--ty": p.tel[1], "--tl": p.tel[2], "--px": p.pc[0], "--py": p.pc[1], "--pl": p.pc[2], "--rot": p.rot + "deg", "--i": i, ...(dentro(id) ? nelCesto(id) : {}) } as CSSProperties}
              onClick={() => {
                if (fatto.current) return
                if (dentro(id)) togli(id)
                else metti(id)
              }}
              aria-label={ex ? tr(ex.name, l) + ", " + euro(ex.price, l) : tr(tour(id).name, l)}
            >
              <Oggetto id={id} />
              <span>
                {tr(tv.names[id as keyof typeof tv.names], l)}
                {ex && <i> +{euro(ex.price, l)}</i>}
              </span>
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
            {(t ? tr(t.includes, l) : tr(tv.food, l)).replace(/^./, (c) => (l === "de" ? c : c.toLocaleLowerCase())) + ", " + tr(t?.custom ? tv.restCustom : tv.rest, l)}
          </p>
        </div>
        <button type="button" className="btn btn-lava tv-invito" onClick={apri}>{tr(tv.open, l)}</button>
      </div>
      <div className="tv-conto" aria-live="polite" data-pieno={t ? "" : undefined}>
        {t ? (
          <>
            <button type="button" className="tv-foto" ref={foto} onClick={() => onOpen(t.id, foto.current!, extra)} aria-label={tr(tv.how, l) + ": " + tr(t.name, l)}>
              <Foto src={t.img} sizes="80px" alt="" loading="lazy" style={{ objectPosition: t.focus }} />
            </button>
            <p>
              <b>{tr(t.name, l)}</b>
              {extra.length > 0 && <span>+ {extra.map((e) => tr(tv.names[e as keyof typeof tv.names], l).toLocaleLowerCase()).join(", ")}</span>}
              <button type="button" className="tv-link" onClick={() => onOpen(t.id, foto.current!, extra)}>{tr(tv.how, l)}</button>
            </p>
            <button type="button" className="btn btn-lava" onClick={() => onBook(t.id, extra)}>
              {t.price === null ? tr(tv.write, l) : tr(ui.navBook, l) + " · " + euro(t.price + somma, l)}
            </button>
          </>
        ) : null}
      </div>
      {aperto && (
        <div className="tv-piede">
        {!t && <p>{tr(extra.length ? tv.needTour : tv.empty, l)}</p>}
        <button type="button" className="tv-chiudi" onClick={chiudi} aria-label={tr(tv.close, l)}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
          {tr(tv.shut, l)}
        </button>
        </div>
      )}
    </div>
  )
}
