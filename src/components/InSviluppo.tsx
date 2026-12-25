// Avviso "in via di sviluppo": si apre al posto delle pagine non ancora curate (proposta, buono regalo, pagine dei tour).
// Quando una pagina è pronta basta rimettere il collegamento al posto del pulsante che apre l'avviso.
import { useEffect, useRef } from "react"
import { WHATSAPP } from "../config"
import { bk, tr, ui, wip, type Lang } from "../i18n"
import { useBackClose } from "../history"
import { Icon } from "./Icon"

export function InSviluppo({ cosa, lang: l, onClose }: { cosa: string; lang: Lang; onClose: () => void }) {
  const chiudi = useRef<HTMLButtonElement>(null)
  useBackClose(onClose)
  useEffect(() => {
    const prima = document.activeElement as HTMLElement | null
    chiudi.current?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", key)
    const html = document.documentElement
    const was = html.style.overflow
    html.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", key)
      html.style.overflow = was
      prima?.focus({ preventScroll: true })
    }
  }, [onClose])
  const wa = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(tr(ui.waHello, l) + " (" + cosa + ")")
  return (
    <div className="wip" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wip-carta" role="dialog" aria-modal="true" aria-labelledby="wip-t" aria-describedby="wip-d" lang={l}>
        <button type="button" className="bk-x" onClick={onClose} aria-label={tr(bk.close, l)}>
          <Icon name="close" />
        </button>
        <div className="wip-visi" aria-hidden="true">
          {["anna", "andre"].map((x) => <img key={x} src={`${import.meta.env.BASE_URL}foto/viso-${x}.webp`} alt="" width={64} height={64} />)}
        </div>
        <p className="wip-cosa">{cosa}</p>
        <h2 id="wip-t">{tr(wip.title, l)}</h2>
        <p id="wip-d">{tr(wip.text, l)}</p>
        <div className="wip-azioni">
          <button type="button" className="btn btn-lava" ref={chiudi} onClick={onClose}>{tr(wip.ok, l)}</button>
          <a className="btn btn-ghost" href={wa} target="_blank" rel="noopener">
            <Icon name="whatsapp" />
            {tr(ui.askQuestion, l)}
          </a>
        </div>
      </div>
    </div>
  )
}
