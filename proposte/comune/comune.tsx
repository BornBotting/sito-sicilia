// Parti comuni alle tre proposte di design: lingua, prenotazione, scheda del tour, uscite di gruppo, contatti.
// Tour, prezzi, testi e modulo sono quelli veri del sito (src/data.ts, src/i18n.ts, src/components/Booking.tsx).
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { Booking, coupleChoice, euro, privateChoice } from "../../src/components/Booking"
import { Icon } from "../../src/components/Icon"
import { EMAIL, GOOGLE_RATING, GOOGLE_REVIEWS, INSTAGRAM, WHATSAPP, WHATSAPP_CHANNEL, WHATSAPP_SHOWN } from "../../src/config"
import { COUPLE_TOURS, PRIVATE_PRICE, PRIVATE_TOURS, type CoupleTour } from "../../src/data"
import { bk, LANGS, LOCALE, tp, tr, ui, type Lang } from "../../src/i18n"
import { useLang } from "../../src/lang"
import { loadOutings, type Outing } from "../../src/sheet"
import alba from "../foto/cratere-coppia.webp"
import tramonto from "../foto/tramonto.webp"
import picnic from "../foto/picnic.webp"
import acqua from "../foto/andre.webp"
import vigna from "../foto/vigna.webp"
import vischio from "../foto/uscita-vischio.webp"
import "./modulo.css"

export { Icon, euro, tr, ui, tp, bk, COUPLE_TOURS, PRIVATE_PRICE, PRIVATE_TOURS, LOCALE }
export type { CoupleTour, Lang }

export const FOTO: Record<string, string> = { "alba-etna": alba, "tramonto-etna": tramonto, "picnic-boschi": picnic, "avventura-acqua": acqua, "tailor-made": vigna }
/** Punto da tenere al centro nei ritagli larghi, dove quello del sito taglierebbe i volti. */
export const FUOCO: Record<string, string> = { "avventura-acqua": "50% 42%", "alba-etna": "50% 42%", "tailor-made": "50% 60%" }
export const tour = (id: string) => COUPLE_TOURS.find((t) => t.id === id)!
export const waLink = (l: Lang) => "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(tr(ui.waHello, l))
export const fermo = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/** Lingua, modulo e scheda: tutto quello che serve a una pagina. `finestre` va messo in fondo alla pagina. */
export function useSito() {
  const [l, setL] = useLang(ui.metaTitle, ui.metaDesc)
  const [pren, setPren] = useState<null | { kind: "couple" | "private"; id: string; extras?: string[] }>(null)
  const [scheda, setScheda] = useState<CoupleTour | null>(null)
  const chiudi = useCallback(() => setPren(null), [])
  const prenota = (id: string, extras?: string[]) => (setScheda(null), setPren({ ...coupleChoice(id), extras }))
  const prenotaPrivato = (id: string) => setPren(privateChoice(id))
  const finestre: ReactNode = (
    <>
      {scheda && <Scheda t={scheda} l={l} chiudi={() => setScheda(null)} prenota={() => prenota(scheda.id)} />}
      {pren && <Booking key={pren.id} lang={l} initial={pren} startExtras={pren.extras} onClose={chiudi} />}
    </>
  )
  return { l, setL, prenota, prenotaPrivato, apri: (id: string) => setScheda(tour(id)), finestre }
}

export function Lingue({ l, setL }: { l: Lang; setL: (l: Lang) => void }) {
  return (
    <div className="lingue" role="group" aria-label={tr(ui.langLabel, l)}>
      {LANGS.map((x) => (
        <button key={x} type="button" aria-pressed={x === l} onClick={() => setL(x)}>{x.toUpperCase()}</button>
      ))}
    </div>
  )
}

export function Prezzo({ t, l }: { t: CoupleTour; l: Lang }) {
  return t.price === null ? <b>{tr(ui.onRequest, l)}</b> : (
    <>
      <span>{tr(ui.from, l)}</span> <b>{euro(t.price, l)}</b> <span>{tr(ui.perCouple, l)}</span>
    </>
  )
}

