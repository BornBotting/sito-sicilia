// I dati tecnici di un'uscita. Sul computer si vedono sempre; sul telefono, dove occuperebbero mezzo schermo, li apre un pulsante.
import { useId, useState } from "react"
import type { DatiTecnici } from "@/dati/dati-tecnici"
import { ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"

export function Specifiche({ dati, lang: l }: { dati: DatiTecnici; lang: Lang }) {
  const [aperte, setAperte] = useState(false)
  const id = useId()
  // La difficoltà va accanto a percorso e dislivello
  const voci = [...dati.voci.slice(0, 2), { cosa: ui.difficulty, quanto: dati.difficolta }, ...dati.voci.slice(2)]
  return (
    <div className="o-specifiche">
      <button type="button" className="o-apri" aria-expanded={aperte} aria-controls={id} onClick={() => setAperte(!aperte)}>
        {tr(ui.specs, l)}
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      <div className="o-tenda" id={id}>
        <dl className="o-dati">
          {voci.map((v) => (
            <div key={v.cosa.it}>
              <dt>{tr(v.cosa, l)}</dt>
              <dd>{tr(v.quanto, l)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
