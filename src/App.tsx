// Sito di Anna e Andre, guide naturalistiche in Sicilia.
// Una sola pagina: tour di coppia in primo piano, tour privati, extra, chi siamo,
// uscite di gruppo dal Google Sheet, come si prenota e contatti. Testi in src/i18n.ts, tour in src/data.ts.
import { useCallback, useEffect, useRef, useState } from "react"
import { Booking, coupleChoice, euro, privateChoice } from "./components/Booking"
import { Coverflow } from "./components/Coverflow"
import { Groups } from "./components/Groups"
import { MorphPhrase } from "./components/MorphPhrase"
import { Nav, SECTIONS } from "./components/Nav"
import { TourSheet, type Rect } from "./components/TourSheet"
import { Icon } from "./components/Icon"
import { HeroSlides } from "./components/HeroSlides"
import { EMAIL, GOOGLE_RATING, GOOGLE_REVIEWS, INSTAGRAM, PIVA, WHATSAPP, WHATSAPP_CHANNEL, WHATSAPP_SHOWN } from "./config"
import { COUPLE_TOURS, EXTRAS, PRIVATE_PRICE, PRIVATE_TOURS, REVIEWS } from "./data"
import { LANGS, LOCALE, PHRASES, tr, ui, type Lang } from "./i18n"
import { useReducedMotion } from "./motion"

const FOTO = import.meta.env.BASE_URL + "foto/"

/** Foto di copertina dell'apertura, nell'ordine in cui scorrono. focus = punto da tenere al centro. */
const HERO_SLIDES = [
  { src: FOTO + "etna-coppia.jpg", alt: "Anna e Andre sull'Etna", focus: "50% 60%" },
  { src: FOTO + "cratere-coppia.jpg", alt: "Anna e Andre al cratere dell'Etna", focus: "40% 55%" },
  { src: FOTO + "vigna.jpg", alt: "Anna e Andre tra le vigne", focus: "60% 45%" },
  { src: FOTO + "boschi-coppia.jpg", alt: "Anna e Andre nel bosco d'autunno", focus: "50% 55%" },
  { src: FOTO + "tramonto.jpg", alt: "Tramonto sui monti", focus: "58% 75%" },
  { src: FOTO + "picnic.jpg", alt: "Picnic sull'Etna preparato da noi", focus: "45% 60%" },
]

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
  const reduced = useReducedMotion()
  const [compact, setCompact] = useState(false)
  const [active, setActive] = useState("")
  const [sheet, setSheet] = useState<null | { i: number; from: Rect }>(null)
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
    const io = new IntersectionObserver((es) => {
      // Margine in alto: il segnaposto conta come superato quando passa sotto la barra.
      for (const e of es) setCompact(!e.isIntersecting && e.boundingClientRect.top < 100)
    }, { rootMargin: "-100px 0px 0px 0px" })
    io.observe(end)
    // Sezione corrente: l'ultima il cui inizio ha superato una linea poco sotto la barra.
    // Calcolata a ogni scroll (non con IntersectionObserver), cosi' una sezione corta
    // o uno schermo alto non lasciano evidenziata la sezione successiva.
    let raf = 0
    const spy = () => {
      raf = 0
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
      io.disconnect()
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
              <a className="btn btn-lava" href="#coppie">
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

        <section className="band couples" id="coppie" aria-labelledby="couples-title">
          <div className="wrap">
            <div className="sec-head" data-rv="">
              <h2 id="couples-title">{t("couplesTitle")}</h2>
              <p>{t("couplesText")}</p>
            </div>
            <div data-rv="">
              <Coverflow
                tours={COUPLE_TOURS}
                lang={l}
                reduced={reduced}
                hidden={sheet ? sheet.i : -1}
                paused={!!sheet || !!booking}
                onOpen={(i, el) => {
                  cardEl.current = el
                  const r = rectOf(el)
                  if (r) setSheet({ i, from: r })
                }}
              />
              <p className="cf-hint">{t("dragHint")}</p>
            </div>
          </div>
        </section>

        <section className="band extras" aria-labelledby="extras-title">
          <div className="wrap">
            <div className="head-photo">
              <div className="sec-head">
                <h2 id="extras-title">{t("extrasTitle")}</h2>
                <p>{t("extrasText")}</p>
              </div>
              <figure className="polaroid polaroid-tall" data-rv="">
                <img src={FOTO + "fornellino.jpg"} alt={t("photoCooked")} loading="lazy" />
                <figcaption>{t("photoCooked")}</figcaption>
              </figure>
            </div>
            <ul className="extra-list" data-rv="">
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
              <img className="private-photo" src={FOTO + "lava.jpg"} alt={t("photoLava")} loading="lazy" />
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
            <ul className="trust" data-rv="">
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
          onBook={() => setBooking(coupleChoice(COUPLE_TOURS[sheet.i].id))}
          booking={!!booking}
        />
      )}

      {booking && <Booking lang={l} initial={booking} onClose={close} />}
    </>
  )
}
