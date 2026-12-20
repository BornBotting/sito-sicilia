// Foto di copertina che si alternano in apertura (dissolvenza + leggero zoom).
import { forwardRef, useEffect, useState } from "react"

/** tall = foto verticale: su computer si mostra intera, con la stessa foto sfocata ai lati. */
export type Slide = { src: string; alt: string; focus?: string; tall?: boolean }

const EVERY = 5200

export const HeroSlides = forwardRef<HTMLDivElement, { slides: Slide[]; reduced: boolean; label: string }>(function HeroSlides(
  { slides, reduced, label },
  ref,
) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || slides.length < 2) return
    const id = window.setInterval(() => {
      if (!document.hidden) setI((n) => (n + 1) % slides.length)
    }, reduced ? EVERY * 1.6 : EVERY)
    return () => window.clearInterval(id)
  }, [paused, reduced, slides.length])

  return (
    <div className="hero-media">
      <div className="hero-pan" ref={ref}>
        {slides.map((s, k) => (
          <div key={s.src} className="hero-slide" data-on={k === i ? "" : undefined} data-tall={s.tall ? "" : undefined} aria-hidden={k === i ? undefined : true}>
            {s.tall && <img className="hero-fill" src={s.src} alt="" loading={k === 0 ? "eager" : "lazy"} decoding="async" />}
            <img
              className="hero-img"
              src={s.src}
              alt={k === i ? s.alt : ""}
              style={{ objectPosition: s.focus }}
              loading={k === 0 ? "eager" : "lazy"}
              decoding="async"
            />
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
