// Foto di copertina che si alternano in apertura (dissolvenza + leggero zoom).
import { forwardRef, useEffect, useState } from "react"
import { RISPARMIO } from "@/servizi/leggero"
import { Foto } from "@/comuni/Foto"

/** Su computer: tall = foto verticale, si mostra intera con la stessa foto sfocata ai lati; destra = foto larga accostata a destra, così il titolo non copre i visi. */
type Slide = { src: string; alt: string; focus?: string; tall?: boolean; destra?: boolean }

const EVERY = 5200

export const FotoApertura = forwardRef<HTMLDivElement, { slides: Slide[]; reduced: boolean; label: string }>(function FotoApertura(
  { slides, reduced, label },
  ref,
) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  /** La prima foto è arrivata: da qui sfuma dal viola invece di comparire di colpo. */
  const [arrivata, setArrivata] = useState(false)
  // Ogni foto si carica poco prima del suo turno, non tutte all'apertura del sito.
  const [ready, setReady] = useState(0)
  useEffect(() => {
    if (RISPARMIO) return
    const id = window.setTimeout(() => setReady((r) => Math.max(r, i + 1)), 1500)
    return () => window.clearTimeout(id)
  }, [i])

  useEffect(() => {
    if (paused || RISPARMIO || slides.length < 2) return
    const id = window.setInterval(() => {
      if (!document.hidden) setI((n) => (n + 1) % slides.length)
    }, reduced ? EVERY * 1.6 : EVERY)
    return () => window.clearInterval(id)
  }, [paused, reduced, slides.length])

  return (
    <div className="hero-media">
      <div className="hero-pan" ref={ref} data-arrivata={arrivata ? "" : undefined}>
        {slides.map((s, k) => (
          <div key={s.src} className="hero-slide" data-on={k === i ? "" : undefined} data-tall={s.tall ? "" : undefined} data-destra={s.destra ? "" : undefined} aria-hidden={k === i ? undefined : true}>
            {k <= Math.max(ready, i) && (s.tall || s.destra) && <Foto className="hero-fill" src={s.src} sizes="200px" alt="" loading="lazy" decoding="async" />}
            {k <= Math.max(ready, i) && <Foto
              className="hero-img"
              src={s.src}
              sizes={s.tall ? "(max-width: 899px) 110vw, 60vw" : "(max-width: 899px) 190vw, 100vw"}
              alt={k === i ? s.alt : ""}
              style={{ objectPosition: s.focus }}
              onLoad={k === 0 ? () => setArrivata(true) : undefined}
              onError={k === 0 ? () => setArrivata(true) : undefined}
              fetchPriority={k === 0 ? "high" : undefined}
              decoding="async"
            />}
          </div>
        ))}
      </div>
      <div className="hero-shade" />
      {slides.length > 1 && (
        <div className="hero-dots" role="group" aria-label={label}>
          {slides.map((s, k) => (
            <button
              key={s.src}
              type="button"
              aria-label={String(k + 1)}
              aria-current={k === i ? "true" : undefined}
              onClick={() => {
                setI(k)
                setPaused(true)
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
})
