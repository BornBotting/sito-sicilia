// Proposta "Più Anna o più Andre?": lo schermo è diviso tra le due guide.
// Si trascina la linea verso chi somiglia di più a voi, e il tour consigliato cambia.
import { useEffect, useRef, useState } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/anybody/wdth.css"
import "@fontsource-variable/archivo"
import { Contatti, COUPLE_TOURS, fermo, FOTO, FUOCO, Gruppi, Icon, Lingue, Prezzo, Privati, Regole, Stelle, tour, tr, ui, useSito } from "../comune/comune"
import annaImg from "../foto/taglio-anna.webp"
import andreImg from "../foto/taglio-andre.webp"
import insieme from "../foto/cratere-coppia.webp"
import gruppo from "../foto/gruppo.webp"
import logo from "../../public/logo/anna-e-andre-bianco.svg"
import "./stile.css"
import { testi } from "../testi"

const T = {
  h1: { it: "Più Anna o più Andre?", en: "More Anna or more Andre?", de: "Mehr Anna oder mehr Andre?" },
  come: { it: "Trascinate verso chi vi somiglia: il tour cambia. Veniamo sempre tutti e due.", en: "Drag towards whoever is more like you. The tour changes, and we both come along.", de: "Zieht zu dem, der euch ähnlicher ist. Die Tour ändert sich, und wir kommen immer beide mit." },
  passi: { it: "Come si svolge", en: "How it goes", de: "So läuft es ab" },
  tutti: { it: "Da Anna ad Andre, passando per l'Etna", en: "From Anna to Andre, by way of Etna", de: "Von Anna zu Andre, über den Ätna" },
  mai: { it: "Nessuno dei due?", en: "Neither one?", de: "Weder noch?" },
  due: { it: "In due ci completiamo", en: "Two halves of a good day out", de: "Zu zweit ergänzen wir uns" },
  dueTesto: { it: "Ci siamo incontrati grazie alla passione per la natura. Siamo guide preparate, ma non vi faremo una lezione: con noi si chiacchiera, si ride e si torna a casa sentendosi amici.", en: "We met through our love of nature. We know our stuff, but we won't lecture you: with us you chat, you laugh, and you go home feeling like friends.", de: "Kennengelernt haben wir uns über unsere Liebe zur Natur. Wir wissen, wovon wir reden, aber wir halten keine Vorträge: Bei uns wird geplaudert und gelacht, und ihr geht als Freunde nach Hause." },
  uno: { it: "Ve ne basta uno?", en: "Is one of us enough?", de: "Reicht euch einer von uns?" },
  tanti: { it: "E quando siamo in tanti", en: "And when there are lots of us", de: "Und wenn wir viele sind" },
  fine: { it: "Scrivete ad Anna o ad Andre. Il numero è lo stesso.", en: "Write to Anna or to Andre. It's the same number.", de: "Schreibt Anna oder Andre. Die Nummer ist dieselbe." },
}

/** Dalla più "Anna" al più "Andre". fino = quota di Anna sotto la quale si passa al tour dopo. */
const SCALA = [
  { id: "picnic-boschi", fino: 0.66, dove: 0.78, perche: { it: "Anna fino in fondo: piante, fiori e nessuna fretta.", en: "Pure Anna: plants, flowers and no rush.", de: "Ganz Anna: Pflanzen, Blumen und keine Eile." } },
  { id: "tramonto-etna", fino: 0.49, dove: 0.57, perche: { it: "Un po' più Anna: si cammina con calma e si guarda il sole scendere.", en: "A bit more Anna: an easy walk, then you watch the sun go down.", de: "Etwas mehr Anna: gemütlich wandern und der Sonne beim Sinken zusehen." } },
  { id: "alba-etna", fino: 0.34, dove: 0.42, perche: { it: "Un po' più Andre: sveglia presto e si parte col buio.", en: "A bit more Andre: up early, setting off in the dark.", de: "Etwas mehr Andre: früh raus und im Dunkeln los." } },
  { id: "avventura-acqua", fino: 0, dove: 0.22, perche: { it: "Andre fino in fondo: fiume, tavola e piedi bagnati.", en: "Pure Andre: river, board and wet feet.", de: "Ganz Andre: Fluss, Board und nasse Füße." } },
]
const MIN = 0.15, MAX = 0.85

/** Larghezza del nome a corpo 100px per ogni valore dell'asse "wdth" del font, per riempire esattamente la metà. */
function misuraNome(nome: string) {
  const s = document.createElement("span")
  s.textContent = nome
  s.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font:900 100px 'Anybody Variable';letter-spacing:-.02em"
  document.body.append(s)
  const punti = [50, 75, 100, 125, 150].map((w) => {
    s.style.fontStretch = w + "%"
    return [w, s.getBoundingClientRect().width]
  })
  s.remove()
  return punti
}
function wdthPer(punti: number[][], larghezza: number): [number, number] {
  if (larghezza <= punti[0][1]) return [50, larghezza / punti[0][1]]
  for (let i = 1; i < punti.length; i++)
    if (larghezza <= punti[i][1]) {
      const [a, la] = punti[i - 1], [b, lb] = punti[i]
      return [a + ((b - a) * (larghezza - la)) / (lb - la), 1]
    }
  return [150, Math.min(1.5, larghezza / punti[4][1])]
}

