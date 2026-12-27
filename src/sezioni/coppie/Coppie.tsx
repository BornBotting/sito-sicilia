// Tour di coppia: prima le due idee (proposta e regalo), sotto il posto da cui Anna e Andre raccontano del picnic. Il cestino sta dentro le due schede.
import { Icona } from "@/comuni/Icona"
import { gf, PICNIC, pp, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import "./coppie.css"

/** Le due schede che si aprono da qui. */
export type Idea = "proposta" | "regalo"

export function Coppie({ lang: l, onApri }: { lang: Lang; onApri: (idea: Idea) => void }) {
  const t = (k: keyof typeof ui) => tr(ui[k], l)
  const idee = [["proposta", "proposta", pp], ["regalo", "buono regalo", gf]] as const

  return (
    <section className="band couples" id="coppie" aria-labelledby="couples-title">
      <div className="wrap">
        <div className="sec-head" data-rv="">
          <h2 id="couples-title">{t("couplesTitle")}</h2>
        </div>
        <div className="pp-links">
          {idee.map(([idea, dato, testi]) => (
            <button key={idea} type="button" className="pp-link" data-id={dato} onClick={() => onApri(idea)}>
              <span>
                <b>{tr(testi.linkTitle, l)}</b>
                {tr(testi.linkText, l)}
              </span>
              <Icona name="arrow" />
            </button>
          ))}
        </div>
        {/* Qui arrivano Anna e Andre in piccolo e lo dicono loro (personaggi/guide). La riga nascosta è per chi usa un lettore di schermo. */}
        <div className="pp-picnic">
          <p className="sr">{tr(PICNIC, l)}</p>
        </div>
      </div>
    </section>
  )
}
