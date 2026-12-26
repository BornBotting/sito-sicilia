// Gli extra con descrizione e prezzo, uno per riga.
import { ui } from "@/dati/testi"
import type { Extra } from "@/dati/tour"
import { tr, type Lang } from "@/servizi/lingua"
import { euro } from "@/servizi/prezzi"

export const ListaExtra = ({ extra, lang: l, className }: { extra: Extra[]; lang: Lang; className?: string }) => (
  <ul className={className}>
    {extra.map((x) => (
      <li key={x.id}>
        <div>
          <b>{tr(x.name, l)}</b>
          <span>{tr(x.text, l)}</span>
        </div>
        <em>{x.price ? "+" + euro(x.price, l) : tr(ui.included, l)}</em>
      </li>
    ))}
  </ul>
)
