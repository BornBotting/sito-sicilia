// Booking sheet: a mobile-first, three-step request form (experience → date and people → contacts).
// Nothing is stored on a server: the last step builds a ready-written message and hands it to a
// messaging channel (WhatsApp first, email as the alternative). To add another app, add one entry
// to `bookingChannels` below — the form and the summary don't need to change.
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"

export type BookingExperience = { id: string; name: string; price: string; days: string; group: string }

export type BookingRequest = {
  experience: BookingExperience
  date: string
  people: number
  name: string
  phone: string
  email: string
  notes: string
}

export type BookingContacts = {
  /** WhatsApp number in international format, digits only (e.g. 393331234567). */
  whatsapp?: string
  email?: string
}

export type BookingChannel = {
  id: string
  /** Text of the button. */
  label: string
  /** The main button; the others are shown as secondary links. */
  primary?: boolean
  /** Return the link that opens the app with the message, or null when the channel isn't configured. */
  href: (message: string, req: BookingRequest, to: BookingContacts) => string | null
  icon?: "whatsapp" | "mail"
}

export const bookingChannels: BookingChannel[] = [
  {
    id: "whatsapp",
    label: "Invia su WhatsApp",
    primary: true,
    icon: "whatsapp",
    href: (msg, _r, to) => (to.whatsapp ? "https://wa.me/" + to.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(msg) : null),
  },
  {
    id: "email",
    label: "Preferisco inviarla per email",
    icon: "mail",
    href: (msg, r, to) =>
      to.email ? "mailto:" + to.email + "?subject=" + encodeURIComponent("Richiesta di prenotazione: " + r.experience.name) + "&body=" + encodeURIComponent(msg) : null,
  },
  // Example for later: { id: "telegram", label: "Invia su Telegram", href: (msg, _r, to) => ... },
]

const fmtDate = (iso: string) => {
  if (!iso) return ""
  const d = new Date(iso + "T12:00:00")
  return d.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
}

export function bookingMessage(r: BookingRequest) {
  const lines = [
    "Ciao! Vorrei prenotare un'esperienza.",
    "",
    "Esperienza: " + r.experience.name,
    "Data: " + fmtDate(r.date),
    "Persone: " + r.people,
    "Nome: " + r.name,
  ]
  if (r.phone) lines.push("Telefono: " + r.phone)
  if (r.email) lines.push("Email: " + r.email)
  if (r.notes) lines.push("", "Note: " + r.notes)
  return lines.join("\n")
}

/** Largest number in a range like "2 – 8"; falls back to 12. */
const maxPeople = (group: string) => {
  const n = (group.match(/\d+/g) || []).map(Number)
  return n.length ? Math.max(...n) : 12
}

const tomorrow = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().slice(0, 10)
}

