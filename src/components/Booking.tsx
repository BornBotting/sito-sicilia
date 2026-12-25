// Modulo di prenotazione per i tour dell'Etna, di coppia e nel resto della Sicilia.
// Non salva nulla su un server: compone un messaggio già scritto e apre WhatsApp (o l'email).
import { useEffect, useMemo, useRef, useState } from "react"
import { EMAIL, PREZZI_DECISI, SEGNAPOSTO, WHATSAPP } from "../config"
import { COUPLE_TOURS, EXTRAS, type CoupleTour } from "../data"
import { bk, LANGS, LOCALE, si, tr, ui, type Lang } from "../i18n"
import { LUOGHI } from "../luoghi"
import { useBackClose } from "../history"
import { segna } from "../segna"
import { sunPlan } from "../sun"
import { Icon } from "./Icon"

/** Quello che il modulo sa prenotare: i tour e i luoghi del resto della Sicilia. */
type Voce = Pick<CoupleTour, "id" | "name" | "price" | "custom" | "variants" | "fromDay" | "sun">
const IN_COPPIA: Voce[] = [...COUPLE_TOURS, ...LUOGHI.map((p) => ({ id: p.id, name: p.name, price: p.coppia }))]
const CON_UNA_GUIDA: Voce[] = LUOGHI.map((p) => ({ id: p.id, name: p.name, price: p.privato }))

type Choice = { id: string; kind: "couple" | "private" }

export const coupleChoice = (id: string): Choice => ({ id, kind: "couple" })
export const privateChoice = (id: string): Choice => ({ id, kind: "private" })

const LANG_NAMES: Record<Lang, string> = { it: "Italiano", en: "English", de: "Deutsch" }

/** Come si chiamano i campi nei marker. */
const CAMPI: Record<string, string> = {
  "bk-tour": "tour", "bk-variant": "attività", "bk-date": "data", "bk-date2": "data di riserva", "bk-lang": "lingua", "bk-occ": "occasione", "bk-fit": "allenamento",
  "bk-diet": "dieta", "bk-name": "nome", "bk-phone": "telefono", "bk-quiet": "riservatezza", "bk-about": "note",
}

