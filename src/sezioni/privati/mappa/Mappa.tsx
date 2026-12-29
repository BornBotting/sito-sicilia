// La Sicilia illustrata con i posti dei tour privati, dentro Privati.tsx. Toccandone uno che ha una scena la camera ci vola sopra e la vista
// passa alla loro scena; toccando un altro posto si apre la sua scheda.
import { useEffect, useRef, useState } from "react"
import { si } from "@/dati/testi"
import { COUPLE_TOURS } from "@/dati/tour"
import { tr, type Lang, type T } from "@/servizi/lingua"
import { GIA_SUL_SITO, LUOGHI } from "@/dati/luoghi"
import { conScena } from "@/sezioni/privati/luoghi/Luogo"
import type { Isola, Mira } from "./isola"
import { RISPARMIO } from "@/servizi/leggero"
import { daSaltare, regolatore, Sfondo, useVicinanza } from "@/sezioni/privati/scena3d/scena"
import "./mappa.css"

/** A sud-est i posti veri sono troppo vicini per leggerli e toccarli: sulla mappa stanno un po' più larghi (lon, lat), ma sempre
 * sulla terraferma. Spostandoli, controllare in sicilia.webp che non finiscano in mare. */
const LARGHI: Record<string, [number, number]> = {
  pantalica: [14.82, 37.25], "noto-antica": [14.7, 36.93], cavagrande: [14.99, 37.04], plemmirio: [15.24, 37.03], vendicari: [15.05, 36.78],
}
/** Sul telefono si vede tutta l'isola, piccola come in Prova B: perché i pallini restino distanti come servono al dito, i posti
 * del sud-est si allargano di più, verso l'interno. */
if (innerWidth < 700) Object.assign(LARGHI, {
  pantalica: [14.68, 37.34], cavagrande: [14.74, 37.09], "noto-antica": [14.56, 36.86], plemmirio: [15.23, 37.02], vendicari: [15.05, 36.78],
})
const PUNTI: { id: string; name: T; lon: number; lat: number }[] = [...GIA_SUL_SITO, ...LUOGHI].map((p) => (LARGHI[p.id] ? { ...p, lon: LARGHI[p.id][0], lat: LARGHI[p.id][1] } : p))

type Props = {
  lang: Lang
  reduced: boolean
  paused: boolean
  /** Il posto evidenziato. */
  scelto: string | null
  /** La scena in cui è passata la vista. */
  dentro: string | null
  /** el = il pallino toccato: da lì si apre la scheda. */
  onScegli: (id: string, el?: HTMLElement) => void
  onPronta: () => void
}

/** Il cartello dell'Etna quando invita: il triangolo di "play" e che cosa succede. */
const Invito = ({ lang: l }: { lang: Lang }) => (
  <span className="si-invito">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.500v11l9-5.500z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
    <b>{tr(si.enter, l)}</b>
    <small>{tr(si.play, l)}</small>
  </span>
)