const CSS =
  ".bk-veil{position:fixed;inset:0;z-index:120;background:rgba(8,12,22,.5);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);animation:bk-fade .3s ease both}" +
  ".bk{position:fixed;z-index:121;left:50%;bottom:0;width:min(560px,100%);max-height:min(92svh,780px);transform:translateX(-50%);display:flex;flex-direction:column;background:var(--bg,#fff);color:var(--ink,#0f141c);border-radius:28px 28px 0 0;box-shadow:0 -30px 60px -30px rgba(0,0,0,.5);animation:bk-up .5s cubic-bezier(.2,.8,.2,1) both;font-size:15px}" +
  "@media (min-width:640px){.bk{top:50%;bottom:auto;transform:translate(-50%,-50%);border-radius:28px;animation-name:bk-pop}}" +
  ".bk-head{padding:12px 20px 14px;border-bottom:1px solid var(--line,#e7e8eb)}" +
  ".bk-grab{width:40px;height:4px;border-radius:4px;background:var(--line,#e7e8eb);margin:0 auto 12px}" +
  "@media (min-width:640px){.bk-grab{display:none}.bk-head{padding-top:22px}}" +
  ".bk-top{display:flex;align-items:center;justify-content:space-between;gap:12px}" +
  ".bk-top h2{margin:0;font-size:21px;font-weight:600;letter-spacing:-.03em}" +
  ".bk .bk-close{width:40px;height:40px;border-radius:999px;background:var(--soft,#f2f3f5);display:grid;place-items:center;flex:none}" +
  ".bk .bk-close svg{width:16px;height:16px}" +
  ".bk-steps{display:flex;gap:6px;margin-top:14px}" +
  ".bk-steps i{flex:1;height:4px;border-radius:4px;background:var(--line,#e7e8eb);transition:background-color .3s}" +
  ".bk-steps i[data-on]{background:var(--ink,#0f141c)}" +
  ".bk-sub{margin:8px 0 0;font-size:12px;color:var(--mute,#8b919b);letter-spacing:.02em}" +
  ".bk-body{flex:1;overflow:auto;padding:18px 20px;-webkit-overflow-scrolling:touch}" +
  ".bk-list{display:grid;gap:10px;margin:0;padding:0;border:0}" +
  ".bk-opt{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:18px;background:var(--soft,#f2f3f5);box-shadow:inset 0 0 0 1.6px transparent;cursor:pointer;transition:box-shadow .2s}" +
  ".bk-opt input{position:absolute;opacity:0;pointer-events:none}" +
  ".bk-opt:has(input:checked){box-shadow:inset 0 0 0 1.6px var(--ink,#0f141c)}" +
  ".bk-opt:has(input:focus-visible){outline:2px solid var(--blue,#2f6bff);outline-offset:2px}" +
  ".bk-opt b{display:block;font-weight:600;letter-spacing:-.02em}" +
  ".bk-opt small{display:block;color:var(--mute,#8b919b);font-size:13px;margin-top:2px}" +
  ".bk-opt span:last-child{margin-left:auto;font-weight:600;white-space:nowrap}" +
  ".bk-field{display:grid;gap:7px;margin-bottom:16px}" +
  ".bk-field>span{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--mute,#8b919b)}" +
  ".bk-field em{font-style:normal;text-transform:none;letter-spacing:0;font-weight:400}" +
  ".bk input:not([type=radio]),.bk textarea{width:100%;min-height:52px;padding:14px 16px;border-radius:16px;border:0;background:var(--soft,#f2f3f5);color:inherit;font:inherit;font-size:16px;box-shadow:inset 0 0 0 1.6px transparent;-webkit-appearance:none;appearance:none}" +
  ".bk textarea{min-height:88px;resize:vertical}" +
  ".bk input:focus,.bk textarea:focus{outline:none;box-shadow:inset 0 0 0 1.6px var(--ink,#0f141c)}" +
  ".bk-step{display:flex;align-items:center;justify-content:space-between;background:var(--soft,#f2f3f5);border-radius:16px;padding:6px}" +
  ".bk .bk-step button{width:48px;height:48px;border-radius:12px;background:var(--bg,#fff);font-size:22px;line-height:1}" +
  ".bk .bk-step button:disabled{opacity:.35;cursor:default}" +
  ".bk-step output{font-size:20px;font-weight:600}" +
  ".bk-hint{margin:-8px 0 16px;font-size:13px;color:var(--mute,#8b919b)}" +
  ".bk-err{margin:-8px 0 14px;font-size:13px;color:#c0392b}" +
  ".bk-sum{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;padding:14px 16px;border-radius:18px;background:var(--soft,#f2f3f5);font-size:14px;margin-bottom:18px}" +
  ".bk-sum dt{color:var(--mute,#8b919b)}.bk-sum dd{margin:0;font-weight:500;text-align:right}" +
  ".bk-foot{display:grid;gap:10px;padding:14px 20px calc(14px + env(safe-area-inset-bottom));border-top:1px solid var(--line,#e7e8eb)}" +
  ".bk-row{display:flex;gap:10px}" +
  ".bk .bk-btn{flex:1;height:54px;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:10px;font-size:16px;font-weight:600;background:var(--ink,#0f141c);color:var(--bg,#fff)!important;text-decoration:none}" +
  ".bk .bk-btn[data-ch=whatsapp]{background:#1fa855;color:#fff!important}" +
  ".bk .bk-btn svg{width:20px;height:20px}" +
  ".bk .bk-btn[aria-disabled=true]{opacity:.45}" +
  ".bk .bk-btn.bk-back{flex:0 0 auto;width:auto;padding:0 20px;background:var(--soft,#f2f3f5);color:var(--ink,#0f141c)!important}" +
  ".bk-alt{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;font-size:14px;font-weight:500;color:var(--ink,#0f141c);text-decoration:underline;text-underline-offset:3px}" +
  ".bk-alt svg{width:16px;height:16px}" +
  ".bk-done{text-align:center;padding:12px 0}" +
  ".bk-done p{color:var(--mute,#8b919b);line-height:1.5}" +
  "@keyframes bk-fade{from{opacity:0}}" +
  "@keyframes bk-up{from{transform:translate(-50%,100%)}}" +
  "@keyframes bk-pop{from{opacity:0;transform:translate(-50%,-46%) scale(.97)}}" +
  "@media (prefers-reduced-motion:reduce){.bk,.bk-veil{animation:none}}"

