// Il lettore delle vignette: si sfogliano col dito, con le frecce o toccando la figura.
import { useEffect, useRef, useState } from "react"
import { cs } from "@/dati/testi"
import { segna } from "@/servizi/segna"
import { tr, type Lang } from "@/servizi/lingua"
import type { Scena } from "./scena"

const Freccia = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** Le scene scorrono col dito; da sole avanzano solo finché si vedono e nessuno le ha toccate. */
export function Vignette({ scene, nome, lang: l }: { scene: Scena[]; nome: string; lang: Lang }) {
  const [ora, setOra] = useState(0)
  const pista = useRef<HTMLDivElement>(null)
  const toccato = useRef(false)
  /** Finché nessuno la usa, la freccia avanti si muove piano per farsi notare. */
  const [invito, setInvito] = useState(true)
  const fine = ora === scene.length - 1
  const avanti = useRef<HTMLButtonElement>(null)
  const da = useRef(0)
  /** Vero se lo scorrimento viene da una freccia o da un tocco, non dal dito. */
  const guidata = useRef(false)
  const sosta = useRef(0)
  const fermata = useRef(0)
  /** Mentre si scorre si disegnano tutte e tre le scene, da ferme solo quella in vista (vignette.css): il telefono tiene in memoria molto meno. */
  const mostraTutte = () => {
    pista.current!.setAttribute("data-scorre", "")
    clearTimeout(fermata.current)
    fermata.current = window.setTimeout(() => {
      const el = pista.current
      if (!el) return
      // Il dito può essere ancora giù a metà strada tra due scene
      if (Math.abs(el.scrollLeft / el.clientWidth - Math.round(el.scrollLeft / el.clientWidth)) > 0.02) mostraTutte()
      else el.removeAttribute("data-scorre")
    }, 400)
  }
  const vai = (k: number) => {
    guidata.current = true
    mostraTutte()
    pista.current!.scrollTo({ left: Math.max(0, Math.min(scene.length - 1, k)) * pista.current!.clientWidth, behavior: "smooth" })
  }
  /** Da qui in poi decide chi guarda: niente più avanzamento da solo. */
  const tocca = () => {
    toccato.current = true
    setInvito(false)
  }
  useEffect(() => {
    const el = pista.current!
    let visto = false
    const occhio = new IntersectionObserver(([e]) => (visto = e.isIntersecting), { threshold: 0.6 })
    occhio.observe(el)
    const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches
    // Ogni scena resta quanto serve per vederla tutta.
    let da = 0, qui = -1
    const id = setInterval(() => {
      const k = Math.round(el.scrollLeft / el.clientWidth)
      if (k !== qui) [qui, da] = [k, 0]
      if (!visto || toccato.current || fermo || document.hidden) return
      da += 200
      // Arrivate in fondo le scene si fermano: si ricomincia solo con "Da capo".
      if (k < scene.length - 1 && da >= (scene[k].dura ?? 4600)) vai(k + 1)
    }, 200)
    return () => {
      clearInterval(id)
      occhio.disconnect()
    }
  }, [scene])
  const scorre = () => {
    mostraTutte()
    const k = Math.round(pista.current!.scrollLeft / pista.current!.clientWidth)
    if (k === ora) return
    setOra(k)
    // Chi sfoglia col dito non fa clic: si segna la scena su cui si ferma. Frecce e tocchi li conta già segna.ts.
    clearTimeout(sosta.current)
    if (toccato.current && !guidata.current) sosta.current = window.setTimeout(() => segna("trascina", `Chi siamo ${nome} · scena ${scene[k].id}`), 400)
  }
  return (
    <div className="scene" role="group" aria-label={nome}>
      <div className="quadro">
        <div
          className="pista"
          ref={pista}
          onScroll={scorre}
          onPointerDown={(e) => {
            da.current = e.clientX
            guidata.current = false
            mostraTutte()
            tocca()
          }}
          onClick={(e) => {
            // Tocco sulla figura: avanti. Col mouse vale anche il trascinamento, nei due versi.
            const mosso = e.clientX - da.current
            if (!(e.target as Element).closest(".palco")) return
            if (mosso > 40) vai(ora - 1)
            else if (!fine) vai(ora + 1)
            // Sull'ultima non si salta alla prima a sorpresa: un cenno indica "Da capo".
            else avanti.current!.animate({ transform: ["scale(1)", "scale(1.1)", "scale(1)"] }, { duration: 420, easing: "ease-out" })
          }}
        >
          {scene.map((x, k) => (
            <figure key={x.id} data-on={k === ora || undefined} data-scena={x.id}>
              <div className="palco">{x.disegno(l)}</div>
              <figcaption>
                <small>{x.chi}</small>
                <b>{tr(x.titolo, l)}</b>
                {tr(x.testo, l)}
              </figcaption>
            </figure>
          ))}
        </div>
        {/* le frecce hanno una riga loro, sotto il testo: non coprono mai il disegno */}
        <div className="comandi">
          <button type="button" className="freccia prima" aria-label={tr(cs.prima, l)} disabled={ora === 0} onClick={() => (tocca(), vai(ora - 1))}>
            <Freccia d="M14 5l-7 7 7 7" />
          </button>
          <span className="conta">
            <b>{ora + 1}</b> {tr(cs.di, l)} {scene.length}
          </span>
          <button type="button" ref={avanti} className="freccia dopo" data-invito={(invito && !fine) || undefined} data-fine={fine || undefined} onClick={() => (tocca(), vai(fine ? 0 : ora + 1))}>
            {tr(fine ? cs.daCapo : cs.dopo, l)}
            <Freccia d={fine ? "M5 5v5h5M5.500 10a7.500 7.500 0 1 1-.8 5" : "M10 5l7 7-7 7"} />
          </button>
        </div>
      </div>
    </div>
  )
}
