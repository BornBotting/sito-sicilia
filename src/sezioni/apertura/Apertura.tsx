// L'apertura: le foto di Anna e Andre insieme che scorrono, il titolo con la frase che cambia e due righe su chi sono.
import { useRef } from "react"
import { PHRASES, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import { FotoApertura } from "./FotoApertura"
import { FraseViva } from "./FraseViva"
import { useParallasse } from "./useParallasse"
import { useUnaRiga } from "./useUnaRiga"
import "./apertura.css"

const FOTO = import.meta.env.BASE_URL + "foto/"

/**
 * Foto di copertina dell'apertura, nell'ordine in cui scorrono. focus = punto da tenere al centro.
 * Usare solo foto grandi (meglio se almeno 2000 px di larghezza): su computer vengono mostrate a tutta larghezza.
 */
const HERO_SLIDES = [
  { src: FOTO + "etna-coppia.jpg", alt: "Anna e Andre sull'Etna", focus: "50% 55%", destra: true },
  { src: FOTO + "cratere-coppia.jpg", alt: "Anna e Andre al cratere dell'Etna", focus: "40% 26%", tall: true },
  { src: FOTO + "vigna.jpg", alt: "Anna e Andre tra le vigne", focus: "60% 42%", destra: true },
  { src: FOTO + "boschi-coppia.jpg", alt: "Anna e Andre nel bosco d'autunno", focus: "50% 30%", tall: true },
]

export function Apertura({ lang: l, reduced }: { lang: Lang; reduced: boolean }) {
  const foto = useRef<HTMLDivElement>(null)
  const titolo = useRef<HTMLHeadingElement>(null)
  const t = (k: keyof typeof ui) => tr(ui[k], l)
  useUnaRiga(titolo, l)
  useParallasse(foto, reduced)

  return (
    <section className="hero">
      <FotoApertura ref={foto} slides={HERO_SLIDES} reduced={reduced} label={t("photos")} />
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