const Icon = ({ name }: { name?: string }) =>
  name === "whatsapp" ? (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  ) : name === "mail" ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  ) : null

const TITLES = ["Scegli l'esperienza", "Data e persone", "I tuoi contatti"]

export function BookingSheet({
  experiences,
  initialId,
  contacts,
  channels = bookingChannels,
  onClose,
}: {
  experiences: BookingExperience[]
  initialId?: string
  contacts: BookingContacts
  channels?: BookingChannel[]
  onClose: () => void
}) {
  const [step, setStep] = useState(initialId ? 1 : 0)
  const [expId, setExpId] = useState(initialId || experiences[0]?.id || "")
  const [date, setDate] = useState("")
  const [people, setPeople] = useState(2)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [notes, setNotes] = useState("")
  const [tried, setTried] = useState(false)
  const [sent, setSent] = useState("")
  const body = useRef(null as HTMLDivElement | null)
  const closeBtn = useRef(null as HTMLButtonElement | null)

  const exp = experiences.find((e) => e.id === expId) || experiences[0]
  const max = maxPeople(exp?.group || "")
  const minDate = useMemo(tomorrow, [])

  useEffect(() => {
    if (people > max) setPeople(max)
  }, [max, people])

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

  useEffect(() => {
    body.current?.scrollTo({ top: 0 })
    setTried(false)
  }, [step])

  const emailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const valid = [!!exp, !!date && date >= minDate, name.trim().length > 1 && emailOk]

  const next = (e?: FormEvent) => {
    e?.preventDefault()
    if (!valid[step]) return setTried(true)
    if (step < 2) setStep(step + 1)
  }

  const req: BookingRequest | null = exp ? { experience: exp, date, people, name: name.trim(), phone: phone.trim(), email: email.trim(), notes: notes.trim() } : null
  const message = req ? bookingMessage(req) : ""
  const links = req ? channels.map((c) => ({ c, href: c.href(message, req, contacts) })).filter((x) => x.href) : []
  const primary = links.find((x) => x.c.primary) || links[0]
  const others = links.filter((x) => x !== primary)

  return (
    <>
      <style>{CSS}</style>
      <div className="bk-veil" onClick={onClose} />
      <form className="bk" lang="it" role="dialog" aria-modal="true" aria-labelledby="bk-title" onSubmit={next} noValidate>
        <div className="bk-head">
          <div className="bk-grab" aria-hidden="true" />
          <div className="bk-top">
            <h2 id="bk-title">{sent ? "Richiesta pronta" : TITLES[step]}</h2>
            <button type="button" className="bk-close" ref={closeBtn} onClick={onClose} aria-label="Chiudi">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          {!sent && (
            <>
              <div className="bk-steps" aria-hidden="true">
                {[0, 1, 2].map((k) => <i key={k} data-on={k <= step ? "" : undefined} />)}
              </div>
              <p className="bk-sub">{"Passo " + (step + 1) + " di 3 · nessun pagamento ora, vi confermiamo noi"}</p>
            </>
          )}
        </div>

        <div className="bk-body" ref={body}>
          {sent ? (
            <div className="bk-done">
              <p>
                Abbiamo aperto {sent} con il messaggio già scritto: premi invia lì per mandarcelo. Ti rispondiamo appena possibile per confermare disponibilità, orario e punto d'incontro.
              </p>
            </div>
          ) : step === 0 ? (
            <fieldset className="bk-list">
              <legend className="bk-sub" style={{ margin: "0 0 4px" }}>Quale esperienza vuoi vivere?</legend>
              {experiences.map((e) => (
                <label className="bk-opt" key={e.id}>
                  <input type="radio" name="bk-exp" value={e.id} checked={e.id === expId} onChange={() => setExpId(e.id)} />
                  <span>
                    <b>{e.name}</b>
                    <small>{e.days + " · gruppi " + e.group}</small>
                  </span>
                  <span>{e.price}</span>
                </label>
              ))}
            </fieldset>
          ) : step === 1 ? (
            <>
              <label className="bk-field">
                <span>Data</span>
                <input type="date" required min={minDate} value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
              {tried && !valid[1] && <p className="bk-err" role="alert">Scegli una data da domani in poi.</p>}
              {date && valid[1] && <p className="bk-hint">{fmtDate(date)}</p>}
              <div className="bk-field">
                <span id="bk-ppl">Persone</span>
                <div className="bk-step" role="group" aria-labelledby="bk-ppl">
                  <button type="button" onClick={() => setPeople(Math.max(1, people - 1))} disabled={people <= 1} aria-label="Una persona in meno">−</button>
                  <output aria-live="polite">{people}</output>
                  <button type="button" onClick={() => setPeople(Math.min(max, people + 1))} disabled={people >= max} aria-label="Una persona in più">+</button>
                </div>
              </div>
              <p className="bk-hint">{"Per " + exp?.name + " fino a " + max + " persone. Siete di più? Scrivilo nelle note al passo dopo."}</p>
            </>
          ) : (
            <>
              <dl className="bk-sum">
                <dt>Esperienza</dt><dd>{exp?.name}</dd>
                <dt>Data</dt><dd>{fmtDate(date)}</dd>
                <dt>Persone</dt><dd>{people}</dd>
              </dl>
              <label className="bk-field">
                <span>Nome e cognome</span>
                <input type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              {tried && name.trim().length < 2 && <p className="bk-err" role="alert">Scrivi il tuo nome.</p>}
              <label className="bk-field">
                <span>Telefono <em>(facoltativo)</em></span>
                <input type="tel" autoComplete="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </label>
              <label className="bk-field">
                <span>Email <em>(facoltativa)</em></span>
                <input type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              {!emailOk && <p className="bk-err" role="alert">Controlla l'indirizzo email.</p>}
              <label className="bk-field">
                <span>Note <em>(facoltative)</em></span>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Bambini, esigenze alimentari, orario preferito…" />
              </label>
            </>
          )}
        </div>

        <div className="bk-foot">
          {sent ? (
            <div className="bk-row">
              <button type="button" className="bk-btn bk-back" onClick={() => setSent("")}>Modifica</button>
              <button type="button" className="bk-btn" onClick={onClose}>Fatto</button>
            </div>
          ) : step < 2 ? (
            <div className="bk-row">
              {step > 0 && <button type="button" className="bk-btn bk-back" onClick={() => setStep(step - 1)}>Indietro</button>}
              <button type="submit" className="bk-btn">Continua</button>
            </div>
          ) : (
            <>
              <div className="bk-row">
                <button type="button" className="bk-btn bk-back" onClick={() => setStep(1)}>Indietro</button>
                {primary && (
                  <a
                    className="bk-btn"
                    data-ch={primary.c.id}
                    href={primary.href!}
                    target="_blank"
                    rel="noopener"
                    aria-disabled={!valid[2]}
                    onClick={(e) => (valid[2] ? setSent(primary.c.id === "whatsapp" ? "WhatsApp" : primary.c.label) : (e.preventDefault(), setTried(true)))}
                  >
                    <Icon name={primary.c.icon} />
                    {primary.c.label}
                  </a>
                )}
              </div>
              {others.map(({ c, href }) => (
                <a
                  key={c.id}
                  className="bk-alt"
                  href={href!}
                  onClick={(e) => (valid[2] ? setSent(c.id === "email" ? "la tua app email" : c.label) : (e.preventDefault(), setTried(true)))}
                >
                  <Icon name={c.icon} />
                  {c.label}
                </a>
              ))}
            </>
          )}
        </div>
      </form>
    </>
  )
}
