// Sito di Anna e Andre, guide naturalistiche in Sicilia.
// Una sola pagina: tour di coppia in primo piano, tour privati, extra, chi siamo,
// uscite di gruppo dal Google Sheet, come si prenota e contatti. Testi in src/i18n.ts, tour in src/data.ts.
import { useCallback, useEffect, useState } from "react"
import { Booking, coupleChoice, euro, privateChoice } from "./components/Booking"
import { Groups } from "./components/Groups"
import { Icon } from "./components/Icon"
import { EMAIL, GOOGLE_REVIEWS, INSTAGRAM, PIVA, WHATSAPP, WHATSAPP_SHOWN } from "./config"
import { COUPLE_TOURS, EXTRAS, PRIVATE_PRICE, PRIVATE_TOURS } from "./data"
import { LANGS, tr, ui, type Lang } from "./i18n"

const FOTO = import.meta.env.BASE_URL + "foto/"

function startLang(): Lang {
  try {
    const saved = localStorage.getItem("lang") as Lang | null
    if (saved && LANGS.includes(saved)) return saved
  } catch {
    /* localStorage non disponibile */
  }
  const nav = (navigator.language || "it").slice(0, 2) as Lang
  return LANGS.includes(nav) ? nav : "it"
}

type Choice = ReturnType<typeof coupleChoice>

