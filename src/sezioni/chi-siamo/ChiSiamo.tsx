// Chi siamo: Anna e Andre, ognuno col suo nome, due righe e tre vignette animate da sfogliare.
// Le figure sono quelle dei personaggini (Figure.tsx).
import { cs, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import type { Scena } from "./scena"
import { animali } from "./scene/Animali"
import { codice } from "./scene/Codice"
import { fiori } from "./scene/Fiori"
import { fuori } from "./scene/Sentiero"
import { snowboard } from "./scene/Snowboard"
import { sole } from "./scene/Sole"
import { Vignette } from "./Vignette"
import "./chi-siamo.css"

/** L'ordine delle vignette. */
const ANNA = [animali, sole, fiori]
const ANDRE = [fuori, snowboard, codice]

function Guida({ chi, nome, scene, lang: l }: { chi: "anna" | "andre"; nome: string; scene: Scena[]; lang: Lang }) {
  return (
    <article className={"guida cs-" + chi}>
      <header>
        <h3>{nome}</h3>
        <p className="ruolo">{tr(cs[chi].ruolo, l)}</p>
        <p className="bio">{tr(cs[chi].testo, l)}</p>
      </header>
      <Vignette scene={scene} nome={nome} lang={l} />
    </article>
  )
}

export function ChiSiamo({ lang }: { lang: Lang }) {
  return (
    <section className="cs" id="chi-siamo" aria-label={tr(ui.navAbout, lang)}>
      <div className="cs-dentro">
        <h2>{tr(ui.navAbout, lang)}</h2>
        <div className="cs-due">
          <Guida chi="anna" nome="Anna" scene={ANNA} lang={lang} />
          <Guida chi="andre" nome="Andre" scene={ANDRE} lang={lang} />
        </div>
      </div>
    </section>
  )
}
