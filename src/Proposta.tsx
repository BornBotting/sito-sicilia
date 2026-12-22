// Pagina "Proposta sull'Etna" (proposta.html): per chi vuole chiedere la mano, organizzata in segreto.
// Testi in src/i18n.ts (pp), tour, prezzi e kit in src/data.ts.
import { useCallback, useState } from "react"
import { Booking, coupleChoice, euro } from "./components/Booking"
import { Foto } from "./components/Foto"
import { Icon } from "./components/Icon"
import { Langs } from "./components/Nav"
import { PIVA, WHATSAPP } from "./config"
import { COUPLE_TOURS, EXTRAS } from "./data"
import { pp, tr, ui } from "./i18n"
import { useLang } from "./lang"

const BASE = import.meta.env.BASE_URL
const PLACES = ["tramonto-etna", "alba-etna", "picnic-boschi", "tailor-made"]
const ADDONS = ["kit-proposta", "kodak"]

export default function Proposta() {
  const [l, setL] = useLang(pp.metaTitle, pp.metaDesc)
  const [place, setPlace] = useState<string | null>(null)
  const close = useCallback(() => setPlace(null), [])
  const t = (k: keyof typeof pp) => tr(pp[k], l)
  const wa = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(t("waHello"))
  const places = PLACES.map((id) => COUPLE_TOURS.find((x) => x.id === id)!)
  const addons = ADDONS.map((id) => EXTRAS.find((x) => x.id === id)!)

  return (
    <>
      <header className="pp-top">
        <div className="wrap pp-bar">
          <a href={BASE} className="brand" aria-label="Anna e Andre">
            <img className="brand-logo" src={BASE + "logo/anna-e-andre-bianco.svg"} alt="" width={36} height={46} />
            <b>Anna e Andre</b>
            <span>{tr(ui.tagline, l)}</span>
          </a>
          <Langs lang={l} setLang={setL} className="langs" />
        </div>
      </header>

      <main>
        <section className="pp-hero">
          <div className="wrap pp-hero-in">
            <div>
              <h1 className="rise">
                {t("title1")} <em>{t("title2")}</em>
              </h1>
              <p className="lead rise" style={{ animationDelay: "150ms" }}>{t("lead")}</p>
              <div className="row-links rise" style={{ animationDelay: "300ms" }}>
                <button type="button" className="btn btn-lava" onClick={() => setPlace("tramonto-etna")}>
                  {t("cta")}
                  <Icon name="arrow" />
                </button>
                <a className="btn btn-light" href={wa} target="_blank" rel="noopener">
                  <Icon name="whatsapp" />
                  {t("ctaWa")}
                </a>
              </div>
            </div>
            <figure className="polaroid pp-photo">
              <Foto src={BASE + "foto/tramonto.jpg"} sizes="(max-width: 899px) 70vw, 400px" alt={t("photo")} fetchPriority="high" />
              <figcaption>{t("photo")}</figcaption>
            </figure>
          </div>
        </section>

        <section className="band" aria-labelledby="pp-how">
          <div className="wrap how-in">
            <div>
              <h2 id="pp-how">{t("howTitle")}</h2>
              <ol className="steps">
                <li>{t("how1")}</li>
                <li>{t("how2")}</li>
                <li>{t("how3")}</li>
              </ol>
            </div>
            <div className="policy">
              <h3>{t("kitTitle")}</h3>
              <ul className="pp-kit">
                {addons.map((x) => (
                  <li key={x.id}>
                    <div>
                      <b>{tr(x.name, l)}</b>
                      <span>{tr(x.text, l)}</span>
                    </div>
                    <em>+{euro(x.price, l)}</em>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="band pp-places" aria-labelledby="pp-where">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="pp-where">{t("whereTitle")}</h2>
              <p>{t("whereText")}</p>
            </div>
            <ul className="pp-list">
              {places.map((x) => (
                <li key={x.id}>
                  <Foto src={x.img} sizes="(max-width: 699px) 92vw, 560px" alt="" loading="lazy" style={{ objectPosition: x.focus }} />
                  <div className="pp-place">
                    <h3>{tr(x.name, l)}</h3>
                    <p>{x.custom ? t("custom") : tr(x.includes, l)}</p>
                    <p className="price">
                      {x.price ? (
                        <>
                          {tr(ui.from, l)} <b>{euro(x.price, l)}</b> {tr(ui.perCouple, l)}
                        </>
                      ) : (
                        tr(ui.onRequest, l)
                      )}
                    </p>
                    <button type="button" className="btn btn-sm" onClick={() => setPlace(x.id)} aria-label={t("choose") + ": " + tr(x.name, l)}>
                      {t("choose")}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="policy pp-policy">
              <h3>{tr(ui.policyTitle, l)}</h3>
              <ul>
                <li>{tr(ui.policyWeather, l)}</li>
                <li>{tr(ui.policy72, l)}</li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="band foot">
        <div className="wrap">
          <h2>{t("endTitle")}</h2>
          <p>{t("endText")}</p>
          <div className="row-links">
            <a className="btn btn-wa" href={wa} target="_blank" rel="noopener">
              <Icon name="whatsapp" />
              {t("ctaWa")}
            </a>
            <a className="btn btn-light" href={BASE}>{t("back")}</a>
          </div>
          <p className="legal pp-legal">
            © {new Date().getFullYear()} Anna e Andre · {tr(ui.tagline, l)}
            {PIVA && " · " + tr(ui.vat, l) + " " + PIVA}
          </p>
        </div>
      </footer>

      {place && <Booking lang={l} initial={coupleChoice(place)} secret onClose={close} />}
    </>
  )
}