function Scheda({ t, l, chiudi, prenota }: { t: CoupleTour; l: Lang; chiudi: () => void; prenota: () => void }) {
  const d = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    d.current?.showModal()
    const html = document.documentElement
    const prima = html.style.overflow
    html.style.overflow = "hidden"
    return () => void (html.style.overflow = prima)
  }, [])
  return (
    <dialog className="sk" ref={d} onClose={chiudi} onClick={(e) => e.target === d.current && chiudi()} aria-label={tr(t.name, l)}>
      <button type="button" className="sk-x" onClick={chiudi} aria-label={tr(ui.close, l)}><Icon name="close" /></button>
      <img className="sk-foto" src={FOTO[t.id]} alt="" style={{ objectPosition: FUOCO[t.id] ?? t.focus }} />
      <div className="sk-in">
        <h2>{tr(t.name, l)}</h2>
        <p>{tr(t.text, l)}</p>
        <dl>
          <div><dt>{tr(ui.duration, l)}</dt><dd>{{ it: "3-4 ore", en: "3-4 hours", de: "3-4 Stunden" }[l]}</dd></div>
          <div><dt>{tr(ui.level, l)}</dt><dd>{tr(t.level, l)}</dd></div>
          <div><dt>{tr(ui.includes, l)}</dt><dd>{tr(t.includes, l)}</dd></div>
        </dl>
        <h3>{tr(t.custom ? tp.stepsCustom : tp.steps, l)}</h3>
        <ol>{t.steps.map((s, i) => <li key={i}><b>{tr(s.title, l)}</b><p>{tr(s.text, l)}</p></li>)}</ol>
        {t.bring && (
          <>
            <h3>{tr(tp.bring, l)}</h3>
            <ul>{t.bring.map((b, i) => <li key={i}>{tr(b, l)}</li>)}</ul>
          </>
        )}
        <div className="sk-fine">
          <p><Prezzo t={t} l={l} /></p>
          <button type="button" className="btn" onClick={prenota}>{tr(ui.navBook, l)}</button>
        </div>
      </div>
    </dialog>
  )
}

