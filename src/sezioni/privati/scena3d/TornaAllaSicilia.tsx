// Il pulsante che riporta alla mappa, uguale nell'Etna e nelle scene dei luoghi.
import { si } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"

export const TornaAllaSicilia = ({ lang: l, onClick }: { lang: Lang; onClick: () => void }) => (
  <button type="button" className="gi-sicilia" onClick={onClick}>
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
    {tr(si.whole, l)}
  </button>
)
