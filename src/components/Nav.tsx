// Menu: sopra l'apertura è una barra trasparente; scorrendo diventa una "pillola" che galleggia.
// Una pillola d'inchiostro segue il puntatore e, a menu compatto, segna la sezione in cui siete:
// ritaglia una copia a colori invertiti delle voci, e i suoi due bordi viaggiano su molle diverse.
import { useEffect, useRef, useState } from "react"
import { LANGS, tr, ui, type Lang } from "../i18n"
import { Icon } from "./Icon"
import { springStep } from "../motion"

export const SECTIONS = [
  { id: "chi-siamo", label: ui.navAbout, short: ui.navAboutShort },
  { id: "privati", label: ui.navPrivate, short: ui.navPrivateShort },
  { id: "coppie", label: ui.navCouples, short: ui.navCouplesShort },
  { id: "gruppi", label: ui.navGroups, short: ui.navGroupsShort },
]

export function Nav({ lang: l, setLang, active, compact, reduced, wa }: { /** Collegamento a WhatsApp: sul telefono sta qui, al posto del tondo. */ wa: string; lang: Lang; setLang: (x: Lang) => void; active: string; compact: boolean; reduced: boolean }) {
  const row = useRef<HTMLDivElement>(null)
  const ink = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState("")
  const [open, setOpen] = useState(false)
  const s = useRef({ l: 0, r: 0, vl: 0, vr: 0, tl: 0, tr: 0, raf: 0, init: false })
  const [size, setSize] = useState(0)
  const nav = useRef<HTMLElement>(null)
  // Sopra l'apertura nessuna sezione è "corrente".
  const cur = compact ? active : ""
  const target = hover || cur

  // Ricalcola la pillola quando le voci cambiano larghezza (font caricati, cambio lingua, finestra ridimensionata).
  useEffect(() => {
    const el = row.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize((n) => n + 1))
    Array.from(el.children).forEach((c) => ro.observe(c))
    ro.observe(el)
    return () => ro.disconnect()
  }, [l])

  // Il menu a tendina si chiude con Esc, toccando fuori o allargando la finestra.
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    const out = (e: PointerEvent) => !nav.current?.contains(e.target as Node) && setOpen(false)
    const wide = () => window.innerWidth >= 980 && setOpen(false)
    window.addEventListener("keydown", key)
    window.addEventListener("pointerdown", out)
    window.addEventListener("resize", wide)
    return () => {
      window.removeEventListener("keydown", key)
      window.removeEventListener("pointerdown", out)
      window.removeEventListener("resize", wide)
    }
  }, [open])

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
  }, [target, reduced, compact, l, size])

  const items = (copy: boolean) =>
    SECTIONS.map((x) => (
      <a
        key={x.id}
        href={"#" + x.id}
        data-id={copy ? undefined : x.id}
        className="nv-link"
        tabIndex={copy ? -1 : undefined}
        aria-current={!copy && cur === x.id ? "true" : undefined}
        onMouseEnter={copy ? undefined : () => setHover(x.id)}
        onFocus={copy ? undefined : () => setHover(x.id)}
        onBlur={copy ? undefined : () => setHover("")}
        aria-label={copy ? undefined : tr(x.label, l)}
      >
        <span className="lbl-long">{tr(x.label, l)}</span>
        <span className="lbl-short" aria-hidden="true">{tr(x.short, l)}</span>
      </a>
    ))

  return (
    <div className="nv-wrap">
      <nav className="nv" ref={nav} data-compact={compact ? "" : undefined} aria-label={tr(ui.menu, l)}>
        <a href="#inizio" className="brand" aria-label="Anna e Andre">
          <img className="brand-logo" src={import.meta.env.BASE_URL + "logo/anna-e-andre-bianco.svg"} alt="" width={36} height={46} />
          <b>Anna e Andre</b>
          <span>{tr(ui.tagline, l)}</span>
        </a>
        <div className="nv-links" ref={row} onMouseLeave={() => setHover("")}>
          {items(false)}
          <div className="nv-ink" ref={ink} aria-hidden="true">
            {items(true)}
          </div>
        </div>
        <a className="nv-wa" href={wa} target="_blank" rel="noopener" aria-label={tr(ui.heroCta2, l)}>
          <Icon name="whatsapp" />
        </a>
        <Langs lang={l} setLang={setLang} className="langs langs-bar" />
        <button type="button" className="nv-menu" aria-label={tr(ui.menu, l)} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <i />
          <i />
        </button>
        <div className="nv-drop" data-open={open ? "" : undefined}>
          {SECTIONS.map((x) => (
            <a key={x.id} href={"#" + x.id} tabIndex={open ? 0 : -1} aria-current={cur === x.id ? "true" : undefined} onClick={() => setOpen(false)}>
              {tr(x.label, l)}
            </a>
          ))}
          <Langs lang={l} setLang={setLang} className="langs langs-drop" />
        </div>
      </nav>
    </div>
  )
}

export function Langs({ lang: l, setLang, className }: { lang: Lang; setLang: (x: Lang) => void; className: string }) {
  return (
    <div className={className} role="group" aria-label={tr(ui.langLabel, l)}>
      {LANGS.map((x) => (
        <button key={x} type="button" aria-pressed={x === l} onClick={() => setLang(x)} lang={x}>
          {x.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
