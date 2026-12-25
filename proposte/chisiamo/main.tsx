// Demo della nuova sezione "Chi siamo" in cima alla pagina. Solo da guardare: il sito non cambia.
import { useEffect, useRef, useState, type ReactNode } from "react"
import { createRoot } from "react-dom/client"
import { Andre, Anna } from "../../src/anteprima/guide/Figure"
import { apertura, cammina, falcata } from "../../src/anteprima/guide/camminata"
import "../../src/index.css"
import "../../src/anteprima/guide/guide.css"
import "./stile.css"
import noi from "./foto/noi.webp"
import fotoAnna from "./foto/anna.webp"
import fotoAndre from "./foto/andre.webp"

type Scena = { id: string; titolo: string; testo: string; disegno: ReactNode }

const Cielo = ({ a, b }: { a: string; b: string }) => <rect width="320" height="240" style={{ fill: `url(#c-${a.slice(1)}-${b.slice(1)})` }} />
const Sfondo = ({ a, b, children }: { a: string; b: string; children: ReactNode }) => (
  <svg className="fondo" viewBox="0 0 320 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id={`c-${a.slice(1)}-${b.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={a} />
        <stop offset="1" stopColor={b} />
      </linearGradient>
    </defs>
    <Cielo a={a} b={b} />
    {children}
  </svg>
)
/** L'Etna in fondo, sempre lo stesso: è casa. */
const Etna = ({ colore = "#6b4a5e", neve = true }) => (
  <g>
    <path d="M20 205L118 112q10-8 16 0l8-4 9 5q9-6 16 1L268 205z" fill={colore} />
    {neve && <path d="M95 134l23-22q10-8 16 0l8-4 9 5q9-6 16 1l22 21-14-5-9 8-12-8-13 9-10-9-12 7z" fill="#f6ece4" />}
  </g>
)

/** Una volpe seduta: coda che si muove, orecchie ritte. */
const Volpe = () => (
  <svg className="volpe" viewBox="0 0 80 70" aria-hidden="true">
    <ellipse cx="40" cy="66" rx="26" ry="3" fill="#000" opacity=".16" />
    <g className="coda">
      <path d="M52 58q26 6 24-22q-3 12-14 12t-14 4z" fill="#d9662f" />
      <path d="M76 36q2 9-2 15l-7-4q7-3 9-11z" fill="#fbf3ea" />
    </g>
    <path d="M24 64q-3-28 14-30t18 30z" fill="#e2793a" />
    <path d="M30 64q0-20 8-23t9 23z" fill="#fbf3ea" />
    <g className="muso">
      <path d="M10 6l12 8h10l12-8-2 20q-4 12-15 16q-11-4-15-16z" fill="#e2793a" />
      <path d="M12 26q6-4 11 3l4 5 4-5q5-7 11-3q-4 12-15 16q-11-4-15-16z" fill="#fbf3ea" />
      <path d="M13 10l6 6-5 3zM41 10l-6 6 5 3z" fill="#2b1712" />
      {/* occhi chiusi, contenta per le carezze */}
      <path d="M18 24q3-3 6 0M30 24q3-3 6 0" fill="none" stroke="#2b1712" strokeWidth="2" strokeLinecap="round" />
      <circle cx="27" cy="36" r="2.4" fill="#2b1712" />
    </g>
  </svg>
)

const Fiore = ({ x, y, petali, k }: { x: number; y: number; petali: string; k: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0q-3 12 0 24" fill="none" stroke="#5f6a38" strokeWidth="2" />
    <g className="corolla" style={{ animationDelay: `${k * 0.25}s` }}>
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="0" cy="-6" rx="3.6" ry="6" fill={petali} transform={`rotate(${r})`} />
      ))}
      <circle r="3" fill="#e9a92e" />
    </g>
  </g>
)

/** Il cartellino di un fiore: nome e uso, a turno. */
const Cartellino = ({ nome, uso, k }: { nome: string; uso: string; k: number }) => (
  <span className="cartellino" style={{ animationDelay: `${k * 3}s` }}>
    <b>{nome}</b>
    {uso}
  </span>
)

