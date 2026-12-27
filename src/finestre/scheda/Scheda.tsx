// Scheda di dettaglio del tour: parte esattamente sopra la card da cui nasce e si allarga al suo posto
// (e torna a rimpicciolirsi sulla card quando si chiude).
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { Foto } from "@/comuni/Foto"
import { Icona } from "@/comuni/Icona"
import { ListaExtra } from "@/comuni/ListaExtra"
import { gi, si, tp, ui } from "@/dati/testi"
import { EXTRAS, type CoupleTour } from "@/dati/tour"
import { useFinestra } from "@/finestre/useFinestra"
import { linkWhatsApp } from "@/servizi/contatti"
import { tr, type Lang } from "@/servizi/lingua"
import { euro } from "@/servizi/prezzi"
import "./scheda.css"

export type Rect = { left: number; top: number; width: number; height: number }

export function Scheda({
  tour: t,
  conGuida,
  from,
  lang: l,
  reduced,
  getRect,
  onClosed,
  onBook,
  onPagina,
  coperta,
}: {
  tour: CoupleTour
  /** Il posto si può visitare anche con una guida sola: prezzo (null = su preventivo) e prenotazione. */
  conGuida?: { price: number | null; onBook: () => void }
  from: Rect
  lang: Lang
  reduced: boolean
  getRect: () => Rect | null
  onClosed: () => void
  onBook: () => void
  /** Il tour passo per passo: per ora apre l'avviso "in via di sviluppo" (la pagina c'è già, vedi tourHref in src/dati/tour.ts). */
  onPagina: () => void
  /** C'è un'altra finestra aperta sopra la scheda. */
  coperta: boolean
}) {
  const [st, setSt] = useState("from")
  const [rect, setRect] = useState(from)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const [vp, setVp] = useState({ w: 1440, h: 900 })

  useLayoutEffect(() => {
    const fit = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    fit()
    window.addEventListener("resize", fit)
    let r2 = 0
    const r1 = requestAnimationFrame(() => (r2 = requestAnimationFrame(() => setSt("open"))))
    return () => {
      cancelAnimationFrame(r1)
      cancelAnimationFrame(r2)
      window.removeEventListener("resize", fit)
    }
  }, [])

  const close = useCallback(() => {
    const r = getRect()
    if (r) setRect(r)
    setSt("closing")
    window.setTimeout(onClosed, reduced ? 10 : 680)
  }, [getRect, onClosed, reduced])
  useFinestra(close, !coperta)

  useEffect(() => {
    if (st === "open") closeBtn.current?.focus({ preventScroll: true })
  }, [st])

  const small = vp.w < 860
  // Stretta anche su computer: foto in cima e testo sotto
  const W = small ? vp.w - 20 : Math.min(540, vp.w - 40)
  const H = small ? vp.h - 20 : Math.min(760, vp.h - 40)
  const box: CSSProperties = st === "open" ? { left: (vp.w - W) / 2, top: (vp.h - H) / 2, width: W, height: H, borderRadius: 30 } : { ...rect, borderRadius: 26 }
  const wa = linkWhatsApp(tr(ui.waHello, l) + " (" + tr(t.name, l) + ")")

  return (
    <>
      <div className="sh-veil" data-st={st} onClick={close} />
      <div className="sh" data-id={t.id} data-st={st} style={box} role="dialog" aria-modal="true" aria-label={tr(t.name, l)} lang={l}>
        <div className="sh-media">
          <Foto src={t.img} sizes="(max-width: 859px) 100vw, 540px" alt="" style={{ objectPosition: t.focus }} />
          <div className="sh-cap">
            <h3>{tr(t.name, l)}</h3>
          </div>
          {t.credito && (
            <p className="sh-credito">
              {tr(ui.photo, l)}: <a href={t.credito.fonte} target="_blank" rel="noreferrer">{t.credito.autore}</a>, <a href={t.credito.link} target="_blank" rel="noreferrer">{t.credito.licenza}</a>
            </p>
          )}
        </div>
        <button type="button" className="sh-x" ref={closeBtn} onClick={close} aria-label={tr(ui.close, l)}>
          <Icona name="close" />
        </button>
        <div className="sh-body">
          <span className="pill">{tr(gi.title, l)}</span>
          <h2>{tr(t.name, l)}</h2>
          {t.badge && <span className="tag tag-gold">{tr(t.badge, l)}</span>}
          <p>{tr(t.text, l)}</p>
          <div className="sh-meta">
            <div>
              <span>{t.price ? tr(ui.from, l) : tr(ui.price, l)}</span>
              <b>{t.price ? euro(t.price, l) : tr(ui.onRequest, l)}</b>
              {t.price && <small>{tr(ui.perCouple, l)}</small>}
            </div>
            <div>
              <span>{tr(conGuida ? si.where : ui.duration, l)}</span>
              <b>{t.custom ? tr(t.level, l) : "3-4 h"}</b>
            </div>
            {!t.custom && (
              <div>
                <span>{tr(ui.level, l)}</span>
                <b>{tr(t.level, l)}</b>
              </div>
            )}
            <div>
              <span>{tr(ui.guides, l)}</span>
              <b>Anna e Andre</b>
            </div>
          </div>
          <ul className="sh-list">
            <li>{tr(t.includes, l)}</li>
            {t.variants && <li>{t.variants.map((v) => tr(v, l)).join(" · ")}</li>}
            <li>{tr(ui.dietIncluded, l)}</li>
          </ul>
          {!t.custom && (
            <div className="sh-extras">
              <h4>{tr(ui.extrasTitle, l)}</h4>
              <ListaExtra extra={EXTRAS.filter((x) => x.price)} lang={l} />
              <p>{tr(ui.extrasText, l)}</p>
            </div>
          )}
          {t.slug[l] && (
            <button type="button" className="sh-full sh-passi" onClick={onPagina}>
              {tr(tp.full, l)}
              <Icona name="arrow" />
            </button>
          )}
          {conGuida && (
            <button type="button" className="sh-full" onClick={conGuida.onBook}>
              {tr(si.private, l) + ", " + tr(si.privateSub, l).toLowerCase() + ": " + (conGuida.price === null ? tr(ui.onRequest, l) : euro(conGuida.price, l))}
              <Icona name="arrow" />
            </button>
          )}
          <div className="sh-act">
            <button type="button" className="btn btn-lava" onClick={onBook}>
              {t.custom && !conGuida ? tr(ui.requestQuote, l) : tr(ui.customize, l)}
            </button>
            <a className="btn btn-ghost" href={wa} target="_blank" rel="noopener">
              <Icona name="whatsapp" />
              {tr(ui.askQuestion, l)}
            </a>
          </div>
        </div>
      </div>
    </>
  )
}