const pad = (n: number) => String(n).padStart(2, "0")
const isoDay = (d: Date) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate())
const tomorrow = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return isoDay(d)
}
const fmtDate = (iso: string, l: Lang) =>
  iso ? new Date(iso + "T12:00:00").toLocaleDateString(LOCALE[l], { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : ""
/** Il prezzo da mostrare: la cifra, o il segnaposto finché i prezzi non sono decisi (src/config.ts). */
export const euro = (n: number, l: Lang) => (PREZZI_DECISI ? n.toLocaleString(LOCALE[l]) : SEGNAPOSTO) + " €"

/**
 * secret = proposta di matrimonio: occasione e kit già scelti, e il messaggio chiede riservatezza.
 * askPeople = tour privato: chiede quante persone sono (nei tour di coppia sono sempre due).
 * startExtras = extra già spuntati quando il modulo si apre (id di EXTRAS).
 */
export function Booking({ lang: l, initial, secret = false, askPeople = false, startExtras = [], onClose }: { lang: Lang; initial: Choice; secret?: boolean; askPeople?: boolean; startExtras?: string[]; onClose: () => void }) {
  const [choice, setChoice] = useState(initial.kind + ":" + initial.id)
  const [variant, setVariant] = useState(0)
  const [date, setDate] = useState("")
  const [date2, setDate2] = useState("")
  const [tourLang, setTourLang] = useState<Lang>(l)
  const [fit, setFit] = useState(1)
  const [occ, setOcc] = useState(secret ? 2 : 0)
  const [quiet, setQuiet] = useState("")
  const [people, setPeople] = useState(2)
  const [extras, setExtras] = useState<string[]>(secret ? ["kit-proposta"] : startExtras)
  const [diet, setDiet] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [about, setAbout] = useState("")
  const [tried, setTried] = useState(false)
  const [sent, setSent] = useState(false)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const minDate = useMemo(tomorrow, [])

  const [kind, id] = choice.split(":") as ["couple" | "private", string]
  const couple = kind === "couple" ? IN_COPPIA.find((t) => t.id === id) : undefined
  const priv = kind === "private" ? CON_UNA_GUIDA.find((t) => t.id === id) : undefined
  const tourName = couple ? tr(couple.name, l) : priv ? tr(priv.name, l) + " · " + tr(ui.privateTitle, l) : ""
  const paidExtras = EXTRAS.filter((e) => e.price > 0)

  useBackClose(onClose)

  // Marker del modulo: aperto, campi toccati (mai cosa ci si scrive) e, se si rinuncia, l'ultimo campo.
  const campo = useRef("nessuno")
  const spedito = useRef(false)
  useEffect(() => {
    segna("modulo", "aperto")
    return () => {
      if (!spedito.current) segna("modulo", "lasciato dopo: " + campo.current)
    }
  }, [])
  const toccato = (e: React.FocusEvent) => {
    const el = e.target as HTMLInputElement
    const nome = CAMPI[el.id || el.name] ?? (el.type === "checkbox" ? "extra" : "")
    if (!nome || nome === campo.current) return
    campo.current = nome
    segna("modulo", "campo: " + nome)
  }

  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", key)
    const html = document.documentElement
    const was = html.style.overflow
    html.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", key)
      html.style.overflow = was
    }
  }, [onClose])

  useEffect(() => setVariant(0), [choice])
  useEffect(() => {
    if (tried) document.querySelector(".bk .err")?.scrollIntoView({ block: "center", behavior: "smooth" })
  }, [tried])

  const fromDay = couple?.fromDay ?? priv?.fromDay
  const outOfSeason = (d: string) => !!fromDay && !!d && d.slice(5) < fromDay
  const dateOk = !!date && date >= minDate && !outOfSeason(date)
  const date2Ok = !date2 || (date2 >= minDate && !outOfSeason(date2))
  const dateErr = (d: string) => tr(outOfSeason(d) && d >= minDate ? bk.waterHint : bk.dateErr, l)
  const sun = couple?.sun ?? priv?.sun
  const plan = sun && dateOk ? sunPlan(date, sun, l) : null
  const nameOk = name.trim().length > 1
  const valid = dateOk && date2Ok && nameOk

  const extrasTotal = couple && !couple.custom ? paidExtras.filter((e) => extras.includes(e.id)).reduce((s, e) => s + e.price, 0) : 0
  const base = (couple ?? priv)?.price ?? null
  const chiediPersone = !!priv || askPeople
  // I prezzi "a coppia" valgono per due: per un altro numero il totale lo confermano Anna e Andre.
  const altroNumero = PREZZI_DECISI && !!couple && askPeople && people !== 2
  const total = base === null || altroNumero ? null : base + extrasTotal

  const message = () => {
    const L = (k: keyof typeof bk) => tr(bk[k] as never, l)
    const lines = [L(secret ? "msgSecret" : "msgHello"), "", L("tour") + ": " + tourName]
    if (couple?.variants) lines.push(L("variant") + " " + tr(couple.variants[variant], l))
    lines.push(L("date") + ": " + fmtDate(date, l))
    if (sun && plan) lines.push(L(sun) + ": " + plan.sun)
    if (date2) lines.push(L("date2") + ": " + fmtDate(date2, l))
    lines.push(L("language") + ": " + LANG_NAMES[tourLang])
    if (chiediPersone) lines.push(L("people") + ": " + people)
    if (!couple?.custom) lines.push(L("fitness") + " " + tr(bk.fit[fit], l))
    if (couple && !couple.custom && occ) lines.push(L("occasion") + ": " + tr(bk.occ[occ], l))
    const ex = paidExtras.filter((e) => extras.includes(e.id))
    if (couple && !couple.custom && ex.length) lines.push(L("extras") + ": " + ex.map((e) => tr(e.name, l) + (PREZZI_DECISI ? " (+" + euro(e.price, l) + ")" : "")).join(", "))
    if (couple && diet.trim()) lines.push(L("diet") + ": " + diet.trim())
    if (total !== null) lines.push(L("total") + ": " + (PREZZI_DECISI ? euro(total, l) : L("priceLater")))
    else if (altroNumero && base !== null) lines.push(L("total") + ": " + tr(ui.onRequest, l))
    lines.push("", L("name") + ": " + name.trim())
    if (phone.trim()) lines.push(L("phone") + ": " + phone.trim())
    if (secret && quiet.trim()) lines.push(L("quiet") + ": " + quiet.trim())
    if (about.trim()) lines.push("", (couple?.custom ? L("idea") : L("about")) + ": " + about.trim())
    return lines.join("\n")
  }

  const msg = valid ? message() : ""
  const waHref = valid ? "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg) : "#"
  const mailHref = valid
    ? "mailto:" + EMAIL + "?subject=" + encodeURIComponent(tr(bk.msgSubject, l) + ": " + tourName) + "&body=" + encodeURIComponent(msg)
    : "#"
  const send = (e: React.MouseEvent) => {
    if (!valid) {
      e.preventDefault()
      if (!dateOk || !date2Ok) segna("modulo", "errore: data")
      if (!nameOk) segna("modulo", "errore: nome")
      setTried(false)
      requestAnimationFrame(() => setTried(true))
      return
    }
    spedito.current = true
    // Lascia partire il link prima di mostrare la conferma.
    setTimeout(() => setSent(true), 400)
  }

  const toggleExtra = (x: string) => setExtras((s) => (s.includes(x) ? s.filter((y) => y !== x) : [...s, x]))

  return (
    <>
      <div className="bk-veil" onClick={onClose} />
      <div className="bk" data-id={id} role="dialog" aria-modal="true" aria-labelledby="bk-title" lang={l}>
        <div className="bk-head">
          <div>
            <h2 id="bk-title">{tr(secret ? bk.secretTitle : bk.title, l)}</h2>
            <p>{tr(secret ? bk.secretSub : bk.sub, l)}</p>
          </div>
          <button type="button" className="bk-x" ref={closeBtn} onClick={onClose} aria-label={tr(bk.close, l)}>
            <Icon name="close" />
          </button>
        </div>

        {sent ? (
          <div className="bk-body bk-done">
            <p>{tr(bk.done, l)}</p>
            <div className="bk-row">
              <button type="button" className="btn btn-ghost" onClick={() => setSent(false)}>{tr(bk.edit, l)}</button>
              <button type="button" className="btn" onClick={onClose}>{tr(bk.ok, l)}</button>
            </div>
          </div>
        ) : (
          <>
            <form className="bk-body" onFocus={toccato} onSubmit={(e) => e.preventDefault()} noValidate>
              <label className="fld">
                <span>{tr(bk.tour, l)}</span>
                <select id="bk-tour" value={choice} onChange={(e) => setChoice(e.target.value)}>
                  <optgroup label={tr(ui.couplesTitle, l)}>
                    {COUPLE_TOURS.map((t) => (
                      <option key={t.id} value={"couple:" + t.id}>
                        {tr(t.name, l) + " · " + (t.price ? tr(ui.from, l) + " " + euro(t.price, l) : tr(ui.onRequest, l))}
                      </option>
                    ))}
                  </optgroup>
                  {!secret &&
                    (["couple", "private"] as const).map((k) => (
                      <optgroup key={k} label={tr(k === "couple" ? si.groupCouple : si.groupPrivate, l)}>
                        {LUOGHI.map((p) => {
                          const prezzo = k === "couple" ? p.coppia : p.privato
                          return <option key={p.id} value={k + ":" + p.id}>{tr(p.name, l) + " · " + (prezzo === null ? tr(ui.onRequest, l) : euro(prezzo, l))}</option>
                        })}
                      </optgroup>
                    ))}
                </select>
              </label>

              {chiediPersone && (
                <div className="fld">
                  <span id="bk-ppl">{tr(bk.howMany, l)}</span>
                  <div className="stepper" role="group" aria-labelledby="bk-ppl">
                    <button type="button" onClick={() => setPeople(Math.max(1, people - 1))} disabled={people <= 1} aria-label="−1">−</button>
                    <output aria-live="polite">{people}</output>
                    <button type="button" onClick={() => setPeople(Math.min(12, people + 1))} disabled={people >= 12} aria-label="+1">+</button>
                  </div>
                  {altroNumero && base !== null && <p className="hint">{tr(bk.forTwo, l)}</p>}
                </div>
              )}

              {couple?.variants && (
                <fieldset className="fld">
                  <legend>{tr(bk.variant, l)}</legend>
                  <div className="chips">
                    {couple.variants.map((v, i) => (
                      <label key={i} className="chip">
                        <input type="radio" name="bk-variant" checked={variant === i} onChange={() => setVariant(i)} />
                        <span>{tr(v, l)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              <div className="two">
                <label className="fld">
                  <span>{tr(bk.date, l)}</span>
                  <input id="bk-date" type="date" min={minDate} value={date} onChange={(e) => setDate(e.target.value)} required />
                </label>
                <label className="fld">
                  <span>{tr(bk.date2, l)} <em>({tr(bk.optional, l)})</em></span>
                  <input id="bk-date2" type="date" min={minDate} value={date2} onChange={(e) => setDate2(e.target.value)} />
                </label>
              </div>
              {(date ? !dateOk : tried) && <p className="err" role="alert">{dateErr(date)}</p>}
              {!date2Ok && <p className="err" role="alert">{tr(bk.date2, l) + ": " + dateErr(date2)}</p>}
              {fromDay && !date && !tried && <p className="hint">{tr(bk.waterHint, l)}</p>}
              {sun && plan && (
                <div className="bk-sun" role="status">
                  <p>
                    <span>{tr(bk[sun], l)}</span>
                    <b>{plan.sun}</b>
                  </p>
                  <p>
                    <span>{tr(bk.start, l)}</span>
                    <b>{plan.start}</b>
                  </p>
                  <small>{tr(bk.sunNote, l)}</small>
                </div>
              )}

              <div className="two">
                <label className="fld">
                  <span>{tr(bk.language, l)}</span>
                  <select id="bk-lang" value={tourLang} onChange={(e) => setTourLang(e.target.value as Lang)}>
                    {LANGS.map((x) => <option key={x} value={x}>{LANG_NAMES[x]}</option>)}
                  </select>
                </label>
                {couple && !couple.custom && !secret ? (
                  <label className="fld">
                    <span>{tr(bk.occasion, l)}</span>
                    <select id="bk-occ" value={occ} onChange={(e) => setOcc(+e.target.value)}>
                      {bk.occ.map((o, i) => <option key={i} value={i}>{tr(o, l)}</option>)}
                    </select>
                  </label>
                ) : null}
              </div>

              {!couple?.custom && (
                <fieldset className="fld">
                  <legend>{tr(bk.fitness, l)}</legend>
                  <div className="chips">
                    {bk.fit.map((f, i) => (
                      <label key={i} className="chip">
                        <input type="radio" name="bk-fit" checked={fit === i} onChange={() => setFit(i)} />
                        <span>{tr(f, l)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {couple && !couple.custom && (
                <fieldset className="fld">
                  <legend>{tr(bk.extras, l)} <em>({tr(bk.optionalM, l)})</em></legend>
                  <div className="checks">
                    {paidExtras.map((x) => (
                      <label key={x.id} className="check">
                        <input type="checkbox" checked={extras.includes(x.id)} onChange={() => toggleExtra(x.id)} />
                        <span>{tr(x.name, l)}</span>
                        <b>+{euro(x.price, l)}</b>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {couple && (
                <label className="fld">
                  <span>{tr(bk.diet, l)} <em>({tr(bk.optional, l)})</em></span>
                  <input id="bk-diet" type="text" value={diet} onChange={(e) => setDiet(e.target.value)} placeholder={tr(bk.dietPh, l)} />
                </label>
              )}

              <div className="two">
                <label className="fld">
                  <span>{tr(bk.name, l)}</span>
                  <input id="bk-name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
                </label>
                <label className="fld">
                  <span>{tr(bk.phone, l)} <em>({tr(bk.optionalM, l)})</em></span>
                  <input id="bk-phone" type="tel" autoComplete="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </label>
              </div>
              {tried && !nameOk && <p className="err" role="alert">{tr(bk.nameErr, l)}</p>}

              {secret && (
                <label className="fld">
                  <span>{tr(bk.quiet, l)} <em>({tr(bk.optionalM, l)})</em></span>
                  <input id="bk-quiet" type="text" value={quiet} onChange={(e) => setQuiet(e.target.value)} placeholder={tr(bk.quietPh, l)} />
                </label>
              )}

              <label className="fld">
                <span>{couple?.custom ? tr(bk.idea, l) : tr(bk.about, l)} <em>({tr(bk.optionalM, l)})</em></span>
                <textarea id="bk-about" value={about} onChange={(e) => setAbout(e.target.value)} placeholder={tr(couple?.custom ? bk.ideaPh : bk.aboutPh, l)} />
              </label>
            </form>

            <div className="bk-foot">
              <div className="bk-total">
                <span>{tr(bk.total, l)}</span>
                <b>{total === null ? tr(ui.onRequest, l) : euro(total, l)}</b>
              </div>
              <a className="btn btn-wa" href={waHref} target="_blank" rel="noopener" onClick={send}>
                <Icon name="whatsapp" />
                {tr(bk.send, l)}
              </a>
              <a className="bk-mail" href={mailHref} onClick={send}>
                <Icon name="mail" />
                {tr(bk.sendMail, l)}
              </a>
            </div>
          </>
        )}
      </div>
    </>
  )
}
