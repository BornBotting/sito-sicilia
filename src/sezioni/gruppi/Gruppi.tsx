// Prossime uscite di gruppo, lette dal calendario dell'app escursioni (vedi uscite.ts e src/dati/config.ts).
import { useEffect, useRef, useState } from "react"
import { INSTAGRAM, WHATSAPP_CHANNEL } from "@/dati/config"
import { datiTecnici } from "@/dati/dati-tecnici"
import { bk, ui } from "@/dati/testi"
import { linkWhatsApp } from "@/servizi/contatti"
import { LOCALE, tr, type Lang } from "@/servizi/lingua"
import { caricaUscite, type Outing } from "./uscite"
import { Foto } from "@/comuni/Foto"
import { Icona } from "@/comuni/Icona"
import "./gruppi.css"

type State = { status: "loading" } | { status: "error" } | { status: "ok"; outings: Outing[]; sample: boolean }

/** La foto di un'uscita, che arriva intera dal calendario: si scarica solo quando sta per vedersi. */
function FotoVicina({ src }: { src: string }) {
  const img = useRef<HTMLImageElement>(null)
  const [vicina, setVicina] = useState(!("IntersectionObserver" in window))
  useEffect(() => {
    if (vicina) return
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setVicina(true), { rootMargin: "500px 0px" })
    io.observe(img.current!)
    return () => io.disconnect()
  }, [vicina])
  return <img ref={img} src={vicina ? src : undefined} alt="" decoding="async" />
}

export function Gruppi({ lang: l }: { lang: Lang }) {
  const [s, setS] = useState<State>({ status: "loading" })

  useEffect(() => {
    let live = true
    caricaUscite()
      .then((r) => live && setS({ status: "ok", ...r }))
      .catch(() => live && setS({ status: "error" }))
    return () => {
      live = false
    }
  }, [])

  const day = (d: Date) => d.toLocaleDateString(LOCALE[l], { weekday: "short", day: "numeric", month: "short" })
  const book = (o: Outing) =>
    linkWhatsApp(tr(bk.msgGroup, "it") + "\n\n" + o.name + " · " + o.date.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }) + (o.time ? " · " + o.time : ""))

  return (
    <section className="band groups" id="gruppi" aria-labelledby="groups-title">
      <div className="wrap">
        <div className="head-photo">
          <div className="sec-head">
            <h2 id="groups-title">{tr(ui.groupsTitle, l)}</h2>
            <p>
              {tr(ui.groupsText, l)} {tr(ui.groupsItalian, l)}
            </p>
          </div>
          <figure className="polaroid polaroid-wide" data-rv="">
            <Foto src={import.meta.env.BASE_URL + "foto/gruppo.jpg"} sizes="320px" alt={tr(ui.photoGroup, l)} loading="lazy" />
            <figcaption>{tr(ui.photoGroup, l)}</figcaption>
          </figure>
        </div>

        {s.status === "loading" && <p className="note">{tr(ui.groupsLoading, l)}</p>}
        {s.status === "error" && <p className="note">{tr(ui.groupsError, l)}</p>}
        {s.status === "ok" && s.outings.length === 0 && <p className="note">{tr(ui.groupsEmpty, l)}</p>}
        {s.status === "ok" && s.outings.length > 0 && (
          <>
            <ul className="outings">
              {s.outings.map((o, i) => {
                const full = o.spots !== null && o.spots <= 0
                const dt = datiTecnici(o.name, o.date)
                return (
                  <li key={i} className="outing" data-id={o.name}>
                    {o.photo && <FotoVicina src={o.photo} />}
                    <div className="o-date">
                      <b>{o.date.getDate()}</b>
                      <span>{o.date.toLocaleDateString(LOCALE[l], { month: "short" })}</span>
                    </div>
                    <div className="o-main">
                      <h3>{o.name}</h3>
                      <p className="o-meta">{(dt ? [day(o.date), dt.orario, tr(dt.zona, l)] : [day(o.date), o.time, o.duration, o.level]).filter(Boolean).join(" · ")}</p>
                      {o.text && <p>{o.text}</p>}
                      {dt && (
                        <dl className="o-dati">
                          {[...dt.voci.slice(0, 2), { cosa: ui.difficulty, quanto: dt.difficolta }, ...dt.voci.slice(2)].map((v) => (
                            <div key={v.cosa.it}>
                              <dt>{tr(v.cosa, l)}</dt>
                              <dd>{tr(v.quanto, l)}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                    <div className="o-side">
                      {o.price !== null && (
                        <p className="o-price">
                          <b>{o.price.toLocaleString(LOCALE[l]) + " €"}</b> <span>{tr(ui.perPerson, l)}</span>
                        </p>
                      )}
                      {o.spots !== null && !full && <p className="o-spots">{o.spots + " " + tr(ui.spotsLeft, l)}</p>}
                      {full ? (
                        <span className="tag">{tr(ui.soldOut, l)}</span>
                      ) : (
                        <a className="btn btn-sm btn-wa" href={book(o)} target="_blank" rel="noopener">
                          <Icona name="whatsapp" />
                          {tr(ui.bookThis, l)}
                        </a>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
            {s.sample && <p className="note small">{tr(ui.groupsSample, l)}</p>}
          </>
        )}

        <div className="row-links">
          {WHATSAPP_CHANNEL && (
            <a className="btn btn-ghost" href={WHATSAPP_CHANNEL} target="_blank" rel="noopener">
              <Icona name="whatsapp" />
              {tr(ui.joinChannel, l)}
            </a>
          )}
          <a className="btn btn-ghost" href={INSTAGRAM} target="_blank" rel="noopener">
            <Icona name="instagram" />
            {tr(ui.followIg, l)}
          </a>
        </div>
      </div>
    </section>
  )
}
