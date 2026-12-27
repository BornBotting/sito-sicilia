// L'ultima riga di ogni pagina: anno, Partita IVA (se c'è), la nota sui clic contati e, dove serve, un credito dovuto.
import { PIVA } from "@/dati/config"
import { ui } from "@/dati/testi"
import { tr, type Lang, type T } from "@/servizi/lingua"

export const RigaLegale = ({ lang: l, className = "legal", nota }: { lang: Lang; className?: string; nota?: T }) => (
  <p className={className}>
    © {new Date().getFullYear()} Anna e Andre · {tr(ui.tagline, l)}
    {PIVA && " · " + tr(ui.vat, l) + " " + PIVA}
    {" · " + tr(ui.conta, l)}
    {nota && " " + tr(nota, l)}
  </p>
)
