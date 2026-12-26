// Pagina "Proposta sull'Etna" (proposta.html): per chi vuole chiedere la mano, organizzata in segreto.
// Testi in src/dati/testi.ts (pp), tour, prezzi e kit in src/dati/tour.ts.
import { useCallback, useState } from "react"
import { Foto } from "@/comuni/Foto"
import { Icona } from "@/comuni/Icona"
import { ListaExtra } from "@/comuni/ListaExtra"
import { Regole } from "@/comuni/Regole"
import { pp, ui } from "@/dati/testi"
import { COUPLE_TOURS, EXTRAS } from "@/dati/tour"
import { Prenotazione } from "@/finestre/prenotazione/Prenotazione"
import { Chiusura, homeHref, Testata } from "@/pagine/Pagina"
import { linkWhatsApp } from "@/servizi/contatti"
import { tr, useLingua } from "@/servizi/lingua"
import { euro } from "@/servizi/prezzi"

const BASE = import.meta.env.BASE_URL
const PLACES = ["tramonto-etna", "alba-etna", "picnic-boschi", "tailor-made"]
const ADDONS = ["kit-proposta", "kodak"]

export default function Proposta() {
  const [l, setL] = useLingua(pp.metaTitle, pp.metaDesc)
  const [place, setPlace] = useState<string | null>(null)
  const close = useCallback(() => setPlace(null), [])
  const t = (k: keyof typeof pp) => tr(pp[k], l)
  const wa = linkWhatsApp(t("waHello"))
  const places = PLACES.map((id) => COUPLE_TOURS.find((x) => x.id === id)!)
  const addons = ADDONS.map((id) => EXTRAS.find((x) => x.id === id)!)

  return (
    <>
      <Testata lang={l} setLang={setL} />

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
                  <Icona name="arrow" />
                </button>
                <a className="btn btn-light" href={wa} target="_blank" rel="noopener">
                  <Icona name="whatsapp" />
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
              <ListaExtra extra={addons} lang={l} className="pp-kit" />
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
            <Regole lang={l} className="policy pp-policy" />
          </div>
        </section>
      </main>

      <Chiusura lang={l} title={t("endTitle")} text={t("endText")}>
        <a className="btn btn-wa" href={wa} target="_blank" rel="noopener">
          <Icona name="whatsapp" />
          {t("ctaWa")}
        </a>
        <a className="btn btn-light" href={homeHref(l)}>{t("back")}</a>
      </Chiusura>

      {place && <Prenotazione lang={l} initial={{ kind: "couple", id: place }} secret onClose={close} />}
    </>
  )
}
