// Tour privati: il carosello di tutte le esperienze e, a richiesta, la mappa della Sicilia che toccando l'Etna diventa la giornata
// sul vulcano. Carosello e mappa non si muovono a vicenda: hanno in comune solo le schede.
import { useEffect, useRef, useState } from "react"
import { Icona } from "@/comuni/Icona"
import { gi, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import { SCHEDE, schedaDi } from "@/dati/luoghi"
import { daEuro } from "@/servizi/prezzi"
import { Carosello } from "./carosello/Carosello"
import { DEBOLE } from "@/servizi/leggero"
import { Giorno } from "./giorno/Giorno"
import { Mappa } from "./mappa/Mappa"
import "./privati.css"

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
  /** La mappa si apre col pulsante. Si prepara già chiusa, appena la pagina è caricata (montata), così aprirla e chiuderla non costa niente. */
  const [aperte, setAperte] = useState({ vista: false, montata: false })
  const scorri = useRef(0)
  useEffect(() => {
    let attesa = 0
    const monta = () => setAperte((a) => (a.montata ? a : { ...a, montata: true }))
    // Prima l'apertura del sito, poi la mappa nel primo momento libero.
    const via = () => (attesa = "requestIdleCallback" in window ? requestIdleCallback(monta, { timeout: 1500 }) : setTimeout(monta, 400) as unknown as number)
    if (document.readyState === "complete") via()
    else window.addEventListener("load", via, { once: true })
    return () => {
      window.removeEventListener("load", via)
      if ("cancelIdleCallback" in window) cancelIdleCallback(attesa)
      else clearTimeout(attesa)
    }
  }, [])
  const pulsante = useRef<HTMLButtonElement>(null)

  const allinea = () => {
    const nav = document.querySelector(".nv")?.getBoundingClientRect().bottom ?? 0
    window.scrollTo({ top: riquadro.current!.getBoundingClientRect().top + scrollY - nav - (innerWidth < 980 ? 0 : 8), behavior: reduced ? "instant" : "smooth" })
  }
  const dove = useRef(allinea)
  useEffect(() => void (dove.current = allinea))
  const apriMappa = () => {
    const vista = !aperte.vista
    setAperte({ vista, montata: true })
    clearTimeout(scorri.current)
    if (!vista) {
      setDentro(false)
      setScelto("etna")
      return
    }
    // Si scorre quando il riquadro ha cominciato ad aprirsi.
    scorri.current = window.setTimeout(() => dove.current(), 120)
  }
  /** Un pallino apre la scheda della sua offerta; l'Etna porta invece all'animazione. */
  const scegli = (punto: string, el?: HTMLElement) => {
    setScelto(punto)
    if (punto !== "etna") {
      // In comune col carosello c'è solo la scheda: è la stessa, da modificare in un posto solo.
      if (el) onOpen(punto === "misura" ? "tailor-made" : schedaDi(punto), el, false)
      return
    }
    setDentro(true)
    allinea()
  }
  const esci = () => {
    setDentro(false)
    setScelto("etna")
    allinea()
  }
  return (
    <section className="pv" id="privati" aria-labelledby="pv-title">
      <div className="wrap pv-testa" data-rv="">
        <p className="pv-sopra">{tr(gi.title, l)}</p>
        <h2 id="pv-title">{tr(ui.heroCta, l)}</h2>
        <p>{tr(gi.text, l)}</p>
      </div>
      <div className="pv-carosello">
        <Carosello
          tours={SCHEDE}
          lang={l}
          reduced={reduced}
          hidden={SCHEDE.findIndex((t) => t.id === aperta)}
          paused={paused}
          etichetta={tr(gi.title, l)}
          prezzo={(t) => daEuro(t.price, l)}
          onOpen={(i, el) => onOpen(SCHEDE[i].id, el, true)}
        />
      </div>
      <div className="pv-apri">
        <button type="button" className="btn btn-lava" ref={pulsante} aria-expanded={aperte.vista} onClick={apriMappa}>
          <Icona name="pin" />
          {tr(aperte.vista ? ui.mapHide : ui.mapShow, l)}
        </button>
      </div>
      <div className="pv-riquadro" ref={riquadro} data-vista={dentro ? "etna" : "sicilia"} data-chiusa={aperte.vista ? undefined : ""}>
        <div className="pv-strato" ref={(el) => el?.toggleAttribute("inert", dentro || !aperte.vista)}>
          {aperte.montata && <Mappa lang={l} reduced={reduced} paused={paused || !aperte.vista} scelto={scelto} dentro={dentro} onScegli={scegli} onPronta={() => setMappaPronta(true)} />}
        </div>
        <div className="pv-strato" ref={(el) => el?.toggleAttribute("inert", !dentro)}>
          {aperte.montata && (
            <Giorno
              lang={l}
              reduced={reduced}
              paused={paused || !aperte.vista}
              attiva={dentro}
              carica={dentro || (mappaPronta && !DEBOLE)}
              onIndietro={esci}
              onOpen={(id, el) => onOpen(id, el, false)}
              onBook={onBook}
            />
          )}
        </div>
      </div>
    </section>
  )
}
