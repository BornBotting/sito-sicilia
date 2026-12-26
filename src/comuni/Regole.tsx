// Il riquadro delle regole di cancellazione. ultima = la terza regola, che cambia da pagina a pagina.
import type { HTMLAttributes } from "react"
import { ui } from "@/dati/testi"
import { tr, type Lang, type T } from "@/servizi/lingua"

export const Regole = ({ lang: l, ultima, className = "policy", ...altro }: { lang: Lang; ultima?: T } & Omit<HTMLAttributes<HTMLDivElement>, "lang">) => (
  <div className={className} {...altro}>
    <h3>{tr(ui.policyTitle, l)}</h3>
    <ul>
      <li>{tr(ui.policyWeather, l)}</li>
      <li>{tr(ui.policy72, l)}</li>
      {ultima && <li>{tr(ultima, l)}</li>}
    </ul>
  </div>
)
