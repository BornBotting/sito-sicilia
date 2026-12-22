// Pagina di un singolo tour di coppia, con un indirizzo proprio in ogni lingua (vedi scripts/pagine.ts).
// Testi e tappe in src/data.ts, etichette in src/i18n.ts (tp).
import { useCallback, useState } from "react"
import { Booking, coupleChoice, euro } from "./components/Booking"
import { Foto } from "./components/Foto"
import { Icon } from "./components/Icon"
import { homeHref, PageEnd, PageTop } from "./components/Page"
import { WHATSAPP } from "./config"
import { COUPLE_TOURS, EXTRAS, tourHref, type CoupleTour } from "./data"
import { tp, tr, ui, type Lang } from "./i18n"

export default function Tour({ tour: t, lang: l }: { tour: CoupleTour; lang: Lang }) {
  const [booking, setBooking] = useState(false)
  const close = useCallback(() => setBooking(false), [])
  const wa = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(tr(ui.waHello, l) + " (" + tr(t.name, l) + ")")
  const price = t.price ? tr(ui.from, l) + " " + euro(t.price, l) + " " + tr(ui.perCouple, l) : tr(ui.onRequest, l)
  const bookLabel = tr(t.custom ? ui.requestQuote : tp.book, l)

  return (
    <>
      <PageTop lang={l} setLang={(x) => (location.href = tourHref(t, x))} />

      <main>
        <section className="pp-hero">
          <div className="wrap pp-hero-in">
            <div>
              {t.badge && <span className="tag tag-gold tp-badge">{tr(t.badge, l)}</span>}
              <h1>{tr(t.name, l)}</h1>
              <p className="lead">{tr(t.text, l)}</p>
              <p className="tp-facts">{[price, t.custom ? "" : "3-4 h", tr(t.level, l), t.custom ? "" : tr(t.includes, l)].filter(Boolean).join(" · ")}</p>
              <div className="row-links">
                <button type="button" className="btn btn-lava" onClick={() => setBooking(true)}>
                  {bookLabel}
                  <Icon name="arrow" />
                </button>
                <a className="btn btn-light" href={wa} target="_blank" rel="noopener">
                  <Icon name="whatsapp" />
                  {tr(ui.askQuestion, l)}
                </a>
              </div>
            </div>
            <Foto className="tp-photo" src={t.img} sizes="(max-width: 899px) 92vw, 480px" alt={tr(t.name, l)} style={{ objectPosition: t.focus }} fetchPriority="high" />
          </div>
        </section>

        <section className="band" aria-labelledby="tp-steps">
          <div className="wrap tp-in">
            <div>
              <h2 id="tp-steps">{tr(t.custom ? tp.stepsCustom : tp.steps, l)}</h2>
              <ol className="tp-steps">
                {t.steps.map((s, i) => (
                  <li key={i}>
                    <h3>{tr(s.title, l)}</h3>
                    <p>{tr(s.text, l)}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="tp-side">
              {t.bring && (
                <div className="policy">
                  <h3>{tr(tp.bring, l)}</h3>
                  <ul>
                    {t.bring.map((b, i) => (
                      <li key={i}>{tr(b, l)}</li>
                    ))}
                  </ul>
                </div>
              )}
              {!t.custom && (
                <div className="policy">
                  <h3>{tr(ui.extrasTitle, l)}</h3>
                  <ul className="pp-kit">
                    {EXTRAS.map((x) => (
                      <li key={x.id}>
                        <div>
                          <b>{tr(x.name, l)}</b>
                          <span>{tr(x.text, l)}</span>
                        </div>
                        <em>{x.price ? "+" + euro(x.price, l) : tr(ui.included, l)}</em>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="policy">
                <h3>{tr(ui.policyTitle, l)}</h3>
                <ul>
                  <li>{tr(ui.policyWeather, l)}</li>
                  <li>{tr(ui.policy72, l)}</li>
                  <li>{tr(tp.late, l)}</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="band pp-places" aria-labelledby="tp-others">
          <div className="wrap">
            <h2 id="tp-others">{tr(tp.others, l)}</h2>
            <ul className="tp-others">
              {COUPLE_TOURS.filter((x) => x.id !== t.id).map((x) => (
                <li key={x.id}>
                  <a href={tourHref(x, l)}>
                    <Foto src={x.img} sizes="(max-width: 699px) 45vw, 280px" alt="" loading="lazy" style={{ objectPosition: x.focus }} />
                    <span>{tr(x.name, l)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <PageEnd lang={l} title={tr(ui.contactTitle, l)} text={tr(ui.contactText, l)}>
        <button type="button" className="btn btn-lava" onClick={() => setBooking(true)}>{bookLabel}</button>
        <a className="btn btn-light" href={import.meta.env.BASE_URL + "regalo.html?lang=" + l + (t.custom ? "" : "&tour=" + t.id)}>{tr(tp.gift, l)}</a>
        <a className="btn btn-light" href={homeHref(l)}>{tr(tp.home, l)}</a>
      </PageEnd>

      {booking && <Booking lang={l} initial={coupleChoice(t.id)} onClose={close} />}
    </>
  )
}
