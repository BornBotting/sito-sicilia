// Tour di coppia: la tovaglia col cestino e gli inviti alle due pagine ancora da curare (proposta e buono regalo).
import { Icona } from "@/comuni/Icona"
import { gf, pp, ui } from "@/dati/testi"
import { tr, type Lang, type T } from "@/servizi/lingua"
import { Tovaglia } from "./tovaglia/Tovaglia"
import "./coppie.css"

type Props = {
  lang: Lang
  onOpen: (id: string, el: HTMLElement, extras: string[]) => void
  onBook: (id: string, extras: string[]) => void
  /** Si è toccata una parte non ancora pronta: il suo titolo va nell'avviso. */
  onLavori: (cosa: T) => void
}

export function Coppie({ lang: l, onOpen, onBook, onLavori }: Props) {
  const t = (k: keyof typeof ui) => tr(ui[k], l)

  return (
    <section className="band couples" id="coppie" aria-labelledby="couples-title">
      <div className="wrap">
        <div className="sec-head" data-rv="">
          <p className="pv-sopra">{t("couplesTitle")}</p>
          <h2 id="couples-title">{t("picnicTitle")}</h2>
          <p>{t("couplesShort")}</p>
        </div>
      </div>
      <Tovaglia lang={l} onOpen={onOpen} onBook={onBook} />
      <div className="wrap">
        <div className="pp-links">
          <button type="button" className="pp-link" data-id="proposta" onClick={() => onLavori(pp.linkTitle)}>
            <span>
              <b>{tr(pp.linkTitle, l)}</b>
              {tr(pp.linkText, l)}
            </span>
            <Icona name="arrow" />
          </button>
          <button type="button" className="pp-link" data-id="buono regalo" onClick={() => onLavori(gf.linkTitle)}>
            <span>
              <b>{tr(gf.linkTitle, l)}</b>
              {tr(gf.linkText, l)}
            </span>
            <Icona name="arrow" />
          </button>
        </div>
      </div>
    </section>
  )
}
