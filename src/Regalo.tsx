// Pagina "Buono regalo" (regalo.html): si sceglie il tour, si scrive la dedica, si vede il buono e si manda la richiesta.
// Come il modulo di prenotazione non salva nulla: apre WhatsApp (o l'email) con il messaggio già scritto.
import { useState, type MouseEvent } from "react"
import { euro } from "./components/Booking"
import { Icon } from "./components/Icon"
import { homeHref, PageEnd, PageTop } from "./components/Page"
import { EMAIL, PREZZI_DECISI, WHATSAPP } from "./config"
import { COUPLE_TOURS, EXTRAS } from "./data"
import { bk, gf, tr, ui } from "./i18n"
import { useLang } from "./lang"

const LOGO = import.meta.env.BASE_URL + "logo/anna-e-andre-nero.svg"
const TOURS = COUPLE_TOURS.filter((t) => t.price)
const ADDONS = EXTRAS.filter((x) => x.price)

export default function Regalo() {
  const [l, setL] = useLang(gf.metaTitle, gf.metaDesc)
  const [id, setId] = useState(() => TOURS.find((t) => t.id === new URLSearchParams(location.search).get("tour"))?.id ?? TOURS[0].id)
  const [extras, setExtras] = useState<string[]>([])
  const [to, setTo] = useState("")
  const [from, setFrom] = useState("")
  const [note, setNote] = useState("")
  const [tried, setTried] = useState(false)
  const t = (k: keyof typeof gf) => tr(gf[k], l)
  const tour = TOURS.find((x) => x.id === id)!
  const chosen = ADDONS.filter((x) => extras.includes(x.id))
  const total = tour.price! + chosen.reduce((s, x) => s + x.price, 0)
  const valid = to.trim().length > 1 && from.trim().length > 1

  const msg = [
    t("msg"),
    "",
    "Tour: " + tr(tour.name, l),
    chosen.length ? tr(bk.extras, l) + ": " + chosen.map((x) => tr(x.name, l) + (PREZZI_DECISI ? " (+" + euro(x.price, l) + ")" : "")).join(", ") : "",
    tr(bk.total, l) + ": " + (PREZZI_DECISI ? euro(total, l) : tr(bk.priceLater, l)),
    t("to") + ": " + to.trim(),
    t("from") + ": " + from.trim(),
    note.trim() ? t("note") + ": " + note.trim() : "",
  ]
    .filter((x, i) => x || i === 1)
    .join("\n")
  const send = (e: MouseEvent) => {
    if (valid) return
    e.preventDefault()
    setTried(true)
  }

  return (
    <>
      <PageTop lang={l} setLang={setL} />
      <main>
        <section className="pp-hero">
          <div className="wrap">
            <h1>
              {t("title1")} <em>{t("title2")}</em>
            </h1>
            <p className="lead">{t("lead")}</p>
          </div>
        </section>

        <section className="band">
          <div className="wrap gf-in">
            <form className="gf-form" onSubmit={(e) => e.preventDefault()} noValidate>
              <label className="fld">
                <span>{tr(bk.tour, l)}</span>
                <select id="gf-tour" value={id} onChange={(e) => setId(e.target.value)}>
                  {TOURS.map((x) => (
                    <option key={x.id} value={x.id}>{tr(x.name, l) + " · " + tr(ui.from, l) + " " + euro(x.price!, l)}</option>
                  ))}
                </select>
              </label>
              <div className="two">
                <label className="fld">
                  <span>{t("to")}</span>
                  <input id="gf-to" type="text" maxLength={40} value={to} onChange={(e) => setTo(e.target.value)} placeholder={t("toPh")} />
                </label>
                <label className="fld">
                  <span>{t("from")}</span>
                  <input id="gf-from" type="text" maxLength={40} value={from} onChange={(e) => setFrom(e.target.value)} />
                </label>
              </div>
              {tried && !valid && <p className="err" role="alert">{t("err")}</p>}
              <label className="fld">
                <span>{t("note")} <em>({tr(bk.optional, l)})</em></span>
                <textarea id="gf-note" maxLength={180} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("notePh")} />
              </label>
              <fieldset className="fld">
                <legend>{tr(bk.extras, l)} <em>({tr(bk.optionalM, l)})</em></legend>
                <div className="checks">
                  {ADDONS.map((x) => (
                    <label key={x.id} className="check">
                      <input type="checkbox" checked={extras.includes(x.id)} onChange={() => setExtras((s) => (s.includes(x.id) ? s.filter((y) => y !== x.id) : [...s, x.id]))} />
                      <span>{tr(x.name, l)}</span>
                      <b>+{euro(x.price, l)}</b>
                    </label>
                  ))}
                </div>
              </fieldset>
            </form>

            <div className="gf-side">
              <div className="gf-card" aria-label={t("preview")} role="group">
                <img src={LOGO} alt="Anna e Andre" />
                <p className="gf-kind">{t("kind")}</p>
                <h2>{tr(tour.name, l)}</h2>
                <p>{t("forTwo")}{chosen.length > 0 && " · " + chosen.map((x) => tr(x.name, l)).join(" · ")}</p>
                <p className="gf-names">
                  <span>{t("to")} <b>{to.trim() || "…"}</b></span>
                  <span>{t("from")} <b>{from.trim() || "…"}</b></span>
                </p>
                {note.trim() && <blockquote>{note.trim()}</blockquote>}
                <p className="gf-valid">{t("valid")}</p>
              </div>
              <div className="gf-foot">
                <div className="bk-total">
                  <span>{tr(bk.total, l)}</span>
                  <b>{euro(total, l)}</b>
                </div>
                <a className="btn btn-wa" href={valid ? "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg) : "#"} target="_blank" rel="noopener" onClick={send}>
                  <Icon name="whatsapp" />
                  {t("send")}
                </a>
                <a className="bk-mail" href={valid ? "mailto:" + EMAIL + "?subject=" + encodeURIComponent(t("kind")) + "&body=" + encodeURIComponent(msg) : "#"} onClick={send}>
                  <Icon name="mail" />
                  {tr(bk.sendMail, l)}
                </a>
                <p className="note small">{t("after")}</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <PageEnd lang={l} title={tr(ui.contactTitle, l)} text={tr(ui.contactText, l)}>
        <a className="btn btn-light" href={homeHref(l)}>{t("home")}</a>
      </PageEnd>
    </>
  )
}
