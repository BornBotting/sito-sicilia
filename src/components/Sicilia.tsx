// Il resto della Sicilia: un rilievo dell'isola con i luoghi segnati in oro.
// Arrivando la camera si alza dall'Etna fino a mostrare tutta l'isola; scegliendo un luogo ci vola sopra.
import { useEffect, useRef, useState } from "react"
import { si, tr, ui, type Lang, type T } from "../i18n"
import { GIA_SUL_SITO, LUOGHI, PREZZI_DI_PROVA } from "../luoghi"
import { euro } from "./Booking"
import type { Isola, Mira } from "./tre/isola"
import { regolatore, useVicinanza } from "./tre/usaScena"

const PUNTI: { id: string; name: T; lon: number; lat: number }[] = [...GIA_SUL_SITO, ...LUOGHI]
/** Da questa larghezza la scheda sta sopra il rilievo, a destra. */
const LARGO = 900

export function Sicilia({ lang: l, reduced, paused, onBook, onTour }: { lang: Lang; reduced: boolean; paused: boolean; onBook: (kind: "couple" | "private", id: string) => void; onTour: (id: string) => void }) {
  const palco = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const spilli = useRef<Record<string, HTMLButtonElement | null>>({})
  const { vicina, visibile } = useVicinanza(palco)
  const [senza, setSenza] = useState(false)
  const [scelto, setScelto] = useState<string | null>(null)
  const acceso = useRef(false)
  acceso.current = visibile && !paused
  const ora = useRef(scelto)
  ora.current = scelto
  const inquadra = useRef<(subito?: boolean) => void>(() => {})

  useEffect(() => {
    if (!vicina) return
    let vivo = true
    let spegni = () => {}
    const c = tela.current!, box = palco.current!

    const avvia = (isola: Isola) => {
      const dove = new Map(PUNTI.map((p) => [p.id, isola.punto(p.lon, p.lat)]))
      const etna = dove.get("etna")!
      let w = 0, h = 0, arrivata = false
      const mira = (): Mira => {
        const lato = w >= LARGO ? 0.36 : 0
        const p = ora.current && dove.get(ora.current)
        if (!p) return isola.intera(lato)
        const r = w >= LARGO ? 3.4 : 3.1
        return { x: p.x + lato * r * 0.32 * (w / h), z: p.z + 0.1, r, alto: 0.72 }
      }
      const misura = () => {
        w = c.clientWidth
        h = c.clientHeight
        isola.misura(w, h)
      }
      inquadra.current = (subito) => {
        if (arrivata) isola.vai(mira(), subito || reduced ? 0 : 1.5)
      }
      misura()
      isola.vai({ x: etna.x, z: etna.z, r: 1.5, alto: 0.5 }, 0)
      const regola = regolatore(isola, misura)
      const inizio = performance.now()
      let raf = 0, ultimo = 0, tocco = false, x0 = 0, y0 = 0, g0 = 0, fermo = false
      const giro = (adesso: number) => {
        raf = requestAnimationFrame(giro)
        if (!acceso.current || document.hidden) return void (ultimo = 0)
        const r = box.getBoundingClientRect()
        if (!arrivata && r.top < innerHeight * 0.55) {
          arrivata = true
          isola.vai(mira(), reduced ? 0 : 3)
        }
        const dt = ultimo ? Math.min(0.05, (adesso - ultimo) / 1000) : 0.016
        ultimo = adesso
        if (!tocco) isola.giro *= 0.94
        // Con le animazioni ridotte l'immagine cambia solo quando serve.
        const muove = isola.inVolo || Math.abs(isola.giro) > 0.05 || !fermo
        if (reduced && !muove) return
        fermo = !isola.inVolo
        regola(adesso)
        isola.disegna(reduced ? 0 : (adesso - inizio) / 1000, reduced ? 1 : dt)
        disponi()
      }
      // Nomi: a destra del punto, o a sinistra se a destra c'è già qualcosa; altrimenti resta solo il punto.
      const disponi = () => {
        const presi: number[][] = []
        const ordine = [...PUNTI].sort((a, b) => +(b.id === ora.current) - +(a.id === ora.current))
        const pos = new Map(PUNTI.map((p) => [p.id, isola.proietta(dove.get(p.id)!)]))
        for (const p of ordine) {
          const q = pos.get(p.id)!
          presi.push([q.x * w - 8, q.y * h - 8, q.x * w + 8, q.y * h + 8])
        }
        for (const p of ordine) {
          const el = spilli.current[p.id]
          if (!el) continue
          const q = pos.get(p.id)!, x = q.x * w, y = q.y * h
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
          const fuori = x < 0 || y < 0 || x > w || y > h
          el.style.visibility = fuori ? "hidden" : ""
          const largo = (el.lastElementChild as HTMLElement).offsetWidth
          const prova = (x1: number) => {
            const b = [x1, y - 13, x1 + largo, y + 13]
            const libero = x1 > 4 && x1 + largo < w - 4 && !presi.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])
            if (libero) presi.push(b)
            return libero
          }
          el.dataset.nome = fuori ? "no" : prova(x + 13) ? "dx" : prova(x - 13 - largo) ? "sx" : "no"
        }
      }
      const giu = (e: PointerEvent) => {
        if ((e.target as HTMLElement).closest("button, a")) return
        tocco = true
        x0 = e.clientX
        y0 = e.clientY
        g0 = isola.giro
      }
      const muovi = (e: PointerEvent) => {
        if (tocco) isola.giro = Math.max(-40, Math.min(40, g0 - (e.clientX - x0) * 0.12))
      }
      const su = (e: PointerEvent) => {
        // Un tocco sul mare o sulla terra, senza trascinare, riporta a tutta l'isola.
        if (tocco && e.type === "pointerup" && Math.hypot(e.clientX - x0, e.clientY - y0) < 8) setScelto(null)
        tocco = false
      }
      box.addEventListener("pointerdown", giu)
      window.addEventListener("pointermove", muovi)
      window.addEventListener("pointerup", su)
      window.addEventListener("pointercancel", su)
      const ro = new ResizeObserver(() => {
        misura()
        fermo = false
        inquadra.current(true)
      })
      ro.observe(c)
      raf = requestAnimationFrame(giro)
      spegni = () => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        inquadra.current = () => {}
        box.removeEventListener("pointerdown", giu)
        window.removeEventListener("pointermove", muovi)
        window.removeEventListener("pointerup", su)
        window.removeEventListener("pointercancel", su)
        isola.chiudi()
      }
    }
    import("./tre/isola")
      .then((m) => m.Isola.crea(c))
      .then((i) => (vivo ? avvia(i) : i.chiudi()))
      .catch(() => vivo && setSenza(true)) // Niente WebGL: restano i nomi e le schede.
    return () => {
      vivo = false
      spegni()
    }
  }, [vicina, reduced])

  useEffect(() => inquadra.current(), [scelto])

  const scegli = (id: string) => setScelto((s) => (s === id ? null : id))
  const p = LUOGHI.find((x) => x.id === scelto)
  const gia = GIA_SUL_SITO.find((x) => x.id === scelto)

  return (
    <section className="si" id="sicilia" aria-labelledby="si-title">
      <div className="wrap si-testa" data-rv="">
        <h2 id="si-title">{tr(si.title, l)}</h2>
        <p>{tr(si.text, l)}</p>
      </div>
      <div className="si-corpo" data-piatta={senza ? "" : undefined}>
        {!senza && (
          <div className="si-palco" ref={palco}>
            <canvas ref={tela} aria-hidden="true" />
            {PUNTI.map((x) => (
              <button key={x.id} type="button" className="si-punto" tabIndex={-1} aria-hidden="true" data-nome="no" data-on={scelto === x.id ? "" : undefined} ref={(el) => (spilli.current[x.id] = el)} onClick={() => scegli(x.id)}>
                <i />
                <span>{tr(x.name, l)}</span>
              </button>
            ))}
            {scelto && (
              <button type="button" className="si-intera" onClick={() => setScelto(null)}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" /></svg>
                {tr(si.whole, l)}
              </button>
            )}
          </div>
        )}
        <div className="wrap si-lato">
          <div className="si-nomi">
            {PUNTI.map((x) => (
              <button key={x.id} type="button" aria-pressed={scelto === x.id} onClick={() => scegli(x.id)}>{tr(x.name, l)}</button>
            ))}
            <button type="button" className="si-altro" onClick={() => onBook("couple", "tailor-made")}>{tr(si.other, l)}</button>
          </div>
          <div className="si-scheda" aria-live="polite">
            {p ? (
              <div key={p.id} className="si-dentro">
                <h3>{tr(p.name, l)}</h3>
                <p>{tr(p.text, l)}</p>
                <div className="si-modi">
                  {([["couple", si.couple, si.coupleSub, p.coppia], ["private", si.private, si.privateSub, p.privato]] as const).map(([k, nome, sotto, prezzo]) => (
                    <button key={k} type="button" onClick={() => onBook(k, p.id)}>
                      <span><b>{tr(nome, l)}</b>{tr(sotto, l)}</span>
                      <em>{prezzo === null ? tr(ui.onRequest, l) : euro(prezzo, l)}{PREZZI_DI_PROVA && <small>{tr(si.trial, l)}</small>}</em>
                    </button>
                  ))}
                </div>
              </div>
            ) : gia ? (
              <div key={gia.id} className="si-dentro">
                <h3>{tr(gia.name, l)}</h3>
                <p>{tr(gia.id === "etna" ? si.etnaText : si.aciText, l)}</p>
                {gia.id === "etna" ? (
                  <a className="btn btn-lava" href="#etna">{tr(si.toDay, l)}</a>
                ) : (
                  <button type="button" className="btn btn-lava" onClick={() => onTour("avventura-acqua")}>{tr(ui.navBook, l)}</button>
                )}
              </div>
            ) : (
              <p className="si-invito">{tr(si.pick, l)}</p>
            )}
          </div>
        </div>
      </div>
      {!senza && <p className="wrap si-nota">{tr(si.credit, l)}</p>}
    </section>
  )
}
