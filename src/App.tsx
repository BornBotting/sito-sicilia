// Sito di Anna e Andre, guide naturalistiche in Sicilia.
// Una sola pagina: tour privati (la giornata sull'Etna, il resto della Sicilia, il tour con una guida), tour di coppia ed extra
// sulla tovaglia, uscite di gruppo, come si prenota, chi siamo e contatti. Testi in src/i18n.ts, tour in src/data.ts.
import { useCallback, useEffect, useRef, useState } from "react"
import { Booking, coupleChoice, euro, privateChoice } from "./components/Booking"
import { Foto } from "./components/Foto"
import { Giorno } from "./components/Giorno"
import { Groups } from "./components/Groups"
import { MorphPhrase } from "./components/MorphPhrase"
import { Nav, SECTIONS } from "./components/Nav"
import { Sicilia } from "./components/Sicilia"
import { Tovaglia } from "./components/tovaglia/Tovaglia"
import { TourSheet, type Rect } from "./components/TourSheet"
import { Icon } from "./components/Icon"
import { HeroSlides } from "./components/HeroSlides"
import { EMAIL, GOOGLE_RATING, GOOGLE_REVIEWS, INSTAGRAM, PIVA, WHATSAPP, WHATSAPP_CHANNEL, WHATSAPP_SHOWN } from "./config"
import { COUPLE_TOURS, PRIVATE_PRICE, PRIVATE_TOURS, REVIEWS } from "./data"
import { gf, LOCALE, PHRASES, pp, tr, ui } from "./i18n"
import { useLang } from "./lang"
import { useReducedMotion } from "./motion"

const FOTO = import.meta.env.BASE_URL + "foto/"
const LOGO = import.meta.env.BASE_URL + "logo/"

/**
 * Foto di copertina dell'apertura, nell'ordine in cui scorrono. focus = punto da tenere al centro.
 * Usare solo foto grandi (meglio se almeno 2000 px di larghezza): su computer vengono mostrate a tutta larghezza.
 */
const HERO_SLIDES = [
  { src: FOTO + "etna-coppia.jpg", alt: "Anna e Andre sull'Etna", focus: "50% 55%" },
  { src: FOTO + "cratere-coppia.jpg", alt: "Anna e Andre al cratere dell'Etna", focus: "40% 26%", tall: true },
  { src: FOTO + "vigna.jpg", alt: "Anna e Andre tra le vigne", focus: "60% 42%" },
  { src: FOTO + "boschi-coppia.jpg", alt: "Anna e Andre nel bosco d'autunno", focus: "50% 30%", tall: true },
]

/** Cosa aprire nel modulo, con gli extra già messi nel cesto. */
type Choice = ReturnType<typeof coupleChoice> & { extras?: string[] }

