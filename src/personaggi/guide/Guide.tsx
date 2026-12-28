// Anna e Andre in piccolo: stanno sulle righe della pagina e reagiscono a quello che si guarda e si tocca.
// Leggono la pagina da fuori (classi e attributi): i componenti del sito non cambiano. Qui c'è solo cosa mostrare e quando;
// frasi.ts = cosa dicono, sguardo.ts = quale scena, palchi.ts e posto.ts = dove stanno, movimento.ts = come ci arrivano, laser.ts = il raggio.
import { useEffect, useRef, useState } from "react"
import type { Lang } from "@/servizi/lingua"
import { Andre, Anna, type Cosa } from "@/personaggi/Figure"
import { ATTESA_MAPPA, CIAO, durata, GAG, POI, PROVA_MAPPA, POSTO_PREFERITO, RIPOSO, SCENE, type Gag } from "./frasi"
import { bersaglio, LASER_ETNA, LASER_PRENOTA } from "./laser"
import { INDICA, useMovimento, type Vai } from "./movimento"
import { telefono } from "./palchi"
import type { Bolla } from "./posto"
import { preferito, scenaOra, scenaTelefono } from "./sguardo"
import "./guide.css"
import "./pose.css"

/** La gag comincia solo quando sono arrivati, hanno salutato e "Prenota" si vede da un po' (ms). */
const ATTESA_GAG = 1000

