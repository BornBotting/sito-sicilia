// Menu: sopra l'apertura è una barra trasparente; scorrendo diventa una "pillola" che galleggia.
// Una pillola d'inchiostro segue il puntatore e, a menu compatto, segna la sezione in cui siete:
// ritaglia una copia a colori invertiti delle voci, e i suoi due bordi viaggiano su molle diverse.
import { useEffect, useRef, useState } from "react"
import { LANGS, tr, ui, type Lang } from "../i18n"
import { springStep } from "../motion"

export const SECTIONS = [
  { id: "coppie", label: ui.navCouples },
  { id: "privati", label: ui.navPrivate },
  { id: "chi-siamo", label: ui.navAbout },
  { id: "gruppi", label: ui.navGroups },
]

export function Nav({ lang: l, setLang, active, compact, reduced }: { lang: Lang; setLang: (x: Lang) => void; active: string; compact: boolean; reduced: boolean }) {
  const row = useRef<HTMLDivElement>(null)
  const ink = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState("")
  const [open, setOpen] = useState(false)
  const s = useRef({ l: 0, r: 0, vl: 0, vr: 0, tl: 0, tr: 0, raf: 0, init: false })
  const target = hover || (compact ? active : "")

  useEffect(() => {
    const el = row.current
    const pill = ink.current
    if (!el || !pill) return
    const link = el.querySelector('[data-id="' + target + '"]') as HTMLElement | null
    const W = el.clientWidth
    const st = s.current
    if (link) {
      st.tl = link.offsetLeft
      st.tr = W - (link.offsetLeft + link.offsetWidth)
    } else {
      const mid = st.init ? st.l + (W - st.l - st.r) / 2 : W / 2
      st.tl = mid
      st.tr = W - mid
    }
    const paint = () => (pill.style.clipPath = "inset(0 " + st.r.toFixed(2) + "px 0 " + st.l.toFixed(2) + "px round 999px)")
    if (!st.init || reduced) {
      st.l = st.tl
      st.r = st.tr
      st.init = true
      paint()
      return
    }
    const right = st.tl > st.l
    let last = performance.now()
    cancelAnimationFrame(st.raf)
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      ;[st.l, st.vl] = springStep(st.l, st.vl, st.tl, dt, right ? 150 : 420, right ? 17 : 34)
      ;[st.r, st.vr] = springStep(st.r, st.vr, st.tr, dt, right ? 420 : 150, right ? 34 : 17)
      paint()
      if (Math.abs(st.l - st.tl) + Math.abs(st.r - st.tr) + Math.abs(st.vl) + Math.abs(st.vr) > 0.3) st.raf = requestAnimationFrame(tick)
    }
    st.raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(st.raf)
  }, [target, reduced, compact, l])

  const items = (copy: boolean) =>
    SECTIONS.map((x) => (
      <a
        key={x.id}
        href={"#" + x.id}
        data-id={copy ? undefined : x.id}
        className="nv-link"
        tabIndex={copy ? -1 : undefined}
        aria-current={!copy && active === x.id ? "true" : undefined}
        onMouseEnter={copy ? undefined : () => setHover(x.id)}
        onFocus={copy ? undefined : () => setHover(x.id)}
        onBlur={copy ? undefined : () => setHover("")}
      >
        {tr(x.label, l)}
      </a>
    ))

  return (
    <div className="nv-wrap">
      <nav className="nv" data-compact={compact ? "" : undefined} aria-label={tr(ui.menu, l)}>
        <a href="#inizio" className="brand" aria-label="Anna e Andre">
          <b>Anna e Andre</b>
          <span>{tr(ui.tagline, l)}</span>
        </a>
        <div className="nv-links" ref={row} onMouseLeave={() => setHover("")}>
          {items(false)}
          <div className="nv-ink" ref={ink} aria-hidden="true">
            {items(true)}
          </div>
        </div>
        <div className="langs" role="group" aria-label={tr(ui.langLabel, l)}>
          {LANGS.map((x) => (
            <button key={x} type="button" aria-pressed={x === l} onClick={() => setLang(x)} lang={x}>
              {x.toUpperCase()}
            </button>
          ))}
        </div>
        <button type="button" className="nv-menu" aria-label={tr(ui.menu, l)} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <i />
          <i />
        </button>
        <div className="nv-drop" data-open={open ? "" : undefined}>
          {SECTIONS.map((x) => (
            <a key={x.id} href={"#" + x.id} tabIndex={open ? 0 : -1} aria-current={active === x.id ? "true" : undefined} onClick={() => setOpen(false)}>
              {tr(x.label, l)}
            </a>
          ))}
        </div>
      </nav>
    </div>
  )
}
