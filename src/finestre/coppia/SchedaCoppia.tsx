// La scheda della proposta di matrimonio e del regalo per due. Testi e prezzi sono di PROVA, da riscrivere con quelli veri.
// Dentro c'è il cestino da picnic da aprire.
import { useCallback, useEffect, useRef, useState } from "react"
import { Foto } from "@/comuni/Foto"
import { Icona } from "@/comuni/Icona"
import { cp, gf, pp, tv, ui } from "@/dati/testi"
import { COUPLE_TOURS } from "@/dati/tour"
import { useFinestra } from "@/finestre/useFinestra"
import { linkWhatsApp } from "@/servizi/contatti"
import { tr, type Lang } from "@/servizi/lingua"
import { CESTO_VUOTO, Tovaglia, type Cesto } from "@/sezioni/coppie/tovaglia/Tovaglia"
import type { Idea } from "@/sezioni/coppie/Coppie"
import "./coppia.css"

const DATI = {
  proposta: { titolo: pp.linkTitle, foto: "tramonto-etna", ...cp.proposta },
  regalo: { titolo: gf.linkTitle, foto: "picnic-boschi", ...cp.regalo },
}

type Props = {
  idea: Idea
  lang: Lang
  /** C'è un'altra finestra aperta sopra. */
  coperta: boolean
  onClose: () => void
}

export function SchedaCoppia({ idea, lang: l, coperta, onClose }: Props) {
  const d = DATI[idea]
  const foto = COUPLE_TOURS.find((t) => t.id === d.foto)!
  const [aperta, setAperta] = useState(false)
  const [cesto, setCesto] = useState<Cesto>(CESTO_VUOTO)
  const cose = cesto.cose.map((c) => tr(tv.names[c as keyof typeof tv.names], l).replace("\n", " "))
  const menu = [cesto.menu && tr(tv[cesto.menu], l), cesto.glutine && tr(tv.glutine, l)].filter(Boolean)
  const messaggio = [tr(ui.waHello, l) + " (" + tr(d.titolo, l) + ")", cose.length && tr(cp.nelCesto, l) + ": " + cose.join(", "), menu.length && tr(cp.menu, l) + ": " + menu.join(", ")].filter(Boolean).join("\n")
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
          <ol className="steps">
            {d.passi.map((p) => <li key={p.it}>{tr(p, l)}</li>)}
          </ol>
          <p className="cp-prezzo">{tr(ui.from, l)} <b>XX €</b> {tr(ui.perCouple, l)}</p>
          <h3>{tr(cp.cesto, l)}</h3>
        </div>
        <Tovaglia lang={l} scelto={cesto} onScelto={setCesto} />
        <div className="cp-chiedi">
          <a className="btn" href={linkWhatsApp(messaggio)} target="_blank" rel="noopener">
            <Icona name="whatsapp" />
            {tr(ui.askQuestion, l)}
          </a>
        </div>
      </div>
    </div>
  )
}
