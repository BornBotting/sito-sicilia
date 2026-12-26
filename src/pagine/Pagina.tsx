// Testata e chiusura delle pagine singole (proposta, buono regalo, tour).
import type { ReactNode } from "react"
import { Lingue } from "@/comuni/Lingue"
import { Marchio } from "@/comuni/Marchio"
import { RigaLegale } from "@/comuni/RigaLegale"
import type { Lang } from "@/servizi/lingua"
import "@/sezioni/contatti/contatti.css"
import "./pagina.css"

/** La home nella lingua della pagina. */
export const homeHref = (l: Lang) => import.meta.env.BASE_URL + "?lang=" + l

export function Testata({ lang: l, setLang }: { lang: Lang; setLang: (x: Lang) => void }) {
  return (
    <header className="pp-top">
      <div className="wrap pp-bar">
        <Marchio href={homeHref(l)} lang={l} />
        <Lingue lang={l} setLang={setLang} className="langs" />
      </div>
    </header>
  )
}

export function Chiusura({ lang: l, title, text, children }: { lang: Lang; title: string; text: string; children: ReactNode }) {
  return (
    <footer className="band foot">
      <div className="wrap">
        <h2>{title}</h2>
        <p>{text}</p>
        <div className="row-links">{children}</div>
        <RigaLegale lang={l} className="legal pp-legal" />
      </div>
    </footer>
  )
}