export function Privati({ l, prenota, titolo }: { l: Lang; prenota: (id: string) => void; titolo?: string }) {
  return (
    <section className="priv" id="privati">
      <div className="priv-testa">
        <h2>{titolo ?? tr(ui.privateTitle, l)}</h2>
        <p>{tr(ui.privateText, l)}</p>
        <p className="priv-prezzo"><b>{euro(PRIVATE_PRICE, l)}</b> {tr(ui.privatePrice, l)}</p>
      </div>
      <ul>
        {PRIVATE_TOURS.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => prenota(p.id)}>
              <span><strong>{tr(p.name, l)}</strong>{tr(p.text, l)}</span>
              <i>{tr(ui.bookThis, l)}<Icon name="arrow" /></i>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * Le proposte si guardano anche dove il calendario non è raggiungibile (l'anteprima blocca le richieste esterne):
 * in quel caso si vede l'uscita presente nel calendario il 22/12/2026.
 */
const COPIA: Outing[] = [
  {
    name: "Alla ricerca del vischio!",
    text: "Andremo alla ricerca del vischio sul suggestivo versante ovest dell'Etna! Raggiungeremo il rifugio Galvarina dove ci gusteremo la cioccolata calda!! Se siamo fortunati troveremo pure un po' di neve.",
    date: new Date(2026, 11, 29), time: "09:00", duration: "6 ore", level: "Impegnativa", price: 25, spots: 5, photo: vischio,
  },
]

export function Gruppi({ l, titolo }: { l: Lang; titolo?: string }) {
  const [uscite, setUscite] = useState<Outing[] | null>(null)
  useEffect(() => {
    const oggi = new Date(new Date().setHours(0, 0, 0, 0))
    loadOutings().then((r) => setUscite(r.outings)).catch(() => setUscite(COPIA.filter((o) => o.date >= oggi)))
  }, [])
  const wa = (o: Outing) =>
    "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(bk.msgGroup.it + "\n\n" + o.name + " · " + o.date.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }) + (o.time ? " · " + o.time : ""))
  return (
    <section className="grup" id="gruppi">
      <div className="grup-testa">
        <h2>{titolo ?? tr(ui.groupsTitle, l)}</h2>
        <p>{tr(ui.groupsText, l)} {tr(ui.groupsItalian, l)}</p>
      </div>
      {uscite?.length === 0 && <p className="grup-vuoto">{tr(ui.groupsEmpty, l)}</p>}
      <ul>
        {(uscite ?? []).map((o, i) => (
          <li key={i}>
            {o.photo && <img src={o.photo} alt="" />}
            <p className="g-data"><b>{o.date.getDate()}</b> {o.date.toLocaleDateString(LOCALE[l], { month: "long" })}</p>
            <div className="g-info">
              <h3>{o.name}</h3>
              <p className="g-meta">{[o.date.toLocaleDateString(LOCALE[l], { weekday: "long" }), o.time, o.duration, o.level].filter(Boolean).join(", ")}</p>
              <p>{o.text}</p>
              <p className="g-fine">
                {o.price !== null && <span><b>{euro(o.price, l)}</b> {tr(ui.perPerson, l)}</span>}
                {o.spots !== null && <span>{o.spots > 0 ? o.spots + " " + tr(ui.spotsLeft, l) : tr(ui.soldOut, l)}</span>}
              </p>
              {(o.spots === null || o.spots > 0) && <a className="btn btn-wa" href={wa(o)} target="_blank" rel="noopener"><Icon name="whatsapp" />{tr(ui.bookThis, l)}</a>}
            </div>
          </li>
        ))}
      </ul>
      <p className="grup-link">
        <a href={WHATSAPP_CHANNEL} target="_blank" rel="noopener">{tr(ui.joinChannel, l)}</a>
        <a href={INSTAGRAM} target="_blank" rel="noopener">{tr(ui.followIg, l)}</a>
      </p>
    </section>
  )
}

export function Regole({ l }: { l: Lang }) {
  return (
    <section className="reg">
      <div>
        <h2>{tr(ui.howTitle, l)}</h2>
        <ol><li>{tr(ui.how1, l)}</li><li>{tr(ui.how2, l)}</li><li>{tr(ui.how3, l)}</li></ol>
      </div>
      <div>
        <h2>{tr(ui.policyTitle, l)}</h2>
        <ul><li>{tr(ui.policyWeather, l)}</li><li>{tr(ui.policy72, l)}</li><li>{tr(ui.policyLate, l)}</li></ul>
      </div>
    </section>
  )
}

export function Stelle({ l }: { l: Lang }) {
  return (
    <a className="stelle" href={GOOGLE_REVIEWS} target="_blank" rel="noopener">
      <span aria-hidden="true">★★★★★</span> {GOOGLE_RATING.fiveStar}% {tr(ui.fiveStarShare, l)}
    </a>
  )
}

export function Contatti({ l, titolo, testo }: { l: Lang; titolo?: string; testo?: string }) {
  return (
    <footer className="cont" id="contatti">
      <h2>{titolo ?? tr(ui.contactTitle, l)}</h2>
      <p>{testo ?? tr(ui.contactText, l)}</p>
      <a className="btn btn-wa" href={waLink(l)} target="_blank" rel="noopener"><Icon name="whatsapp" />{WHATSAPP_SHOWN}</a>
      <p className="cont-link">
        <a href={"mailto:" + EMAIL}>{EMAIL}</a>
        <a href={INSTAGRAM} target="_blank" rel="noopener">Instagram @annaeandre._</a>
        <a href={WHATSAPP_CHANNEL} target="_blank" rel="noopener">{tr(ui.channelShort, l)}</a>
      </p>
      <small>© {new Date().getFullYear()} Anna e Andre, {tr(ui.tagline, l)}. {tr(ui.trustFes, l)}.</small>
    </footer>
  )
}