/** Cammina davvero: stesso passo dei personaggini del sito, con il prato che scorre sotto. */
function Camminata() {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current!, figura = el.closest("figure")!, pg = el.querySelector(".pg-andre")!
    const palco = figura.querySelector(".palco")!
    const scorre = [...palco.querySelectorAll<SVGGElement>(".scorre")]
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let visto = false, raf = 0, prima = 0, fase = 0, strada = 0
    const passo = (t: number) => {
      const dt = Math.min(50, t - (prima || t))
      prima = t
      if (figura.hasAttribute("data-on") && !document.hidden) {
        const v = 62, a = apertura(v)
        fase = (fase + (v * dt) / 1000 / falcata(a)) % 1
        cammina(pg, fase, 1, a)
        // Il terreno va indietro quanto il piede che appoggia: così non pattina.
        const k = pg.getBoundingClientRect().height / 128 / Math.max(palco.clientWidth / 320, palco.clientHeight / 240)
        strada += (v * k * dt) / 1000
        scorre.forEach((g) => (g.style.transform = `translateX(${-((strada * Number(g.dataset.v)) % 320)}px)`))
      }
      if (visto) raf = requestAnimationFrame(passo)
    }
    const occhio = new IntersectionObserver(([e]) => {
      visto = e.isIntersecting
      cancelAnimationFrame(raf)
      prima = 0
      if (visto) raf = requestAnimationFrame(passo)
    })
    occhio.observe(palco)
    return () => (occhio.disconnect(), cancelAnimationFrame(raf))
  }, [])
  return (
    <div className="chi cammina-andre" ref={box} data-moto="cammina" data-verso="dx">
      <svg className="zaino" viewBox="0 0 40 50" aria-hidden="true">
        <rect x="4" y="6" width="28" height="40" rx="12" fill="#c8453a" />
        <rect x="8" y="24" width="20" height="16" rx="6" fill="#9c2f27" />
      </svg>
      <Andre />
    </div>
  )
}

/** Un pezzo di paesaggio ripetuto due volte, che scorre senza fine. */
const Nastro = ({ v, children }: { v: number; children: ReactNode }) => (
  <g className="scorre" data-v={v}>
    {children}
    <g transform="translate(320 0)">{children}</g>
  </g>
)

const ANNA: Scena[] = [
  {
    id: "animali",
    titolo: "Amica degli animali",
    testo: "Se c'è un animale sul sentiero, mi fermo. Sempre.",
    disegno: (
      <>
        <Sfondo a="#f7c59f" b="#fbe7cf">
          <Etna />
          <path d="M0 196q80-22 160-4t160-6v54H0z" fill="#7d8a4e" />
          <path d="M0 214q90-16 170 0t150-4v30H0z" fill="#5f6a38" />
        </Sfondo>
        <div className="chi giu saluta-volpe"><Anna /></div>
        <Volpe />
        <span className="cuori" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i></span>
      </>
    ),
  },
  {
    id: "sole",
    titolo: "Faccio la fotosintesi",
    testo: "Il sole mi riempie di energie.",
    disegno: (
      <>
        <Sfondo a="#f2673a" b="#f9d58a">
          <g className="sole">
            <circle className="alone" cx="236" cy="62" r="44" fill="#fff3c4" />
            <g className="raggi" stroke="#fff3c4" strokeWidth="4" strokeLinecap="round">
              {Array.from({ length: 12 }, (_, k) => <path key={k} d="M236 10v14" transform={`rotate(${k * 30} 236 62)`} />)}
            </g>
            <circle cx="236" cy="62" r="30" fill="#ffe27a" />
          </g>
          <Etna colore="#8a3f4f" neve={false} />
          <path d="M0 198q90-18 170-2t150-8v52H0z" fill="#5f6a38" />
          <path d="M0 218q90-12 170 0t150-4v26H0z" fill="#434c26" />
          {Array.from({ length: 9 }, (_, k) => (
            <circle key={k} className="energia" r={k % 2 ? 3 : 4.5} fill={k % 3 ? "#ffe27a" : "#cdf06a"} style={{ animationDelay: `${-k * 0.29}s`, offsetPath: `path("M236 62Q${196 - (k % 3) * 20} ${40 + k * 9} ${152 + (k % 3) * 6} ${108 + (k % 4) * 14}")` }} />
          ))}
        </Sfondo>
        <div className="chi prende-sole">
          <Anna />
          {[0, 1, 2].map((k) => (
            <svg key={k} className={"foglia f" + k} viewBox="0 0 20 20" aria-hidden="true">
              <path d="M2 18Q0 4 18 2Q18 18 2 18z" fill="#8fc24a" />
              <path d="M2 18L13 7" stroke="#4f7a26" strokeWidth="1.500" fill="none" />
            </svg>
          ))}
        </div>
      </>
    ),
  },
  {
    id: "fiori",
    titolo: "Agronomo dei fiori spontanei",
    testo: "Sono agronomo: di ogni fiore selvatico voglio sapere il nome, ogni curiosità e ogni utilizzo.",
    disegno: (
      <>
        <Sfondo a="#bfe0e3" b="#eef4e2">
          <Etna colore="#7b7190" />
          <path d="M0 184q70-20 150-6t170-10v72H0z" fill="#98a662" />
          <path d="M0 208q90-14 170 0t150-4v36H0z" fill="#7d8a4e" />
          <Fiore x={52} y={204} petali="#6f8fe8" k={0} />
          <Fiore x={86} y={214} petali="#f2d23a" k={1} />
          <Fiore x={118} y={200} petali="#fbf3ea" k={2} />
          <Fiore x={24} y={216} petali="#b586e0" k={3} />
          <Fiore x={262} y={213} petali="#fbf3ea" k={4} />
          <Fiore x={290} y={196} petali="#f2673a" k={5} />
        </Sfondo>
        <div className="chi giu studia-fiori"><Anna cosa="lente" /></div>
        <span className="cartellini">
          <Cartellino k={0} nome="Borragine" uso="buona nelle minestre" />
          <Cartellino k={1} nome="Finocchietto" uso="profuma la pasta con le sarde" />
          <Cartellino k={2} nome="Ginestra dell'Etna" uso="cresce anche sulla lava" />
        </span>
      </>
    ),
  },
]

