// Tour privati: la mappa della Sicilia, sempre aperta (andrea, 29/12). Un pallino porta dentro la scena del posto: la giornata sull'Etna
// (Giorno.tsx) o quella di un luogo (Luogo.tsx). Chi non ha una scena (Plemmirio, "Su misura") apre subito la scheda. I pezzi parlano solo con questo file.
import { useEffect, useRef, useState } from "react"
import { gi, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import { schedaDi } from "@/dati/luoghi"
import { DEBOLE, RISPARMIO } from "@/servizi/leggero"
import { Giorno } from "./giorno/Giorno"
import { conScena, Luogo, scaricaScene, type ConScena } from "./luoghi/Luogo"
import { Mappa } from "./mappa/Mappa"
import "./privati.css"

type Props = {
  lang: Lang
  reduced: boolean
  paused: boolean
  onOpen: (id: string, el: HTMLElement) => void
  onBook: (id: string) => void
}

export function Privati({ lang: l, reduced, paused, onOpen, onBook }: Props) {
  const riquadro = useRef<HTMLDivElement>(null)
  /** La scena in cui si è entrati; null = si guarda tutta la Sicilia. */
  const [dentro, setDentro] = useState<ConScena | "etna" | null>(null)
  const [scelto, setScelto] = useState<string | null>("etna")
  const [mappaPronta, setMappaPronta] = useState(false)
  /** La mappa si prepara appena la pagina è caricata. Prima si vede la sua figura ferma. */
  const [montata, setMontata] = useState(false)
  useEffect(() => {
    let attesa = 0
    const monta = () => setMontata(true)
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
  /** Il luogo esiste solo mentre ci si è dentro (e finché non è sfumato): al telefono pesano meno scene 3D in memoria. */
  const [luogo, setLuogo] = useState<ConScena | null>(null)
  useEffect(() => {
    if (dentro && dentro !== "etna") return setLuogo(dentro)
    const fine = setTimeout(() => setLuogo(null), 1000)
    return () => clearTimeout(fine)
  }, [dentro])
  useEffect(() => void (mappaPronta && !RISPARMIO && scaricaScene()), [mappaPronta])

  const allinea = () => {
    const nav = document.querySelector(".nv")?.getBoundingClientRect().bottom ?? 0
    window.scrollTo({ top: riquadro.current!.getBoundingClientRect().top + scrollY - nav - (innerWidth < 980 ? 0 : 8), behavior: reduced ? "instant" : "smooth" })
  }
  const scegli = (punto: string, el?: HTMLElement) => {
    setScelto(punto)
    if (punto !== "etna" && !conScena(punto)) {
      if (el) onOpen(punto === "misura" ? "tailor-made" : schedaDi(punto), el)
      return
    }
    setDentro(punto)
    allinea()
  }
  const esci = () => {
    setDentro(null)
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
      <div className="pv-riquadro" ref={riquadro} data-vista={dentro === "etna" ? "etna" : dentro ? "luogo" : "sicilia"}>
        <div className="pv-strato" data-di="sicilia" ref={(el) => el?.toggleAttribute("inert", !!dentro)}>
          {montata && <Mappa lang={l} reduced={reduced} paused={paused} scelto={scelto} dentro={dentro} onScegli={scegli} onPronta={() => setMappaPronta(true)} />}
        </div>
        <div className="pv-strato" data-di="etna" ref={(el) => el?.toggleAttribute("inert", dentro !== "etna")}>
          {montata && (
            <Giorno
              lang={l}
              reduced={reduced}
              paused={paused}
              attiva={dentro === "etna"}
              carica={dentro === "etna" || (mappaPronta && !DEBOLE)}
              onIndietro={esci}
              onOpen={onOpen}
              onBook={onBook}
            />
          )}
        </div>
        <div className="pv-strato" data-di="luogo" ref={(el) => el?.toggleAttribute("inert", !dentro || dentro === "etna")}>
          {luogo && <Luogo key={luogo} id={luogo} lang={l} reduced={reduced} paused={paused} attiva={dentro === luogo} onIndietro={esci} onOpen={onOpen} onBook={onBook} />}
        </div>
      </div>
    </section>
  )
}
