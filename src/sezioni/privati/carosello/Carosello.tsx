// Carosello 3D curvo delle esperienze, su una molla. Si trascina, si lancia, si usano le frecce
// (tastiera o pulsanti) e gira da solo; fa il giro in entrambe le direzioni. Toccando la card centrale si apre la scheda.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent as RMouseEvent, type PointerEvent as RPointerEvent } from "react"
import type { CoupleTour } from "@/dati/tour"
import { ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import { springStep } from "@/servizi/moto"
import { Foto } from "@/comuni/Foto"
import { Icona } from "@/comuni/Icona"
import { cardPose, loopOffset } from "./curva"
import "./carosello.css"

const CW = 372
const CH = 500
/** Sul telefono la scheda è più bassa (vedi carosello.css), così la mappa resta in vista. */
const CH_TEL = 430

export function Carosello({
  tours,
  lang: l,
  reduced,
  hidden,
  paused,
  etichetta,
  prezzo,
  mostra,
  onAttiva,
  onOpen,
}: {
  tours: CoupleTour[]
  lang: Lang
  reduced: boolean
  hidden: number
  paused: boolean
  etichetta: string
  prezzo: (t: CoupleTour) => string
  /** Scheda da portare al centro; cambia oggetto a ogni richiesta. */
  mostra: { id: string } | null
  /** La scheda al centro è cambiata; dito = l'ha spostata chi guarda. */
  onAttiva: (id: string, dito: boolean) => void
  onOpen: (i: number, el: HTMLElement) => void
}) {
  const n = tours.length
  const start = 0
  const stage = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const m = useRef({ pos: start, v: 0, target: start, k: 1, gap1: 330, gap2: 236, raf: 0, last: 0, drag: false, sx: 0, sp: 0, moved: 0, vx: 0, lx: 0, lt: 0, hover: false, visible: true, toccato: false })
  const [active, setActive] = useState(start)
  const [h, setH] = useState(560)

  const paint = useCallback(() => {
    const st = m.current
    for (let i = 0; i < n; i++) {
      const el = cards.current[i]
      if (!el) continue
      const d = loopOffset(i, st.pos, n)
      const p = cardPose(d, st.gap1, st.gap2)
      el.style.transform = "translate3d(" + p.x.toFixed(2) + "px,0," + p.z.toFixed(1) + "px) rotateY(" + p.rotate.toFixed(2) + "deg) scale(" + (p.scale * st.k).toFixed(4) + ")"
      el.style.opacity = String(p.opacity)
      el.style.zIndex = String(100 - Math.round(Math.abs(d) * 10))
      el.style.pointerEvents = p.opacity < 0.5 ? "none" : ""
      if (Math.abs(d) < 0.5) el.setAttribute("data-center", "")
      else el.removeAttribute("data-center")
    }
  }, [n])

  const run = useCallback(() => {
    const st = m.current
    cancelAnimationFrame(st.raf)
    st.last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - st.last) / 1000)
      st.last = now
      if (!st.drag) {
        if (reduced) {
          st.pos = st.target
          st.v = 0
        } else [st.pos, st.v] = springStep(st.pos, st.v, st.target, dt, 120, 21)
      }
      paint()
      if (st.drag || Math.abs(st.pos - st.target) > 0.0005 || Math.abs(st.v) > 0.0005) st.raf = requestAnimationFrame(tick)
      else {
        st.pos = st.target
        paint()
      }
    }
    st.raf = requestAnimationFrame(tick)
  }, [paint, reduced])

  const avvisa = useRef(onAttiva)
  avvisa.current = onAttiva

  const go = useCallback(
    (t: number, dito = true) => {
      const i = ((Math.round(t) % n) + n) % n
      m.current.target = t
      setActive(i)
      if (dito) m.current.toccato = true
      avvisa.current(tours[i].id, dito)
      run()
    },
    [n, run, tours],
  )
  const step = useCallback((dir: number, dito = true) => go(Math.round(m.current.target) + dir, dito), [go])
  const goTo = useCallback(
    (i: number) => {
      const r = Math.round(m.current.target)
      go(r + Math.round(loopOffset(i, r, n)))
    },
    [go, n],
  )

  // Una scelta fatta sulla mappa porta qui la sua scheda.
  useEffect(() => {
    const i = mostra ? tours.findIndex((t) => t.id === mostra.id) : -1
    if (i < 0) return
    const st = m.current, r = Math.round(st.target)
    st.toccato = true
    st.target = r + Math.round(loopOffset(i, r, n))
    setActive(i)
    run()
  }, [mostra, tours, n, run])

  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const fit = () => {
      const W = el.clientWidth
      const st = m.current
      const cw = W < 760 ? Math.min(300, W * 0.62) : Math.max(260, Math.min(CW, W * 0.27))
      st.k = cw / CW
      st.gap1 = W < 760 ? cw * 0.74 : cw * 0.875
      st.gap2 = W < 760 ? cw * 0.56 : cw * 0.7
      setH(Math.round((W < 760 ? CH_TEL : CH) * st.k + 24))
      paint()
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [paint])

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const io = new IntersectionObserver((es) => (m.current.visible = es[0]?.isIntersecting ?? true))
    io.observe(el)
    const t = window.setInterval(() => {
      const st = m.current
      if (reduced || paused || st.toccato || st.hover || st.drag || !st.visible || document.hidden) return
      step(1, false)
    }, 4200)
    return () => {
      window.clearInterval(t)
      io.disconnect()
    }
  }, [reduced, paused, step])

  useEffect(() => () => cancelAnimationFrame(m.current.raf), [])

  const down = (e: RPointerEvent) => {
    if (e.button !== 0) return
    const st = m.current
    st.drag = true
    st.sx = e.clientX
    st.sp = st.pos
    st.moved = 0
    st.vx = 0
    st.lx = e.clientX
    st.lt = performance.now()
    run()
  }
  const move = (e: RPointerEvent) => {
    const st = m.current
    if (!st.drag) return
    const dx = e.clientX - st.sx
    st.moved = Math.max(st.moved, Math.abs(dx))
    if (st.moved > 6) {
      stage.current?.setAttribute("data-drag", "")
      if (!stage.current?.hasPointerCapture(e.pointerId)) stage.current?.setPointerCapture(e.pointerId)
    }
    const prima = Math.round(st.pos)
    st.pos = st.sp - dx / st.gap1
    // Trascinando, la mappa accende subito il posto della scheda che passa al centro.
    if (Math.round(st.pos) !== prima) avvisa.current(tours[((Math.round(st.pos) % n) + n) % n].id, false)
    const now = performance.now()
    const dt = Math.max(1, now - st.lt)
    st.vx = 0.8 * ((e.clientX - st.lx) / dt) + 0.2 * st.vx
    st.lx = e.clientX
    st.lt = now
  }
  const up = () => {
    const st = m.current
    if (!st.drag) return
    st.drag = false
    stage.current?.removeAttribute("data-drag")
    if (st.moved > 6) {
      st.v = (-st.vx * 1000) / st.gap1
      go(Math.round(st.pos - st.vx * 0.35))
      window.setTimeout(() => (st.moved = 0), 0)
    } else run()
  }
  const clickCard = (i: number, e: RMouseEvent) => {
    e.stopPropagation()
    if (m.current.moved > 6) return
    const card = cards.current[i]
    if (i === active && card && Math.abs(m.current.pos - m.current.target) < 0.05) onOpen(i, card)
    else goTo(i)
  }
  const now = tours[active]

  return (
    <>
      <div
        className="cf"
        ref={stage}
        style={{ height: h }}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={etichetta}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onMouseEnter={() => (m.current.hover = true)}
        onMouseLeave={() => (m.current.hover = false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1)
          else if (e.key === "ArrowLeft") step(-1)
          else if (e.key === "Enter" && e.target === stage.current) {
            const c = cards.current[active]
            if (c) onOpen(active, c)
          } else return
          e.preventDefault()
        }}
      >
        {tours.map((t, i) => (
          <div
            key={t.id}
            ref={(el) => {
              cards.current[i] = el
            }}
            data-id={t.id}
            className={"cf-card" + (t.custom ? " cf-custom" : "")}
            data-hide={hidden === i ? "" : undefined}
            role="group"
            aria-roledescription="slide"
            aria-label={i + 1 + " / " + n + ": " + tr(t.name, l)}
            aria-hidden={i !== active ? "true" : undefined}
            onClick={(e) => clickCard(i, e)}
          >
            <Foto className="cf-img" src={t.img} sizes="(max-width: 759px) 320px, 640px" loading="lazy" alt="" draggable={false} style={{ objectPosition: t.focus }} />
            <Foto className="cf-blur" src={t.img} sizes="100px" loading="lazy" alt="" aria-hidden="true" draggable={false} style={{ objectPosition: t.focus }} />
            <div className="cf-shade" />
            {t.badge && <span className="tag tag-gold cf-badge">{tr(t.badge, l)}</span>}
            <div className="cf-body">
              <div className="cf-head">
                <h3>{tr(t.name, l)}</h3>
                <span className="cf-price">{prezzo(t)}</span>
              </div>
              <p>{tr(t.text, l)}</p>
              <div className="cf-chips">
                <span>{t.custom ? tr(t.level, l) : "3-4 h"}</span>
                {!t.custom && <span>{tr(t.level, l)}</span>}
                <span>{tr(t.includes, l)}</span>
              </div>
              <button type="button" className="cf-explore" tabIndex={i === active ? 0 : -1}>
                {tr(ui.discover, l)}
                <Icona name="arrow" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <span className="sr" aria-live="polite">{tr(now.name, l) + ", " + prezzo(now)}</span>
      <div className="cf-ctrl">
        <button type="button" className="cf-arrow" aria-label={tr(ui.prev, l)} onClick={() => step(-1)}>
          <span style={{ transform: "scaleX(-1)", display: "grid" }}>
            <Icona name="arrow" />
          </span>
        </button>
        <div className="cf-dots" aria-hidden="true">
          {tours.map((t, i) => (
            <i key={t.id} data-on={i === active ? "" : undefined} />
          ))}
        </div>
        <button type="button" className="cf-arrow" aria-label={tr(ui.next, l)} onClick={() => step(1)}>
          <Icona name="arrow" />
        </button>
      </div>
    </>
  )
}
