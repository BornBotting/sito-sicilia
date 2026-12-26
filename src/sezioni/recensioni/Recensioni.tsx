// Perché fidarsi: Federescursionismo, meteo, guide del posto, e le recensioni di Google (riepilogo in src/dati/config.ts, scelte in src/dati/tour.ts).
import { Icona } from "@/comuni/Icona"
import { GOOGLE_RATING, GOOGLE_REVIEWS } from "@/dati/config"
import { ui } from "@/dati/testi"
import { REVIEWS } from "@/dati/tour"
import { LOCALE, tr, type Lang } from "@/servizi/lingua"
import "./recensioni.css"

const LOGO = import.meta.env.BASE_URL + "logo/"

export function Recensioni({ lang: l }: { lang: Lang }) {
  const t = (k: keyof typeof ui) => tr(ui[k], l)

  return (
    <section className="band about" id="recensioni" aria-label={t("reviewsTitle")}>
      <div className="wrap">
        <ul className="trust" data-rv="">
          <li>
            <img className="fes" src={LOGO + "federescursionismo-sicilia.png"} alt="Federescursionismo Sicilia" width={44} height={44} loading="lazy" />
            <span>{t("trustFes")}</span>
          </li>
          <li>
            <Icona name="cloud" />
            <span>{t("trustWeather")}</span>
          </li>
          <li>
            <Icona name="pin" />
            <span>{t("trustLocal")}</span>
          </li>
        </ul>
        <a className="rating" href={GOOGLE_REVIEWS} target="_blank" rel="noopener" data-rv="">
          <span className="rating-num">{GOOGLE_RATING.rating.toLocaleString(LOCALE[l], { minimumFractionDigits: 1 })}</span>
          <span className="rating-body">
            <span className="stars" aria-hidden="true">★★★★★</span>
            <span>
              <b>{GOOGLE_RATING.fiveStar}%</b> {t("fiveStarShare")}
              {GOOGLE_RATING.count !== null && " · " + GOOGLE_RATING.count + " " + t("reviewsCount")}
            </span>
          </span>
          <span className="rating-g" aria-hidden="true">G</span>
        </a>
        {REVIEWS.length > 0 && (
          <div className="reviews" aria-labelledby="reviews-title">
            <h3 id="reviews-title">{t("reviewsTitle")}</h3>
            <ul data-rv="">
              {REVIEWS.map((r, k) => (
                <li key={k}>
                  <span className="stars" aria-label={r.stars + "/5"}>
                    {"★★★★★".slice(0, r.stars)}
                  </span>
                  <blockquote>{r.text}</blockquote>
                  <p>
                    <b>{r.name}</b>
                    {r.when && " · " + r.when} · Google
                  </p>
                </li>
              ))}
            </ul>
            <a className="btn btn-outline btn-sm" href={GOOGLE_REVIEWS} target="_blank" rel="noopener">
              <Icona name="star" />
              {t("reviewsAll")}
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
