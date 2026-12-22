// Testata e chiusura delle pagine singole (proposta, buono regalo, tour).
import type { ReactNode } from "react"
import { PIVA } from "../config"
import { tr, ui, type Lang } from "../i18n"
import { Langs } from "./Nav"

const BASE = import.meta.env.BASE_URL

/** La home nella lingua della pagina. */
export const homeHref = (l: Lang) => BASE + "?lang=" + l

export function PageTop({ lang: l, setLang }: { lang: Lang; setLang: (x: Lang) => void }) {
  return (
    <header className="pp-top">
      <div className="wrap pp-bar">
        <a href={homeHref(l)} className="brand" aria-label="Anna e Andre">
          <img className="brand-logo" src={BASE + "logo/anna-e-andre-bianco.svg"} alt="" width={36} height={46} />
          <b>Anna e Andre</b>
          <span>{tr(ui.tagline, l)}</span>
        </a>
        <Langs lang={l} setLang={setLang} className="langs" />
      </div>
    </header>
  )
}

export function PageEnd({ lang: l, title, text, children }: { lang: Lang; title: string; text: string; children: ReactNode }) {
  return (
    <footer className="band foot">
      <div className="wrap">
        <h2>{title}</h2>
        <p>{text}</p>
        <div className="row-links">{children}</div>
        <p className="legal pp-legal">
          © {new Date().getFullYear()} Anna e Andre · {tr(ui.tagline, l)}
          {PIVA && " · " + tr(ui.vat, l) + " " + PIVA}
          {" · " + tr(ui.conta, l)}
        </p>
      </div>
    </footer>
  )
}