const ANDRE: Scena[] = [
  {
    id: "outdoor",
    titolo: "Sempre fuori",
    testo: "Se ho un'ora libera, la passo all'aperto.",
    disegno: (
      <>
        <Sfondo a="#9fd0d8" b="#f6e3c5">
          <Etna />
          <Nastro v={0.25}>
            <path d="M0 196q80-22 160-8t160 8v44H0z" fill="#98a662" />
            <path d="M40 190l11-28 11 28zM60 192l9-22 9 22zM236 190l12-30 12 30z" fill="#5f6a38" />
          </Nastro>
          <Nastro v={1}>
            <path d="M0 214q80-14 160 0t160 0v26H0z" fill="#5f6a38" />
            <path d="M22 228l3-8 3 8zM96 222l3-9 3 9zM178 232l3-8 3 8zM268 224l3-9 3 9z" fill="#98a662" />
            <ellipse cx="140" cy="230" rx="7" ry="3" fill="#8c7b66" />
            <ellipse cx="300" cy="234" rx="5" ry="2.500" fill="#8c7b66" />
          </Nastro>
        </Sfondo>
        <Camminata />
      </>
    ),
  },
  {
    id: "snowboard",
    titolo: "Snowboard",
    testo: "D'inverno mi trovate sulla neve, con la tavola.",
    disegno: (
      <>
        <Sfondo a="#6fa8d8" b="#dbeefa">
          <Etna colore="#8c86a6" />
          <path d="M0 150L320 222v18H0z" fill="#fff" />
          <path d="M0 196l320 36v8H0z" fill="#dce9f5" />
          <path className="scia" d="M20 160q60 40 90 24t60 30 90 8" fill="none" stroke="#b9d4ee" strokeWidth="3" strokeLinecap="round" />
          {Array.from({ length: 18 }, (_, k) => <circle key={k} className="fiocco" cx={14 + ((k * 67) % 300)} cy={10 + ((k * 41) % 150)} r={k % 3 ? 2 : 3} fill="#fff" style={{ animationDelay: `${-k * 0.4}s` }} />)}
        </Sfondo>
        <div className="chi surfa">
          <div className="salto">
            <span className="spruzzo" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>
            <Andre />
            <span className="tavola" aria-hidden="true" />
          </div>
        </div>
      </>
    ),
  },
  {
    id: "codice",
    titolo: "Programmatore",
    testo: "E quando piove programmo: questo sito l'ho fatto io.",
    disegno: (
      <>
        <Sfondo a="#2a1520" b="#4d2a3c">
          <rect x="24" y="22" width="78" height="66" rx="8" fill="#16202e" stroke="#e9c46a" strokeWidth="3" />
          <path d="M63 22v66M24 55h78" stroke="#e9c46a" strokeWidth="2" />
          {Array.from({ length: 12 }, (_, k) => <path key={k} className="pioggia" d={`M${32 + ((k * 23) % 66)} ${28 + ((k * 31) % 46)}l-3 9`} stroke="#9fc4ee" strokeWidth="1.600" style={{ animationDelay: `${-k * 0.13}s` }} />)}
          <path d="M0 206h320v34H0z" fill="#2a1520" />
        </Sfondo>
        <span className="sedia" aria-hidden="true" />
        <div className="chi scrive"><Andre /></div>
        <span className="scrivania" aria-hidden="true" />
        <span className="portatile" aria-hidden="true"><b>{"</>"}</b></span>
        <span className="tazza" aria-hidden="true"><i /><i /><i /></span>
        <span className="editor" aria-hidden="true">
          <i>{"<ChiSiamo>"}</i>
          <i>{"  <Anna />"}</i>
          <i>{"  <Andre />"}</i>
          <i>{"</ChiSiamo>"}</i>
        </span>
      </>
    ),
  },
]

