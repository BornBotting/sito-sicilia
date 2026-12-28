// La home: mette in fila le sezioni e tiene il conto di quale finestra è aperta. Ogni sezione sta in src/sezioni, ogni finestra in src/finestre.
import { useCallback, useEffect, useRef, useState } from "react"
import { useComparsa } from "@/comuni/useComparsa"
import { LUOGHI, SCHEDE } from "@/dati/luoghi"
import { pp, tp, ui } from "@/dati/testi"
import { COUPLE_TOURS } from "@/dati/tour"
import { InSviluppo } from "@/finestre/avviso/InSviluppo"
import { Prenotazione, type Scelta } from "@/finestre/prenotazione/Prenotazione"
import { Scheda, type Rect } from "@/finestre/scheda/Scheda"
import { fermaFuori } from "@/servizi/leggero"
import { tr, useLingua, type T } from "@/servizi/lingua"
import { useMenoMoto } from "@/servizi/moto"
import { Barra } from "@/sezioni/barra/Barra"
import { ChiSiamo } from "@/sezioni/chi-siamo/ChiSiamo"
import { ComeSiPrenota } from "@/sezioni/come-si-prenota/ComeSiPrenota"
import { Contatti } from "@/sezioni/contatti/Contatti"
import { SchedaCoppia } from "@/finestre/coppia/SchedaCoppia"
import { Coppie, type Idea } from "@/sezioni/coppie/Coppie"
import { Gruppi } from "@/sezioni/gruppi/Gruppi"
import { Privati } from "@/sezioni/privati/Privati"
import { Recensioni } from "@/sezioni/recensioni/Recensioni"

/** Il modulo aperto. persone = tour privato: il modulo chiede quanti sono. */
type Modulo = Scelta & { persone?: boolean }
/** La scheda aperta. from = da dove si allarga; carta = è nata dal carosello, che intanto nasconde la sua. */
type Aperta = { id: string; from: Rect; persone?: boolean; carta?: boolean }

const rectOf = (el: HTMLElement | null): Rect | null => {
  if (!el) return null
  const r = el.getBoundingClientRect()
  return { left: r.left, top: r.top, width: r.width, height: r.height }
}

export default function Home() {
  const [l, setL] = useLingua(ui.metaTitle, ui.metaDesc)
  const reduced = useMenoMoto()
  const [modulo, setModulo] = useState<Modulo | null>(null)
  const chiudiModulo = useCallback(() => setModulo(null), [])
  /** Titolo della parte non ancora pronta che si è provato ad aprire. */
  const [lavori, setLavori] = useState<T | null>(null)
  const chiudiLavori = useCallback(() => setLavori(null), [])
  const [scheda, setScheda] = useState<Aperta | null>(null)
  /** La scheda di proposta o regalo, col cestino dentro. */
  const [idea, setIdea] = useState<Idea | null>(null)
  const chiudiIdea = useCallback(() => setIdea(null), [])
  /** La foto da cui è nata la scheda: chiudendosi ci ritorna. */
  const origine = useRef<HTMLElement | null>(null)

  useComparsa()
  useEffect(() => {
    // Anteprima privata e versioni di prova (mai il sito vero): il tasto per cambiare palette
    if (import.meta.env.VITE_ANTEPRIMA) void import("@/anteprima/palette").then((m) => m.mostraPalette())
  }, [])
  useEffect(() => fermaFuori(document.querySelectorAll(".hero, .cs .guida, .si, .gi, .tv")), [])

  /** Apre la scheda di un tour a partire dalla sua foto. */
  const apri = (id: string, el: HTMLElement, altro: Pick<Aperta, "persone" | "carta"> = {}) => {
    origine.current = el
    const from = rectOf(el)
    if (from) setScheda({ id, from, ...altro })
  }
  const luogo = LUOGHI.find((p) => p.id === scheda?.id)

  return (
    <>
      <Barra lang={l} setLang={setL} reduced={reduced} />

      <main id="inizio">
        <ChiSiamo lang={l} />
        <Privati
          lang={l}
          reduced={reduced}
          paused={!!scheda || !!modulo || !!idea}
          aperta={scheda?.carta ? scheda.id : null}
          onOpen={(id, el, carta) => apri(id, el, { persone: true, carta })}
          onBook={(id) => setModulo({ kind: "couple", id, persone: true })}
        />
        {/* La proposta di matrimonio è spenta per ora (andrea, 28/12): al suo posto l'avviso "in via di sviluppo". La scheda resta nel codice. */}
        <Coppie lang={l} onApri={(i) => (i === "proposta" ? setLavori(pp.linkTitle) : setIdea(i))} />
        <Gruppi lang={l} />
        <ComeSiPrenota lang={l} />
        <Recensioni lang={l} />
      </main>

      <Contatti lang={l} />

      {idea && (
        <SchedaCoppia
          idea={idea}
          lang={l}
          coperta={!!scheda || !!modulo || !!lavori}
          onClose={chiudiIdea}
        />
      )}
      {scheda && (
        <Scheda
          tour={[...SCHEDE, ...COUPLE_TOURS].find((t) => t.id === scheda.id)!}
          conGuida={luogo && { price: luogo.privato, onBook: () => setModulo({ kind: "private", id: luogo.id }) }}
          from={scheda.from}
          lang={l}
          reduced={reduced}
          getRect={() => rectOf(origine.current)}
          onClosed={() => setScheda(null)}
          onBook={() => setModulo({ kind: "couple", id: scheda.id, persone: scheda.persone })}
          onPagina={() => setLavori(tp.full)}
          coperta={!!modulo || !!lavori}
        />
      )}
      {modulo && <Prenotazione lang={l} initial={modulo} askPeople={modulo.persone} onClose={chiudiModulo} />}
      {lavori && <InSviluppo cosa={tr(lavori, l)} lang={l} onClose={chiudiLavori} />}
    </>
  )
}
