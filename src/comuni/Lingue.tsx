// I tre pulsanti della lingua.
import { ui } from "@/dati/testi"
import { LANGS, tr, type Lang } from "@/servizi/lingua"
import "./marchio.css"

export function Lingue({ lang: l, setLang, className }: { lang: Lang; setLang: (x: Lang) => void; className: string }) {
  return (
    <div className={className} role="group" aria-label={tr(ui.langLabel, l)}>
      {LANGS.map((x) => (
        <button key={x} type="button" aria-pressed={x === l} onClick={() => setLang(x)} lang={x}>
          {x.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