/** Le scene scorrono col dito; da sole avanzano solo finché si vedono e nessuno le ha toccate. */
function Scene({ scene, nome }: { scene: Scena[]; nome: string }) {
  const [ora, setOra] = useState(0)
  const pista = useRef<HTMLDivElement>(null)
  const toccato = useRef(false)
  const vai = (k: number) => pista.current!.scrollTo({ left: k * pista.current!.clientWidth, behavior: "smooth" })
  useEffect(() => {
    const el = pista.current!
    let visto = false
    const occhio = new IntersectionObserver(([e]) => (visto = e.isIntersecting), { threshold: 0.6 })
    occhio.observe(el)
    const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches
    const id = setInterval(() => {
      if (visto && !toccato.current && !fermo && !document.hidden) vai((Math.round(el.scrollLeft / el.clientWidth) + 1) % scene.length)
    }, 4200)
    return () => {
      clearInterval(id)
      occhio.disconnect()
    }
  }, [scene])
  const s = () => setOra(Math.round(pista.current!.scrollLeft / pista.current!.clientWidth))
  return (
    <div className="scene" aria-roledescription="carosello" aria-label={"Cosa fa " + nome}>
      <div className="pista" ref={pista} onScroll={s} onPointerDown={() => (toccato.current = true)}>
        {scene.map((x, k) => (
          <figure key={x.id} data-on={k === ora || undefined} data-scena={x.id}>
            <div className="palco">{x.disegno}</div>
            <figcaption>
              <b>{x.titolo}</b>
              {x.testo}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="punti">
        {scene.map((x, k) => (
          <button key={x.id} type="button" aria-label={x.titolo} aria-current={k === ora} onClick={() => ((toccato.current = true), vai(k))} />
        ))}
      </div>
    </div>
  )
}

function Guida({ nome, ruolo, testo, foto, scene }: { nome: string; ruolo: string; testo: string; foto: string; scene: Scena[] }) {
  return (
    <article className="guida">
      <header>
        <img src={foto} alt={nome} width={68} height={68} />
        <div>
          <h3>{nome}</h3>
          <p>{ruolo}</p>
        </div>
      </header>
      <p className="bio">{testo}</p>
      <Scene scene={scene} nome={nome} />
    </article>
  )
}

function Demo() {
  return (
    <>
      <p className="avviso">Demo della nuova sezione. Il resto del sito verrà sotto.</p>
      <nav className="barra">
        <b>Anna e Andre</b>
        <ul>
          <li data-qui>Chi siamo</li>
          <li>Privati</li>
          <li>Coppie</li>
          <li>Gruppi</li>
        </ul>
      </nav>
      <main id="chi-siamo">
        <section className="noi">
          <img src={noi} alt="Anna e Andre sull'Etna al tramonto" />
          <div>
            <h1>
              Siamo{" "}{"Anna\u00a0e\u00a0Andre."}
              <em>Siciliani, fino in fondo.</em>
            </h1>
            <p>Amiamo la nostra terra e ogni momento libero lo passiamo in natura. Con noi la vedete come la viviamo noi.</p>
          </div>
        </section>
        <section className="due">
          <Guida nome="Anna" ruolo="Agronomo e guida naturalistica" foto={fotoAnna} testo="Fiori, animali e sole: sono le tre cose che mi fanno uscire di casa." scene={ANNA} />
          <Guida nome="Andre" ruolo="Guida, snowboarder, programmatore" foto={fotoAndre} testo="Vivo la natura in movimento: a piedi, in acqua o sulla neve." scene={ANDRE} />
        </section>
        <p className="sotto">
          Poi, come adesso: tour privati, coppie, gruppi <span aria-hidden="true">↓</span>
        </p>
      </main>
    </>
  )
}

createRoot(document.getElementById("root")!).render(<Demo />)
