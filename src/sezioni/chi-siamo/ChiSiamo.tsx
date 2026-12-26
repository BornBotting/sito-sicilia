// Chi siamo: Anna e Andre, ognuno con tre vignette animate da sfogliare. Le figure sono quelle dei personaggini (Figure.tsx).
import { Icona } from "@/comuni/Icona"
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

function Guida({ chi, nome, scene, lang }: { chi: "anna" | "andre"; nome: string; scene: Scena[]; lang: Lang }) {
  return (
    <article className={"guida cs-" + chi}>
      <header>
        <img src={`${import.meta.env.BASE_URL}foto/viso-${chi}.webp`} alt={nome} width={68} height={68} loading="lazy" />
        <div>
          <h2>{nome}</h2>
          <p>{tr(cs[chi].ruolo, lang)}</p>
        </div>
      </header>
      <p className="bio">{tr(cs[chi].testo, lang)}</p>
      <Vignette scene={scene} nome={nome} lang={lang} />
    </article>
  )
}

export function ChiSiamo({ lang }: { lang: Lang }) {
  return (
    <section className="cs" id="chi-siamo" aria-label={tr(ui.navAbout, lang)}>
      <div className="cs-due">
        <Guida chi="anna" nome="Anna" scene={ANNA} lang={lang} />
        <Guida chi="andre" nome="Andre" scene={ANDRE} lang={lang} />
      </div>
      <div className="cs-tour">
        <a className="btn btn-lava" href="#privati">
          {tr(ui.heroCta, lang)}
          <Icona name="arrow" />
        </a>
      </div>
    </section>
  )
}
