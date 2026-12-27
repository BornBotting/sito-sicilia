// Chi siamo: il benvenuto con le foto, due righe su ciascuno e le vignette animate di tutti e due in un solo riquadro.
// Le figure sono quelle dei personaggini (Figure.tsx).
import { cs, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import { Apertura } from "@/sezioni/apertura/Apertura"
import type { Scena } from "./scena"
import { animali } from "./scene/Animali"
import { codice } from "./scene/Codice"
import { fiori } from "./scene/Fiori"
import { insieme } from "./scene/Sentiero"
import { snowboard } from "./scene/Snowboard"
import { Vignette } from "./Vignette"
import "./chi-siamo.css"

/** L'ordine delle vignette: prima insieme, poi una a testa. */
const SCENE: Scena[] = [insieme, animali, snowboard, fiori, codice]

export function ChiSiamo({ lang: l, reduced }: { lang: Lang; reduced: boolean }) {
  return (
    <section className="cs" id="chi-siamo" aria-label={tr(ui.navAbout, l)}>
      <Apertura lang={l} reduced={reduced} />
      <article className="guida cs-duo">
        <h2>{tr(ui.navAbout, l)}</h2>
        <div className="cs-loro">
          {(["anna", "andre"] as const).map((chi) => (
            <div key={chi} className={"cs-" + chi}>
              <h3>{chi === "anna" ? "Anna" : "Andre"}</h3>
              <p className="ruolo">{tr(cs[chi].ruolo, l)}</p>
              <p className="bio">{tr(cs[chi].testo, l)}</p>
            </div>
          ))}
        </div>
        <Vignette scene={SCENE} nome="Anna e Andre" lang={l} />
      </article>
    </section>
  )
}