export default function Guide() {
  const [scena, setScena] = useState("prima")
  const [detto, setDetto] = useState(true)
  const [moto, setMoto] = useState("")
  const [salto, setSalto] = useState(false)
  const [largo, setLargo] = useState(innerWidth)
  const [lang, setLang] = useState<Lang>("it")
  const [cuore, setCuore] = useState(false)
  /** Anna ha già indicato l'Etna almeno una volta. */
  const [indicata, setIndicata] = useState(false)
  const indicataOra = useRef(false)
  /** Accanto al carosello, dopo il saluto, chiedono se si è provata la mappa. Non più, una volta aperta. */
  const [domanda, setDomanda] = useState(false)
  const mappaVista = useRef(false)
  const box = useRef<HTMLDivElement>(null)
  const raggio = useRef<SVGSVGElement>(null)
  // Dove devono andare e cosa indicare: lo legge il ciclo che li muove, senza ridisegnare il componente.
  const vai = useRef<Vai>({ scena: "prima", x: 12, fuori: false, laser: "", gag: null, parla: false })
  const tornato = useRef(() => {})
  const avvia = useRef(() => {})
  const interrompi = useRef(() => {})
  /** Il loro posto sul telefono. */
  const palco = useRef({ nome: "", visto: false })
  /** Quando si sono fermati al posto di adesso. */
  const arrivo = useRef(0)
  /** Hanno già salutato altrove (di solito accanto al carosello, dove c'è il pulsante della mappa). */
  const salutato = useRef(false)
  const guarda = useRef(() => {})
  const sveglia = useRef(() => {})
  const [bolla, setBolla] = useState<Bolla | "zitti" | null>("sx")
  const [gag, setGag] = useState<Gag | null>(null)
  const ultimaGag = useRef(-RIPOSO)
  const prontiOra = useRef((): boolean => false)
  /** Da quando si vede il pulsante della gag; 0 = non si vede. */
  const prontiDa = useRef(0)
  const momento = useRef((): boolean => false)
  momento.current = () => {
    const ora = performance.now()
    prontiDa.current = prontiOra.current() ? prontiDa.current || ora : 0
    return !!prontiDa.current && ora - Math.max(arrivo.current, prontiDa.current) >= ATTESA_GAG && ora - ultimaGag.current >= RIPOSO
  }

  useEffect(() => {
    guarda.current = () => {
      let ora = telefono() ? scenaTelefono(palco.current) : scenaOra()
      // Chi scende un poco verso il carosello vede ancora l'Etna: Anna finisce di indicarla.
      if (!telefono() && ora === "carosello" && vai.current.laser === LASER_ETNA && bersaglio(LASER_ETNA) && performance.now() - arrivo.current < INDICA) ora = "mappa"
      if (ora) {
        setScena(ora)
        // Prima di festeggiare Pantalica, davanti alla mappa Anna indica l'Etna
        setCuore(preferito(ora) && (ora !== "mappa" || indicataOra.current))
      }
      setLang((document.documentElement.lang || "it") as Lang)
      setLargo(innerWidth)
      if (document.querySelector(".pv-riquadro:not([data-chiusa])")) mappaVista.current = true
    }
    const id = setInterval(() => {
      if (document.hidden) return
      sveglia.current()
      guarda.current()
    }, 350)
    return () => clearInterval(id)
  }, [])

  useMovimento({ box, raggio, vai, palco, arrivo, indicataOra, guarda, sveglia, avvia, interrompi, tornato, setBolla, setIndicata, setMoto })

  // Se la pagina scorre via a metà, la gag si interrompe.
  interrompi.current = () => {
    // Non l'hanno vista tutta: la prossima volta riparte subito
    if (gag) ultimaGag.current = -RIPOSO
    setGag(null)
  }
  avvia.current = () => {
    if (gag || !momento.current()) return
    ultimaGag.current = performance.now()
    setScena("gruppi")
    setGag("punta")
  }

  // La gag parte quando sono fermi accanto alle uscite di gruppo e il pulsante "Prenota" si vede.
  useEffect(() => {
    if (scena !== "gruppi") return setGag(null)
    prontiDa.current = 0
    const id = setInterval(() => {
      if (!momento.current() || document.hidden || box.current?.dataset.moto || box.current?.hasAttribute("data-via")) return
      ultimaGag.current = performance.now()
      setGag("punta")
    }, 150)
    return () => clearInterval(id)
  }, [scena])
  useEffect(() => {
    if (!gag || !GAG[gag].dura) return
    const fine = setTimeout(() => setGag(POI[gag]), durata(gag))
    return () => clearTimeout(fine)
  }, [gag])

  // Finché ci sono, la pagina tiene libero il loro palco.
  useEffect(() => {
    document.documentElement.setAttribute("data-guide", "")
    return () => document.documentElement.removeAttribute("data-guide")
  }, [])

  const sc = SCENE[scena]
  const due = largo >= 900 ? 120 : 72
  // A destra resta libero il tondo di WhatsApp.
  const dove = scena === "mare" && largo < 900 ? 0 : sc.dove
  const fuori = scena === "prima"
  const meta = fuori ? -130 : 12 + dove * Math.max(0, Math.min(largo, 1100) - due - 96)
  const cammina = moto !== ""
  /** Alla mappa, finché Anna non ha indicato l'Etna la prima volta. Non scade col fumetto: chi scorre piano li vede cadere molto dopo
   * che la scena è cominciata, e il saluto deve esserci lo stesso. */
  const saluto = scena === "mappa" && !indicata && !cuore && !salutato.current
  tornato.current = () => setGag((g) => (g === "scappa" ? POI.scappa : g))
  // Sul telefono la gag si fa solo sul suo palco: altrove non c'è posto per correre.
  const pronti = () => !!bersaglio(LASER_PRENOTA) && (!telefono() || (palco.current.nome === "gruppi" && document.querySelector("#gruppi")!.getBoundingClientRect().bottom < innerHeight + 4))
  prontiOra.current = pronti
  const tocca = () => {
    if (gag) return
    // Toccati accanto alle uscite di gruppo, rifanno la gag.
    if (scena === "gruppi" && !cammina && pronti()) {
      ultimaGag.current = performance.now()
      return setGag("punta")
    }
    setSalto(true)
    setDetto(true)
    if (scena === "carosello" && !mappaVista.current) setDomanda(true)
  }

  // Il fumetto compare a ogni scena nuova e dopo poco se ne va, per non coprire la pagina.
  useEffect(() => {
    setDetto(true)
    // Il picnic lo devono poter leggere con calma
    if (scena === "cestino") return
    const fine = setTimeout(() => setDetto(false), telefono() || scena === "mappa" || scena === "mare" ? 6500 : 3800)
    return () => clearTimeout(fine)
  }, [scena, cuore, indicata, domanda])

  useEffect(() => {
    setDomanda(false)
    if (scena !== "carosello") return
    const poi = setTimeout(() => !mappaVista.current && setDomanda(true), ATTESA_MAPPA)
    return () => clearTimeout(poi)
  }, [scena])

  useEffect(() => {
    if (!salto) return
    const fine = setTimeout(() => setSalto(false), 1800)
    return () => clearTimeout(fine)
  }, [salto])

  // Nel modulo il fumetto e la figura coprirebbero i campi: restano nascosti finché non si invia.
  if (scena === "modulo" && largo < 900) return null
  // In movimento hanno le mani libere.
  const mani = (c: Cosa | undefined) => (cuore || cammina || saluto ? null : c)
  const sopra = scena === "inviato" ? 210 : undefined
  const testo = gag ? GAG[gag].testo : detto && domanda && scena === "carosello" && !mappaVista.current ? PROVA_MAPPA : cuore ? POSTO_PREFERITO : saluto ? CIAO : !detto ? null : sc.testo
  // Toccati mentre passeggiano parlano lo stesso; durante il salto e la fuga no
  const parla = !!testo && (moto === "" || moto === "cammina") && !fuori
  if (parla && scena !== "mappa" && sc.posa === "saluta") salutato.current = true
  vai.current = { salutato: salutato.current, scena, x: meta, fuori, laser: gag === "punta" ? LASER_PRENOTA : scena === "mappa" && !cuore ? LASER_ETNA : "", gag, parla }

  return (
    <>
    <svg ref={raggio} className="guide-raggio" style={{ zIndex: sopra }} aria-hidden="true">
      <path stroke="#1d1f22" strokeLinecap="round" />
      <line className="guide-alone" />
      <line className="guide-filo" />
      <circle className="guide-alone" r="8" />
      <circle className="guide-punto" r="3.500" />
    </svg>
    <div className="guide-campo">
    <div className="guide" ref={box} data-via="" data-detto={detto || gag || saluto ? "" : undefined} style={{ zIndex: sopra }} data-scena={scena} data-posa={moto === "salta" || salto || (cuore && !moto) ? "festa" : cammina || gag ? "ferma" : saluto ? "saluta" : sc.posa === "indica" && !detto ? "ferma" : sc.posa} data-gag={gag && (!moto || gag === "scappa") ? gag : undefined}>
      {parla && <p key={gag ?? (saluto ? "ciao" : domanda ? "domanda" : scena)} className="guide-dice" data-dove={bolla ?? (largo >= 900 && (gag || scena === "mappa") ? "sx" : "zitti")} role="status">{testo[lang]}</p>}
      {(cuore || scena === "cestino") && !fuori && (
        <span className="guide-cuori" aria-hidden="true">
          <i>♥</i>
          <i>♥</i>
          <i>♥</i>
        </span>
      )}
      <button type="button" className="guide-due" aria-label="Anna e Andre" onClick={tocca}>
        <Andre cosa={mani(sc.andre)} />
        <Anna cosa={mani(sc.anna)} />
      </button>
    </div>
    </div>
    </>
  )
}