export default function App() {
  const [l, setL] = useState<Lang>(startLang)
  const [booking, setBooking] = useState<Choice | null>(null)
  const t = (k: keyof typeof ui) => tr(ui[k], l)
  const close = useCallback(() => setBooking(null), [])

  useEffect(() => {
    document.documentElement.lang = l
    document.title = t("metaTitle")
    document.querySelector('meta[name="description"]')?.setAttribute("content", t("metaDesc"))
    try {
      localStorage.setItem("lang", l)
    } catch {
      /* ignora */
    }
  }, [l])

  const wa = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(t("waHello"))

  return (
    <>
      <header className="top">
        <div className="wrap top-in">
          <a href="#inizio" className="brand" aria-label="Anna e Andre">
            <b>Anna e Andre</b>
            <span>{t("tagline")}</span>
          </a>
          <nav className="nav" aria-label="Menu">
            <a href="#coppie">{t("navCouples")}</a>
            <a href="#privati">{t("navPrivate")}</a>
            <a href="#chi-siamo">{t("navAbout")}</a>
            <a href="#gruppi">{t("navGroups")}</a>
          </nav>
          <div className="langs" role="group" aria-label={t("langLabel")}>
            {LANGS.map((x) => (
              <button key={x} type="button" aria-pressed={x === l} onClick={() => setL(x)} lang={x}>
                {x.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main id="inizio">
        <section className="hero">
          <img className="hero-img" src={FOTO + "etna-coppia.jpg"} alt="Anna e Andre sull'Etna" />
          <div className="hero-shade" />
          <div className="wrap hero-in">
            <p className="kicker">{t("tagline")}</p>
            <h1>{t("heroTitle")}</h1>
            <p className="lead">{t("heroText")}</p>
            <div className="row-links">
              <a className="btn btn-lava" href="#coppie">
                {t("heroCta")}
                <Icon name="arrow" />
              </a>
              <a className="btn btn-light" href={wa} target="_blank" rel="noopener">
                <Icon name="whatsapp" />
                {t("heroCta2")}
              </a>
            </div>
            <p className="facts">{t("heroFacts")}</p>
          </div>
        </section>

        <section className="band couples" id="coppie" aria-labelledby="couples-title">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="couples-title">{t("couplesTitle")}</h2>
              <p>{t("couplesText")}</p>
            </div>
            <div className="tours">
              {COUPLE_TOURS.map((tour) => (
                <article key={tour.id} className={"tour" + (tour.custom ? " tour-custom" : "")}>
                  <div className="tour-img">
                    <img src={tour.img} alt="" loading="lazy" style={{ objectPosition: tour.focus }} />
                    {tour.badge && <span className="tag tag-gold">{tr(tour.badge, l)}</span>}
                  </div>
                  <div className="tour-body">
                    <h3>{tr(tour.name, l)}</h3>
                    <p>{tr(tour.text, l)}</p>
                    <dl className="tour-facts">
                      <div>
                        <dt>{t("duration")}</dt>
                        <dd>{tour.custom ? tr(tour.level, l) : "3-4 h"}</dd>
                      </div>
                      {!tour.custom && (
                        <div>
                          <dt>{t("level")}</dt>
                          <dd>{tr(tour.level, l)}</dd>
                        </div>
                      )}
                      <div>
                        <dt>{t("includes")}</dt>
                        <dd>{tr(tour.includes, l)}</dd>
                      </div>
                    </dl>
                    <div className="tour-foot">
                      <p className="price">
                        {tour.price ? (
                          <>
                            <span>{t("from")}</span> <b>{euro(tour.price, l)}</b> <span>{t("perCouple")}</span>
                          </>
                        ) : (
                          <b>{t("onRequest")}</b>
                        )}
                      </p>
                      <button type="button" className="btn btn-lava" onClick={() => setBooking(coupleChoice(tour.id))}>
                        {tour.custom ? t("requestQuote") : t("customize")}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="band extras" aria-labelledby="extras-title">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="extras-title">{t("extrasTitle")}</h2>
              <p>{t("extrasText")}</p>
            </div>
            <ul className="extra-list">
              {EXTRAS.map((x) => (
                <li key={x.id}>
                  <div>
                    <h3>{tr(x.name, l)}</h3>
                    <p>{tr(x.text, l)}</p>
                  </div>
                  <b>{x.price ? "+" + euro(x.price, l) : t("included")}</b>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="band private" id="privati" aria-labelledby="private-title">
          <div className="wrap private-in">
            <div className="sec-head">
              <h2 id="private-title">{t("privateTitle")}</h2>
              <p>{t("privateText")}</p>
              <p className="price price-big">
                <b>{euro(PRIVATE_PRICE, l)}</b> <span>{t("privatePrice")}</span>
              </p>
            </div>
            <ul className="private-list">
              {PRIVATE_TOURS.map((p) => (
                <li key={p.id}>
                  <div>
                    <h3>{tr(p.name, l)}</h3>
                    <p>{tr(p.text, l)}</p>
                  </div>
                  <button type="button" className="btn btn-sm btn-outline" onClick={() => setBooking(privateChoice(p.id))}>
                    {t("bookThis")}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="band about" id="chi-siamo" aria-labelledby="about-title">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="about-title">{t("aboutTitle")}</h2>
              <p>{t("aboutText")}</p>
            </div>
            <div className="people">
              <figure className="person">
                <img src={FOTO + "anna.jpg"} alt="Anna" loading="lazy" />
                <figcaption>
                  <h3>Anna</h3>
                  <p className="role">{t("annaRole")}</p>
                  <p>{t("annaText")}</p>
                </figcaption>
              </figure>
              <figure className="person">
                <img src={FOTO + "andre.jpg"} alt="Andre" loading="lazy" />
                <figcaption>
                  <h3>Andre</h3>
                  <p className="role">{t("andreRole")}</p>
                  <p>{t("andreText")}</p>
                </figcaption>
              </figure>
            </div>
            <ul className="trust">
              <li>
                <Icon name="shield" />
                <span>{t("trustFes")}</span>
              </li>
              <li>
                <Icon name="cloud" />
                <span>{t("trustWeather")}</span>
              </li>
              <li>
                <Icon name="pin" />
                <span>{t("trustLocal")}</span>
              </li>
              <li>
                <Icon name="star" />
                <a href={GOOGLE_REVIEWS} target="_blank" rel="noopener">
                  {t("trustReviews")}
                </a>
              </li>
            </ul>
          </div>
        </section>

        <Groups lang={l} />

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
            <div className="policy">
              <h3>{t("policyTitle")}</h3>
              <ul>
                <li>{t("policyWeather")}</li>
                <li>{t("policy72")}</li>
                <li>{t("policyLate")}</li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="band foot" id="contatti">
        <div className="wrap foot-in">
          <div>
            <h2>{t("contactTitle")}</h2>
            <p>{t("contactText")}</p>
            <div className="row-links">
              <a className="btn btn-wa" href={wa} target="_blank" rel="noopener">
                <Icon name="whatsapp" />
                {WHATSAPP_SHOWN}
              </a>
              <a className="btn btn-light" href={"mailto:" + EMAIL}>
                <Icon name="mail" />
                {EMAIL}
              </a>
              <a className="btn btn-light" href={INSTAGRAM} target="_blank" rel="noopener">
                <Icon name="instagram" />
                @annaeandre._
              </a>
            </div>
          </div>
          <p className="legal">
            © {new Date().getFullYear()} Anna e Andre · {t("tagline")}
            {PIVA && " · " + t("vat") + " " + PIVA}
          </p>
        </div>
      </footer>

      <a className="fab" href={wa} target="_blank" rel="noopener" aria-label={t("heroCta2")}>
        <Icon name="whatsapp" />
      </a>

      {booking && <Booking lang={l} initial={booking} onClose={close} />}
    </>
  )
}
