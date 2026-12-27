// Contatti in fondo alla pagina, e il tondo di WhatsApp che resta sempre in vista.
import { Icona } from "@/comuni/Icona"
import { RigaLegale } from "@/comuni/RigaLegale"
import { EMAIL, GOOGLE_REVIEWS, INSTAGRAM, WHATSAPP_CHANNEL, WHATSAPP_SHOWN } from "@/dati/config"
import { ui } from "@/dati/testi"
import { linkWhatsApp } from "@/servizi/contatti"
import { tr, type Lang } from "@/servizi/lingua"
import "./contatti.css"

const LOGO = import.meta.env.BASE_URL + "logo/"

export function Contatti({ lang: l }: { lang: Lang }) {
  const t = (k: keyof typeof ui) => tr(ui[k], l)
  const wa = linkWhatsApp(t("waHello"))

  return (
    <>
      <footer className="band foot" id="contatti">
        <div className="wrap foot-in">
          <img className="foot-logo" src={LOGO + "anna-e-andre-bianco.svg"} alt="Anna e Andre" loading="lazy" />
          <div>
            <h2>{t("contactTitle")}</h2>
            <p>{t("contactText")}</p>
            <div className="row-links">
              <a className="btn btn-wa" href={wa} target="_blank" rel="noopener">
                <Icona name="whatsapp" />
                {WHATSAPP_SHOWN}
              </a>
              <a className="btn btn-light" href={"mailto:" + EMAIL}>
                <Icona name="mail" />
                {EMAIL}
              </a>
              <a className="btn btn-light" href={INSTAGRAM} target="_blank" rel="noopener">
                <Icona name="instagram" />
                @annaeandre._
              </a>
              {WHATSAPP_CHANNEL && (
                <a className="btn btn-light" href={WHATSAPP_CHANNEL} target="_blank" rel="noopener">
                  <Icona name="whatsapp" />
                  {t("channelShort")}
                </a>
              )}
              <a className="btn btn-light" href={GOOGLE_REVIEWS} target="_blank" rel="noopener">
                <Icona name="star" />
                {t("googleShort")}
              </a>
            </div>
          </div>
          <RigaLegale lang={l} nota={ui.rilievo} />
        </div>
      </footer>

      {/* solo su computer: sul telefono WhatsApp sta nella barra */}
      <a className="fab" href={wa} target="_blank" rel="noopener" aria-label={t("heroCta2")}>
        <Icona name="whatsapp" />
      </a>
    </>
  )
}
