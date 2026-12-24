// Tour privati: la mappa della Sicilia e, toccando l'Etna, la giornata sul vulcano nello stesso riquadro.
// Sotto c'è il carosello di tutte le esperienze, legato alla mappa nei due sensi: un posto toccato porta al centro la sua scheda,
// e la scheda al centro accende il suo posto.
import { useCallback, useEffect, useRef, useState } from "react"
import { gi, si, tr, ui, type Lang } from "../i18n"
import type { CoupleTour } from "../data"
import { LUOGHI, PREZZI_DI_PROVA, puntoDi, SCHEDE, schedaDi } from "../luoghi"
import { euro } from "./Booking"
import { Coverflow } from "./Coverflow"
import { DEBOLE } from "../leggero"
import { Giorno, TAPPE } from "./Giorno"
import { Mappa } from "./Mappa"
import { useVicinanza } from "./tre/usaScena"

type Props = {
  lang: Lang
  reduced: boolean
  paused: boolean
  /** Scheda aperta a tutto schermo: la sua nel carosello si nasconde. */
  aperta: string | null
  onOpen: (id: string, el: HTMLElement, carta: boolean) => void
  onBook: (id: string) => void
}

export function Privati({ lang: l, reduced, paused, aperta, onOpen, onBook }: Props) {
  const riquadro = useRef<HTMLDivElement>(null)
  const [dentro, setDentro] = useState(false)
  const [scelto, setScelto] = useState<string | null>("etna")
  const [mappaPronta, setMappaPronta] = useState(false)
  const { visibile } = useVicinanza(riquadro)
  const [mostra, setMostra] = useState<{ id: string } | null>(null)
  const [tappa, setTappa] = useState<{ id: string } | null>(null)

  const allinea = () => {
    const nav = document.querySelector(".nv")?.getBoundingClientRect().bottom ?? 0
    window.scrollTo({ top: riquadro.current!.getBoundingClientRect().top + scrollY - nav - (innerWidth < 980 ? 0 : 8), behavior: reduced ? "instant" : "smooth" })
  }
  const dove = useRef({ dentro, allinea })
  useEffect(() => void (dove.current = { dentro, allinea }))
  const scegli = (punto: string) => {
    setScelto(punto)
    setMostra({ id: schedaDi(punto) })
    if (punto !== "etna") return
    setTappa(null)
    setDentro(true)
    allinea()
  }
  const esci = () => {
    setDentro(false)
    setScelto("etna")
    allinea()
  }
  const onAttiva = useCallback((id: string, dito: boolean) => {
    const punto = puntoDi(id)
    setScelto(punto)
    // Dal carosello, dentro l'Etna: un tour che ha una tappa ferma il giorno a quell'ora, un altro posto riporta alla mappa.
    if (!dito || !dove.current.dentro) return
    if (TAPPE.includes(id)) setTappa({ id })
    else {
      setDentro(false)
      dove.current.allinea()
    }
  }, [])
  const prezzo = (t: CoupleTour) => {
    if (!t.price) return tr(ui.onRequest, l)
    const luogo = LUOGHI.some((p) => p.id === t.id)
    return luogo && PREZZI_DI_PROVA ? euro(t.price, l) + " (" + tr(si.trial, l) + ")" : tr(ui.from, l) + " " + euro(t.price, l)
  }

  return (
    <section className="pv" id="privati" aria-labelledby="pv-title">
      <div className="wrap pv-testa" data-rv="">
        <h2 id="pv-title">{tr(gi.title, l)}</h2>
        <p>{tr(gi.text, l)}</p>
      </div>
      <div className="pv-riquadro" ref={riquadro} data-vista={dentro ? "etna" : "sicilia"}>
        <div className="pv-strato" ref={(el) => el?.toggleAttribute("inert", dentro)}>
          <Mappa lang={l} reduced={reduced} paused={paused} scelto={scelto} dentro={dentro} onScegli={scegli} onPronta={() => setMappaPronta(true)} />
        </div>
        <div className="pv-strato" ref={(el) => el?.toggleAttribute("inert", !dentro)}>
          <Giorno
            lang={l}
            reduced={reduced}
            paused={paused}
            attiva={dentro}
            carica={dentro || (mappaPronta && visibile && !DEBOLE)}
            richiesta={tappa}
            onScelta={(id) => setMostra({ id })}
            onIndietro={esci}
            onOpen={(id, el) => onOpen(id, el, false)}
            onBook={onBook}
          />
        </div>
      </div>
      <div className="pv-carosello">
        <Coverflow
          tours={SCHEDE}
          lang={l}
          reduced={reduced}
          hidden={SCHEDE.findIndex((t) => t.id === aperta)}
          paused={paused || dentro}
          etichetta={tr(gi.title, l)}
          prezzo={prezzo}
          mostra={mostra}
          onAttiva={onAttiva}
          onOpen={(i, el) => onOpen(SCHEDE[i].id, el, true)}
        />
      </div>
      <p className="wrap pv-nota">{tr(gi.note, l)}</p>
    </section>
  )
}
