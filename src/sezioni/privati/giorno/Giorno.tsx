// "Un giorno sul vulcano", dentro Privati.tsx: entrando nell'Etna la giornata scorre da sola, dall'alba alla notte, quando l'Etna erutta, e lì si ferma:
// inquadratura ferma, eruzione in corso e tutti i tour in vista. Sceglierne uno cambia solo l'ora; il tasto riavvolge e si rivede.
// Il riquadro mostra sempre il tour dell'ora in cui si è: ora, sole da trascinare, nome, prezzo e pulsanti. La descrizione sta in "Come si svolge".
// Sul sentiero c'è una tappa per ogni tour: scegliendone una il giorno si ferma a quell'ora. Da lì si può anche trascinare il sole.
import { useEffect, useRef, useState } from "react"
import { COUPLE_TOURS } from "@/dati/tour"
import { gi, si, TAPPE_CORTE, tv, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import { oggi } from "@/servizi/date"
import { sunTime } from "@/servizi/sole"
import { euro } from "@/servizi/prezzi"
import { Foto } from "@/comuni/Foto"
import { RISPARMIO } from "@/servizi/leggero"
import { daSaltare, regolatore, Sfondo, useVicinanza } from "@/sezioni/privati/scena3d/scena"
import "./giorno.css"

/** I momenti della giornata. L'ordine segue le inquadrature di etna.ts. Il picnic ha la sua sezione. */
const ORE = ["alba-etna", "avventura-acqua", "tramonto-etna", "tailor-made"].map((id) => ({ id, tour: COUPLE_TOURS.find((t) => t.id === id)! }))
/** La giornata va da 0 a FINE: ogni unità è un momento, e dura MOMENTO secondi. */
const FINE = ORE.length
const MOMENTO = 5
/** L'alba dura un po' di più: parte dal buio. */
const ALBA = 7
/** Dove ci si ferma scegliendo un momento: poco dopo il suo inizio, con la camera già ferma. */
const FERMATA = 0.45
/** Ora solare (0 = alba, 1 = tramonto) lungo la giornata: si apre al buio con le stelle, il sole sorge dal mare, corre fino al pomeriggio, tramonta, ed è notte. */
const SOLE = [[0, -0.2], [0.14, -0.13], [0.34, -0.012], [0.45, 0.014], [0.82, 0.036], [1.2, 0.6], [1.45, 0.68], [1.8, 0.75], [2.2, 0.925], [2.45, 0.957], [2.82, 1.0], [3.2, 1.17], [4, 1.2]]
/** Sul telefono il sole sale più piano: è piccolo, e deve vedersi spuntare dal mare. */
const SOLE_TELEFONO = [[0, -0.16], [0.12, -0.09], [0.26, -0.028], [0.64, 0.008], [0.85, 0.018], ...SOLE.slice(5)]
const oraSolare = (p: number) => {
  const ore = innerWidth < 900 ? SOLE_TELEFONO : SOLE
  const i = Math.max(1, ore.findIndex(([x]) => x >= p)), [a, b] = [ore[i - 1], ore[i]]
  return a[1] + ((b[1] - a[1]) * (p - a[0])) / (b[0] - a[0])
}
/** L'inquadratura: ferma durante un momento, si sposta a cavallo fra due. */
const inquadratura = (p: number) => {
  const j = Math.min(FINE - 1, Math.max(1, Math.round(p))), x = Math.min(1, Math.max(0, (p - j + 0.22) / 0.44))
  return j - 1 + x * x * (3 - 2 * x)
}
const momento = (p: number) => Math.min(FINE - 1, Math.floor(p))
/** La prima volta il sentiero si disegna insieme alla giornata: fin dove è arrivato al punto p. Ogni tratto nasce mentre la camera è
 * ferma (così lo si vede tutto) e finisce nella tappa dopo prima che la camera riparta; l'ultimo (dopo la notte) chiude il giro. */
const traccia = (p: number, tappe: number[]) => {
  const punti = [[0, 0], ...tappe.slice(1).flatMap((k, i) => [[i + 0.25, tappe[i]], [i + 0.85, k]]), [FINE - 0.5, tappe[FINE - 1]], [FINE - 0.1, 1]]
  const i = punti.findIndex(([x]) => x >= p)
  if (i < 1) return i ? 1 : 0
  const [a, b] = [punti[i - 1], punti[i]]
  return a[1] + ((b[1] - a[1]) * (p - a[0])) / (b[0] - a[0])
}

type Props = {
  lang: Lang
  reduced: boolean
  paused: boolean
  /** La vista è dentro l'Etna. */
  attiva: boolean
  /** Si può cominciare a scaricare la scena. */
  carica: boolean
  onIndietro: () => void
  onOpen: (id: string, foto: HTMLElement) => void
  onBook: (id: string) => void
}

export function Giorno({ lang: l, reduced, paused, attiva, carica, onIndietro, onOpen, onBook }: Props) {
  const sezione = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const sole = useRef<HTMLInputElement>(null)
  const orologio = useRef<HTMLElement>(null)
  const { visibile } = useVicinanza(sezione)
  const [stato, setStato] = useState<"attesa" | "pronta" | "senza">("attesa")
  /** Tappa scelta (indice in ORE), o null mentre la giornata scorre da sola. */
  const [ora, setOra] = useState<number | null>(null)
  /** Il tour nel riquadro: quello dell'ora che scorre, o la tappa scelta. */
  const [corrente, setCorrente] = useState(0)
  const nomi = useRef<(HTMLButtonElement | null)[]>([])
  /** Dove si sta andando, letto a ogni fotogramma: p = punto della giornata, da 0 a FINE. */
  const meta = useRef({ dentro: false, p: 0 })
  const acceso = useRef(false)
  acceso.current = visibile && attiva && !paused
  const entrata = useRef(false)
  /** Quanto sentiero si è già scoperto. Arrivati in fondo una volta, le volte dopo si ridisegna tutto subito. */
  const scoperto = useRef(0)
  /** Si è vista l'eruzione fino in fondo: la scena resta quella, con tutte le tappe. Prima si scoprono una alla volta, seguendo l'ora. */
  const finita = useRef(false)
  const [finito, setFinito] = useState(false)
  if (!attiva) entrata.current = false

  useEffect(() => {
    if (!carica) return
    let vivo = true
    let spegni = () => {}
    const box = sezione.current!, c = tela.current!
    const alba = +sunTime(oggi(), "sunrise"), tramonto = +sunTime(oggi(), "sunset")

    const avvia = (scena: import("./etna").Scena | null) => {
      let larghezze: number[] = []
      const misura = () => {
        larghezze = nomi.current.map((n) => n?.querySelector("span")?.offsetWidth ?? 0)
        scena?.misura(c.clientWidth, c.clientHeight)
      }
      const regola = scena && regolatore(scena, misura)
      const inizio = performance.now()
      let raf = 0, tocco = false, x0 = 0, g0 = 0, prima = "", ultimo = inizio
      let via = 0, p = 0
      const giro = (adesso: number) => {
        raf = requestAnimationFrame(giro)
        if (!acceso.current || document.hidden || daSaltare(adesso, ultimo)) return
        const m = meta.current
        const dt = Math.min(0.1, (adesso - ultimo) / 1000)
        ultimo = adesso
        const verso = (v: number, a: number, durata: number) => (reduced ? a : v < a ? Math.min(a, v + dt / durata) : Math.max(a, v - dt / durata))
        // Ogni volta che si entra nell'Etna (o si riavvolge) la giornata ricomincia dall'alba.
        if (!entrata.current) {
          entrata.current = true
          p = m.dentro ? m.p : 0
          via = 0
          if (!m.dentro) {
            finita.current = false
            scoperto.current = 0
            setFinito(false)
          }
        }
        if (m.dentro) {
          p = reduced ? m.p : p + (m.p - p) * (1 - Math.exp(-dt * 3.2))
        } else if (reduced) p = 1 + FERMATA // Senza animazioni: fermi al pomeriggio, con tutte le tappe in vista.
        // Arrivati in fondo si resta lì: non si ricomincia da soli.
        else if (!tocco) p = Math.min(FINE, p + dt / (p < 0.8 ? ALBA : MOMENTO))
        // Conta solo la giornata che scorre: trascinare il sole in fondo non basta.
        if (!reduced && !finita.current && !m.dentro && p >= FINE) {
          finita.current = true
          setFinito(true)
        }
        if (scena && scoperto.current < 1) scoperto.current = reduced ? 1 : Math.max(scoperto.current, traccia(p, scena.tappe))
        via = verso(via, scoperto.current, 2.6)
        // Finita l'animazione la camera resta sull'eruzione: cambiano solo l'ora e la luce.
        const cap = finita.current ? FINE - 1 : inquadratura(p), t = oraSolare(p)
        const adessoSono = new Date(alba + (tramonto - alba) * t).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" })
        if (orologio.current && orologio.current.textContent !== adessoSono) orologio.current.textContent = adessoSono
        const corrente = momento(p)
        if (!m.dentro) setCorrente(corrente)
        // Durante l'eruzione restano i punti e solo il nome dell'ultima tappa: lo spettacolo è suo.
        box.toggleAttribute("data-eruzione", !finita.current && p > FINE - 1.45 && p < FINE)
        if (sole.current) {
          if (document.activeElement !== sole.current) sole.current.value = String(p)
          sole.current.setAttribute("aria-valuetext", orologio.current?.textContent ?? "")
        }
        if (!scena) return
        if (!tocco) scena.giro *= 0.93
        const ora = [cap, via, scena.giro].map((x) => x.toFixed(3)).join()
        if (reduced && ora === prima) return
        prima = ora
        regola!(adesso)
        scena.disegna(cap, t, reduced ? 3 : (adesso - inizio) / 1000, via)
        const posa = (el: HTMLElement | null, [x, y]: number[]) => el && (el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`)
        const viste: number[][] = [], mezza = innerWidth < 900 ? 15 : 19
        // Prima la tappa dell'ora corrente: un'altra che le finisce sopra aspetta che la scena giri.
        scena.tappe.map((k, i) => [k, i]).sort((a, b) => +(b[1] === corrente) - +(a[1] === corrente)).forEach(([k, i]) => {
          const p = scena.punto(k)
          posa(nomi.current[i], p)
          nomi.current[i]?.toggleAttribute("data-ora", !m.dentro && !reduced && i === corrente)
          // L'ultima tappa sta a destra del cratere, quindi il suo nome va verso destra come gli altri: a sinistra coprirebbe l'eruzione.
          const sinistra = p[0] + 22 + larghezze[i] > innerWidth
          nomi.current[i]?.toggleAttribute("data-sinistra", sinistra)
          // Due nomi vicini possono sfiorarsi di qualche pixel: meglio che far sparire una tappa
          // Punto e nome insieme: x da, y da, x a, y a
          const q = [sinistra ? p[0] - 24 - larghezze[i] : p[0] - 16, p[1] - mezza, sinistra ? p[0] + 16 : p[0] + 24 + larghezze[i], p[1] + mezza]
          const libera = (reduced || finita.current || i <= corrente) && via >= k - 0.001 && p[0] > 0 && p[0] < innerWidth - 12 && !scena.coperto(k) && !viste.some((o) => q[0] < o[2] && q[2] > o[0] && q[1] < o[3] - 8 && q[3] > o[1] + 8)
          if (libera) viste.push(q)
          nomi.current[i]?.toggleAttribute("data-su", libera)
        })
      }
      // Il dito che si muove di lato gira attorno al vulcano; in verticale la pagina scorre come sempre.
      const giu = (e: PointerEvent) => {
        if (!scena || (e.target as HTMLElement).closest("button, a, input")) return
        tocco = true
        x0 = e.clientX
        g0 = scena.giro
      }
      const muovi = (e: PointerEvent) => {
        if (!tocco || !scena) return
        scena.giro = Math.max(-28, Math.min(28, g0 + (e.clientX - x0) * 0.16))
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
      // Un primo disegno a vuoto: il lavoro pesante si fa adesso e non quando si tocca l'Etna.
      scena?.disegna(0, oraSolare(0), 0, 0)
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
    ;(RISPARMIO ? Promise.resolve(null) : import("./etna").then((m) => m.Scena.crea(c)))
      .catch(() => null) // Niente WebGL o niente rete: restano le foto, una per ora.
      .then((s) => (vivo ? avvia(s) : s?.chiudi()))
    return () => {
      vivo = false
      spegni()
    }
  }, [carica, reduced])

  /** Il giorno si ferma a quest'ora. */
  const ferma = (i: number, p = i + FERMATA) => {
    Object.assign(meta.current, { dentro: true, p })
    setOra(i)
    setCorrente(i)
  }
  const scegli = (i: number) => {
    ferma(i)
  }
  const riparti = () => {
    meta.current.dentro = false
    setOra(null)
  }
  /** Riavvolge: al prossimo fotogramma si ricomincia dall'alba, col sentiero da ridisegnare. */
  const daCapo = () => {
    riparti()
    entrata.current = false
  }
  useEffect(() => {
    if (!attiva) riparti()
  }, [attiva])

  return (
    <div className="gi" id="etna" ref={sezione} data-stato={stato} role="group" aria-label={tr(gi.day, l)}>
      <Sfondo nome="etna" />
      {stato === "senza" && ORE.map((o, i) => <Foto key={o.id} className="gi-foto" data-on={i === corrente ? "" : undefined} src={o.tour.img} sizes="100vw" alt="" style={{ objectPosition: o.tour.focus }} />)}
      <canvas ref={tela} aria-hidden="true" />
      <button type="button" className="gi-sicilia" onClick={onIndietro}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        {tr(si.whole, l)}
      </button>
      {stato !== "senza" && (
        <div className="gi-tappe" role="group" aria-label={tr(gi.pick, l)}>
          {ORE.map((o, i) => (
            <button key={i} type="button" data-id={o.id} data-on={i === ora ? "" : undefined} ref={(el) => void (nomi.current[i] = el)} onClick={() => scegli(i)}>
              <i />
              <span>{o.id === "avventura-acqua" ? "Aci Trezza" : tr(TAPPE_CORTE[o.id as keyof typeof TAPPE_CORTE], l)}</span>
            </button>
          ))}
        </div>
      )}
      <div className="gi-pannello">
        <button type="button" className="gi-pausa" onClick={() => (finito ? daCapo() : ora === null ? ferma(corrente) : riparti())} aria-label={tr(finito ? gi.again : ora === null ? gi.stop : gi.play, l)}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={finito ? "M11 6v12l-8.5-6zM21 6v12l-8.5-6z" : ora === null ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5l11 7-11 7z"} /></svg>
        </button>
        <div className="gi-ore">
          <b ref={orologio as never} aria-hidden="true" />
          <input ref={sole} id="gi-sole" type="range" min={0} max={FINE} step={0.01} defaultValue={0} aria-label={tr(gi.sun, l)} onInput={(e) => {
            const v = +e.currentTarget.value
            ferma(momento(v), v)
          }} onPointerUp={(e) => e.currentTarget.blur()} />
        </div>
        <div className="gi-schede">
          {ORE.map(({ id, tour: t }, i) => (
            <article key={id} data-id={id} className="gi-scheda" data-on={i === corrente ? "" : undefined} ref={(el) => el?.toggleAttribute("inert", i !== corrente)}>
              <button type="button" className="gi-mini" onClick={(e) => { ferma(i); onOpen(id, e.currentTarget) }} aria-label={tr(tv.how, l) + ": " + tr(t.name, l)}>
                <Foto src={t.img} sizes="160px" alt="" style={{ objectPosition: t.focus }} loading="lazy" />
              </button>
              <div className="gi-nome">
              <h3>{t.custom ? tr(gi.night, l) : tr(t.name, l)}</h3>
              <p className="gi-prezzo">
                {t.price === null ? <b>{tr(ui.onRequest, l)}</b> : <><span>{tr(ui.from, l)}</span> <b>{euro(t.price, l)}</b> <span>{tr(ui.perCouple, l)}</span></>}
                {t.badge && <em>{tr(t.badge, l)}</em>}
              </p>
              </div>
              <div className="row-links">
                <button type="button" className="btn btn-lava" onClick={() => { ferma(i); onBook(id) }}>{t.custom ? tr(gi.idea, l) : tr(ui.navBook, l)}</button>
                <button type="button" className="btn btn-ghost" onClick={(e) => { ferma(i); onOpen(id, e.currentTarget.closest("article")!.querySelector<HTMLElement>(".gi-mini")!) }}>{tr(tv.how, l)}</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
