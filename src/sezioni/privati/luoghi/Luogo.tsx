// La scena di un luogo, dentro Privati.tsx: toccando Pantalica, Noto Antica, Cavagrande o Vendicari sulla mappa ci si scende dentro.
// In basso la scheda del posto, come nell'Etna: usa gli stili di giorno.css (gi-...), quindi stesso aspetto e stessi pulsanti.
import { useEffect, useRef, useState } from "react"
import { Foto } from "@/comuni/Foto"
import { SCHEDE } from "@/dati/luoghi"
import { tv, ui } from "@/dati/testi"
import { RISPARMIO } from "@/servizi/leggero"
import { tr, type Lang } from "@/servizi/lingua"
import { euro } from "@/servizi/prezzi"
import { TornaAllaSicilia } from "@/sezioni/privati/scena3d/TornaAllaSicilia"
import { daSaltare, regolatore, useVicinanza } from "@/sezioni/privati/scena3d/scena"
import type { Paesaggio } from "./paesaggio"
import "@/sezioni/privati/giorno/giorno.css"
import "./luogo.css"

export type ConScena = "pantalica" | "noto-antica" | "cavagrande" | "vendicari"
/** I luoghi che hanno una scena. Per aggiungerne uno: un file con la classe Scena, una riga qui, e una tinta in luogo.css. */
const SCENE: Record<ConScena, () => Promise<{ Scena: new (c: HTMLCanvasElement) => Paesaggio }>> = {
  pantalica: () => import("./anapo"),
  "noto-antica": () => import("./noto-antica"),
  cavagrande: () => import("./cavagrande"),
  vendicari: () => import("./vendicari"),
}
export const conScena = (id: string): id is ConScena => id in SCENE
/** Scarica in anticipo il disegno di tutti i luoghi: al tocco è già qui. */
export const scaricaScene = () => void Promise.all(Object.values(SCENE).map((s) => s())).catch(() => {})

/** Quanto ci mette il luogo a spuntare e la camera a scenderci dentro, in secondi. */
const ENTRATA = 3.4

type Props = {
  id: ConScena
  lang: Lang
  reduced: boolean
  paused: boolean
  /** La vista è dentro il luogo. */
  attiva: boolean
  onIndietro: () => void
  onOpen: (id: string, foto: HTMLElement) => void
  onBook: (id: string) => void
}

export function Luogo({ id, lang: l, reduced, paused, attiva, onIndietro, onOpen, onBook }: Props) {
  const t = SCHEDE.find((x) => x.id === id)!
  const box = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const mini = useRef<HTMLButtonElement>(null)
  const { visibile } = useVicinanza(box)
  const [stato, setStato] = useState<"attesa" | "pronta" | "senza">("attesa")
  const acceso = useRef(false)
  acceso.current = visibile && !paused

  useEffect(() => {
    if (RISPARMIO) return setStato("senza")
    let vivo = true, spegni = () => {}
    const el = box.current!, c = tela.current!
    const avvia = (scena: Paesaggio) => {
      const misura = () => scena.misura(c.clientWidth, c.clientHeight)
      const regola = regolatore(scena, misura)
      let raf = 0, ultimo = 0, tempo = 0, entrata = reduced ? 1 : 0, disegnata = false
      let tocco = false, x0 = 0, g0 = 0
      const giro = (adesso: number) => {
        raf = requestAnimationFrame(giro)
        if (!acceso.current || document.hidden) return void (ultimo = 0)
        if (daSaltare(adesso, ultimo)) return
        const dt = ultimo ? Math.min(0.1, (adesso - ultimo) / 1000) : 0.016
        ultimo = adesso
        // Con le animazioni ridotte la scena è ferma: si ridisegna solo se la si gira o cambia misura.
        if (reduced && disegnata && !tocco && Math.abs(scena.giro) < 0.05) return
        disegnata = true
        if (!reduced) tempo += dt
        entrata = Math.min(1, entrata + dt / ENTRATA)
        if (!tocco) scena.giro *= 0.93
        regola(adesso)
        scena.disegna(tempo, entrata)
      }
      // Il dito che si muove di lato gira lo sguardo; in verticale la pagina scorre come sempre.
      const giu = (e: PointerEvent) => {
        if ((e.target as HTMLElement).closest("button, a")) return
        tocco = true
        x0 = e.clientX
        g0 = scena.giro
      }
      const muovi = (e: PointerEvent) => {
        if (tocco) scena.giro = Math.max(-9, Math.min(9, g0 - (e.clientX - x0) * 0.05))
      }
      const su = () => (tocco = false)
      el.addEventListener("pointerdown", giu)
      window.addEventListener("pointermove", muovi)
      window.addEventListener("pointerup", su)
      window.addEventListener("pointercancel", su)
      const ro = new ResizeObserver(() => {
        misura()
        disegnata = false
      })
      ro.observe(c)
      misura()
      scena.disegna(0, entrata)
      raf = requestAnimationFrame(giro)
      setStato("pronta")
      spegni = () => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        el.removeEventListener("pointerdown", giu)
        window.removeEventListener("pointermove", muovi)
        window.removeEventListener("pointerup", su)
        window.removeEventListener("pointercancel", su)
        scena.chiudi()
      }
    }
    SCENE[id]()
      .then((m) => new m.Scena(c).prepara())
      .then((s) => (vivo ? avvia(s) : s.chiudi()))
      .catch(() => vivo && setStato("senza")) // Niente WebGL o niente rete: resta la foto.
    return () => {
      vivo = false
      spegni()
    }
  }, [id, reduced])

  return (
    <div className="gi lg" id="luogo" data-luogo={id} ref={box} data-stato={stato} role="group" aria-label={tr(t.name, l)}>
      {stato === "senza" && <Foto className="gi-foto" data-on="" src={t.img} sizes="100vw" alt="" style={{ objectPosition: t.focus }} />}
      <canvas ref={tela} aria-hidden="true" />
      <TornaAllaSicilia lang={l} onClick={onIndietro} />
      <div className="gi-pannello">
        <article className="gi-scheda" data-id={t.id} data-on={attiva ? "" : undefined}>
          <button type="button" className="gi-mini" ref={mini} onClick={(e) => onOpen(t.id, e.currentTarget)} aria-label={tr(tv.how, l) + ": " + tr(t.name, l)}>
            <Foto src={t.img} sizes="160px" alt="" style={{ objectPosition: t.focus }} />
          </button>
          <div className="gi-nome">
            <h3>{tr(t.name, l)}</h3>
            <p className="gi-prezzo">
              {t.price === null ? <b>{tr(ui.onRequest, l)}</b> : <><span>{tr(ui.from, l)}</span> <b>{euro(t.price, l)}</b> <span>{tr(ui.perCouple, l)}</span></>}
            </p>
            {t.badge && <p className="gi-prezzo lg-nota"><em>{tr(t.badge, l)}</em></p>}
          </div>
          <div className="row-links">
            <button type="button" className="btn btn-lava" onClick={() => onBook(t.id)}>{tr(ui.navBook, l)}</button>
            <button type="button" className="btn btn-ghost" onClick={() => onOpen(t.id, mini.current!)}>{tr(tv.how, l)}</button>
          </div>
        </article>
      </div>
    </div>
  )
}