const Foglie = () => (
  <svg className="segni" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {[[60, 90, 20, 1.5], [250, 40, -30, 1.1], [330, 210, 60, 1.9], [40, 330, -50, 1.8], [210, 420, 15, 1.2], [350, 520, -20, 1.5], [90, 610, 70, 1.6], [270, 700, -40, 1.9]].map(([x, y, r, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
        <path d="M0 48C-34 26-30-16 0-46c30 30 34 72 0 94z" fill="#f05f12" /><path d="M0 62V-34M0 26l-15-14M0 26l15-14M0 4l-13-13M0 4l13-13" stroke="#ff7a2f" strokeWidth="3" fill="none" />
      </g>
    ))}
  </svg>
)
const Onde = () => (
  <svg className="segni" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M-80 ${40 + i * 68}q40 -34 80 0t80 0t80 0t80 0t80 0t80 0`} stroke="#0f5263" strokeWidth="13" fill="none" transform={`translate(${(i % 2) * 40} 0)`} />
    ))}
  </svg>
)

function Scelta({ s }: { s: ReturnType<typeof useSito> }) {
  const { l, prenota, apri } = s
  const [quale, setQuale] = useState(1)
  const palco = useRef<HTMLElement>(null)
  const nomi = useRef<(HTMLElement | null)[]>([])
  const cursore = useRef<HTMLInputElement>(null)
  const muovi = useRef<(v: number, subito?: boolean) => void>(() => {})

  useEffect(() => {
    const p = palco.current!
    let ora = 0.5, meta = 0.5, raf = 0, preso = false, toccato = false
    let misure: number[][][] | null = null
    const disegna = () => {
      raf = 0
      ora += (meta - ora) * (fermo() ? 1 : preso ? 0.45 : 0.14)
      if (Math.abs(meta - ora) < 0.0008) ora = meta
      p.style.setProperty("--s", ora.toFixed(4))
      const L = p.clientWidth
      const corpo = parseFloat(getComputedStyle(nomi.current[0]!).fontSize)
      if (misure)
        nomi.current.forEach((n, i) => {
          if (!n) return
          const spazio = Math.max(20, L * (i ? 1 - ora - 0.115 : ora - 0.055))
          const [w, k] = wdthPer(misure![i], (spazio * 100) / corpo)
          n.style.fontStretch = w.toFixed(1) + "%"
          n.style.transform = `scaleX(${k.toFixed(3)})`
        })
      if (cursore.current) cursore.current.value = String(Math.round((1 - ora) * 100))
      setQuale(SCALA.findIndex((x) => ora >= x.fino))
      if (ora !== meta) raf = requestAnimationFrame(disegna)
    }
    const chiedi = () => {
      if (!raf) raf = requestAnimationFrame(disegna)
    }
    muovi.current = (v) => {
      toccato = true
      meta = Math.min(MAX, Math.max(MIN, v))
      chiedi()
    }
    document.fonts.load("900 100px 'Anybody Variable'").then(() => {
      misure = [misuraNome("ANNA"), misuraNome("ANDRE")]
      chiedi()
    })
    // Un piccolo dondolio iniziale fa capire che la linea si muove.
    const giri = fermo() ? [] : [[900, 0.64], [1700, 0.36], [2600, 0.53]].map(([ms, v]) => setTimeout(() => { if (!toccato) (meta = v), chiedi() }, ms))
    let x0 = 0, s0 = 0, id = -1
    const giu = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button, a") || e.button) return
      id = e.pointerId
      x0 = e.clientX
      s0 = ora
    }
    const sposta = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      if (!preso && Math.abs(e.clientX - x0) < 5) return
      preso = true
      p.classList.add("preso")
      muovi.current(s0 + (e.clientX - x0) / p.clientWidth)
    }
    const su = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      // Un tocco semplice porta la linea lì: toccare Anna le lascia spazio.
      if (!preso && e.type === "pointerup") muovi.current(e.clientX / p.clientWidth < ora ? 0.78 : 0.22)
      id = -1
      preso = false
      p.classList.remove("preso")
    }
    const zona = p.querySelector<HTMLElement>(".zona")!
    zona.addEventListener("pointerdown", giu)
    addEventListener("pointermove", sposta)
    addEventListener("pointerup", su)
    addEventListener("pointercancel", su)
    const ro = new ResizeObserver(chiedi)
    ro.observe(p)
    return () => {
      cancelAnimationFrame(raf)
      giri.forEach(clearTimeout)
      zona.removeEventListener("pointerdown", giu)
      removeEventListener("pointermove", sposta)
      removeEventListener("pointerup", su)
      removeEventListener("pointercancel", su)
      ro.disconnect()
    }
  }, [])

  const c = SCALA[quale] ?? SCALA[1]
  const t = tour(c.id)
  return (
    <section className="scelta" ref={palco}>
      <h1 className="solo-voce">{tr(T.h1, l)}</h1>
      <div className="zona">
        <div className="meta m-andre">
          <Onde />
          <b className="nome" aria-hidden="true" ref={(n) => void (nomi.current[1] = n)}>ANDRE</b>
          <img src={andreImg} alt="Andre" draggable={false} />
        </div>
        <div className="meta m-anna">
          <Foglie />
          <b className="nome" aria-hidden="true" ref={(n) => void (nomi.current[0] = n)}>ANNA</b>
          <img src={annaImg} alt="Anna" draggable={false} />
        </div>
        <span className="linea" aria-hidden="true" />
        <span className="manico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 5 2 12l7 7zM15 5l7 7-7 7z" fill="currentColor" /></svg></span>
        <input ref={cursore} className="solo-voce" id="quanto" type="range" min={15} max={85} defaultValue={50} aria-label={tr(T.h1, l)} onChange={(e) => muovi.current(1 - +e.target.value / 100)} />
      </div>
      <div className="esito">
        <p className="esito-come">{tr(T.come, l)}</p>
        <div className="esito-tour" key={c.id + l} aria-live="polite">
          <h2>{tr(t.name, l)}</h2>
          <p>{tr(c.perche, l)}</p>
        </div>
        <div className="esito-bott">
          <p><Prezzo t={t} l={l} /></p>
          <button type="button" className="btn lime" onClick={() => prenota(t.id)}>{tr(ui.navBook, l)}</button>
          <button type="button" className="btn vuoto" onClick={() => apri(t.id)}>{tr(T.passi, l)}</button>
        </div>
      </div>
    </section>
  )
}

function Pagina() {
  const s = useSito()
  const { l, setL, prenota, prenotaPrivato, apri, finestre } = s
  const su_misura = COUPLE_TOURS.find((t) => t.custom)!
  return (
    <>
      <header className="alto">
        <span className="logo"><img src={logo} alt="Anna e Andre" /></span>
        <Lingue l={l} setL={setL} />
      </header>
      <main>
        <Scelta s={s} />

        <section className="scala" id="coppie">
          <h2>{tr(T.tutti, l)}</h2>
          <ul>
            {SCALA.map((x) => {
              const t = tour(x.id)
              return (
                <li key={x.id} style={{ "--p": x.dove } as never}>
                  <button type="button" onClick={() => apri(x.id)}>
                    <img src={FOTO[x.id]} alt="" loading="lazy" style={{ objectPosition: FUOCO[x.id] ?? t.focus }} />
                    <span className="sc-testo">
                      <strong>{tr(t.name, l)}</strong>
                      <span>{tr(t.text, l)}</span>
                      <em><Prezzo t={t} l={l} />{t.badge && <i>{tr(t.badge, l)}</i>}</em>
                    </span>
                    <span className="sc-barra" aria-hidden="true" />
                  </button>
                </li>
              )
            })}
          </ul>
          <button type="button" className="mai" onClick={() => prenota(su_misura.id)}>
            <strong>{tr(T.mai, l)}</strong>
            <span>{tr(su_misura.text, l)}</span>
            <em>{tr(ui.requestQuote, l)}<Icon name="arrow" /></em>
          </button>
        </section>

        <section className="voci" id="chi-siamo">
          <div className="voce v-anna">
            <img src={annaImg} alt="Anna" loading="lazy" />
            <div><h2>Anna</h2><h3>{tr(testi.annaRole, l)}</h3><p>{tr(testi.annaText, l)}</p></div>
          </div>
          <div className="voce v-andre">
            <img src={andreImg} alt="Andre" loading="lazy" />
            <div><h2>Andre</h2><h3>{tr(testi.andreRole, l)}</h3><p>{tr(testi.andreText, l)}</p></div>
          </div>
        </section>

        <section className="due">
          <img src={insieme} alt="Anna e Andre" loading="lazy" />
          <div>
            <h2>{tr(T.due, l)}</h2>
            <p>{tr(T.dueTesto, l)}</p>
            <Stelle l={l} />
          </div>
        </section>

        <Privati l={l} prenota={prenotaPrivato} titolo={tr(T.uno, l)} />
        <div className="tanti">
          <img src={gruppo} alt={tr(ui.photoGroup, l)} loading="lazy" />
          <Gruppi l={l} titolo={tr(T.tanti, l)} />
        </div>
        <Regole l={l} />
      </main>
      <Contatti l={l} titolo={tr(T.fine, l)} />
      {finestre}
    </>
  )
}

createRoot(document.getElementById("root")!).render(<Pagina />)
