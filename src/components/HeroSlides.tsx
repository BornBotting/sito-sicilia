// Foto di copertina che si alternano in apertura (dissolvenza + leggero zoom).
import { forwardRef, useEffect, useState } from "react"

export type Slide = { src: string; alt: string; focus?: string }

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
          <img
            key={s.src}
            className="hero-img"
            data-on={k === i ? "" : undefined}
            src={s.src}
            alt={k === i ? s.alt : ""}
            aria-hidden={k === i ? undefined : true}
            style={{ objectPosition: s.focus }}
            loading={k === 0 ? "eager" : "lazy"}
            decoding="async"
          />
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
