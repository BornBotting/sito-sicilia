// Come si prenota: tre passi e le regole di cancellazione.
import { Regole } from "@/comuni/Regole"
import { ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import "./come-si-prenota.css"

export function ComeSiPrenota({ lang: l }: { lang: Lang }) {
  const t = (k: keyof typeof ui) => tr(ui[k], l)

  return (
    <section className="band how" aria-labelledby="how-title">
      <div className="wrap how-in">
        <div>
          <h2 id="how-title">{t("howTitle")}</h2>
          <ol className="steps">
            <li>{t("how1")}</li>
            <li>{t("how2")}</li>
            <li>{t("how3")}</li>
          </ol>
        </div>
        <Regole lang={l} ultima={ui.policyLate} data-rv="" />
      </div>
    </section>
  )
}