export default function App() {
  const [l, setL] = useLang(ui.metaTitle, ui.metaDesc)
  const [booking, setBooking] = useState<Choice | null>(null)
  const t = (k: keyof typeof ui) => tr(ui[k], l)
  const close = useCallback(() => setBooking(null), [])
  const reduced = useReducedMotion()
  const [compact, setCompact] = useState(false)
  const [active, setActive] = useState("")
  const [sheet, setSheet] = useState<null | { i: number; from: Rect; extras?: string[] }>(null)
  const cardEl = useRef<HTMLElement | null>(null)
  const heroImg = useRef<HTMLDivElement>(null)
  const heroEnd = useRef<HTMLDivElement>(null)
  const about = useRef<HTMLParagraphElement>(null)

  // Comparsa delle sezioni quando entrano nello schermo.
  useEffect(() => {
    const items = Array.from(document.querySelectorAll("[data-rv]"))
    if (!("IntersectionObserver" in window)) return items.forEach((x) => x.setAttribute("data-in", ""))
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es)
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "")
            io.unobserve(e.target)
          }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    )
    items.forEach((x) => io.observe(x))
    return () => io.disconnect()
  }, [])

  // Menu compatto dopo l'apertura, e sezione corrente.
  useEffect(() => {
    const end = heroEnd.current
    if (!end) return
    // Sezione corrente: l'ultima il cui inizio ha superato una linea poco sotto la barra.
    // Calcolata a ogni scroll (non con IntersectionObserver), cosi' una sezione corta
    // o uno schermo alto non lasciano evidenziata la sezione successiva.
    let raf = 0
    const spy = () => {
      raf = 0
      // Il segnaposto in fondo all'apertura è passato sotto la barra: vale anche con scorrimenti molto veloci.
      setCompact(end.getBoundingClientRect().top < 100)
      const line = Math.min(window.innerHeight * 0.3, 260)
      let cur = ""
      for (const x of SECTIONS) {
        const el = document.getElementById(x.id)
        if (!el) continue
        const r = el.getBoundingClientRect()
        if (r.top <= line && r.bottom > 0) cur = x.id
      }
      setActive(cur)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(spy)
    }
    spy()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  // Parallasse della foto di apertura e testo di Chi siamo che si colora scorrendo.
  useEffect(() => {
    let raf = 0
    const frame = () => {
      raf = 0
      const vh = window.innerHeight
      const img = heroImg.current
      if (img && !reduced) {
        const r = (img.closest(".hero") as HTMLElement).getBoundingClientRect()
        const y = Math.min(Math.max(-r.top, 0), r.height)
        img.style.transform = "translate3d(0," + (y * 0.3).toFixed(1) + "px,0) scale(" + (1 + y / r.height / 12).toFixed(4) + ")"
      }
      const p = about.current
      if (p) {
        const words = Array.from(p.querySelectorAll(".word")) as HTMLElement[]
        const r = p.getBoundingClientRect()
        const k = reduced ? 1 : Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.55)))
        const lit = k * words.length
        words.forEach((w, j) => (w.style.opacity = String(0.2 + 0.8 * Math.min(1, Math.max(0, lit - j)))))
      }
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    frame()
    window.addEventListener("scroll", on, { passive: true })
    window.addEventListener("resize", on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", on)
      window.removeEventListener("resize", on)
    }
  }, [reduced, l])

  const rectOf = (el: HTMLElement | null): Rect | null => {
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { left: r.left, top: r.top, width: r.width, height: r.height }
  }

  /** Apre la scheda di un tour a partire dalla sua foto; chiudendosi ci ritorna. */
  const openTour = (id: string, el: HTMLElement, extras?: string[]) => {
    cardEl.current = el
    const from = rectOf(el)
    if (from) setSheet({ i: COUPLE_TOURS.findIndex((x) => x.id === id), from, extras })
  }

  const wa = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(t("waHello"))

  return (
    <>
      <Nav lang={l} setLang={setL} active={active} compact={compact} reduced={reduced} />

      <main id="inizio">
        <section className="hero">
          <HeroSlides ref={heroImg} slides={HERO_SLIDES} reduced={reduced} label={t("photos")} />
          <div className="wrap hero-in">
            <p className="kicker rise" style={{ animationDelay: "150ms" }}>{t("tagline")}</p>
            <h1 aria-label={t("heroTitle")}>
              <span className="rise" style={{ animationDelay: "250ms" }} aria-hidden="true">{t("heroLine1")}</span>
              <span className="rise" style={{ animationDelay: "400ms" }} aria-hidden="true">
                <MorphPhrase key={l} phrases={PHRASES[l]} reduced={reduced} />
              </span>
            </h1>
            <p className="lead rise" style={{ animationDelay: "600ms" }}>{t("heroText")}</p>
            <div className="row-links rise" style={{ animationDelay: "750ms" }}>
              <a className="btn btn-lava" href="#privati">
                {t("heroCta")}
                <Icon name="arrow" />
              </a>
              <a className="btn btn-light" href={wa} target="_blank" rel="noopener">
                <Icon name="whatsapp" />
                {t("heroCta2")}
              </a>
            </div>
            <p className="facts rise" style={{ animationDelay: "900ms" }}>{t("heroFacts")}</p>
          </div>
          <div ref={heroEnd} className="hero-end" aria-hidden="true" />
        </section>

        {/* Tour privati: l'Etna, il resto della Sicilia e il tour con una sola guida. */}
        <div id="privati">
          <Giorno lang={l} reduced={reduced} paused={!!sheet || !!booking} onOpen={openTour} onBook={(id) => setBooking(coupleChoice(id))} />
          <Sicilia
            lang={l}
            reduced={reduced}
            paused={!!sheet || !!booking}
            onBook={(kind, id) => setBooking({ kind, id })}
            onTour={(id) => setBooking(coupleChoice(id))}
          />

          <section className="band private" id="una-guida" aria-labelledby="private-title">
            <div className="wrap private-in">
              <div className="sec-head">
                <h2 id="private-title">{t("privateTitle")}</h2>
                <p>{t("privateText")}</p>
                <p className="price price-big">
                  <b>{euro(PRIVATE_PRICE, l)}</b> <span>{t("privatePrice")}</span>
                </p>
                <Foto className="private-photo" src={FOTO + "lava.jpg"} sizes="420px" alt={t("photoLava")} loading="lazy" />
              </div>
              <ul className="private-list" data-rv="">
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
        </div>

        <section className="band couples" id="coppie" aria-labelledby="couples-title">
          <div className="wrap">
            <div className="sec-head" data-rv="">
              <h2 id="couples-title">{t("couplesTitle")}</h2>
              <p>{t("couplesShort")}</p>
            </div>
          </div>
          <Tovaglia lang={l} onOpen={openTour} onBook={(id, extras) => setBooking({ ...coupleChoice(id), extras })} />
          <div className="wrap">
            <div className="pp-links">
            <a className="pp-link" href={import.meta.env.BASE_URL + "proposta.html"}>
              <span>
                <b>{tr(pp.linkTitle, l)}</b>
                {tr(pp.linkText, l)}
              </span>
              <Icon name="arrow" />
            </a>
            <a className="pp-link" href={import.meta.env.BASE_URL + "regalo.html"}>
              <span>
                <b>{tr(gf.linkTitle, l)}</b>
                {tr(gf.linkText, l)}
              </span>
              <Icon name="arrow" />
            </a>
            </div>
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
            <div className="policy" data-rv="">
              <h3>{t("policyTitle")}</h3>
              <ul>
                <li>{t("policyWeather")}</li>
                <li>{t("policy72")}</li>
                <li>{t("policyLate")}</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="band about" id="chi-siamo" aria-labelledby="about-title">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="about-title">{t("aboutTitle")}</h2>
              <p className="ink" ref={about} aria-label={t("aboutText")}>
                {t("aboutText")
                  .split(" ")
                  .map((w, k) => (
                    <span key={l + k} aria-hidden="true">
                      <span className="word">{w}</span>{" "}
                    </span>
                  ))}
              </p>
            </div>
            <div className="people" data-rv="">
              <figure className="person">
                <Foto src={FOTO + "anna.jpg"} sizes="(max-width: 700px) 36vw, 240px" alt="Anna" loading="lazy" />
                <figcaption>
                  <h3>Anna</h3>
                  <p className="role">{t("annaRole")}</p>
                  <p>{t("annaText")}</p>
                </figcaption>
              </figure>
              <figure className="person">
                <Foto src={FOTO + "andre.jpg"} sizes="(max-width: 700px) 36vw, 240px" alt="Andre" loading="lazy" />
                <figcaption>
                  <h3>Andre</h3>
                  <p className="role">{t("andreRole")}</p>
                  <p>{t("andreText")}</p>
                </figcaption>
              </figure>
            </div>
            <ul className="trust" data-rv="">
              <li>
                <img className="fes" src={LOGO + "federescursionismo-sicilia.png"} alt="Federescursionismo Sicilia" width={44} height={44} loading="lazy" />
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
                <h3 id="reviews-title">{tr(ui.reviewsTitle, l)}</h3>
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
                  <Icon name="star" />
                  {tr(ui.reviewsAll, l)}
                </a>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="band foot" id="contatti">
        <div className="wrap foot-in">
          <img className="foot-logo" src={LOGO + "anna-e-andre-bianco.svg"} alt="Anna e Andre" loading="lazy" />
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
              {WHATSAPP_CHANNEL && (
                <a className="btn btn-light" href={WHATSAPP_CHANNEL} target="_blank" rel="noopener">
                  <Icon name="whatsapp" />
                  {tr(ui.channelShort, l)}
                </a>
              )}
              <a className="btn btn-light" href={GOOGLE_REVIEWS} target="_blank" rel="noopener">
                <Icon name="star" />
                {tr(ui.googleShort, l)}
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

      {sheet && (
        <TourSheet
          tour={COUPLE_TOURS[sheet.i]}
          index={sheet.i}
          total={COUPLE_TOURS.length}
          from={sheet.from}
          lang={l}
          reduced={reduced}
          getRect={() => rectOf(cardEl.current)}
          onClosed={() => setSheet(null)}
          onBook={() => setBooking({ ...coupleChoice(COUPLE_TOURS[sheet.i].id), extras: sheet.extras })}
          booking={!!booking}
        />
      )}

      {booking && <Booking lang={l} initial={booking} startExtras={booking.extras} onClose={close} />}
    </>
  )
}
