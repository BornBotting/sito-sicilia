// L'apertura: la foto di Anna e Andre insieme, il titolo con la frase che cambia e due righe su chi sono.
import { useRef } from "react"
import { PHRASES, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import { FotoApertura } from "./FotoApertura"
import { FraseViva } from "./FraseViva"
import { useParallasse } from "./useParallasse"
import { useUnaRiga } from "./useUnaRiga"
import "./apertura.css"

/** Una foto sola, ferma (andrea, 28/12): cambia soltanto la frase. */
const FOTO = import.meta.env.BASE_URL + "foto/cratere-coppia.jpg"

export function Apertura({ lang: l, reduced }: { lang: Lang; reduced: boolean }) {
  const foto = useRef<HTMLDivElement>(null)
  const titolo = useRef<HTMLHeadingElement>(null)
  const t = (k: keyof typeof ui) => tr(ui[k], l)
  useUnaRiga(titolo, l)
  useParallasse(foto, reduced)

  return (
    <section className="hero">
      <FotoApertura ref={foto} src={FOTO} alt="Anna e Andre al cratere dell'Etna" focus="40% 26%" />
      <div className="wrap hero-in">
        <h1 ref={titolo} aria-label={t("heroTitle")}>
          <span className="rise" style={{ animationDelay: "250ms" }} aria-hidden="true">{t("heroLine1")}</span>
          <span className="rise" style={{ animationDelay: "400ms" }} aria-hidden="true"><FraseViva key={l} phrases={PHRASES[l]} reduced={reduced} /></span>
        </h1>
        <p className="lead rise" style={{ animationDelay: "600ms" }}>{t("heroText")}</p>
      </div>
      <div className="hero-end" aria-hidden="true" />
    </section>
  )
}
