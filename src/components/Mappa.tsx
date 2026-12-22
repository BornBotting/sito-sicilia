// La Sicilia illustrata con i posti dei tour privati, dentro Privati.tsx. Toccando l'Etna la camera ci vola sopra e la vista
// passa a Giorno.tsx; toccando un altro posto il carosello mostra la sua scheda.
import { useEffect, useRef, useState } from "react"
import { si, tr, type Lang, type T } from "../i18n"
import { GIA_SUL_SITO, LUOGHI } from "../luoghi"
import type { Isola, Mira } from "./tre/isola"
import { regolatore, Sfondo, useVicinanza } from "./tre/usaScena"

const PUNTI: { id: string; name: T; lon: number; lat: number }[] = [...GIA_SUL_SITO, ...LUOGHI]

type Props = {
  lang: Lang
  reduced: boolean
  paused: boolean
  /** Il posto evidenziato. */
  scelto: string | null
  /** La vista è passata dentro l'Etna. */
  dentro: boolean
  onScegli: (id: string) => void
  onPronta: () => void
}

export function Mappa({ lang: l, reduced, paused, scelto, dentro, onScegli, onPronta }: Props) {
  const palco = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const spilli = useRef<Record<string, HTMLButtonElement | null>>({})
  const { vicina, visibile } = useVicinanza(palco)
  const [pronta, setPronta] = useState(false)
  const acceso = useRef(false)
  acceso.current = visibile && !paused
  const ora = useRef({ scelto, dentro })
  ora.current = { scelto, dentro }
  const avvisa = useRef(onPronta)
  avvisa.current = onPronta
  const inquadra = useRef<(subito?: boolean) => void>(() => {})

  useEffect(() => {
    if (!vicina) return
    let vivo = true
    let spegni = () => {}
    const c = tela.current!, box = palco.current!

    const avvia = (isola: Isola) => {
      const dove = new Map(PUNTI.map((p) => [p.id, isola.punto(p.lon, p.lat)]))
      const etna = dove.get("etna")!
      let w = 0, h = 0, ferma = 0
      const mira = (): Mira => {
        const tutta = isola.intera(0)
        if (ora.current.dentro) return { x: etna.x, z: etna.z + 0.1, r: 2.6, alto: 0.3 }
        const p = ora.current.scelto && dove.get(ora.current.scelto)
        // Un posto scelto sposta appena la vista: l'isola resta sempre intera.
        return p ? { x: tutta.x + (p.x - tutta.x) * 0.05, z: tutta.z + (p.z - tutta.z) * 0.05, r: tutta.r, alto: tutta.alto } : tutta
      }
      const misura = () => {
        w = c.clientWidth
        h = c.clientHeight
        isola.misura(w, h)
      }
      inquadra.current = (subito) => {
        ferma = 0
        isola.vai(mira(), subito || reduced ? 0 : ora.current.dentro ? 1.3 : 1.1)
      }
      misura()
      isola.vai(mira(), 0)
      const regola = regolatore(isola, misura)
      const inizio = performance.now()
      let raf = 0, ultimo = 0, tocco = false, x0 = 0, g0 = 0, fermo = false
      const giro = (adesso: number) => {
        raf = requestAnimationFrame(giro)
        if (!acceso.current || document.hidden) return void (ultimo = 0)
        // Dentro l'Etna la mappa è coperta: finito il volo non serve più disegnarla.
        if (ora.current.dentro && !isola.inVolo && (ferma += 1) > 30) return
        const dt = ultimo ? Math.min(0.05, (adesso - ultimo) / 1000) : 0.016
        ultimo = adesso
        if (!tocco) isola.giro *= 0.94
        // Con le animazioni ridotte l'immagine cambia solo quando serve.
        const muove = isola.inVolo || Math.abs(isola.giro) > 0.05 || !fermo
        if (reduced && !muove) return
        fermo = !isola.inVolo
        regola(adesso)
        isola.disegna(reduced ? 0 : (adesso - inizio) / 1000, reduced ? 1 : dt)
        disponi()
      }
      // Nomi: a destra del punto, o a sinistra se a destra c'è già qualcosa; altrimenti resta solo il punto.
      const peso = (id: string) => (id === ora.current.scelto ? 2 : id === "etna" ? 1 : 0)
      const disponi = () => {
        const presi: number[][] = []
        const ordine = [...PUNTI].sort((a, b) => peso(b.id) - peso(a.id))
        const pos = new Map(PUNTI.map((p) => [p.id, isola.proietta(dove.get(p.id)!)]))
        for (const p of ordine) {
          const q = pos.get(p.id)!
          presi.push([q.x * w - 8, q.y * h - 8, q.x * w + 8, q.y * h + 8])
        }
        for (const p of ordine) {
          const el = spilli.current[p.id]
          if (!el) continue
          const q = pos.get(p.id)!, x = q.x * w, y = q.y * h
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
          const fuori = x < 0 || y < 0 || x > w || y > h
          el.style.visibility = fuori || ora.current.dentro ? "hidden" : ""
          const largo = (el.lastElementChild as HTMLElement).offsetWidth
          const prova = (x1: number) => {
            const b = [x1, y - 13, x1 + largo, y + 13]
            const libero = x1 > 4 && x1 + largo < w - 4 && !presi.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])
            if (libero) presi.push(b)
            return libero
          }
          el.dataset.nome = fuori ? "no" : prova(x + 13) ? "dx" : prova(x - 13 - largo) ? "sx" : "no"
        }
      }
      const giu = (e: PointerEvent) => {
        if ((e.target as HTMLElement).closest("button, a")) return
        tocco = true
        x0 = e.clientX
        g0 = isola.giro
      }
      const muovi = (e: PointerEvent) => {
        if (tocco) isola.giro = Math.max(-30, Math.min(30, g0 - (e.clientX - x0) * 0.12))
      }
      const su = () => (tocco = false)
      box.addEventListener("pointerdown", giu)
      window.addEventListener("pointermove", muovi)
      window.addEventListener("pointerup", su)
      window.addEventListener("pointercancel", su)
      const ro = new ResizeObserver(() => {
        misura()
        fermo = false
        inquadra.current(true)
      })
      ro.observe(c)
      raf = requestAnimationFrame(giro)
      isola.disegna(0, 0)
      disponi()
      setPronta(true)
      avvisa.current()
      spegni = () => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        inquadra.current = () => {}
        box.removeEventListener("pointerdown", giu)
        window.removeEventListener("pointermove", muovi)
        window.removeEventListener("pointerup", su)
        window.removeEventListener("pointercancel", su)
        isola.chiudi()
      }
    }
    import("./tre/isola")
      .then((m) => m.Isola.crea(c))
      .then((i) => (vivo ? avvia(i) : i.chiudi()))
      .catch(() => vivo && avvisa.current()) // Niente WebGL: restano la figura ferma e il carosello.
    return () => {
      vivo = false
      spegni()
    }
  }, [vicina, reduced])

  useEffect(() => inquadra.current(), [scelto, dentro])

  return (
    <div className="si" ref={palco} data-pronta={pronta ? "" : undefined} role="group" aria-label={tr(si.map, l)}>
      <Sfondo nome="sicilia" />
      <canvas ref={tela} aria-hidden="true" />
      {pronta ? (
        PUNTI.map((x) => (
          <button key={x.id} type="button" className="si-punto" data-id={x.id} data-nome="no" data-on={scelto === x.id ? "" : undefined} ref={(el) => (spilli.current[x.id] = el)} onClick={() => onScegli(x.id)}>
            <i />
            <span>{x.id === "etna" ? tr(si.enter, l) : tr(x.name, l)}</span>
          </button>
        ))
      ) : (
        <button type="button" className="si-entra" onClick={() => onScegli("etna")}>{tr(si.enter, l)}</button>
      )}
    </div>
  )
}
