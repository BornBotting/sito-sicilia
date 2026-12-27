// Tour di coppia: prima le due idee (proposta e regalo), poi Anna e Andre che raccontano del picnic. Il cestino sta dentro le due schede.
import { Icona } from "@/comuni/Icona"
import { gf, pp, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import { Andre, Anna } from "@/personaggi/Figure"
import "@/personaggi/guide/pose.css"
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
        <div className="pp-picnic" data-rv="">
          <p className="pp-dice">
            <b>{t("picnicTitle")}</b>
            {t("couplesShort")}
          </p>
          <div className="pp-loro" data-posa="saluta" aria-hidden="true">
            <Andre />
            <Anna cosa="cesto" />
          </div>
        </div>
      </div>
    </section>
  )
}