export function Mappa({ lang: l, reduced, paused, scelto, dentro, onScegli, onPronta }: Props) {
  const palco = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const spilli = useRef<Record<string, HTMLButtonElement | null>>({})
  const { visibile } = useVicinanza(palco)
  const [pronta, setPronta] = useState(false)
  const acceso = useRef(false)
  acceso.current = visibile && !paused
  const ora = useRef({ scelto, dentro })
  ora.current = { scelto, dentro }
  const avvisa = useRef(onPronta)
  avvisa.current = onPronta
  /** L'Etna all'inizio è un posto come gli altri; diventa l'invito quando Anna la indica, o dopo un po' se Anna non c'è. */
  const [invito, setInvito] = useState(false)
  useEffect(() => {
    if (invito) return
    let attesa = 0
    const accendi = () => setInvito(true)
    const occhio = new IntersectionObserver(([e]) => {
      clearTimeout(attesa)
      if (e.isIntersecting) attesa = window.setTimeout(accendi, document.documentElement.hasAttribute("data-guide") ? 6000 : 2500)
    }, { threshold: 0.6 })
    occhio.observe(palco.current!)
    window.addEventListener("indica-etna", accendi)
    return () => {
      clearTimeout(attesa)
      occhio.disconnect()
      window.removeEventListener("indica-etna", accendi)
    }
  }, [invito])
  const inquadra = useRef<(subito?: boolean) => void>(() => {})

  useEffect(() => {
    if (RISPARMIO) return avvisa.current()
    let vivo = true
    let spegni = () => {}
    const c = tela.current!

    const avvia = (isola: Isola) => {
      const dove = new Map(PUNTI.map((p) => [p.id, isola.punto(p.lon, p.lat)]))
      let w = 0, h = 0, ferma = 0
      const mira = (): Mira => {
        const tutta = isola.intera(0)
        const la = ora.current.dentro && dove.get(ora.current.dentro)!
        // L'Etna si guarda di fianco, gli altri quasi dall'alto: ci si scende dentro.
        if (la) return ora.current.dentro === "etna" ? { x: la.x, z: la.z + 0.1, r: 2.6, alto: 0.3 } : { x: la.x, z: la.z, r: 1.7, alto: 1.05 }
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
        sulBordo = {}
        posti = {}
        isola.vai(mira(), subito || reduced ? 0 : ora.current.dentro ? 1.3 : 1.1)
      }
      misura()
      isola.vai(mira(), 0)
      const regola = regolatore(isola, misura)
      const inizio = performance.now()
      let raf = 0, ultimo = 0, fermo = false
      const giro = (adesso: number) => {
        raf = requestAnimationFrame(giro)
        if (!acceso.current || document.hidden) return void (ultimo = 0)
        if (daSaltare(adesso, ultimo)) return
        // Dentro una scena la mappa è coperta: finito il volo non serve più disegnarla.
        if (ora.current.dentro && !isola.inVolo && (ferma += 1) > 30) return
        const dt = ultimo ? Math.min(0.1, (adesso - ultimo) / 1000) : 0.016
        ultimo = adesso
        // Con le animazioni ridotte l'immagine cambia solo quando serve.
        const muove = isola.inVolo || !fermo
        if (reduced && !muove) return disponi() // i nomi possono ancora allargarsi
        fermo = !isola.inVolo
        regola(adesso)
        isola.disegna(reduced ? 0 : (adesso - inizio) / 1000, reduced ? 1 : dt)
        disponi()
      }
      // Nomi: accanto al punto se c'è posto, altrimenti un po' più in là con un filo che li lega al punto.
      let sulBordo: Record<string, boolean> = {}, posti: Record<string, number> = {}
      let misure: Record<string, { scritto: string; largo: number; m: number }> = {}
      const peso = (id: string) => (id === ora.current.scelto ? 2 : id === "etna" ? 1 : 0)
      const disponi = () => {
        const presi: number[][] = []
        // I nomi non passano sotto il pulsante "Su misura"
        const sm = palco.current!.querySelector<HTMLElement>(".si-misura")
        if (sm) presi.push([sm.offsetLeft, sm.offsetTop, sm.offsetLeft + sm.offsetWidth, sm.offsetTop + sm.offsetHeight])
        const ordine = [...PUNTI].sort((a, b) => peso(b.id) - peso(a.id) || b.lat - a.lat)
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
          const nome = el.lastElementChild as HTMLElement, filo = el.children[1] as HTMLElement
          // Misurare un nome costa: lo si fa solo quando cambia
          const scritto = nome.textContent + (el.hasAttribute("data-on") ? "*" : "") + (el.hasAttribute("data-invito") ? "!" : "")
          if (misure[p.id]?.scritto !== scritto) misure[p.id] = { scritto, largo: nome.offsetWidth, m: nome.offsetHeight / 2 }
          const { largo, m } = misure[p.id]
          const accanto = Math.max(8, Math.min(w - 8 - largo, x - largo / 2)) - x
          // Dove può stare il nome, dal posto migliore al peggiore: x del bordo sinistro e y del centro, dal punto
          const prove = [[13, 0], [-13 - largo, 0]]
          // Contro il bordo destro il nome sta meglio sopra il punto, sul mare
          const bordo = (sulBordo[p.id] ??= x > w * 0.89)
          if (bordo) for (let d = 26; d < 62; d += 2) prove.splice(prove.length - 1, 0, [accanto, -d])
          for (let d = 3; d < 62; d += 3) prove.push([-28 - largo, d], [-28 - largo, -d], [28, d], [28, -d])
          for (let d = 28; d < 62; d += 4) prove.push([accanto, d], [accanto, -d])
          const libero = ([dx, dy]: number[]) => {
            const b = [x + dx, y + dy - m, x + dx + largo, y + dy + m]
            return b[0] > 7 && b[2] < w - 7 && b[1] > 3 && b[3] < h - 3 && !presi.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])
          }
          // Durante il volo i punti si spostano: finché il posto di prima è libero, il nome resta lì
          const prima = posti[p.id]
          const k = fuori ? -1 : prima >= 0 && libero(prove[prima]) ? prima : prove.findIndex(libero)
          posti[p.id] = k
          const posto = prove[k]
          el.toggleAttribute("data-nome", !!posto)
          if (!posto) continue
          const [dx, dy] = posto
          presi.push([x + dx, y + dy - m, x + dx + largo, y + dy + m])
          nome.style.transform = `translate(${dx.toFixed(1)}px, ${(dy - m).toFixed(1)}px)`
          const fx = Math.max(dx + 8, Math.min(dx + largo - 8, 0)), lungo = dy ? Math.hypot(fx, dy) : 0
          filo.style.width = lungo.toFixed(0) + "px"
          filo.style.rotate = Math.atan2(dy, fx) + "rad"
        }
      }
      const ro = new ResizeObserver(() => {
        misura()
        misure = {}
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
        isola.chiudi()
      }
    }
    import("./isola")
      .then((m) => m.Isola.crea(c))
      .then((i) => (vivo ? avvia(i) : i.chiudi()))
      .catch(() => vivo && avvisa.current()) // Niente WebGL: resta la figura ferma, con l'Etna da toccare.
    return () => {
      vivo = false
      spegni()
    }
  }, [reduced])

  useEffect(() => inquadra.current(), [scelto, dentro])

  return (
    <div className="si" ref={palco} data-pronta={pronta ? "" : undefined} role="group" aria-label={tr(si.map, l)}>
      <Sfondo nome="sicilia" />
      <canvas ref={tela} aria-hidden="true" />
      <button type="button" className="si-misura" data-id="misura" onClick={(e) => onScegli("misura", e.currentTarget)}>
        <b aria-hidden="true">+</b>
        {tr(COUPLE_TOURS.find((t) => t.id === "tailor-made")!.name, l)}
      </button>
      {pronta ? (
        PUNTI.map((x) => (
          <button key={x.id} type="button" className="si-punto" data-id={x.id} data-on={scelto === x.id && (x.id !== "etna" || invito) ? "" : undefined} data-invito={x.id === "etna" && invito ? "" : undefined} ref={(el) => (spilli.current[x.id] = el)} onClick={(e) => onScegli(x.id, e.currentTarget)}>
            <i />
            <em />
            {x.id === "etna" && invito ? <Invito lang={l} /> : <span>{(x.id === "etna" || conScena(x.id)) && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.500v11l9-5.500z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>}{tr(x.name, l)}</span>}
          </button>
        ))
      ) : (
        <button type="button" className="si-entra" data-invito={invito ? "" : undefined} onClick={() => onScegli("etna")}>
          {invito ? <Invito lang={l} /> : <span>{tr(PUNTI.find((x) => x.id === "etna")!.name, l)}</span>}
        </button>
      )}
    </div>
  )
}
