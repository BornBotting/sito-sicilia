// La scheda della proposta di matrimonio e del regalo per due. Testi e prezzi sono di PROVA, da riscrivere con quelli veri.
// Dentro c'è il cestino da picnic da aprire.
import { useCallback, useEffect, useRef, useState } from "react"
import { Foto } from "@/comuni/Foto"
import { Icona } from "@/comuni/Icona"
import { cp, gf, pp, ui } from "@/dati/testi"
import { COUPLE_TOURS } from "@/dati/tour"
import { useFinestra } from "@/finestre/useFinestra"
import { linkWhatsApp } from "@/servizi/contatti"
import { tr, type Lang } from "@/servizi/lingua"
import { Tovaglia } from "@/sezioni/coppie/tovaglia/Tovaglia"
import type { Idea } from "@/sezioni/coppie/Coppie"
import "./coppia.css"

const DATI = {
  proposta: { titolo: pp.linkTitle, foto: "tramonto-etna", ...cp.proposta },
  regalo: { titolo: gf.linkTitle, foto: "picnic-boschi", ...cp.regalo },
}

type Props = {
  idea: Idea
  lang: Lang
  /** C'è un'altra finestra aperta sopra (scheda di un tour o modulo). */
  coperta: boolean
  onClose: () => void
  onOpen: (id: string, foto: HTMLElement, extra: string[]) => void
  onBook: (id: string, extra: string[]) => void
}

export function SchedaCoppia({ idea, lang: l, coperta, onClose, onOpen, onBook }: Props) {
  const d = DATI[idea]
  const foto = COUPLE_TOURS.find((t) => t.id === d.foto)!
  const [aperta, setAperta] = useState(false)
  const x = useRef<HTMLButtonElement>(null)
  const chiudi = useCallback(() => onClose(), [onClose])
  useFinestra(chiudi, !coperta)
  useEffect(() => {
    setAperta(true)
    x.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="cp" data-aperta={aperta ? "" : undefined} lang={l}>
      <div className="cp-velo" onClick={chiudi} />
      <div className="cp-scheda" data-scorre="" role="dialog" aria-modal="true" aria-label={tr(d.titolo, l)}>
        <button type="button" className="cp-x" ref={x} onClick={chiudi} aria-label={tr(ui.close, l)}>
          <Icona name="close" />
        </button>
        <div className="cp-media">
          <Foto src={foto.img} sizes="(max-width: 899px) 100vw, 900px" alt="" style={{ objectPosition: foto.focus }} />
        </div>
        <div className="cp-testo">
          <span className="tag tag-gold">{tr(cp.prova, l)}</span>
          <h2>{tr(d.titolo, l)}</h2>
          <p>{tr(d.testo, l)}</p>
          <ol>
            {d.passi.map((p) => <li key={p.it}>{tr(p, l)}</li>)}
          </ol>
          <p className="cp-prezzo">{tr(ui.from, l)} <b>XX €</b> {tr(ui.perCouple, l)}</p>
          <a className="btn btn-lava" href={linkWhatsApp(tr(ui.waHello, l) + " (" + tr(d.titolo, l) + ")")} target="_blank" rel="noopener">
            <Icona name="whatsapp" />
            {tr(ui.askQuestion, l)}
          </a>
          <h3>{tr(cp.cesto, l)}</h3>
        </div>
        <Tovaglia lang={l} onOpen={onOpen} onBook={onBook} />
      </div>
    </div>
  )
}
