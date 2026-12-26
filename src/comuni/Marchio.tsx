// Il marchio in alto a sinistra: logo, nome e motto. Sta nella barra della home e nella testata delle altre pagine.
import { ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import "./marchio.css"

export const Marchio = ({ href, lang }: { href: string; lang: Lang }) => (
  <a href={href} className="brand" aria-label="Anna e Andre">
    <img className="brand-logo" src={import.meta.env.BASE_URL + "logo/anna-e-andre-bianco.svg"} alt="" width={36} height={46} />
    <b>Anna e Andre</b>
    <span>{tr(ui.tagline, lang)}</span>
  </a>
)
