// L'ultima riga di ogni pagina: anno, Partita IVA (se c'è) e la nota sui clic contati.
import { PIVA } from "@/dati/config"
import { ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"

export const RigaLegale = ({ lang: l, className = "legal" }: { lang: Lang; className?: string }) => (
  <p className={className}>
    © {new Date().getFullYear()} Anna e Andre · {tr(ui.tagline, l)}
    {PIVA && " · " + tr(ui.vat, l) + " " + PIVA}
    {" · " + tr(ui.conta, l)}
  </p>
)
