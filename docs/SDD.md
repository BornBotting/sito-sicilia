# Anna e Andre: documento di progetto

Questo documento descrive com'è fatto il sito e contiene, sezione per sezione, il codice attuale di ogni parte. Basta da solo a capire il progetto, a modificarlo e a rimetterlo in piedi, anche senza GitHub.

Si legge in due modi: `docs/SDD.md` nel repository e `SDD.html`, un file unico che si apre senza rete. Il testo si scrive in `docs/SDD.testo.md`; `npm run sdd` ci mette dentro il codice com'è in quel momento e si ferma se un file manca o compare due volte. `npm run sdd -- --controlla` dice se il documento è rimasto indietro.

## 1. Il sito in breve

- **Scopo.** Far prenotare a coppie e piccoli gruppi le esperienze guidate di Anna e Andre in Sicilia, con l'Etna al centro.
- **Come si prenota.** Il sito non prende pagamenti e non salva richieste: compone un messaggio e apre WhatsApp, oppure l'email.
- **Lingue.** Italiano, inglese, tedesco. Ogni testo ha le tre lingue insieme, nello stesso punto del codice.
- **Dove gira.** File statici su GitHub Pages. Non c'è un server nostro.
- **Da fuori arrivano solo** le uscite di gruppo (dal calendario dell'app escursioni) e, verso fuori, i clic anonimi. Tutti e due passano da Supabase. Se Supabase non risponde, il resto del sito funziona.

### Le pagine

| Pagina | Indirizzo | Stato |
|---|---|---|
| Home | `index.html` | Completa, prezzi da decidere |
| Proposta sull'Etna | `proposta.html` | Costruita, la home la dice "in via di sviluppo" |
| Buono regalo | `regalo.html` | Costruita, la home la dice "in via di sviluppo" |
| Pagine dei tour | un indirizzo per tour e per lingua (15) | Create nel build da `tour.html`, la home le dice "in via di sviluppo" |

### Le versioni

| Versione | Come nasce | Personaggini | Clic |
|---|---|---|---|
| Sito vero | ramo `main` | spenti | salvati |
| Prova A, `/prova/` | un commit preciso, `VITE_ANTEPRIMA=online` | accesi, pagina nascosta a Google | salvati, con pagina "prova/..." |
| Prova B, `/prova-b/` | un altro commit preciso, `VITE_ANTEPRIMA=online` | accesi, pagina nascosta a Google | salvati, con pagina "prova-b/..." |
| Anteprima chiusa | ramo di lavoro, `VITE_ANTEPRIMA=1` | accesi | solo mostrati, mai spediti |

## 2. Architettura

### Tecnologie

React 18 con TypeScript, costruito da Vite 6. three.js serve alle due scene 3D e si scarica solo quando stanno per comparire. sharp prepara le foto leggere. I caratteri sono Fraunces e Outfit, dentro il sito. Nessuna libreria di componenti, di animazione o di stato.

### I livelli

```
pagine        mettono in fila le sezioni e tengono il conto di quale finestra è aperta
  |
  +-- sezioni       i pezzi della home, uno per cartella
  +-- finestre      ciò che si apre sopra la pagina (scheda, prenotazione, avviso)
  +-- personaggi    Anna e Andre disegnati, e i personaggini che camminano
        |
      comuni        pezzi e stili usati da più parti
        |
      servizi       funzioni senza grafica (lingua, prezzi, date, clic, sole)
        |
       dati         testi, tour, luoghi, impostazioni
```

Le importazioni vanno solo verso il basso. Due eccezioni volute: `dati` prende da `servizi/lingua.ts` i tipi delle traduzioni, e `servizi/leggero.ts` porta con sé il suo piccolo stile `comuni/leggero.css`.

### Regole che tengono insieme il progetto

1. **Un componente, un compito, il suo stile accanto.** Il file CSS sta nella stessa cartella e lo importa il componente.
2. **Gli stili di base vengono per primi.** Ogni `main.tsx` importa `comuni/stili.ts` prima di tutto. Spostarlo cambia chi vince tra due regole CSS uguali per peso.
3. **I nomi delle classi CSS sono un contratto.** Li leggono anche `servizi/segna.ts` (per dare un nome ai clic) e `personaggi/guide/` (per sapere dove appoggiarsi). Rinominare una classe vuol dire cercarla anche lì.
4. **I dati non stanno nei componenti.** Testi, prezzi e luoghi si cambiano in `src/dati/`. Fanno eccezione i testi delle vignette, scritti accanto al loro disegno, e le frasi dei personaggini in `frasi.ts`.
5. **I personaggini guardano la pagina da fuori.** Nessuna sezione sa che esistono: si possono spegnere senza toccare altro.
6. **Solo piante originarie della Sicilia** nei disegni, e stagioni coerenti.
7. **Sul telefono si anima solo `transform` e `opacity`.** Niente `filter` animati e mai `content-visibility` sulle vignette.

### Il giro dei dati

```
calendario escursioni --> tabella site_events --> gruppi/uscite.ts --> sezione Uscite di gruppo --> WhatsApp
src/dati (tour, luoghi) --> mappa, giornata sull'Etna, scene dei luoghi, tovaglia --> scheda --> prenotazione --> WhatsApp o email
tocchi sulla pagina --> servizi/segna.ts --> funzione conta_clic --> tabella site_clicks --> voce "Clic" dell'app escursioni
```

### Il contratto con Supabase

Le tabelle e i permessi sono definiti nel repository `escursioni`, cartella `sql/`. Il sito usa la chiave "publishable", pubblica per natura: la protezione sta nei permessi del database, non nella chiave.

| Cosa | Uso | Campi |
|---|---|---|
| `site_events` | il sito legge | `day`, `name`, `description`, `start_time`, `duration`, `level`, `price`, `spots`, `photo`. Il punto d'incontro non c'è e non va mai aggiunto |
| `conta_clic` | il sito scrive | numero casuale della visita, pagina, lingua, schermo, provenienza, elenco dei segni. Massimo 100 segni per chiamata e 50.000 al giorno |
| `site-photos` | il sito legge | foto delle uscite |

Le versioni di prova si distinguono dalla cartella davanti al nome della pagina. Nell'app escursioni, voce "Clic", si guardano una alla volta o a confronto.

I clic non contengono nomi, contatti né quello che si scrive nei campi, e si cancellano dopo un anno. `?conta=no` esclude il proprio dispositivo, `?utm_source=nome` distingue la provenienza.

## 3. Pagine

### Home

**Compito:** ordine delle sezioni, lingua, finestra aperta. Non contiene grafica propria. `main.tsx` accende stili, clic e personaggini.

**Attenzione:** l'ordine delle sezioni qui è quello che si vede. `home.css` contiene solo ciò che riguarda il rapporto tra sezioni.


**`index.html`**

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#0e1b3d" />
    <link rel="icon" type="image/png" sizes="64x64" href="./logo/icona-64.png" />
    <link rel="apple-touch-icon" href="./logo/icona-180.png" />
    <style>
      /* Quello che si vede nei primi istanti, con una rete lenta. */
      body { margin: 0; background: #0e1b3d; }
      .attesa { margin: 0; min-height: 100vh; background: #0e1b3d; display: grid; place-items: center; font: 600 30px Georgia, serif; color: #fffaf2; }
      /* Il nome compare solo se c'è davvero da aspettare: con una rete normale si passa dal blu alla foto, senza lampi. */
      .attesa span { animation: attesa .5s 1.2s both; }
      @keyframes attesa { from { opacity: 0; } }
    </style>
    <title>Anna e Andre · Guide naturalistiche in Sicilia</title>
    <meta name="description" content="Tour privati per coppie sull'Etna, nei boschi e in acqua, con due guide naturalistiche siciliane. Escursioni di gruppo ogni mese." />
    <meta property="og:title" content="Anna e Andre · Guide naturalistiche in Sicilia" />
    <meta property="og:description" content="Tour privati per coppie sull'Etna, nei boschi e in acqua. Escursioni di gruppo ogni mese." />
    <meta property="og:image" content="%SITE%foto/etna-coppia.jpg" />
  </head>
  <body>
    <div id="root"><p class="attesa"><span>Anna e Andre</span></p></div>
    <script type="module" src="/src/pagine/home/main.tsx"></script>
  </body>
</html>
```

**`src/pagine/home/main.tsx`**

```tsx
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@/comuni/stili"
import "./home.css"
import { Piccoli, PICCOLI, tieniSpazio } from "@/personaggi/guide/Piccoli"
import { avviaLeggero } from "@/servizi/leggero"
import { avviaSegni } from "@/servizi/segna"
import Home from "./Home"

if (PICCOLI) tieniSpazio()
avviaLeggero()
// La pagina compare con i suoi caratteri già pronti: se arrivano dopo, le scritte cambiano forma davanti agli occhi.
// Con una rete lenta non si aspetta più di tanto.
const caratteri = document.fonts ? Promise.all(['600 30px "Fraunces Variable"', '400 17px "Outfit Variable"'].map((c) => document.fonts.load(c))) : Promise.resolve()
const mostra = () => createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Home />
    {PICCOLI && <Piccoli />}
  </StrictMode>,
)
void Promise.race([caratteri.catch(() => {}), new Promise((ok) => setTimeout(ok, 1200))]).then(mostra)
avviaSegni()
```

**`src/pagine/home/Home.tsx`**

```tsx
// La home: mette in fila le sezioni e tiene il conto di quale finestra è aperta. Ogni sezione sta in src/sezioni, ogni finestra in src/finestre.
import { useCallback, useEffect, useRef, useState } from "react"
import { useComparsa } from "@/comuni/useComparsa"
import { LUOGHI, SCHEDE } from "@/dati/luoghi"
import { pp, tp, ui } from "@/dati/testi"
import { COUPLE_TOURS } from "@/dati/tour"
import { InSviluppo } from "@/finestre/avviso/InSviluppo"
import { Prenotazione, type Scelta } from "@/finestre/prenotazione/Prenotazione"
import { Scheda, type Rect } from "@/finestre/scheda/Scheda"
import { fermaFuori } from "@/servizi/leggero"
import { tr, useLingua, type T } from "@/servizi/lingua"
import { useMenoMoto } from "@/servizi/moto"
import { Apertura } from "@/sezioni/apertura/Apertura"
import { Barra } from "@/sezioni/barra/Barra"
import { ChiSiamo } from "@/sezioni/chi-siamo/ChiSiamo"
import { ComeSiPrenota } from "@/sezioni/come-si-prenota/ComeSiPrenota"
import { Contatti } from "@/sezioni/contatti/Contatti"
import { SchedaCoppia } from "@/finestre/coppia/SchedaCoppia"
import { Coppie, type Idea } from "@/sezioni/coppie/Coppie"
import { Gruppi } from "@/sezioni/gruppi/Gruppi"
import { Privati } from "@/sezioni/privati/Privati"
import { Recensioni } from "@/sezioni/recensioni/Recensioni"

/** Il modulo aperto. persone = tour privato: il modulo chiede quanti sono. */
type Modulo = Scelta & { persone?: boolean }
/** La scheda aperta. from = da dove si allarga. */
type Aperta = { id: string; from: Rect; persone?: boolean }

const rectOf = (el: HTMLElement | null): Rect | null => {
  if (!el) return null
  const r = el.getBoundingClientRect()
  return { left: r.left, top: r.top, width: r.width, height: r.height }
}

export default function Home() {
  const [l, setL] = useLingua(ui.metaTitle, ui.metaDesc)
  const reduced = useMenoMoto()
  const [modulo, setModulo] = useState<Modulo | null>(null)
  const chiudiModulo = useCallback(() => setModulo(null), [])
  /** Titolo della parte non ancora pronta che si è provato ad aprire. */
  const [lavori, setLavori] = useState<T | null>(null)
  const chiudiLavori = useCallback(() => setLavori(null), [])
  const [scheda, setScheda] = useState<Aperta | null>(null)
  /** La scheda di proposta o regalo, col cestino dentro. */
  const [idea, setIdea] = useState<Idea | null>(null)
  const chiudiIdea = useCallback(() => setIdea(null), [])
  /** La foto da cui è nata la scheda: chiudendosi ci ritorna. */
  const origine = useRef<HTMLElement | null>(null)

  useComparsa()
  useEffect(() => fermaFuori(document.querySelectorAll(".hero, .cs .guida, .si, .gi, .tv")), [])

  /** Apre la scheda di un tour a partire dalla sua foto. */
  const apri = (id: string, el: HTMLElement, altro: Pick<Aperta, "persone"> = {}) => {
    origine.current = el
    const from = rectOf(el)
    if (from) setScheda({ id, from, ...altro })
  }
  const luogo = LUOGHI.find((p) => p.id === scheda?.id)

  return (
    <>
      <Barra lang={l} setLang={setL} reduced={reduced} />

      <main id="inizio">
        <Apertura lang={l} reduced={reduced} />
        <Privati
          lang={l}
          reduced={reduced}
          paused={!!scheda || !!modulo || !!idea}
          onOpen={(id, el) => apri(id, el, { persone: true })}
          onBook={(id) => setModulo({ kind: "couple", id, persone: true })}
        />
        {/* La proposta di matrimonio è spenta per ora (andrea, 28/12): al suo posto l'avviso "in via di sviluppo". La scheda resta nel codice. */}
        <Coppie lang={l} onApri={(i) => (i === "proposta" ? setLavori(pp.linkTitle) : setIdea(i))} />
        <Gruppi lang={l} />
        <ChiSiamo lang={l} />
        <ComeSiPrenota lang={l} />
        <Recensioni lang={l} />
      </main>

      <Contatti lang={l} />

      {idea && (
        <SchedaCoppia
          idea={idea}
          lang={l}
          coperta={!!scheda || !!modulo || !!lavori}
          onClose={chiudiIdea}
        />
      )}
      {scheda && (
        <Scheda
          tour={[...SCHEDE, ...COUPLE_TOURS].find((t) => t.id === scheda.id)!}
          conGuida={luogo && { price: luogo.privato, onBook: () => setModulo({ kind: "private", id: luogo.id }) }}
          from={scheda.from}
          lang={l}
          reduced={reduced}
          getRect={() => rectOf(origine.current)}
          onClosed={() => setScheda(null)}
          onBook={() => setModulo({ kind: "couple", id: scheda.id, persone: scheda.persone })}
          onPagina={() => setLavori(tp.full)}
          coperta={!!modulo || !!lavori}
        />
      )}
      {modulo && <Prenotazione lang={l} initial={modulo} askPeople={modulo.persone} onClose={chiudiModulo} />}
      {lavori && <InSviluppo cosa={tr(lavori, l)} lang={l} onClose={chiudiLavori} />}
    </>
  )
}
```

**`src/pagine/home/home.css`**

```css
/* Telefono: meno aria fra una sezione e l'altra */
@media (max-width: 699px) {
  .band { padding-block: 40px; }
}
```


### Cornice delle altre pagine

**Compito:** testata e chiusura uguali per Proposta, Buono regalo e tour.


**`src/pagine/Pagina.tsx`**

```tsx
// Testata e chiusura delle pagine singole (proposta, buono regalo, tour).
import type { ReactNode } from "react"
import { Lingue } from "@/comuni/Lingue"
import { Marchio } from "@/comuni/Marchio"
import { RigaLegale } from "@/comuni/RigaLegale"
import type { Lang } from "@/servizi/lingua"
import "@/sezioni/contatti/contatti.css"
import "./pagina.css"

/** La home nella lingua della pagina. */
export const homeHref = (l: Lang) => import.meta.env.BASE_URL + "?lang=" + l

export function Testata({ lang: l, setLang }: { lang: Lang; setLang: (x: Lang) => void }) {
  return (
    <header className="pp-top">
      <div className="wrap pp-bar">
        <Marchio href={homeHref(l)} lang={l} />
        <Lingue lang={l} setLang={setLang} className="langs" />
      </div>
    </header>
  )
}

export function Chiusura({ lang: l, title, text, children }: { lang: Lang; title: string; text: string; children: ReactNode }) {
  return (
    <footer className="band foot">
      <div className="wrap">
        <h2>{title}</h2>
        <p>{text}</p>
        <div className="row-links">{children}</div>
        <RigaLegale lang={l} className="legal pp-legal" />
      </div>
    </footer>
  )
}
```

**`src/pagine/pagina.css`**

```css
/* Le pagine singole: proposta, buono regalo e tour. */
.pp-top { background: var(--vino); color: var(--panna); }
.pp-bar { display: flex; align-items: center; min-height: 72px; }
.pp-hero { background: linear-gradient(180deg, var(--vino) 0%, var(--mare) 68%, var(--azzurro) 100%); color: var(--panna); padding-block: clamp(28px, 5vw, 72px) clamp(56px, 7vw, 96px); overflow: clip; }
.pp-hero-in { display: grid; gap: 44px; align-items: center; }
.pp-hero h1 { font-size: clamp(42px, 7vw, 78px); line-height: 1.04; margin-bottom: 20px; }
.pp-hero h1 em { display: block; color: var(--oro); }
.pp-hero .lead { margin-bottom: 26px; }
.pp-photo { width: min(400px, 78vw); margin: 0 auto; }
.pp-photo img { aspect-ratio: 5 / 4; object-position: 58% 80%; }
@media (min-width: 900px) {
  .pp-hero-in { grid-template-columns: 1.3fr 1fr; }
}
.policy .pp-kit { list-style: none; padding: 0; color: var(--ink); }
.pp-kit li { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.pp-kit li div { display: grid; }
.pp-kit li span { font-size: 15px; color: var(--mute); }
.pp-kit em { flex: none; font-style: normal; font-weight: 700; white-space: nowrap; }
.pp-places { background: var(--panna-2); }
.pp-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 20px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr)); }
.pp-list li { background: var(--panna); border-radius: var(--r-m); overflow: hidden; }
.pp-list img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
.pp-place { padding: 20px 22px 24px; display: grid; gap: 8px; justify-items: start; }
.pp-place .price { margin-bottom: 6px; }
.pp-policy { margin-top: 28px; }
.pp-legal { margin-top: 40px !important; }
.pp-bar .langs { margin-left: auto; }

/* Pagina di un tour */
.pp-hero .tp-badge { margin-bottom: 14px; }
.pp-hero .lead:has(+ .tp-facts) { margin-bottom: 14px; }
```


### Proposta sull'Etna

**Compito:** raccontare la proposta di matrimonio organizzata in segreto e aprire la prenotazione già impostata.


**`proposta.html`**

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#0e1b3d" />
    <link rel="icon" type="image/png" sizes="64x64" href="./logo/icona-64.png" />
    <link rel="apple-touch-icon" href="./logo/icona-180.png" />
    <title>Proposta di matrimonio sull'Etna · Anna e Andre</title>
    <meta name="description" content="Una proposta di matrimonio sull'Etna o nei boschi, organizzata in segreto con due guide naturalistiche siciliane." />
    <meta property="og:title" content="Proposta di matrimonio sull'Etna" />
    <meta property="og:description" content="La organizziamo insieme, in segreto. Con Anna e Andre, guide naturalistiche in Sicilia." />
    <meta property="og:image" content="%SITE%foto/tramonto.jpg" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/pagine/proposta/main.tsx"></script>
  </body>
</html>
```

**`src/pagine/proposta/main.tsx`**

```tsx
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@/comuni/stili"
import Proposta from "./Proposta"
import { avviaSegni } from "@/servizi/segna"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Proposta />
  </StrictMode>,
)
avviaSegni()
```

**`src/pagine/proposta/Proposta.tsx`**

```tsx
// Pagina "Proposta sull'Etna" (proposta.html): per chi vuole chiedere la mano, organizzata in segreto.
// Testi in src/dati/testi.ts (pp), tour, prezzi e kit in src/dati/tour.ts.
import { useCallback, useState } from "react"
import { Foto } from "@/comuni/Foto"
import { Icona } from "@/comuni/Icona"
import { ListaExtra } from "@/comuni/ListaExtra"
import { Regole } from "@/comuni/Regole"
import { pp, ui } from "@/dati/testi"
import { COUPLE_TOURS, EXTRAS } from "@/dati/tour"
import { Prenotazione } from "@/finestre/prenotazione/Prenotazione"
import { Chiusura, homeHref, Testata } from "@/pagine/Pagina"
import { linkWhatsApp } from "@/servizi/contatti"
import { tr, useLingua } from "@/servizi/lingua"
import { euro } from "@/servizi/prezzi"

const BASE = import.meta.env.BASE_URL
const PLACES = ["tramonto-etna", "alba-etna", "picnic-boschi", "tailor-made"]
const ADDONS = ["kit-proposta", "kodak"]

export default function Proposta() {
  const [l, setL] = useLingua(pp.metaTitle, pp.metaDesc)
  const [place, setPlace] = useState<string | null>(null)
  const close = useCallback(() => setPlace(null), [])
  const t = (k: keyof typeof pp) => tr(pp[k], l)
  const wa = linkWhatsApp(t("waHello"))
  const places = PLACES.map((id) => COUPLE_TOURS.find((x) => x.id === id)!)
  const addons = ADDONS.map((id) => EXTRAS.find((x) => x.id === id)!)

  return (
    <>
      <Testata lang={l} setLang={setL} />

      <main>
        <section className="pp-hero">
          <div className="wrap pp-hero-in">
            <div>
              <h1 className="rise">
                {t("title1")} <em>{t("title2")}</em>
              </h1>
              <p className="lead rise" style={{ animationDelay: "150ms" }}>{t("lead")}</p>
              <div className="row-links rise" style={{ animationDelay: "300ms" }}>
                <button type="button" className="btn btn-lava" onClick={() => setPlace("tramonto-etna")}>
                  {t("cta")}
                  <Icona name="arrow" />
                </button>
                <a className="btn btn-light" href={wa} target="_blank" rel="noopener">
                  <Icona name="whatsapp" />
                  {t("ctaWa")}
                </a>
              </div>
            </div>
            <figure className="polaroid pp-photo">
              <Foto src={BASE + "foto/tramonto.jpg"} sizes="(max-width: 899px) 70vw, 400px" alt={t("photo")} fetchPriority="high" />
              <figcaption>{t("photo")}</figcaption>
            </figure>
          </div>
        </section>

        <section className="band" aria-labelledby="pp-how">
          <div className="wrap how-in">
            <div>
              <h2 id="pp-how">{t("howTitle")}</h2>
              <ol className="steps">
                <li>{t("how1")}</li>
                <li>{t("how2")}</li>
                <li>{t("how3")}</li>
              </ol>
            </div>
            <div className="policy">
              <h3>{t("kitTitle")}</h3>
              <ListaExtra extra={addons} lang={l} className="pp-kit" />
            </div>
          </div>
        </section>

        <section className="band pp-places" aria-labelledby="pp-where">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="pp-where">{t("whereTitle")}</h2>
              <p>{t("whereText")}</p>
            </div>
            <ul className="pp-list">
              {places.map((x) => (
                <li key={x.id}>
                  <Foto src={x.img} sizes="(max-width: 699px) 92vw, 560px" alt="" loading="lazy" style={{ objectPosition: x.focus }} />
                  <div className="pp-place">
                    <h3>{tr(x.name, l)}</h3>
                    <p>{x.custom ? t("custom") : tr(x.includes, l)}</p>
                    <p className="price">
                      {x.price ? (
                        <>
                          {tr(ui.from, l)} <b>{euro(x.price, l)}</b> {tr(ui.perCouple, l)}
                        </>
                      ) : (
                        tr(ui.onRequest, l)
                      )}
                    </p>
                    <button type="button" className="btn btn-sm" onClick={() => setPlace(x.id)} aria-label={t("choose") + ": " + tr(x.name, l)}>
                      {t("choose")}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <Regole lang={l} className="policy pp-policy" />
          </div>
        </section>
      </main>

      <Chiusura lang={l} title={t("endTitle")} text={t("endText")}>
        <a className="btn btn-wa" href={wa} target="_blank" rel="noopener">
          <Icona name="whatsapp" />
          {t("ctaWa")}
        </a>
        <a className="btn btn-light" href={homeHref(l)}>{t("back")}</a>
      </Chiusura>

      {place && <Prenotazione lang={l} initial={{ kind: "couple", id: place }} secret onClose={close} />}
    </>
  )
}
```


### Buono regalo

**Compito:** scegliere il tour, scrivere la dedica, vedere il buono e mandare la richiesta.


**`regalo.html`**

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#0e1b3d" />
    <link rel="icon" type="image/png" sizes="64x64" href="./logo/icona-64.png" />
    <link rel="apple-touch-icon" href="./logo/icona-180.png" />
    <title>Buono regalo · Anna e Andre</title>
    <meta name="description" content="Regala un tour di coppia in Sicilia con Anna e Andre: Etna, boschi o mare, con il cibo preparato da loro." />
    <meta property="og:title" content="Regala un tour in Sicilia" />
    <meta property="og:description" content="Un buono regalo per due, con Anna e Andre, guide naturalistiche in Sicilia." />
    <meta property="og:image" content="%SITE%foto/etna-coppia.jpg" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/pagine/regalo/main.tsx"></script>
  </body>
</html>
```

**`src/pagine/regalo/main.tsx`**

```tsx
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@/comuni/stili"
import Regalo from "./Regalo"
import { avviaSegni } from "@/servizi/segna"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Regalo />
  </StrictMode>,
)
avviaSegni()
```

**`src/pagine/regalo/Regalo.tsx`**

```tsx
// Pagina "Buono regalo" (regalo.html): si sceglie il tour, si scrive la dedica, si vede il buono e si manda la richiesta.
// Come il modulo di prenotazione non salva nulla: apre WhatsApp (o l'email) con il messaggio già scritto.
import { useState, type MouseEvent } from "react"
import { Icona } from "@/comuni/Icona"
import { PREZZI_DECISI } from "@/dati/config"
import { bk, gf, ui } from "@/dati/testi"
import { COUPLE_TOURS, EXTRAS } from "@/dati/tour"
import { Chiusura, homeHref, Testata } from "@/pagine/Pagina"
import { linkEmail, linkWhatsApp } from "@/servizi/contatti"
import { tr, useLingua } from "@/servizi/lingua"
import { euro } from "@/servizi/prezzi"
import "./regalo.css"

const LOGO = import.meta.env.BASE_URL + "logo/anna-e-andre-nero.svg"
const TOURS = COUPLE_TOURS.filter((t) => t.price)
const ADDONS = EXTRAS.filter((x) => x.price)

export default function Regalo() {
  const [l, setL] = useLingua(gf.metaTitle, gf.metaDesc)
  const [id, setId] = useState(() => TOURS.find((t) => t.id === new URLSearchParams(location.search).get("tour"))?.id ?? TOURS[0].id)
  const [extras, setExtras] = useState<string[]>([])
  const [to, setTo] = useState("")
  const [from, setFrom] = useState("")
  const [note, setNote] = useState("")
  const [tried, setTried] = useState(false)
  const t = (k: keyof typeof gf) => tr(gf[k], l)
  const tour = TOURS.find((x) => x.id === id)!
  const chosen = ADDONS.filter((x) => extras.includes(x.id))
  const total = tour.price! + chosen.reduce((s, x) => s + x.price, 0)
  const valid = to.trim().length > 1 && from.trim().length > 1

  const msg = [
    t("msg"),
    "",
    "Tour: " + tr(tour.name, l),
    chosen.length ? tr(bk.extras, l) + ": " + chosen.map((x) => tr(x.name, l) + (PREZZI_DECISI ? " (+" + euro(x.price, l) + ")" : "")).join(", ") : "",
    tr(bk.total, l) + ": " + (PREZZI_DECISI ? euro(total, l) : tr(bk.priceLater, l)),
    t("to") + ": " + to.trim(),
    t("from") + ": " + from.trim(),
    note.trim() ? t("note") + ": " + note.trim() : "",
  ]
    .filter((x, i) => x || i === 1)
    .join("\n")
  const send = (e: MouseEvent) => {
    if (valid) return
    e.preventDefault()
    setTried(true)
  }

  return (
    <>
      <Testata lang={l} setLang={setL} />
      <main>
        <section className="pp-hero">
          <div className="wrap">
            <h1>
              {t("title1")} <em>{t("title2")}</em>
            </h1>
            <p className="lead">{t("lead")}</p>
          </div>
        </section>

        <section className="band">
          <div className="wrap gf-in">
            <form className="gf-form" onSubmit={(e) => e.preventDefault()} noValidate>
              <label className="fld">
                <span>{tr(bk.tour, l)}</span>
                <select id="gf-tour" value={id} onChange={(e) => setId(e.target.value)}>
                  {TOURS.map((x) => (
                    <option key={x.id} value={x.id}>{tr(x.name, l) + " · " + tr(ui.from, l) + " " + euro(x.price!, l)}</option>
                  ))}
                </select>
              </label>
              <div className="two">
                <label className="fld">
                  <span>{t("to")}</span>
                  <input id="gf-to" type="text" maxLength={40} value={to} onChange={(e) => setTo(e.target.value)} placeholder={t("toPh")} />
                </label>
                <label className="fld">
                  <span>{t("from")}</span>
                  <input id="gf-from" type="text" maxLength={40} value={from} onChange={(e) => setFrom(e.target.value)} />
                </label>
              </div>
              {tried && !valid && <p className="err" role="alert">{t("err")}</p>}
              <label className="fld">
                <span>{t("note")} <em>({tr(bk.optional, l)})</em></span>
                <textarea id="gf-note" maxLength={180} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("notePh")} />
              </label>
              <fieldset className="fld">
                <legend>{tr(bk.extras, l)} <em>({tr(bk.optionalM, l)})</em></legend>
                <div className="checks">
                  {ADDONS.map((x) => (
                    <label key={x.id} className="check">
                      <input type="checkbox" checked={extras.includes(x.id)} onChange={() => setExtras((s) => (s.includes(x.id) ? s.filter((y) => y !== x.id) : [...s, x.id]))} />
                      <span>{tr(x.name, l)}</span>
                      <b>+{euro(x.price, l)}</b>
                    </label>
                  ))}
                </div>
              </fieldset>
            </form>

            <div className="gf-side">
              <div className="gf-card" aria-label={t("preview")} role="group">
                <img src={LOGO} alt="Anna e Andre" />
                <p className="gf-kind">{t("kind")}</p>
                <h2>{tr(tour.name, l)}</h2>
                <p>{t("forTwo")}{chosen.length > 0 && " · " + chosen.map((x) => tr(x.name, l)).join(" · ")}</p>
                <p className="gf-names">
                  <span>{t("to")} <b>{to.trim() || "…"}</b></span>
                  <span>{t("from")} <b>{from.trim() || "…"}</b></span>
                </p>
                {note.trim() && <blockquote>{note.trim()}</blockquote>}
                <p className="gf-valid">{t("valid")}</p>
              </div>
              <div className="gf-foot">
                <div className="bk-total">
                  <span>{tr(bk.total, l)}</span>
                  <b>{euro(total, l)}</b>
                </div>
                <a className="btn btn-wa" href={valid ? linkWhatsApp(msg) : "#"} target="_blank" rel="noopener" onClick={send}>
                  <Icona name="whatsapp" />
                  {t("send")}
                </a>
                <a className="bk-mail" href={valid ? linkEmail(t("kind"), msg) : "#"} onClick={send}>
                  <Icona name="mail" />
                  {tr(bk.sendMail, l)}
                </a>
                <p className="note small">{t("after")}</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Chiusura lang={l} title={tr(ui.contactTitle, l)} text={tr(ui.contactText, l)}>
        <a className="btn btn-light" href={homeHref(l)}>{t("home")}</a>
      </Chiusura>
    </>
  )
}
```

**`src/pagine/regalo/regalo.css`**

```css
/* Pagina "Buono regalo" */
.gf-in { display: grid; gap: 40px; }
@media (min-width: 900px) {
  .gf-in { grid-template-columns: 1fr 1fr; gap: 64px; align-items: start; }
  .gf-side { position: sticky; top: 24px; }
}
.gf-form, .gf-side, .gf-foot { display: grid; gap: 16px; }
.gf-card { position: relative; background: var(--oro); color: var(--vino); border-radius: var(--r-m); padding: 28px; display: grid; gap: 8px; overflow: hidden; }

/* I due tagli ai lati, come un biglietto da staccare. */
.gf-card::before, .gf-card::after { content: ""; position: absolute; top: 50%; width: 28px; height: 28px; border-radius: 50%; background: var(--panna); }
.gf-card::before { left: -14px; }
.gf-card::after { right: -14px; }
.gf-card img { position: absolute; right: 24px; top: 22px; height: 84px; width: auto; }
.gf-kind, .gf-kind ~ p:not(.gf-names) { padding-right: 76px; }
.gf-kind, .gf-valid { font-weight: 600; }
.gf-valid { margin-top: 6px; font-size: 15px; }
.gf-card h2 { font-size: clamp(24px, 4vw, 38px); padding-right: 76px; overflow-wrap: anywhere; hyphens: auto; }
.gf-names { display: flex; flex-wrap: wrap; gap: 4px 22px; margin-top: 14px; padding-top: 14px; border-top: 2px dashed rgb(var(--vino-rgb) / .35); }
.gf-card blockquote { margin: 4px 0 0; font-family: var(--serif); font-style: italic; font-size: 19px; overflow-wrap: anywhere; }
```


### Pagine dei tour

**Compito:** una pagina per tour e per lingua, leggibile da Google e dalle anteprime di WhatsApp. `statico.tsx` lavora solo durante il build, chiamato da `scripts/pagine.ts`; nel browser `main.tsx` riprende la pagina e la rende viva.

**Attenzione:** `tour.html` è un modello e non viene pubblicato. Cambiare uno `slug` in `tour.ts` cambia l'indirizzo della pagina.


**`tour.html`**

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#0e1b3d" />
    <link rel="icon" type="image/png" sizes="64x64" href="./logo/icona-64.png" />
    <link rel="apple-touch-icon" href="./logo/icona-180.png" />
    <!-- testa -->
    <title>Anna e Andre</title>
    <!-- /testa -->
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/pagine/tour/main.tsx"></script>
  </body>
</html>
```

**`src/pagine/tour/main.tsx`**

```tsx
import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import "@/comuni/stili"
import { COUPLE_TOURS } from "@/dati/tour"
import { LANGS, ricordaLingua, type Lang } from "@/servizi/lingua"
import Tour from "./Tour"
import { avviaSegni } from "@/servizi/segna"

// Online tour e lingua sono scritti nella pagina; con "npm run dev" si scelgono dal link: tour.html?id=alba-etna&lang=en
const root = document.getElementById("root")!
const q = new URLSearchParams(location.search)
const lang = (root.dataset.lang || LANGS.find((x) => x === q.get("lang")) || "it") as Lang
const tour = COUPLE_TOURS.find((t) => t.id === (root.dataset.tour || q.get("id"))) || COUPLE_TOURS[0]
ricordaLingua(lang)

const page = (
  <StrictMode>
    <Tour tour={tour} lang={lang} />
  </StrictMode>
)
if (root.dataset.tour) hydrateRoot(root, page)
else createRoot(root).render(page)
avviaSegni()
```

**`src/pagine/tour/statico.tsx`**

```tsx
// Usato solo durante il build da scripts/pagine.ts: il contenuto di ogni pagina tour, già scritto nell'HTML.
import { StrictMode } from "react"
import { renderToString } from "react-dom/server"
import { PREZZI_DECISI, SITE } from "@/dati/config"
import { COUPLE_TOURS } from "@/dati/tour"
import { tp } from "@/dati/testi"
import { LANGS, tr } from "@/servizi/lingua"
import Tour from "./Tour"

export { SITE }

export const pages = COUPLE_TOURS.flatMap((t) =>
  LANGS.map((l) => ({
    id: t.id,
    lang: l,
    file: t.slug[l] + ".html",
    others: LANGS.map((x) => ({ lang: x, file: t.slug[x] + ".html" })),
    title: tr(t.name, l) + " · " + tr(tp.metaFor, l) + " · Anna e Andre",
    desc: tr(t.text, l),
    img: t.img.replace(/^\.?\//, ""),
    data: {
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      name: tr(t.name, l),
      description: tr(t.text, l),
      provider: { "@type": "LocalBusiness", name: "Anna e Andre", url: SITE },
      ...(PREZZI_DECISI && t.price ? { offers: { "@type": "Offer", price: t.price, priceCurrency: "EUR" } } : {}),
    },
    html: renderToString(
      <StrictMode>
        <Tour tour={t} lang={l} />
      </StrictMode>,
    ),
  })),
)
```

**`src/pagine/tour/Tour.tsx`**

```tsx
// Pagina di un singolo tour di coppia, con un indirizzo proprio in ogni lingua (vedi scripts/pagine.ts).
// Testi e tappe in src/dati/tour.ts, etichette in src/dati/testi.ts (tp).
import { useCallback, useState } from "react"
import { Foto } from "@/comuni/Foto"
import { Icona } from "@/comuni/Icona"
import { ListaExtra } from "@/comuni/ListaExtra"
import { Regole } from "@/comuni/Regole"
import { tp, ui } from "@/dati/testi"
import { COUPLE_TOURS, EXTRAS, tourHref, type CoupleTour } from "@/dati/tour"
import { Prenotazione } from "@/finestre/prenotazione/Prenotazione"
import { Chiusura, homeHref, Testata } from "@/pagine/Pagina"
import { linkWhatsApp } from "@/servizi/contatti"
import { tr, type Lang } from "@/servizi/lingua"
import { euro } from "@/servizi/prezzi"
import "./tour.css"

export default function Tour({ tour: t, lang: l }: { tour: CoupleTour; lang: Lang }) {
  const [booking, setBooking] = useState(false)
  const close = useCallback(() => setBooking(false), [])
  const wa = linkWhatsApp(tr(ui.waHello, l) + " (" + tr(t.name, l) + ")")
  const price = t.price ? tr(ui.from, l) + " " + euro(t.price, l) + " " + tr(ui.perCouple, l) : tr(ui.onRequest, l)
  const bookLabel = tr(t.custom ? ui.requestQuote : tp.book, l)

  return (
    <>
      <Testata lang={l} setLang={(x) => (location.href = tourHref(t, x))} />

      <main>
        <section className="pp-hero">
          <div className="wrap pp-hero-in">
            <div>
              {t.badge && <span className="tag tag-gold tp-badge">{tr(t.badge, l)}</span>}
              <h1>{tr(t.name, l)}</h1>
              <p className="lead">{tr(t.text, l)}</p>
              <p className="tp-facts">{[price, t.custom ? "" : "3-4 h", tr(t.level, l), t.custom ? "" : tr(t.includes, l)].filter(Boolean).join(" · ")}</p>
              <div className="row-links">
                <button type="button" className="btn btn-lava" onClick={() => setBooking(true)}>
                  {bookLabel}
                  <Icona name="arrow" />
                </button>
                <a className="btn btn-light" href={wa} target="_blank" rel="noopener">
                  <Icona name="whatsapp" />
                  {tr(ui.askQuestion, l)}
                </a>
              </div>
            </div>
            <Foto className="tp-photo" src={t.img} sizes="(max-width: 899px) 92vw, 480px" alt={tr(t.name, l)} style={{ objectPosition: t.focus }} fetchPriority="high" />
          </div>
        </section>

        <section className="band" aria-labelledby="tp-steps">
          <div className="wrap tp-in">
            <div>
              <h2 id="tp-steps">{tr(t.custom ? tp.stepsCustom : tp.steps, l)}</h2>
              <ol className="tp-steps">
                {t.steps.map((s, i) => (
                  <li key={i}>
                    <h3>{tr(s.title, l)}</h3>
                    <p>{tr(s.text, l)}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="tp-side">
              {t.bring && (
                <div className="policy">
                  <h3>{tr(tp.bring, l)}</h3>
                  <ul>
                    {t.bring.map((b, i) => (
                      <li key={i}>{tr(b, l)}</li>
                    ))}
                  </ul>
                </div>
              )}
              {!t.custom && (
                <div className="policy">
                  <h3>{tr(ui.extrasTitle, l)}</h3>
                  <ListaExtra extra={EXTRAS} lang={l} className="pp-kit" />
                </div>
              )}
              <Regole lang={l} ultima={tp.late} />
            </div>
          </div>
        </section>

        <section className="band pp-places" aria-labelledby="tp-others">
          <div className="wrap">
            <h2 id="tp-others">{tr(tp.others, l)}</h2>
            <ul className="tp-others">
              {COUPLE_TOURS.filter((x) => x.id !== t.id).map((x) => (
                <li key={x.id}>
                  <a href={tourHref(x, l)}>
                    <Foto src={x.img} sizes="(max-width: 699px) 45vw, 280px" alt="" loading="lazy" style={{ objectPosition: x.focus }} />
                    <span>{tr(x.name, l)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <Chiusura lang={l} title={tr(ui.contactTitle, l)} text={tr(ui.contactText, l)}>
        <button type="button" className="btn btn-lava" onClick={() => setBooking(true)}>{bookLabel}</button>
        <a className="btn btn-light" href={import.meta.env.BASE_URL + "regalo.html?lang=" + l + (t.custom ? "" : "&tour=" + t.id)}>{tr(tp.gift, l)}</a>
        <a className="btn btn-light" href={homeHref(l)}>{tr(tp.home, l)}</a>
      </Chiusura>

      {booking && <Prenotazione lang={l} initial={{ kind: "couple", id: t.id }} onClose={close} />}
    </>
  )
}
```

**`src/pagine/tour/tour.css`**

```css
.tp-facts { color: var(--oro); font-weight: 600; margin-bottom: 26px; }
.tp-photo { width: 100%; aspect-ratio: 5 / 4; object-fit: cover; border-radius: var(--r-m); box-shadow: 0 30px 60px -28px rgba(0, 0, 0, .7); }
.tp-in { display: grid; gap: 40px; }
@media (min-width: 900px) {
  .tp-in { grid-template-columns: 1.2fr 1fr; gap: 64px; align-items: start; }
}
.tp-side { display: grid; gap: 18px; }

/* Tappe unite da una linea, come un sentiero sulla mappa. */
.tp-steps { list-style: none; margin: 32px 0 0; padding: 0; }
.tp-steps li { position: relative; padding: 0 0 34px 44px; }
.tp-steps li::before { content: ""; position: absolute; left: 0; top: 4px; width: 20px; height: 20px; border-radius: 50%; background: var(--lava); box-shadow: 0 0 0 5px var(--panna), 0 0 0 6.5px var(--lava); }
.tp-steps li:not(:last-child)::after { content: ""; position: absolute; left: 9px; top: 38px; bottom: 6px; border-left: 2px dashed var(--lava); }
.tp-steps li:last-child { padding-bottom: 0; }
.tp-steps p { color: var(--mute); margin-top: 6px; }
.tp-others { list-style: none; margin: 28px 0 0; padding: 0; display: grid; gap: 14px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
@media (min-width: 900px) {
  .tp-others { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
.tp-others a { display: grid; gap: 10px; text-decoration: none; font-weight: 600; }
.tp-others img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: var(--r-s); }
```


## 4. Sezioni della home

### Barra

**Compito:** menu, lingua, WhatsApp sul telefono. `useSezione.ts` sa in quale sezione si è, `voci.ts` elenca le voci.

**Attenzione:** sul telefono la barra non cambia mai misura mentre si scorre: si accendono solo fogli già pronti. Prima veniva ridipinta a ogni passaggio e sfarfallava.


**`src/sezioni/barra/Barra.tsx`**

```tsx
// Menu: sopra l'apertura è una barra trasparente; scorrendo diventa una "pillola" che galleggia.
// Una pillola d'inchiostro segue il puntatore e, a menu compatto, segna la sezione in cui siete:
// ritaglia una copia a colori invertiti delle voci, e i suoi due bordi viaggiano su molle diverse.
import { useEffect, useRef, useState } from "react"
import { Icona } from "@/comuni/Icona"
import { Lingue } from "@/comuni/Lingue"
import { Marchio } from "@/comuni/Marchio"
import { ui } from "@/dati/testi"
import { linkWhatsApp } from "@/servizi/contatti"
import { tr, type Lang } from "@/servizi/lingua"
import { springStep } from "@/servizi/moto"
import { useSezione } from "./useSezione"
import { VOCI } from "./voci"
import "./barra.css"

export function Barra({ lang: l, setLang, reduced }: { lang: Lang; setLang: (x: Lang) => void; reduced: boolean }) {
  const { active, compact } = useSezione()
  const row = useRef<HTMLDivElement>(null)
  const ink = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState("")
  const [open, setOpen] = useState(false)
  const s = useRef({ l: 0, r: 0, vl: 0, vr: 0, tl: 0, tr: 0, raf: 0, init: false })
  const [size, setSize] = useState(0)
  const nav = useRef<HTMLElement>(null)
  // Sopra l'apertura nessuna sezione è "corrente".
  const cur = compact ? active : ""
  const target = hover || cur

  // Ricalcola la pillola quando le voci cambiano larghezza (font caricati, cambio lingua, finestra ridimensionata).
  useEffect(() => {
    const el = row.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize((n) => n + 1))
    Array.from(el.children).forEach((c) => ro.observe(c))
    ro.observe(el)
    return () => ro.disconnect()
  }, [l])

  // Il menu a tendina si chiude con Esc, toccando fuori o allargando la finestra.
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    const out = (e: PointerEvent) => !nav.current?.contains(e.target as Node) && setOpen(false)
    const wide = () => window.innerWidth >= 980 && setOpen(false)
    window.addEventListener("keydown", key)
    window.addEventListener("pointerdown", out)
    window.addEventListener("resize", wide)
    return () => {
      window.removeEventListener("keydown", key)
      window.removeEventListener("pointerdown", out)
      window.removeEventListener("resize", wide)
    }
  }, [open])

  useEffect(() => {
    const el = row.current
    const pill = ink.current
    if (!el || !pill) return
    const link = el.querySelector('[data-id="' + target + '"]') as HTMLElement | null
    const W = el.clientWidth
    const st = s.current
    if (link) {
      st.tl = link.offsetLeft
      st.tr = W - (link.offsetLeft + link.offsetWidth)
    } else {
      const mid = st.init ? st.l + (W - st.l - st.r) / 2 : W / 2
      st.tl = mid
      st.tr = W - mid
    }
    const paint = () => (pill.style.clipPath = "inset(0 " + st.r.toFixed(2) + "px 0 " + st.l.toFixed(2) + "px round 999px)")
    if (!st.init || reduced) {
      st.l = st.tl
      st.r = st.tr
      st.init = true
      paint()
      return
    }
    const right = st.tl > st.l
    let last = performance.now()
    cancelAnimationFrame(st.raf)
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      ;[st.l, st.vl] = springStep(st.l, st.vl, st.tl, dt, right ? 150 : 420, right ? 17 : 34)
      ;[st.r, st.vr] = springStep(st.r, st.vr, st.tr, dt, right ? 420 : 150, right ? 34 : 17)
      paint()
      if (Math.abs(st.l - st.tl) + Math.abs(st.r - st.tr) + Math.abs(st.vl) + Math.abs(st.vr) > 0.3) st.raf = requestAnimationFrame(tick)
    }
    st.raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(st.raf)
  }, [target, reduced, compact, l, size])

  const items = (copy: boolean) =>
    VOCI.map((x) => (
      <a
        key={x.id}
        href={"#" + x.id}
        data-id={copy ? undefined : x.id}
        className="nv-link"
        tabIndex={copy ? -1 : undefined}
        aria-current={!copy && cur === x.id ? "true" : undefined}
        onMouseEnter={copy ? undefined : () => setHover(x.id)}
        onFocus={copy ? undefined : () => setHover(x.id)}
        onBlur={copy ? undefined : () => setHover("")}
        aria-label={copy ? undefined : tr(x.label, l)}
      >
        <span className="lbl-long">{tr(x.label, l)}</span>
        <span className="lbl-short" aria-hidden="true">{tr(x.short, l)}</span>
      </a>
    ))

  return (
    <div className="nv-wrap">
      <nav className="nv" ref={nav} data-compact={compact ? "" : undefined} aria-label={tr(ui.menu, l)}>
        <Marchio href="#inizio" lang={l} />
        <div className="nv-links" ref={row} onMouseLeave={() => setHover("")}>
          {items(false)}
          <div className="nv-ink" ref={ink} aria-hidden="true">
            {items(true)}
          </div>
        </div>
        {/* sul telefono WhatsApp sta qui, al posto del tondo in basso (Contatti.tsx) */}
        <a className="nv-wa" href={linkWhatsApp(tr(ui.waHello, l))} target="_blank" rel="noopener" aria-label={tr(ui.heroCta2, l)}>
          <Icona name="whatsapp" />
        </a>
        <Lingue lang={l} setLang={setLang} className="langs langs-bar" />
        <button type="button" className="nv-menu" aria-label={tr(ui.menu, l)} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <i />
          <i />
        </button>
        <div className="nv-drop" data-open={open ? "" : undefined}>
          {VOCI.map((x) => (
            <a key={x.id} href={"#" + x.id} tabIndex={open ? 0 : -1} aria-current={cur === x.id ? "true" : undefined} onClick={() => setOpen(false)}>
              {tr(x.label, l)}
            </a>
          ))}
          <Lingue lang={l} setLang={setLang} className="langs langs-drop" />
        </div>
      </nav>
    </div>
  )
}
```

**`src/sezioni/barra/useSezione.ts`**

```ts
import { useEffect, useState } from "react"
import { VOCI } from "./voci"

/** Dove si è nella pagina: active = la sezione corrente, compact = l'apertura è passata e la barra si chiude. */
export function useSezione() {
  const [compact, setCompact] = useState(false)
  const [active, setActive] = useState("")
  useEffect(() => {
    const end = document.querySelector(".hero-end")
    if (!end) return
    // Sezione corrente: l'ultima il cui inizio ha superato una linea poco sotto la barra.
    // Calcolata a ogni scroll (non con IntersectionObserver), cosi' una sezione corta
    // o uno schermo alto non lasciano evidenziata la sezione successiva.
    let raf = 0
    const spy = () => {
      raf = 0
      // Il segnaposto in fondo all'apertura è passato sotto la barra: vale anche con scorrimenti molto veloci.
      // Sul telefono la barra si chiude subito, altrimenti i pulsanti le passano sotto e non si legge niente.
      const fine = end.getBoundingClientRect().top
      // Una volta chiusa si riapre solo proprio in cima: muovendo appena il dito non deve accendersi e spegnersi.
      setCompact((compatta) => fine < 100 || (window.innerWidth < 980 && window.scrollY > (compatta ? 4 : 24)))
      const line = Math.min(window.innerHeight * 0.3, 260)
      let cur = ""
      for (const x of VOCI) {
        const el = document.getElementById(x.id)
        if (!el) continue
        const r = el.getBoundingClientRect()
        if (r.top <= line && r.bottom > 0) cur = x.id
      }
      setActive(cur)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(spy)
    }
    spy()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])
  return { active, compact }
}
```

**`src/sezioni/barra/voci.ts`**

```ts
// Le voci del menu: l'id della sezione, il nome intero e quello breve del telefono.
import { ui } from "@/dati/testi"

export const VOCI = [
  { id: "privati", label: ui.navPrivate, short: ui.navPrivateShort },
  { id: "coppie", label: ui.navCouples, short: ui.navCouplesShort },
  { id: "gruppi", label: ui.navGroups, short: ui.navGroupsShort },
  { id: "chi-siamo", label: ui.navAbout, short: ui.navAboutShort },
]
```

**`src/sezioni/barra/barra.css`**

```css
/* Menu: barra sopra l'apertura, pillola galleggiante scorrendo */
.nv-wrap { position: fixed; top: 0; left: 0; right: 0; z-index: 50; pointer-events: none; }
.nv {
  pointer-events: auto; position: relative; margin: 0 auto; max-width: 1240px; display: flex; align-items: center; gap: 18px;
  min-height: 72px; padding: 0 max(20px, 4vw); color: var(--panna); border-radius: 0;
  transition: max-width .6s cubic-bezier(.2, .8, .2, 1), margin-top .6s cubic-bezier(.2, .8, .2, 1), min-height .6s, padding .6s, background-color .4s, border-radius .6s, box-shadow .4s;
}
.nv[data-compact] {
  margin-top: 10px; max-width: min(1040px, calc(100% - 20px)); min-height: 60px; padding: 0 10px 0 22px; border-radius: 999px;
  background: rgb(var(--vino-rgb) / .92); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); box-shadow: inset 0 0 0 1px rgba(255, 250, 242, .14), 0 18px 40px -18px rgba(0, 0, 0, .55);
}
.nv[data-compact] .brand-logo { height: 40px; }
.nv[data-compact] .brand span { display: none; }
.nv-links { position: relative; display: none; margin-left: auto; }
.nv-link { position: relative; display: inline-flex; align-items: center; height: 40px; padding: 0 16px; border-radius: 999px; text-decoration: none; font-size: 15px; white-space: nowrap; }
.nv-ink { position: absolute; inset: 0; display: flex; background: var(--lava); color: var(--vino); border-radius: 999px; pointer-events: none; clip-path: inset(0 50% 0 50% round 999px); }
.nv-ink .nv-link { font-weight: 600; }
.nv-menu { flex: none; width: 44px; height: 44px; border: 0; border-radius: 50%; background: rgba(255, 250, 242, .12); display: grid; place-content: center; gap: 6px; cursor: pointer; }
.nv-menu i { display: block; width: 18px; height: 2px; border-radius: 2px; background: var(--panna); transition: transform .35s cubic-bezier(.2, .8, .2, 1); }
.nv-menu[aria-expanded="true"] i:first-child { transform: translateY(4px) rotate(45deg); }
.nv-menu[aria-expanded="true"] i:last-child { transform: translateY(-4px) rotate(-45deg); }
.nv-drop { position: absolute; top: calc(100% + 8px); left: 10px; right: 10px; display: grid; padding: 8px; border-radius: 24px; background: var(--vino); box-shadow: 0 24px 50px -20px rgba(0, 0, 0, .6); opacity: 0; transform: translateY(-8px) scale(.98); transform-origin: top; pointer-events: none; transition: opacity .25s, transform .35s cubic-bezier(.2, .8, .2, 1); }
.nv-drop[data-open] { opacity: 1; transform: none; pointer-events: auto; }
.nv-drop a { padding: 14px 16px; border-radius: 14px; text-decoration: none; font-size: 17px; }
.nv-drop a[aria-current="true"] { background: rgba(255, 250, 242, .1); color: var(--oro); }
@media (min-width: 980px) {
  .nv-links { display: flex; }
  .nv-menu, .nv-drop { display: none; }
}
.nv-menu { margin-left: 0; }
.nv-wa { display: none; }
.lbl-short { display: none; }

/* Telefono (prova): niente menu a tendina, le voci stanno in una seconda riga con la pillola arancione,
   con nomi brevi; le lingue restano in alto a destra. */
@media (max-width: 979px) {
  .nv { flex-wrap: wrap; row-gap: 2px; padding-block: 6px; min-height: 0; isolation: isolate; }
  /* Attaccata al bordo in alto e piena: sopra non spuntano pezzi di testo che scorrono. */
  .nv { padding-inline: 14px 10px; column-gap: 10px; transition: none; }
  /* Scorrendo la barra non si ridisegna mai: misure e testi restano uguali, compaiono solo fogli già pronti (fondo, WhatsApp, pillola).
     Se si ridisegnasse, sul telefono per un attimo se ne vedrebbe solo metà. */
  .nv-wrap { will-change: transform; }
  .nv::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: 0 0 22px 22px; background: var(--vino); box-shadow: 0 10px 24px -14px rgb(var(--ombra-rgb) / .7); opacity: 0; transition: opacity .25s; will-change: opacity; }
  .nv[data-compact]::before { opacity: 1; }
  .nv-ink { will-change: transform; }
  .nv[data-compact] { border-radius: 0 0 22px 22px; max-width: none; padding: 6px 10px 6px 14px; min-height: 0; margin-top: 0; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; }
  .nv:not([data-compact]) .nv-wa { opacity: 0; transform: scale(.5); visibility: hidden; }
  .nv-wa { display: grid; will-change: transform, opacity; transition: opacity .25s, transform .35s cubic-bezier(.3, 1.4, .5, 1), visibility .25s; place-items: center; flex: none; margin-left: auto; width: 40px; height: 40px; border-radius: 50%; background: var(--wa); color: #fff; }
  .nv-wa svg { width: 22px; height: 22px; }
  .nv[data-compact] .brand-logo { height: 34px; }
  .nv[data-compact] .brand span { display: block; position: absolute; grid-area: 1 / 2 / 3 / 3; left: 0; bottom: -3px; font-size: 11px; white-space: nowrap; will-change: opacity; transition: opacity .25s; }
  .nv[data-compact] .brand span { opacity: 0; }
  .nv-menu, .nv-drop { display: none; }
  .nv-links, .nv-ink { display: flex; justify-content: space-between; }
  .nv-links { order: 3; width: 100%; margin: 0; }
  .nv-link { height: 32px; padding: 0 11px; font-size: 13.5px; }
  .lbl-long { display: none; }
  .lbl-short { display: inline; }
}

/* Con i caratteri ingranditi la prima riga deve comunque restare una. */
@media (max-width: 379px) {
  .nv, .nv[data-compact] { column-gap: 6px; }
  .nv-wa { width: 36px; height: 36px; }
}
@media (max-width: 345px) {
  .nv, .nv[data-compact] { column-gap: 6px; padding-inline: 10px 8px; }
  .nv-wa { width: 36px; height: 36px; }
}
@media (prefers-reduced-motion: reduce) {
  .nv { transition-duration: 1ms !important; }
}
```


### Apertura

**Compito:** la foto di Anna e Andre insieme, ferma (`FotoApertura.tsx`), il titolo con la frase che cambia (`FraseViva.tsx`) e due righe su chi sono. `useUnaRiga.ts` tiene ogni riga del titolo su una riga sola. L'apertura con le due foto affiancate (27 e 28/12) resta nella storia, commit `d7eff79`.


**`src/sezioni/apertura/Apertura.tsx`**

```tsx
// L'apertura: la foto di Anna e Andre insieme, il titolo con la frase che cambia e due righe su chi sono.
import { useRef } from "react"
import { PHRASES, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import { FotoApertura } from "./FotoApertura"
import { FraseViva } from "./FraseViva"
import { useParallasse } from "./useParallasse"
import { useUnaRiga } from "./useUnaRiga"
import "./apertura.css"

/** Una foto sola, ferma (andrea, 28/12): cambia soltanto la frase. */
const FOTO = import.meta.env.BASE_URL + "foto/cratere-coppia.jpg"

export function Apertura({ lang: l, reduced }: { lang: Lang; reduced: boolean }) {
  const foto = useRef<HTMLDivElement>(null)
  const titolo = useRef<HTMLHeadingElement>(null)
  const t = (k: keyof typeof ui) => tr(ui[k], l)
  useUnaRiga(titolo, l)
  useParallasse(foto, reduced)

  return (
    <section className="hero">
      <FotoApertura ref={foto} src={FOTO} alt="Anna e Andre al cratere dell'Etna" focus="40% 26%" />
      <div className="wrap hero-in">
        <h1 ref={titolo} aria-label={t("heroTitle")}>
          <span className="rise" style={{ animationDelay: "250ms" }} aria-hidden="true">{t("heroLine1")}</span>
          <span className="rise" style={{ animationDelay: "400ms" }} aria-hidden="true"><FraseViva key={l} phrases={PHRASES[l]} reduced={reduced} /></span>
        </h1>
        <p className="lead rise" style={{ animationDelay: "600ms" }}>{t("heroText")}</p>
      </div>
      <div className="hero-end" aria-hidden="true" />
    </section>
  )
}
```

**`src/sezioni/apertura/FotoApertura.tsx`**

```tsx
// La foto di copertina, ferma. Su computer, dove è più stretta dello schermo, i lati li riempie la stessa foto sfocata.
import { forwardRef, useState } from "react"
import { Foto } from "@/comuni/Foto"

export const FotoApertura = forwardRef<HTMLDivElement, { src: string; alt: string; focus: string }>(function FotoApertura({ src, alt, focus }, ref) {
  /** La foto è arrivata: da qui sfuma dal colore di fondo invece di comparire di colpo. */
  const [arrivata, setArrivata] = useState(false)
  const pronta = () => setArrivata(true)
  return (
    <div className="hero-media">
      <div className="hero-pan" ref={ref} data-arrivata={arrivata ? "" : undefined}>
        <Foto className="hero-fill" src={src} sizes="200px" alt="" loading="lazy" decoding="async" />
        <Foto className="hero-img" src={src} sizes="(max-width: 899px) 110vw, 60vw" alt={alt} style={{ objectPosition: focus }} onLoad={pronta} onError={pronta} fetchPriority="high" decoding="async" />
      </div>
      <div className="hero-shade" />
    </div>
  )
})
```

**`src/sezioni/apertura/FraseViva.tsx`**

```tsx
// Parte del titolo che cambia da sola: la larghezza scivola, le lettere vecchie sfumano via e le nuove si posano.
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import "./frase-viva.css"

export function FraseViva({ phrases, reduced }: { phrases: string[]; reduced: boolean }) {
  const [i, setI] = useState(0)
  const [prev, setPrev] = useState(-1)
  const [widths, setWidths] = useState<number[]>([])
  const wrap = useRef<HTMLSpanElement>(null)
  const measure = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const m = measure.current
    if (!m) return
    const read = () => setWidths(Array.from(m.children).map((c) => (c as HTMLElement).getBoundingClientRect().width))
    // Cambia con lo schermo, con i caratteri scaricati e con la misura decisa da useUnaRiga
    const ro = new ResizeObserver(read)
    ro.observe(m)
    return () => ro.disconnect()
  }, [phrases])

  useEffect(() => {
    if (reduced || phrases.length < 2) return
    let visible = true
    const io = new IntersectionObserver((es) => (visible = es[0]?.isIntersecting ?? true))
    if (wrap.current) io.observe(wrap.current)
    const t = window.setInterval(() => {
      if (!visible || document.hidden) return
      setI((c) => {
        setPrev(c)
        return (c + 1) % phrases.length
      })
    }, 3200)
    return () => {
      window.clearInterval(t)
      io.disconnect()
    }
  }, [reduced, phrases.length])

  const letters = (s: string, out: boolean) =>
    s.split("").map((ch, k) => (
      <span key={k} className="mp-ch" style={{ animationDelay: (out ? k * 12 : 400 + k * 30) + "ms" }}>
        {ch}
      </span>
    ))

  return (
    <span className="mp" ref={wrap} style={widths[i] ? { width: widths[i] } : undefined}>
      <span className="mp-measure" ref={measure} aria-hidden="true">
        {phrases.map((p) => (
          <span key={p}>{p}</span>
        ))}
      </span>
      {prev >= 0 && prev !== i && (
        <span key={"o" + prev + "-" + i} data-out="" aria-hidden="true">
          {letters(phrases[prev], true)}
        </span>
      )}
      <span key={"i" + i} data-in={prev >= 0 ? "" : undefined}>
        {prev >= 0 ? letters(phrases[i], false) : phrases[i]}
      </span>
    </span>
  )
}
```

**`src/sezioni/apertura/useUnaRiga.ts`**

```ts
import { useLayoutEffect, type RefObject } from "react"

/**
 * Ogni riga del titolo resta una riga sola: se non ci sta, i caratteri si stringono quanto basta (--riga in apertura.css).
 * Si misura sullo schermo, perché chi ingrandisce i caratteri del telefono ha meno posto di quanto dica la larghezza.
 */
export function useUnaRiga(titolo: RefObject<HTMLElement>, lang: string) {
  useLayoutEffect(() => {
    const el = titolo.current
    if (!el) return
    const largo = (n: Node) => {
      const r = document.createRange()
      r.selectNodeContents(n)
      return r.getBoundingClientRect().width
    }
    const misura = () => {
      el.style.setProperty("--riga", "1")
      let k = 1
      // Due giri: rimpicciolendo, le lettere di Fraunces si allargano un po' e il primo conto non basta.
      for (let i = 0; i < 2; i++) {
        // La frase cambia: conta la più lunga, così la misura dei caratteri non salta.
        const lunga = Math.max(largo(el.firstElementChild!), ...[...el.querySelectorAll(".mp-measure > span")].map(largo))
        k = Math.min(1, (k * (el.clientWidth - 2)) / lunga)
        el.style.setProperty("--riga", k.toFixed(3))
      }
    }
    misura()
    document.fonts?.ready.then(misura)
    window.addEventListener("resize", misura)
    return () => window.removeEventListener("resize", misura)
  }, [titolo, lang])
}
```

**`src/sezioni/apertura/useParallasse.ts`**

```ts
import { useEffect, type RefObject } from "react"

/** Scorrendo, la foto dell'apertura scende più piano della pagina e si ingrandisce appena. */
export function useParallasse(foto: RefObject<HTMLDivElement>, reduced: boolean) {
  useEffect(() => {
    let raf = 0, primaY = -1
    const frame = () => {
      raf = 0
      const img = foto.current
      if (img && !reduced) {
        const r = (img.closest(".hero") as HTMLElement).getBoundingClientRect()
        const y = Math.min(Math.max(-r.top, 0), r.height)
        if (y !== primaY) img.style.transform = "translate3d(0," + (y * 0.3).toFixed(1) + "px,0) scale(" + (1 + y / r.height / 12).toFixed(4) + ")"
        primaY = y
      }
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    frame()
    window.addEventListener("scroll", on, { passive: true })
    window.addEventListener("resize", on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", on)
      window.removeEventListener("resize", on)
    }
  }, [foto, reduced])
}
```

**`src/sezioni/apertura/apertura.css`**

```css
/* Apertura. In basso la foto sfuma nel colore scuro della barra: "Tour privati", subito dopo, è più chiaro e si vede dove comincia (andrea, 28/12). */
.hero { position: relative; align-items: flex-end; color: var(--panna); background: var(--vino); overflow: hidden; overflow: clip; }
.hero-media { inset: 0; overflow: hidden; overflow: clip; }
.hero-pan { position: absolute; inset: 0; will-change: transform; transition: opacity .7s ease-out; }
.hero-pan:not([data-arrivata]) { opacity: 0; }
.hero-img, .hero-fill { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 40%; }
.hero-fill { display: none; filter: blur(28px) saturate(1.1); transform: scale(1.15); }
.hero-shade { position: absolute; inset: 0; }
.hero-in { position: relative; display: grid; max-width: 1240px; width: 100%; }
.hero h1 { font-size: clamp(38px, 7vw, 78px); line-height: 1.04; display: grid; }
.hero h1 > span { display: block; font-size: calc(1em * var(--riga, 1)); }
.hero-end { position: absolute; left: 0; right: 0; height: 1px; }

/* Foto in alto (con le vostre facce) e parte colorata in basso con il testo, su telefono e computer.
   La foto sta in un riquadro che taglia tutto ciò che esce: scorrendo non sale più sopra il testo. */
.hero { display: block; min-height: 0; }
.hero-media { position: relative; height: 64svh; min-height: 380px; max-height: 600px; }
.hero-shade { background: linear-gradient(180deg, rgb(var(--vino-rgb) / 0) 62%, var(--vino) 97%); }
.hero-in { padding-block: 0 44px; margin-top: -72px; gap: 16px; }
.hero-end { bottom: 40px; }

/* In alto un velo scuro, perché il menu si legga anche sulle nuvole chiare */
.hero-shade::before { content: ""; position: absolute; inset: 0 0 auto; height: 170px; background: linear-gradient(rgb(var(--ombra-rgb) / .78), rgb(var(--ombra-rgb) / .5) 45%, transparent); }

/* Sugli schermi con misure non intere, sotto la foto resterebbe un filo chiaro. */
@media (max-width: 899px) {
  .hero { box-shadow: 0 1px 0 var(--vino); }
  .hero::after { content: ""; position: absolute; left: 0; right: 0; top: calc(clamp(380px, 64svh, 600px) - 3px); height: 6px; background: var(--vino); }
  .hero-in { z-index: 1; }
}

/* Computer: la foto riempie tutta l'apertura e si vede quasi intera; il colore sfuma solo in basso, dietro al testo. */
@media (min-width: 900px) {
  .hero { display: flex; align-items: flex-end; min-height: min(100svh, 900px); }
  .hero-media { position: absolute; inset: 0; height: auto; min-height: 0; max-height: none; }
  .hero-shade { background: linear-gradient(180deg, rgb(var(--vino-rgb) / 0) 50%, rgb(var(--vino-rgb) / .7) 78%, var(--vino) 100%); }
  /* La foto è verticale: intera verso destra, coi bordi che sfumano nella stessa foto sfocata. */
  .hero-fill { display: block; }
  .hero-img { left: auto; right: 7vw; width: auto; max-width: none; -webkit-mask-image: linear-gradient(90deg, transparent, #000 24%, #000 80%, transparent); mask-image: linear-gradient(90deg, transparent, #000 24%, #000 80%, transparent); }
  .hero h1 { font-size: clamp(38px, 5vw, 78px); }
  .hero-in { margin-top: 0; padding-block: 140px 56px; gap: 18px; }
  .hero-end { bottom: 80px; }
}
@media (max-width: 699px) {
  .hero-in { padding-bottom: 20px; }
}

/* Titolo e frase stanno sempre su una riga: --riga la calcola useUnaRiga.ts. */
.hero-in { grid-template-columns: minmax(0, 1fr); }
.hero h1 { white-space: nowrap; }
```

**`src/sezioni/apertura/frase-viva.css`**

```css
/* Titolo che cambia */
.mp { position: relative; display: inline-block; vertical-align: top; white-space: nowrap; color: var(--oro); font-style: italic; transition: width .75s cubic-bezier(.2, .8, .2, 1); }
.mp > span { display: inline-block; }
.mp > span[data-out] { position: absolute; left: 0; top: 0; }
.mp-ch { display: inline-block; white-space: pre; }
.mp > span[data-in] .mp-ch { animation: mp-in .7s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes mp-in { from { opacity: 0; transform: translateY(.45em) rotate(6deg); filter: blur(8px); } }
.mp > span[data-out] .mp-ch { animation: mp-out .32s cubic-bezier(.5, 0, .75, 0) both; }
@keyframes mp-out { to { opacity: 0; transform: translateY(-.4em) rotate(-5deg); filter: blur(8px); } }
.mp-measure { position: absolute; visibility: hidden; white-space: nowrap; pointer-events: none; }
@media (prefers-reduced-motion: reduce) {
  .mp-ch { animation: none !important; }
}
@media (max-width: 979px) {
  @keyframes mp-in { from { opacity: 0; transform: translateY(.45em) rotate(6deg); } }
  @keyframes mp-out { to { opacity: 0; transform: translateY(-.4em) rotate(-5deg); } }
}
```


### Chi siamo

**Compito:** sta dopo le uscite di gruppo. Anna e Andre separati, uno sotto l'altro, ognuno col suo viso, due righe e tre vignette: su computer il testo è accanto alle vignette, che Anna ha a destra e Andre a sinistra. `ChiSiamo.tsx` mette in fila le scene, `Vignette.tsx` le fa sfogliare, `Fondo.tsx` tiene separato ciò che sta fermo da ciò che si muove, `scena.ts` dice com'è fatta una vignetta.

**Per aggiungere una vignetta:** un file in `scene/` con la forma di `scena.ts`, la parte ferma in `scripts/vignette/Fermi.tsx`, poi `npm run vignette` e una riga in `ChiSiamo.tsx`.

**Attenzione:** `Fondo.tsx` importa `vignette.css` perché gli stili delle singole scene devono venire dopo.


**`src/sezioni/chi-siamo/ChiSiamo.tsx`**

```tsx
// Chi siamo: Anna e Andre, ognuno col suo viso, due righe e tre vignette animate da sfogliare.
// Le figure sono quelle dei personaggini (Figure.tsx).
import { cs, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import type { Scena } from "./scena"
import { animali } from "./scene/Animali"
import { codice } from "./scene/Codice"
import { fiori } from "./scene/Fiori"
import { fuori } from "./scene/Sentiero"
import { snowboard } from "./scene/Snowboard"
import { sole } from "./scene/Sole"
import { Vignette } from "./Vignette"
import "./chi-siamo.css"

/** L'ordine delle vignette. */
const ANNA = [animali, sole, fiori]
const ANDRE = [fuori, snowboard, codice]

function Guida({ chi, nome, scene, lang: l }: { chi: "anna" | "andre"; nome: string; scene: Scena[]; lang: Lang }) {
  return (
    <article className={"guida cs-" + chi}>
      <header>
        <img src={`${import.meta.env.BASE_URL}foto/viso-${chi}.webp`} alt={nome} width={76} height={76} loading="lazy" />
        <div>
          <h2>{nome}</h2>
          <p className="ruolo">{tr(cs[chi].ruolo, l)}</p>
        </div>
      </header>
      <p className="bio">{tr(cs[chi].testo, l)}</p>
      <Vignette scene={scene} nome={nome} lang={l} />
    </article>
  )
}

export function ChiSiamo({ lang }: { lang: Lang }) {
  return (
    <section className="cs" id="chi-siamo" aria-label={tr(ui.navAbout, lang)}>
      <div className="cs-due">
        <Guida chi="anna" nome="Anna" scene={ANNA} lang={lang} />
        <Guida chi="andre" nome="Andre" scene={ANDRE} lang={lang} />
      </div>
    </section>
  )
}
```

**`src/sezioni/chi-siamo/Vignette.tsx`**

```tsx
// Il lettore delle vignette: si sfogliano col dito, con le frecce o toccando la figura.
import { useEffect, useRef, useState } from "react"
import { cs } from "@/dati/testi"
import { segna } from "@/servizi/segna"
import { tr, type Lang } from "@/servizi/lingua"
import type { Scena } from "./scena"

const Freccia = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** Le scene scorrono col dito; da sole avanzano solo finché si vedono e nessuno le ha toccate. */
export function Vignette({ scene, nome, lang: l }: { scene: Scena[]; nome: string; lang: Lang }) {
  const [ora, setOra] = useState(0)
  const pista = useRef<HTMLDivElement>(null)
  const toccato = useRef(false)
  /** Finché nessuno la usa, la freccia avanti si muove piano per farsi notare. */
  const [invito, setInvito] = useState(true)
  const fine = ora === scene.length - 1
  const avanti = useRef<HTMLButtonElement>(null)
  const da = useRef(0)
  /** Vero se lo scorrimento viene da una freccia o da un tocco, non dal dito. */
  const guidata = useRef(false)
  const sosta = useRef(0)
  const fermata = useRef(0)
  /** Mentre si scorre si disegnano tutte e tre le scene, da ferme solo quella in vista (vignette.css): il telefono tiene in memoria molto meno. */
  const mostraTutte = () => {
    pista.current!.setAttribute("data-scorre", "")
    clearTimeout(fermata.current)
    fermata.current = window.setTimeout(() => {
      const el = pista.current
      if (!el) return
      // Il dito può essere ancora giù a metà strada tra due scene
      if (Math.abs(el.scrollLeft / el.clientWidth - Math.round(el.scrollLeft / el.clientWidth)) > 0.02) mostraTutte()
      else el.removeAttribute("data-scorre")
    }, 400)
  }
  const vai = (k: number) => {
    guidata.current = true
    mostraTutte()
    pista.current!.scrollTo({ left: Math.max(0, Math.min(scene.length - 1, k)) * pista.current!.clientWidth, behavior: "smooth" })
  }
  /** Da qui in poi decide chi guarda: niente più avanzamento da solo. */
  const tocca = () => {
    toccato.current = true
    setInvito(false)
  }
  useEffect(() => {
    const el = pista.current!
    let visto = false
    const occhio = new IntersectionObserver(([e]) => (visto = e.isIntersecting), { threshold: 0.6 })
    occhio.observe(el)
    const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches
    // Ogni scena resta quanto serve per vederla tutta.
    let da = 0, qui = -1
    const id = setInterval(() => {
      const k = Math.round(el.scrollLeft / el.clientWidth)
      if (k !== qui) [qui, da] = [k, 0]
      if (!visto || toccato.current || fermo || document.hidden) return
      da += 200
      // Arrivate in fondo le scene si fermano: si ricomincia solo con "Da capo".
      if (k < scene.length - 1 && da >= (scene[k].dura ?? 4600)) vai(k + 1)
    }, 200)
    return () => {
      clearInterval(id)
      occhio.disconnect()
    }
  }, [scene])
  const scorre = () => {
    mostraTutte()
    const k = Math.round(pista.current!.scrollLeft / pista.current!.clientWidth)
    if (k === ora) return
    setOra(k)
    // Chi sfoglia col dito non fa clic: si segna la scena su cui si ferma. Frecce e tocchi li conta già segna.ts.
    clearTimeout(sosta.current)
    if (toccato.current && !guidata.current) sosta.current = window.setTimeout(() => segna("trascina", `Chi siamo ${nome} · scena ${scene[k].id}`), 400)
  }
  return (
    <div className="scene" role="group" aria-label={nome}>
      <div className="quadro">
        <div
          className="pista"
          ref={pista}
          onScroll={scorre}
          onPointerDown={(e) => {
            da.current = e.clientX
            guidata.current = false
            mostraTutte()
            tocca()
          }}
          onClick={(e) => {
            // Tocco sulla figura: avanti. Col mouse vale anche il trascinamento, nei due versi.
            const mosso = e.clientX - da.current
            if (!(e.target as Element).closest(".palco")) return
            if (mosso > 40) vai(ora - 1)
            else if (!fine) vai(ora + 1)
            // Sull'ultima non si salta alla prima a sorpresa: un cenno indica "Da capo".
            else avanti.current!.animate({ transform: ["scale(1)", "scale(1.1)", "scale(1)"] }, { duration: 420, easing: "ease-out" })
          }}
        >
          {scene.map((x, k) => (
            <figure key={x.id} data-on={k === ora || undefined} data-scena={x.id}>
              <div className="palco">{x.disegno(l)}</div>
              <figcaption>
                <b>{tr(x.titolo, l)}</b>
                {tr(x.testo, l)}
              </figcaption>
            </figure>
          ))}
        </div>
        {/* le frecce hanno una riga loro, sotto il testo: non coprono mai il disegno */}
        <div className="comandi">
          <button type="button" className="freccia prima" aria-label={tr(cs.prima, l)} disabled={ora === 0} onClick={() => (tocca(), vai(ora - 1))}>
            <Freccia d="M14 5l-7 7 7 7" />
          </button>
          <span className="conta">
            <b>{ora + 1}</b> {tr(cs.di, l)} {scene.length}
          </span>
          <button type="button" ref={avanti} className="freccia dopo" data-invito={(invito && !fine) || undefined} data-fine={fine || undefined} onClick={() => (tocca(), vai(fine ? 0 : ora + 1))}>
            {tr(fine ? cs.daCapo : cs.dopo, l)}
            <Freccia d={fine ? "M5 5v5h5M5.500 10a7.500 7.500 0 1 1-.8 5" : "M10 5l7 7-7 7"} />
          </button>
        </div>
      </div>
    </div>
  )
}
```

**`src/sezioni/chi-siamo/Fondo.tsx`**

```tsx
// I due strati di ogni vignetta. Quello che sta fermo è un'immagine sola (sfondi/*.svg, fatta da scripts/vignette/Fermi.tsx);
// quello che si muove sta sopra, su un foglio suo. Tutti 320x240, ancorati in basso.
import type { ReactNode } from "react"
// Qui e non nel lettore: gli stili comuni vanno caricati prima di quelli delle singole scene, che li ritoccano.
import "./vignette.css"

export const Fermo = ({ src }: { src: string }) => <img className="fondo" src={src} alt="" width={320} height={240} decoding="sync" draggable={false} />
export const Mosso = ({ children }: { children: ReactNode }) => (
  <svg className="fondo mosso" viewBox="0 0 320 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{children}</svg>
)
/** Il fumo dell'Etna in lontananza. */
export const Fumo = ({ tinta = "#fff", su = 0 }: { tinta?: string; su?: number }) => (
  <g transform={`translate(0 ${-su})`}>
    <g className="fumo" fill={tinta} opacity=".5"><circle cx="166" cy="97" r="4" /><circle cx="175" cy="91" r="7.500" /><circle cx="188" cy="84" r="10" /><circle cx="205" cy="79" r="8" /></g>
  </g>
)
```

**`src/sezioni/chi-siamo/scena.ts`**

```ts
// Com'è fatta una vignetta di Chi siamo: chi ne aggiunge una scrive un file in scene/ con questa forma e la mette in fila in ChiSiamo.tsx.
import type { ReactNode } from "react"
import type { Lang, T } from "@/servizi/lingua"

/** dura = quanto resta in vista prima di passare da sola alla prossima (ms). */
export type Scena = { id: string; titolo: T; testo: T; disegno: (l: Lang) => ReactNode; dura?: number }
```

**`src/sezioni/chi-siamo/misure.ts`**

```ts
// Misure delle vignette che servono sia alle parti ferme (scripts/vignette/Fermi.tsx) sia a quelle che si muovono (scene/).

/** Da dove parte il sentiero di Andre. */
export const ORIZZONTE = 170
/** Le stelle sopra la tenda: qualcuna, in alto nel cielo, brilla. */
export const STELLE = Array.from({ length: 46 }, (_, k) => {
  const x = (k * 73 + 11) % 320, y = (k * 47 + 7) % 130
  return { x, y, r: k % 4 ? 0.8 : 1.4, brilla: k % 5 === 0 && y < 95 }
})
```

**`src/sezioni/chi-siamo/useFotogrammi.ts`**

```ts
import { useEffect } from "react"

/** Disegna a ogni fotogramma finché la scena è in vista; t = millisecondi passati a guardarla. */
export function useFotogrammi(box: { current: Element | null }, disegna: (t: number, el: Element) => void) {
  useEffect(() => {
    const el = box.current!, figura = el.closest("figure")!
    const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches
    let visto = false, raf = 0, prima = 0, passati = 0
    const passo = (ora: number) => {
      if (figura.hasAttribute("data-on") && !document.hidden) passati += Math.min(50, ora - (prima || ora))
      prima = ora
      disegna(fermo ? 2000 : passati, el)
      if (visto && !fermo) raf = requestAnimationFrame(passo)
    }
    const occhio = new IntersectionObserver(([e]) => {
      visto = e.isIntersecting
      cancelAnimationFrame(raf)
      prima = 0
      if (visto) raf = requestAnimationFrame(passo)
    })
    disegna(fermo ? 2000 : 0, el)
    occhio.observe(figura.querySelector(".palco")!)
    return () => (occhio.disconnect(), cancelAnimationFrame(raf))
  }, [])
}
```

**`src/sezioni/chi-siamo/chi-siamo.css`**

```css
/* Chi siamo: tutto sotto .cs, per non toccare il resto del sito. */
.cs { background: var(--vino); color: var(--panna); }
.cs .cs-due { display: grid; gap: 44px; max-width: 640px; margin: 0 auto; padding: 44px 20px 48px; }
/* La vignetta sta intera nello schermo: su una finestra bassa si rimpicciolisce (sotto ha il testo e le frecce). Su computer al massimo 536 px. */
.cs .guida .scene { width: min(100%, 536px, max(260px, (100svh - 270px) * 4 / 3)); margin: 0 auto; }
.cs .guida header { display: flex; align-items: center; gap: 14px; }
.cs .guida header img { flex: none; width: 68px; height: 68px; border-radius: 50%; border: 3px solid var(--oro); }
.cs .guida h2 { margin: 0; font: 650 30px/1.1 var(--serif); color: inherit; }
.cs .ruolo { margin: 4px 0 0; font-size: 14.500px; line-height: 1.35; color: var(--oro); }
.cs .bio { margin: 12px 0 16px; font-size: 16px; line-height: 1.5; }
/* Su computer il testo sta in alto accanto alle vignette: Anna le ha a destra, Andre a sinistra (andrea, 28/12, "era così prima"). */
@media (min-width: 900px) and (min-height: 521px) {
  .cs .cs-due { gap: 72px; max-width: 1040px; padding: 72px 32px 80px; }
  .cs .guida { display: grid; grid-template-columns: 1fr 1.350fr; grid-template-rows: auto 1fr; column-gap: 44px; }
  .cs .guida .scene { grid-column: 2; grid-row: 1 / 3; }
  .cs .cs-andre { grid-template-columns: 1.350fr 1fr; }
  .cs .cs-andre .scene { grid-column: 1; }
  .cs .cs-andre :is(header, .bio) { grid-column: 2; }
  .cs .cs-andre header { grid-row: 1; }
  .cs .cs-andre .bio { grid-row: 2; }
}
/* Telefono girato: disegno a sinistra e testo a fianco, così la vignetta sta tutta sotto la barra. */
@media (orientation: landscape) and (max-height: 520px) {
  .cs .guida .scene { width: min(100%, 620px); }
  .cs .pista figure { display: flex; align-items: center; }
  .cs .pista .palco { flex: none; width: calc((100svh - 150px) * 4 / 3); max-width: 62%; }
  .cs .pista figcaption { flex: 1; min-width: 0; }
}
```

**`src/sezioni/chi-siamo/vignette.css`**

```css
/* Il lettore delle vignette, e quello che le scene hanno in comune. Ogni scena ha poi il suo css in scene/. */
.cs .scene { min-width: 0; }
.cs .pista { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.cs .pista::-webkit-scrollbar { display: none; }
.cs .pista figure { flex: 0 0 100%; margin: 0; scroll-snap-align: start; scroll-snap-stop: always; color: var(--ink); }
.cs .palco { position: relative; aspect-ratio: 4 / 3; overflow: hidden; }
.cs .fondo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 100%; }

/* Quello che si muove sta su un foglio suo: lo sfondo sotto non si ridipinge mai. */
.cs .mosso { will-change: transform; }
.cs .pista figcaption { padding: 12px 16px 8px; font-size: 15px; line-height: 1.4; min-height: 66px; }
.cs .pista figcaption b { display: block; font: 650 20px var(--serif); margin-bottom: 2px; }
.cs .quadro { overflow: hidden; border-radius: var(--r-m); background: var(--panna); }
.cs .comandi { display: grid; grid-template-columns: 44px 1fr auto; align-items: center; padding: 0 12px 12px; }
.cs .palco { cursor: pointer; }
.cs .pista figure { -webkit-user-select: none; user-select: none; }

/* Le frecce hanno una riga loro sotto il testo: non coprono mai il disegno. */
.cs .freccia { width: 44px; height: 44px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: none; box-shadow: inset 0 0 0 1.6px var(--vino); color: var(--vino); cursor: pointer; -webkit-tap-highlight-color: transparent; }
.cs .freccia:active { background: var(--oro); }
.cs .freccia svg { width: 22px; height: 22px; }
.cs .freccia:disabled { visibility: hidden; }
.cs .freccia.dopo { justify-self: end; width: auto; display: inline-flex; align-items: center; gap: 6px; padding: 0 14px 0 20px; border: 0; border-radius: 22px; box-shadow: none; background: var(--vino); color: var(--panna); font: inherit; font-size: 16px; font-weight: 600; white-space: nowrap; }
.cs .freccia.dopo svg { width: 18px; height: 18px; flex: none; }
.cs .freccia.dopo[data-fine] { background: none; color: var(--vino); box-shadow: inset 0 0 0 1.6px var(--vino); }
.cs .freccia.dopo:active { background: var(--oro); color: var(--vino); }
.cs .conta { text-align: center; white-space: nowrap; font-size: 15px; color: var(--mute); }
.cs .conta b { color: var(--vino); }
.cs .freccia[data-invito] svg { animation: cs-avanti 1.4s ease-in-out infinite; }
@keyframes cs-avanti { 0%, 55%, 100% { transform: none; } 75% { transform: translateX(5px); } }
@media (prefers-reduced-motion: reduce) {
  .cs .freccia[data-invito] svg { animation: none; }
}

/* Le figure: stanno sul prato della scena, grandi, e si muovono solo quando la scena è quella in vista. */
.cs .chi { position: absolute; bottom: 7%; height: 74%; aspect-ratio: 70 / 128; }
.cs .chi .pg { width: 100%; height: 100%; margin: 0; filter: none; animation: none; }
.cs .chi .pg-br, .cs .chi .pg-gamba, .cs .chi .pg-stinco, .cs .chi .pg-piede, .cs .chi .pg-su, .cs .chi .pg-volto, .cs .chi .pg-testa { transform-box: view-box; }
.cs figure:not([data-on]) :is(.palco, .palco *) { animation-play-state: paused !important; }

/* Ogni pezzo che si muove occupa memoria della scheda grafica anche da fermo: se è troppa, sul telefono sfarfallano la scena e la barra in alto.
   Quindi si disegna solo la scena in vista (le altre mentre si scorre, vedi mostraTutte), e niente quando la sezione è lontana dallo schermo.
   Qui non va content-visibility: le lenti prendono i colori dal primo disegno della pagina, che saltato le lascia vuote. */
.cs .guida[data-lontano] .palco { visibility: hidden; }
.cs .pista:not([data-scorre]) figure:not([data-on]) .palco { visibility: hidden; }
.cs :is(.pg-dito, .pg-grida, .pg-broncio, .pg-goccia, .pg-rabbia, .pg-pugno) { display: none; }

.cs .fumo { animation: cs-fumo-etna 4s ease-in-out infinite alternate; }
@keyframes cs-fumo-etna { to { transform: translate(6px, -3px); } }

/* Il respiro è della cornice e non del disegno: così la scheda grafica lo muove senza ridisegnare la figura. */
.cs .chi:not(.cammina-andre, .cammina-anna) { transform-origin: 50% 96%; animation: cs-respiro 3.400s ease-in-out infinite; }
@keyframes cs-respiro { 50% { scale: 1.012 .985; } }

/* Foglie e petali che cadono, usati da più scene. */
.cs .foglia { animation: cs-foglia 8s linear infinite; }
@keyframes cs-foglia { from { transform: translate(0, -60px); } 50% { transform: translate(-16px, 80px); } to { transform: translate(4px, 210px); } }
@media (prefers-reduced-motion: reduce) {
  .cs .palco, .cs .palco * { animation: none !important; }
}
```


#### Vignette di Anna


**`src/sezioni/chi-siamo/scene/Animali.tsx`**

```tsx
// Anna in tenda sotto le stelle, in piedi accanto alla volpe che, da un sasso, si fa accarezzare.
import { Anna } from "@/personaggi/Figure"
import { Fermo, Fumo, Mosso } from "../Fondo"
import { STELLE } from "../misure"
import type { Scena } from "../scena"
import tenda from "../sfondi/tenda.svg"
import "./animali.css"

/** La notte in tenda. */
const Tenda = () => (
  <>
    <Fermo src={tenda} />
    <Mosso>
      {/* il sasso su cui siede la volpe: così Anna la accarezza stando dritta */}
      <ellipse cx="171" cy="219" rx="42" ry="4" fill="#000" opacity=".18" />
      <path d="M133 219q-1-15 18-19q20-4 40 0q19 5 18 19z" fill="#6c648c" />
      <path d="M141 207q8-7 24-8" fill="none" stroke="#a59cc4" strokeWidth="3" strokeLinecap="round" />
      {STELLE.map(({ x, y, r, brilla }, k) => brilla && <circle key={k} className="stella" cx={x} cy={y} r={r} fill="#fff6df" style={{ animationDelay: `${-k * 0.3}s` }} />)}
      <Fumo tinta="#d9d4ff" />
      {[[70, 176], [104, 164], [206, 170], [226, 120], [180, 196], [20, 160]].map(([x, y], k) => <circle key={x} className="lucciola" cx={x} cy={y} r="2" fill="#fff19a" style={{ animationDelay: `${-k * 0.7}s` }} />)}
    </Mosso>
  </>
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

export const animali: Scena = {
  id: "animali",
  titolo: { it: "Amica degli animali", en: "Friend of all animals", de: "Freundin aller Tiere" },
  testo: { it: "Pianto la tenda e gli animali vengono a salutarmi.", en: "I pitch my tent and the animals come to say hello.", de: "Kaum steht mein Zelt, kommen die Tiere und sagen Hallo." },
  disegno: () => (
    <>
      <Tenda />
      {/* Anna dopo la volpe: la mano sta sopra la testa, non dietro */}
      <Volpe />
      <div className="chi saluta-volpe"><Anna /></div>
      <span className="cuori" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i></span>
    </>
  ),
}
```

**`src/sezioni/chi-siamo/scene/animali.css`**

```css
/* Animali: Anna sta dritta, la volpe è sul sasso all'altezza giusta. La mano le passa sulla testa, lei chiude gli occhi e scodinzola. */
.cs .saluta-volpe { left: 19%; }
.cs .saluta-volpe .pg-testa { transform-origin: 35px 42px; transform: rotate(8deg); }
.cs .saluta-volpe .pg-br.pg-dx { animation: cs-carezza 1.200s ease-in-out infinite alternate; }
@keyframes cs-carezza { from { transform: rotate(-36deg); } to { transform: rotate(-45deg); } }
.cs .saluta-volpe .pg-volto { transform: translate(3px, 2px); }
.cs .volpe { position: absolute; left: 40%; bottom: 14.3%; width: 27%; overflow: visible; }
.cs .volpe .coda { transform-origin: 54px 56px; animation: cs-coda .6s ease-in-out infinite alternate; }
@keyframes cs-coda { from { transform: rotate(8deg); } to { transform: rotate(-18deg); } }
.cs .volpe .muso { transform-origin: 27px 40px; animation: cs-muso 1.200s ease-in-out infinite alternate; }
@keyframes cs-muso { from { transform: translateY(0) rotate(-3deg); } to { transform: translateY(2px) rotate(4deg); } }
.cs .cuori { position: absolute; left: 52%; top: 45%; }
.cs .cuori i { position: absolute; font-style: normal; color: #e0567a; font-size: 20px; opacity: 0; animation: cs-sale 2.400s ease-out infinite; }
@keyframes cs-sale { 15% { opacity: 1; } 100% { opacity: 0; transform: translateY(-46px); } }
.cs .cuori i:nth-child(2) { left: 20px; animation-delay: .8s; }
.cs .cuori i:nth-child(3) { left: -12px; animation-delay: 1.600s; }
.cs .stella { animation: cs-stella 2.4s ease-in-out infinite alternate; }
@keyframes cs-stella { from { opacity: .25; } }
.cs .lucciola { animation: cs-lucciola 4.2s ease-in-out infinite; }
@keyframes cs-lucciola { 0%, 100% { opacity: 0; } 40% { opacity: 1; } 70% { opacity: .3; transform: translate(9px, -12px); } }
```

**`src/sezioni/chi-siamo/scene/Sole.tsx`**

```tsx
// Anna prende il sole ad Aci Trezza, davanti ai faraglioni: i raggi la caricano e lei restituisce ossigeno.
import { Anna } from "@/personaggi/Figure"
import { tr } from "@/servizi/lingua"
import { Fermo, Mosso } from "../Fondo"
import type { Scena } from "../scena"
import faraglioni from "../sfondi/faraglioni.svg"
import "./sole.css"

/** Il mare coi faraglioni e la palma nana. Il sole gira coi suoi raggi. */
const Faraglioni = () => (
  <>
    <Fermo src={faraglioni} />
    <Mosso>
      <circle className="alone" cx="248" cy="56" r="44" fill="#fff6cf" />
      <g className="raggi" stroke="#fff6cf" strokeWidth="4" strokeLinecap="round">
        {Array.from({ length: 12 }, (_, k) => <path key={k} d="M248 4v14" transform={`rotate(${k * 30} 248 56)`} />)}
        <circle cx="248" cy="56" r="30" fill="#ffd84d" stroke="none" />
      </g>
      <g className="onde" fill="none" strokeLinecap="round">
        <path d="M212 166h66M224 173h48M206 181h60M232 189h36" stroke="#ffe08a" strokeWidth="3" />
        <path d="M10 176q8 4 16 0t16 0 16 0M68 178q8 4 16 0t16 0" stroke="#d8f1ff" strokeWidth="2" />
      </g>
      {/* una barca da pesca, coi colori di qui */}
      <g className="barca"><path d="M262 190h44q-4 13-11 14h-24q-7-2-9-14z" fill="#e8f0f4" /><path d="M262 190h44l-1.500 5h-41z" fill="#e0402f" /><path d="M264 196h40l-1.800 4h-36z" fill="#f7c52e" /><path d="M284 190v-24l15 21z" fill="#fff" /></g>
      {/* tre raggi che scendono su di lei */}
      {[0, 1, 2].map((k) => (
        <path key={k} className="raggio-lungo" d={`M${228 - k * 6} ${74 + k * 12}L${168 - k * 4} ${108 + k * 22}`} stroke="#fff3a8" strokeWidth="5" strokeLinecap="round" style={{ animationDelay: `${k * 0.3}s` }} />
      ))}
    </Mosso>
  </>
)

export const sole: Scena = {
  id: "sole",
  titolo: { it: "Faccio la fotosintesi", en: "I run on photosynthesis", de: "Ich betreibe Photosynthese" },
  testo: { it: "Il sole mi riempie di energie.", en: "The sun fills me with energy.", de: "Die Sonne gibt mir Energie." },
  dura: 5600,
  disegno: (l) => (
    <>
      <Faraglioni />
      <div className="chi prende-sole"><Anna /></div>
      {[0, 1, 2, 3].map((k) => (
        <span key={k} className={"bolla b" + k} aria-hidden="true">O₂</span>
      ))}
      <span className="carica" aria-hidden="true">
        <b>{tr({ it: "Energia", en: "Energy", de: "Energie" }, l)}</b>
        <i><u /></i>
      </span>
    </>
  ),
}
```

**`src/sezioni/chi-siamo/scene/sole.css`**

```css
/* Fotosintesi: braccia aperte, viso al sole, i raggi le arrivano addosso, l'energia sale e lei restituisce ossigeno. */
.cs .prende-sole { left: 32%; }
.cs .prende-sole .pg-br.pg-sx { animation: cs-apre-sx 2.800s ease-in-out infinite alternate; }
@keyframes cs-apre-sx { from { transform: rotate(46deg); } to { transform: rotate(108deg); } }
.cs .prende-sole .pg-br.pg-dx { animation: cs-apre-dx 2.800s ease-in-out infinite alternate; }
@keyframes cs-apre-dx { from { transform: rotate(-46deg); } to { transform: rotate(-108deg); } }
.cs .prende-sole .pg-testa { transform-origin: 35px 42px; transform: rotate(10deg) translateY(-1px); }
.cs .alone { opacity: .4; transform-origin: 248px 56px; animation: cs-pulsa 2.800s ease-in-out infinite alternate; }
@keyframes cs-pulsa { to { transform: scale(1.350); opacity: .15; } }
.cs .raggi { transform-origin: 248px 56px; animation: cs-gira 16s linear infinite; }
@keyframes cs-gira { to { transform: rotate(360deg); } }
.cs .raggio-lungo { stroke-dasharray: 14 16; opacity: .85; animation: cs-scende 1.200s linear infinite; }
@keyframes cs-scende { to { stroke-dashoffset: -30; } }
.cs .onde { animation: cs-onde 3s ease-in-out infinite alternate; }
@keyframes cs-onde { to { transform: translateX(8px); } }
.cs .bolla { position: absolute; bottom: 36%; width: 30px; height: 30px; display: grid; place-items: center; border-radius: 50%; background: #e8fbffcc; border: 1.500px solid #fff; color: #2c6e7a; font: 700 11px var(--sans); opacity: 0; animation: cs-ossigeno 4s ease-out infinite; }
@keyframes cs-ossigeno { 12% { opacity: 1; } 75% { opacity: 1; } 100% { opacity: 0; transform: translate(-6px, -90px) scale(1.150); } }
.cs .bolla.b0 { left: 22%; }
.cs .bolla.b1 { left: 62%; animation-delay: 1s; }
.cs .bolla.b2 { left: 14%; animation-delay: 2s; }
.cs .bolla.b3 { left: 70%; animation-delay: 3s; }
.cs .carica { position: absolute; left: 5%; top: 7%; width: 34%; padding: 8px 12px 10px; border-radius: var(--r-s); background: #fff; color: var(--ink); box-shadow: 0 8px 20px -10px #2a152099; }
.cs .carica b { display: block; margin-bottom: 4px; font: 650 14px var(--serif); }
.cs .carica i { display: block; height: 10px; border-radius: 99px; background: #e8ddd0; overflow: hidden; }
.cs .carica u { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, var(--oro), #8fc24a); transform-origin: 0 50%; animation: cs-riempie 5.600s ease-in-out infinite; }
@keyframes cs-riempie { 0% { transform: scaleX(.08); } 80%, 100% { transform: scaleX(1); } }
.cs .barca { animation: cs-barca 3s ease-in-out infinite alternate; transform-origin: 284px 200px; }
@keyframes cs-barca { from { transform: rotate(-2.5deg); } to { transform: translateY(2px) rotate(2.5deg); } }
```

**`src/sezioni/chi-siamo/scene/Fiori.tsx`**

```tsx
// Anna agronomo, con la lente tra i fiori spontanei. Solo piante originarie della Sicilia.
import type { ReactNode } from "react"
import { Anna } from "@/personaggi/Figure"
import { tr, type T } from "@/servizi/lingua"
import { Fermo, Fumo, Mosso } from "../Fondo"
import type { Scena } from "../scena"
import prato from "../sfondi/prato.svg"
import "./fiori.css"

const Farfalla = ({ x, y, c, k }: { x: number; y: number; c: string; k: number }) => (
  <g className="farfalla" style={{ animationDelay: `${-k * 1.3}s` }}>
    <g transform={`translate(${x} ${y}) rotate(-14)`}><g className="ali"><path d="M0 0Q-9-11-10-2Q-10 5 0 1Q10 5 10-2Q9-11 0 0z" fill={c} /></g><path d="M0-3v7" stroke="#2a1520" strokeWidth="1.600" strokeLinecap="round" /></g>
  </g>
)

/** Un prato di primavera sotto l'Etna, tra roverelle, pini larici e biancospino. children = i fiori in primo piano. */
const Prato = ({ children }: { children: ReactNode }) => (
  <>
    <Fermo src={prato} />
    <Mosso>
      <Fumo />
      {[212, 252, 286].map((x, k) => <ellipse key={x} className="foglia" cx={x} cy="50" rx="3" ry="2" fill="#fff" style={{ animationDelay: `${-k * 2.1}s` }} />)}
      {children}
      <Farfalla x={206} y={96} c="#f7922e" k={0} /><Farfalla x={92} y={150} c="#fff" k={1} />
    </Mosso>
  </>
)

const Stelo = ({ x, y, k, children }: { x: number; y: number; k: number; children: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="dondola" style={{ animationDelay: `${-k * 0.45}s` }}>{children}</g>
  </g>
)
const gambo = (d: string, w = 2) => <path d={d} fill="none" stroke="#4f6a30" strokeWidth={w} strokeLinecap="round" />
const giro = (n: number) => Array.from({ length: n }, (_, k) => (k * 360) / n)

/** Borragine: stelle blu che pendono, gambo peloso e foglie larghe. */
const Borragine = () => (
  <>
    {gambo("M0 30Q-2 12 0 2M-1 16q8-6 12-2", 2.400)}
    <path d="M0 26q-14-2-16-12q12-2 16 12zM0 24q12-2 15-11q-12-1-15 11z" fill="#6c8a45" />
    {[[0, 0], [12, 14]].map(([x, y]) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        {giro(5).map((r) => <path key={r} d="M0-9L3.200-2 0 0-3.200-2z" fill="#4f6fe0" transform={`rotate(${r})`} />)}
        <path d="M-1.500 0L0 6l1.500-6z" fill="#2a1520" />
      </g>
    ))}
  </>
)
/** Finocchietto: ombrelle gialle su steli sottili, foglie a fili. */
const Finocchietto = () => (
  <>
    {gambo("M0 30Q3 6 0-8")}
    {gambo("M0-8l-11-9M0-8l-4-13M0-8l4-13M0-8l11-9", 1)}
    {gambo("M1 10q-8-2-12 3M1 14q8-2 11 2M1 18q-7 0-10 5", .8)}
    {[[-11, -17], [-4, -21], [4, -21], [11, -17]].map(([x, y]) => (
      <g key={x} fill="#f0cf2e">
        <circle cx={x} cy={y} r="2.400" /><circle cx={x - 3} cy={y + 1} r="1.600" /><circle cx={x + 3} cy={y + 1} r="1.600" /><circle cx={x} cy={y - 3} r="1.600" />
      </g>
    ))}
  </>
)
/** Ginestra dell'Etna: rami sottili che ricadono, pieni di fiorellini gialli. */
const Ginestra = () => (
  <>
    {gambo("M0 30Q-4 0-26-4M0 30Q-2-6-12-22M0 30Q4-8 8-24M0 30Q6 2 26-2", 1.600)}
    {[[-26, -4], [-19, -5], [-12, -2], [-12, -22], [-9, -15], [-6, -8], [8, -24], [7, -16], [6, -8], [26, -2], [19, -3], [13, 1]].map(([x, y]) => (
      <ellipse key={x + "," + y} cx={x} cy={y} rx="2.600" ry="3.400" fill="#ffd21f" />
    ))}
  </>
)
/** Papavero: quattro grandi petali rossi e il centro nero. */
const Papavero = () => (
  <>
    {gambo("M0 30Q-5 16 0 0", 1.600)}
    {giro(4).map((r) => <path key={r} d="M0 0C-10-4-9-14 0-12C9-14 10-4 0 0z" fill={r % 180 ? "#d63a2a" : "#e8503a"} transform={`rotate(${r + 20})`} />)}
    <circle r="3.400" fill="#2a1520" />
  </>
)
/** Asfodelo: una spiga alta di stelle bianche, foglie lunghe alla base. */
const Asfodelo = () => (
  <>
    {gambo("M0 34V-20", 2.200)}
    <path d="M0 34q-4-18-16-24q4 16 16 24zM0 34q4-16 14-22q-3 16-14 22z" fill="#7a9a52" />
    {[[0, -23], [-6, -15], [6, -12], [-5, -5], [5, -1]].map(([x, y]) => (
      <g key={y} transform={`translate(${x} ${y})`}>
        {giro(6).map((r) => <ellipse key={r} cy="-3.200" rx="1.500" ry="3.200" fill="#fbf7f0" transform={`rotate(${r})`} />)}
        <circle r="1.300" fill="#d98a4a" />
      </g>
    ))}
  </>
)
/** Ciclamino: petali rosa piegati all'insù sopra foglie a cuore. */
const Ciclamino = () => (
  <>
    <path d="M0 22c-14 4-18-10-8-10q6 0 8 6q2-6 8-6c10 0 6 14-8 10z" fill="#5f7a3c" />
    {gambo("M0 20Q-1 4 4 0q4-1 5 3", 1.400)}
    <path d="M9 4q-8-6-7-18q6 6 8 14q1-10 9-13q0 11-6 17z" fill="#e0569a" />
    <circle cx="10" cy="5" r="2.600" fill="#a62f6c" />
  </>
)

/** Dove sta ogni pianta. */
const PIANTE: [number, number, () => ReactNode][] = [[28, 186, Asfodelo], [66, 196, Finocchietto], [108, 204, Borragine], [40, 214, Ciclamino], [246, 204, Papavero], [288, 200, Ginestra]]

/** Nome e curiosità di ogni fiore, nell'ordine in cui compaiono. */
const FIORI: [T, T][] = [
  [{ it: "Borragine", en: "Borage", de: "Borretsch" }, { it: "buona nelle minestre", en: "good in soups", de: "gut in Suppen" }],
  [{ it: "Finocchietto", en: "Wild fennel", de: "Wilder Fenchel" }, { it: "profuma la pasta con le sarde", en: "the scent of pasta with sardines", de: "würzt Pasta mit Sardinen" }],
  [{ it: "Ginestra dell'Etna", en: "Etna broom", de: "Ätna-Ginster" }, { it: "cresce anche sulla lava", en: "grows even on lava", de: "wächst sogar auf Lava" }],
  [{ it: "Asfodelo", en: "Asphodel", de: "Affodill" }, { it: "per i Greci fioriva nell'aldilà", en: "for the Greeks it bloomed in the afterlife", de: "blühte für die Griechen im Jenseits" }],
  [{ it: "Ciclamino", en: "Cyclamen", de: "Alpenveilchen" }, { it: "bello, ma il tubero è velenoso", en: "pretty, but the tuber is poisonous", de: "schön, aber die Knolle ist giftig" }],
]

/** Il cartellino di un fiore: nome e uso, a turno. */
const Cartellino = ({ nome, uso, k }: { nome: string; uso: string; k: number }) => (
  <span className="cartellino" style={{ animationDelay: `${k * 2.5}s` }}>
    <b>{nome}</b>
    {uso}
  </span>
)

export const fiori: Scena = {
  id: "fiori",
  titolo: { it: "Agronomo dei fiori spontanei", en: "Agronomist of wild flowers", de: "Agronomin der Wildblumen" },
  dura: 12500,
  testo: { it: "Sono agronomo: di ogni fiore selvatico voglio sapere il nome, ogni curiosità e ogni utilizzo.", en: "I'm an agronomist: I want to know every wild flower's name, stories and uses.", de: "Ich bin Agronomin: Von jeder Wildblume will ich Namen, Geschichten und Nutzen kennen." },
  disegno: (l) => (
    <>
      <Prato>{PIANTE.map(([x, y, F], k) => <Stelo key={k} x={x} y={y} k={k}><F /></Stelo>)}</Prato>
      <div className="chi studia-fiori"><Anna cosa="lente" /></div>
      <span className="cartellini">
        {FIORI.map(([nome, uso], k) => (
          <Cartellino key={k} k={k} nome={tr(nome, l)} uso={tr(uso, l)} />
        ))}
      </span>
    </>
  ),
}
```

**`src/sezioni/chi-siamo/scene/fiori.css`**

```css
/* Fiori: in piedi sul prato, passa la lente da un fiore all'altro. */
.cs .studia-fiori { left: 40%; }
.cs .studia-fiori .pg-testa { transform-origin: 35px 42px; animation: cs-annuisce 3s ease-in-out infinite; }
@keyframes cs-annuisce { 0%, 100% { transform: rotate(-3deg); } 35%, 60% { transform: translate(-1px, 1.400px) rotate(-10deg); } }
.cs .studia-fiori .pg-br.pg-sx { animation: cs-scruta 3s ease-in-out infinite; }
@keyframes cs-scruta { 0%, 100% { transform: rotate(26deg); } 35%, 60% { transform: rotate(52deg); } }
.cs .studia-fiori .pg-br.pg-dx { transform: rotate(-20deg); }
.cs .studia-fiori .pg-volto { transform: translate(-3px, 3px); }
.cs .dondola { transform-origin: 0 30px; animation: cs-dondola 2.600s ease-in-out infinite alternate; }
@keyframes cs-dondola { from { transform: rotate(-4deg); } to { transform: rotate(5deg); } }
.cs .cartellino { position: absolute; left: 5%; top: 7%; max-width: 52%; padding: 8px 12px; border-radius: 14px 14px 14px 4px; background: #fff; color: var(--ink); font-size: 12px; line-height: 1.3; box-shadow: 0 8px 20px -10px rgb(var(--ombra-rgb) / 0.60); opacity: 0; animation: cs-turno 12.500s ease-in-out infinite backwards; }
@keyframes cs-turno { 0% { opacity: 0; transform: translateY(8px) scale(.9); } 3%, 18% { opacity: 1; transform: none; } 21%, 100% { opacity: 0; transform: translateY(-6px); } }
.cs .cartellino b { display: block; font: 650 14px var(--serif); color: var(--ulivo-2); }
.cs .farfalla { animation: cs-farfalla 7s ease-in-out infinite; }
@keyframes cs-farfalla { 0%, 100% { transform: none; } 25% { transform: translate(14px, -10px); } 50% { transform: translate(26px, 4px); } 75% { transform: translate(10px, 9px); } }
.cs .ali { animation: cs-ali .22s ease-in-out infinite alternate; }
@keyframes cs-ali { to { transform: scaleX(.35); } }
```


#### Vignette di Andre

La vignetta della programmazione è il modello di stile: non va cambiata.


**`src/sezioni/chi-siamo/scene/Sentiero.tsx`**

```tsx
// Andre cammina verso chi guarda, nel bosco d'autunno: quello che ha superato resta indietro e si allontana.
import { useRef, type ReactNode } from "react"
import { Andre } from "@/personaggi/Figure"
import { Fermo, Fumo, Mosso } from "../Fondo"
import { ORIZZONTE } from "../misure"
import type { Scena } from "../scena"
import { useFotogrammi } from "../useFotogrammi"
import sentiero from "../sfondi/sentiero.svg"
import "./sentiero.css"

/** Il sentiero tra i faggi, con l'Etna in luce. children = quello che si lascia alle spalle. */
const Bosco = ({ children }: { children: ReactNode }) => (
  <>
    <Fermo src={sentiero} />
    <Mosso>
      <Fumo su={24} />
      {/* due falchi che girano */}
      <g className="falchi" fill="none" stroke="#3b1e2e" strokeWidth="2" strokeLinecap="round"><path d="M212 74q6-6 10 0q4-6 10 0" /><path d="M238 90q4-4 7 0q3-4 7 0" strokeWidth="1.600" /></g>
      {children}
      {[20, 74, 118, 206, 254, 304].map((x, k) => <path key={x} className="foglia" d={`M${x} 40q5-6 10 0q-5 5-10 0z`} fill={["#f0b03f", "#e06a30", "#b5452f"][k % 3]} style={{ animationDelay: `${-k * 1.4}s` }} />)}
    </Mosso>
  </>
)

/** Quello che supera lungo il sentiero: da che parte sta, quanto è lontano dal centro, che cos'è. */
const PASSATI = [
  [-1, 128, "pino"], [1, 34, "sasso"], [1, 140, "faggio"], [-1, 22, "erba"], [-1, 96, "rosa canina"], [1, 84, "segnavia"],
  [1, 128, "rosa canina"], [-1, 44, "sasso"], [1, 26, "erba"], [-1, 150, "faggio"], [1, 122, "pino"], [-1, 64, "erba"],
] as const

/** Cammina verso chi guarda: le gambe si alzano a turno, il peso passa da una all'altra, il sentiero scorre via dietro di lui. */
function Camminata() {
  const box = useRef<HTMLDivElement>(null)
  useFotogrammi(box, (t, el) => {
    const uno = (q: string) => el.querySelector<SVGGElement>(q)!
    const giro = (t / 1100) % 1, onda = Math.sin(giro * 2 * Math.PI)
    ;([["sx", 1], ["dx", -1]] as const).forEach(([lato, v]) => {
      // La gamba che avanza si stacca da terra e il piede, più vicino, si vede più grande.
      const su = Math.max(0, v * onda)
      uno(".pg-gamba.pg-" + lato).style.transform = `translateY(${(-7 * su).toFixed(2)}px) rotate(${(v * 2 * su).toFixed(2)}deg)`
      uno(`.pg-gamba.pg-${lato} .pg-piede`).style.transform = `scale(${(1 + 0.14 * su).toFixed(3)})`
      // Il braccio va al contrario: avanti si vede un po' più lungo, indietro più corto.
      uno(".pg-br.pg-" + lato).style.transform = `rotate(${(v * (3 + 2 * Math.abs(onda))).toFixed(2)}deg) scaleY(${(1 - 0.09 * v * onda).toFixed(3)})`
    })
    const molla = Math.abs(Math.cos(giro * 2 * Math.PI))
    uno(".pg-su").style.transform = `translateY(${(1.8 * molla - 1.6).toFixed(2)}px) rotate(${(-2.2 * onda).toFixed(2)}deg)`
    uno(".pg-testa").style.transform = `rotate(${(1.6 * onda).toFixed(2)}deg)`

    // Il paesaggio: lo guardiamo in faccia, quindi ogni cosa entra grande dal bordo, accanto a noi, e a passo costante rimpicciolisce fino
    // all'orizzonte. Al contrario (dall'orizzonte verso di noi) sembrerebbe che cammini all'indietro.
    const cose = el.closest("figure")!.querySelectorAll<SVGGElement>(".passato")
    const messe: [number, SVGGElement][] = []
    cose.forEach((g) => {
      const k = Number(g.dataset.k)
      const [lato, lontano] = PASSATI[k]
      // q: 0 = all'orizzonte, 1 = fuori dal bordo, dalla nostra parte
      const q = 1 - ((t / 7000 + k / PASSATI.length) % 1)
      const vicino = 1 / (9 - 8.5 * q)
      g.setAttribute("transform", `translate(${(160 + lato * (26 + lontano) * vicino * 1.15).toFixed(1)} ${(ORIZZONTE + 62 * vicino).toFixed(1)}) scale(${(vicino * 1.3).toFixed(3)})`)
      g.style.opacity = String(Math.min(1, q * 8))
      messe.push([q, g])
    })
    // Chi è più vicino sta davanti: si riordina solo quando l'ordine cambia.
    messe.sort((x, y) => x[0] - y[0])
    if (messe.some(([, g], i) => cose[i] !== g)) messe.forEach(([, g]) => g.parentNode!.appendChild(g))
  })
  return (
    <div className="chi cammina-andre" ref={box}>
      <Andre />
    </div>
  )
}

const Cosetta = ({ tipo }: { tipo: (typeof PASSATI)[number][2] }) =>
  tipo === "pino" ? (
    <g transform="scale(3.4)">
      <path d="M-3 0l1-30h4l1 30z" fill="#7a4a38" />
      <path d="M-18-8L-7-26h-6L-3-42h-5L0-60 8-42H3l10 16H7L18-8Q0-3-18-8z" fill="#2b6650" /><path d="M0-60L8-42H3l10 16H7L18-8Q9-5 2-5 6-30 0-60z" fill="#1d4d40" />
    </g>
  ) : tipo === "faggio" ? (
    <g transform="scale(3.2)">
      <path d="M-3 0q2-18 0-34h6q-2 16 1 34z" fill="#8d8078" /><path d="M0-26l-11-10M1-29l10-9" stroke="#8d8078" strokeWidth="2.200" />
      <g fill="#b5452f"><circle cx="-14" cy="-38" r="11" /><circle cx="14" cy="-38" r="11" /><circle cy="-36" r="12" /></g>
      <g fill="#df6e2f"><circle cx="-8" cy="-48" r="11" /><circle cx="9" cy="-49" r="11" /></g>
      <g fill="#f3ae42"><circle cx="-8" cy="-54" r="6" /><circle cx="5" cy="-57" r="6" /><circle cx="-18" cy="-42" r="4" /><circle cx="17" cy="-44" r="3.500" /></g>
    </g>
  ) : tipo === "rosa canina" ? (
    // d'autunno ha le bacche rosse
    <g>
      <g fill="#4f6f35"><circle cx="-14" cy="-10" r="12" /><circle cx="14" cy="-9" r="11" /><circle cy="-17" r="15" /></g>
      <g fill="#6f9145"><circle cx="-7" cy="-22" r="7" /><circle cx="8" cy="-19" r="6" /></g>
      {[[-19, -12], [-10, -7], [-12, -20], [-2, -28], [1, -12], [6, -24], [12, -9], [19, -13]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="2.600" ry="3.400" fill="#e0342c" />)}
    </g>
  ) : tipo === "segnavia" ? (
    // il segnavia bianco e rosso dei sentieri
    <g>
      <path d="M-3 0v-58h6V0z" fill="#7a4a30" /><path d="M-26-56h44l9 8-9 8h-44z" fill="#e9c493" /><path d="M-26-40h44l3-3h-47z" fill="#b98a58" />
      <path d="M-20-53h22v5h-22z" fill="#fff" /><path d="M-20-48h22v5h-22z" fill="#d6322c" />
    </g>
  ) : tipo === "sasso" ? (
    <g><path d="M-13 0q-2-11 8-12q13-3 16 6q4 6-2 6z" fill="#6b5566" /><path d="M-9-7q3-4 9-3" fill="none" stroke="#a58fa0" strokeWidth="2" strokeLinecap="round" /></g>
  ) : (
    <path d="M-10 0l-4-13 6 7 1-14 5 12 4-17 3 16 6-10-1 11 6-5-4 13z" fill="#c3cf62" />
  )

export const fuori: Scena = {
  id: "outdoor",
  titolo: { it: "Sempre fuori", en: "Always outdoors", de: "Immer draußen" },
  testo: { it: "Se ho un'ora libera, la passo all'aperto.", en: "If I have a free hour, I spend it outside.", de: "Habe ich eine Stunde frei, bin ich draußen." },
  disegno: () => (
    <>
      <Bosco>
        {PASSATI.map(([, , tipo], k) => (
          <g key={k} data-k={k} className="passato"><Cosetta tipo={tipo} /></g>
        ))}
      </Bosco>
      <Camminata />
    </>
  ),
}
```

**`src/sezioni/chi-siamo/scene/sentiero.css`**

```css
/* Piccolo quanto basta perché gli alberi alla sua altezza lo sovrastino. */
.cs .chi.cammina-andre { left: 39.800%; bottom: 8%; height: 50%; }
.cs .cammina-andre :is(.pg-br, .pg-gamba, .pg-piede, .pg-su, .pg-testa) { transform-box: view-box; transition: none; }
.cs .falchi { animation: cs-falchi 9s ease-in-out infinite alternate; }
@keyframes cs-falchi { to { transform: translate(-46px, -14px); } }
```

**`src/sezioni/chi-siamo/scene/Snowboard.tsx`**

```tsx
// Andre scende con la tavola dal cratere dell'Etna innevata, sempre di fronte, e sparisce dietro ai pini.
import { useRef, type ReactNode } from "react"
import { Andre } from "@/personaggi/Figure"
import { Fermo, Mosso } from "../Fondo"
import type { Scena } from "../scena"
import { useFotogrammi } from "../useFotogrammi"
import cratere from "../sfondi/cratere.svg"
import cratereDavanti from "../sfondi/cratere-davanti.svg"
import "./snowboard.css"

/** La pista: dal cratere giù per il fianco destro, sullo sfondo, fin dietro ai pini. */
const PISTA = "M205 66C204 78 218 84 230 90S226 106 238 116S268 122 268 134S246 150 256 162S288 176 286 218"

/** L'Etna d'inverno riempie la scena; davanti ai pini c'è un secondo sfondo, che copre Andre a fine discesa. */
const Cratere = ({ children }: { children: ReactNode }) => (
  <>
    <Fermo src={cratere} />
    <Mosso>
      <g className="fumo" fill="#fff" opacity=".75"><circle cx="197" cy="38" r="6" /><circle cx="207" cy="28" r="9" /><circle cx="223" cy="19" r="13" /><circle cx="243" cy="15" r="11" /></g>
      <path className="pista-neve" d={PISTA} fill="none" stroke="none" />
      <path className="scia" d={PISTA} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <defs>
        <linearGradient id="tavola" x1="0" x2="1"><stop offset="0" stopColor="#f2673a" /><stop offset="1" stopColor="#8a3fd1" /></linearGradient>
      </defs>
      {children}
    </Mosso>
    <Fermo src={cratereDavanti} />
    <Mosso>
      {Array.from({ length: 18 }, (_, k) => <circle key={k} className="fiocco" cx={14 + ((k * 67) % 300)} cy={10 + ((k * 41) % 190)} r={k % 3 ? 1.6 : 2.6} fill="#fff" style={{ animationDelay: `${-k * 0.4}s` }} />)}
    </Mosso>
  </>
)

/** Misure delle gambe della figura di fronte e apertura delle gambe sulla tavola (gradi). */
const RAD = Math.PI / 180, STANZA = 16

function Discesa() {
  const box = useRef<SVGGElement>(null)
  useFotogrammi(box, (t, el) => {
    const svg = el.closest("svg")!, pista = svg.querySelector<SVGPathElement>(".pista-neve")!
    const lunga = pista.getTotalLength()
    // Parte dal cratere, prende velocità e sparisce dietro ai pini.
    const q = (t % 6000) / 6000, strada = lunga * (0.75 * q + 0.25 * q * q)
    const p = pista.getPointAtLength(strada), a = pista.getPointAtLength(Math.max(0, strada - 10)), b = pista.getPointAtLength(Math.min(lunga, strada + 10))
    // Sempre di fronte: la tavola si inclina dalla parte dove va e si raddrizza a ogni curva. Più scende, più è vicino.
    const verso = (b.x - a.x) / Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)), ang = 24 * verso
    const vicino = 0.2 + 0.14 * Math.max(0, Math.min(1, (p.y - 66) / 100))
    el.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${vicino.toFixed(3)}) rotate(${ang.toFixed(1)})`)

    const uno = (s: string) => el.querySelector<SVGGElement>(s)!
    const onda = Math.sin(t / 420), piega = 0.4 + 0.25 * Math.sin(t / 420 + 1.2)
    const coscia = STANZA + 34 * piega
    const stinco = Math.asin(Math.max(-1, (37 * Math.sin(STANZA * RAD) - 19 * Math.sin(coscia * RAD)) / 18)) / RAD
    const giu = 37 * Math.cos(STANZA * RAD) - 19 * Math.cos(coscia * RAD) - 18 * Math.cos(stinco * RAD)
    ;([["sx", 1], ["dx", -1]] as const).forEach(([lato, v]) => {
      const gamba = uno(".pg-gamba.pg-" + lato)
      gamba.style.transform = `translateY(${giu.toFixed(2)}px) rotate(${(v * coscia).toFixed(1)}deg)`
      gamba.querySelector<SVGGElement>(".pg-stinco")!.style.transform = `rotate(${(v * (stinco - coscia)).toFixed(1)}deg)`
      gamba.querySelector<SVGGElement>(".pg-piede")!.style.transform = `rotate(${(-v * stinco).toFixed(1)}deg)`
    })
    // Il busto resta quasi dritto mentre la tavola segue il pendio; le braccia tengono l'equilibrio.
    uno(".pg-su").style.transform = `translateY(${giu.toFixed(2)}px) rotate(${(-ang * 0.45 + 6 * onda).toFixed(1)}deg)`
    uno(".pg-br.pg-sx").style.transform = `rotate(${(74 + 20 * onda).toFixed(1)}deg)`
    uno(".pg-br.pg-dx").style.transform = `rotate(${(-86 + 20 * onda).toFixed(1)}deg)`
    uno(".pg-testa").style.transform = `rotate(${(4 - 5 * onda).toFixed(1)}deg)`
    uno(".pg-volto").style.transform = `translate(${(2.5 * verso).toFixed(1)}px, 0)`
    svg.querySelector<SVGPathElement>(".scia")!.style.strokeDasharray = `${strada} ${lunga}`
  })
  return (
    <g ref={box}>
      {/* il riquadro dà la misura alla figura, che altrimenti si allargherebbe a tutta la scena */}
      <g className="surfista" transform="translate(-35 -126)">
        <svg width="70" height="128" viewBox="0 0 70 128" overflow="visible">
          <Andre />
        </svg>
      </g>
      {/* la neve che si alza dietro la tavola */}
      <g className="spruzzo" fill="#dbe8fb"><circle cx="-34" cy="-2" r="7" /><circle cx="-44" cy="-9" r="5" /><circle cx="34" cy="-2" r="7" /><circle cx="44" cy="-9" r="5" /></g>
      <path transform="scale(1.25)" d="M-33-6q3 3 8 3h50q5 0 8-3 2 5-5 8h-56q-7-3-5-8z" fill="url(#tavola)" />
    </g>
  )
}

export const snowboard: Scena = {
  id: "snowboard",
  titolo: { it: "Snowboard", en: "Snowboard", de: "Snowboard" },
  testo: { it: "D'inverno mi trovate sulla neve, con la tavola.", en: "In winter you will find me on the snow, on my board.", de: "Im Winter findet ihr mich im Schnee, auf dem Board." },
  dura: 6000,
  disegno: () => <Cratere><Discesa /></Cratere>,
}
```

**`src/sezioni/chi-siamo/scene/snowboard.css`**

```css
.cs .surfista .pg { width: 100%; height: 100%; margin: 0; filter: none; overflow: visible; }
.cs .surfista :is(.pg-br, .pg-gamba, .pg-stinco, .pg-piede, .pg-su, .pg-testa, .pg-volto) { transform-box: view-box; transition: none; }
.cs .fiocco { animation: cs-neve 5s linear infinite; }
@keyframes cs-neve { from { transform: translate(8px, -30px); } to { transform: translate(-14px, 90px); } }
.cs .spruzzo { animation: cs-spruzzo .32s ease-out infinite; transform-origin: 0 0; }
@keyframes cs-spruzzo { from { transform: scale(.7); opacity: .95; } to { transform: scale(1.25, 1.5); opacity: .3; } }
```

**`src/sezioni/chi-siamo/scene/Codice.tsx`**

```tsx
// Andre programma mentre fuori piove: il codice si scrive accanto, un foglio alla volta.
import { useRef } from "react"
import { Andre } from "@/personaggi/Figure"
import type { Lang } from "@/servizi/lingua"
import { Fermo, Mosso } from "../Fondo"
import type { Scena } from "../scena"
import { useFotogrammi } from "../useFotogrammi"
import stanza from "../sfondi/stanza.svg"
import "./codice.css"

/** La stanza, con la pioggia fuori dalla finestra. */
const Stanza = () => (
  <>
    <Fermo src={stanza} />
    <Mosso>
      {Array.from({ length: 12 }, (_, k) => <path key={k} className="pioggia" d={`M${32 + ((k * 23) % 66)} ${28 + ((k * 31) % 46)}l-3 9`} stroke="#9fc4ee" strokeWidth="1.600" style={{ animationDelay: `${-k * 0.13}s` }} />)}
    </Mosso>
  </>
)

/** Quello che scrive: un foglio alla volta, lettera per lettera. */
const FOGLI: Record<Lang, string[][]> = {
  it: [
    ["<ChiSiamo>", "  <Anna sole />", "  <Andre neve />", "</ChiSiamo>"],
    ["if (nevica) {", "  return tavola", "}", "// scusa, Anna"],
    ["const zaino = [", "  \"acqua\",", "  \"cannoli\",", "] // essenziali"],
    ["// bug aperto:", "// una volpe ha", "// preso la merenda"],
    ["while (anna.fiori)", "  andre.aspetta()", "// da 3 ore"],
    ["git commit -m", "  \"più Sicilia\"", "git push  // Etna"],
  ],
  en: [
    ["<AboutUs>", "  <Anna sun />", "  <Andre snow />", "</AboutUs>"],
    ["if (snowing) {", "  return board", "}", "// sorry, Anna"],
    ["const backpack = [", "  \"water\",", "  \"cannoli\",", "] // essentials"],
    ["// open bug:", "// a fox stole", "// our snack"],
    ["while (anna.flowers)", "  andre.wait()", "// 3 hours now"],
    ["git commit -m", "  \"more Sicily\"", "git push  // Etna"],
  ],
  de: [
    ["<UeberUns>", "  <Anna sonne />", "  <Andre schnee />", "</UeberUns>"],
    ["if (schnee) {", "  return board", "}", "// sorry, Anna"],
    ["const rucksack = [", "  \"wasser\",", "  \"cannoli\",", "] // das Nötigste"],
    ["// offener Bug:", "// Fuchs hat den", "// Snack geklaut"],
    ["while (anna.blumen)", "  andre.warte()", "// seit 3 Stunden"],
    ["git commit -m", "  \"mehr Sizilien\"", "git push  // Etna"],
  ],
}
const COLORI = ["#e9c46a", "#8ecbff", "#ffb48f", "#cdf06a"]

function Editor({ lang }: { lang: Lang }) {
  const box = useRef<HTMLSpanElement>(null)
  useFotogrammi(box, (t, el) => {
    const fogli = FOGLI[lang]
    const foglio = fogli[Math.floor(t / 3200) % fogli.length]
    let lettere = Math.floor((t % 3200) / 38)
    ;[...el.children].forEach((riga, k) => {
      const testo = foglio[k] ?? ""
      const visto = testo.slice(0, Math.max(0, lettere))
      if (riga.textContent !== visto) riga.textContent = visto
      riga.toggleAttribute("data-penna", lettere >= 0 && lettere <= testo.length && testo !== "")
      lettere -= testo.length + 1
    })
  })
  return (
    <span className="editor" ref={box} aria-hidden="true">
      {COLORI.map((c) => <i key={c} style={{ color: c }} />)}
    </span>
  )
}

export const codice: Scena = {
  id: "codice",
  titolo: { it: "Programmatore", en: "Programmer", de: "Programmierer" },
  testo: { it: "E quando piove programmo: questo sito l'ho fatto io.", en: "And when it rains I code: I built this website.", de: "Und wenn es regnet, programmiere ich: Diese Website ist von mir." },
  dura: 13000,
  disegno: (l) => (
    <>
      <Stanza />
      <span className="sedia" aria-hidden="true" />
      <div className="chi scrive"><Andre /></div>
      <span className="scrivania" aria-hidden="true" />
      <span className="portatile" aria-hidden="true"><b>{"</>"}</b></span>
      <span className="tazza" aria-hidden="true"><i /><i /><i /></span>
      <Editor key={l} lang={l} />
    </>
  ),
}
```

**`src/sezioni/chi-siamo/scene/codice.css`**

```css
/* Programmatore: seduto al portatile, le braccia battono sui tasti e il codice si scrive accanto. */
.cs .scrive { left: 8%; bottom: 13%; height: 68%; }
.cs .scrive .pg-br.pg-sx { animation: cs-batte-sx .2s ease-in-out infinite alternate; }
@keyframes cs-batte-sx { from { transform: rotate(-14deg); } to { transform: rotate(-28deg); } }
.cs .scrive .pg-br.pg-dx { animation: cs-batte-dx .2s ease-in-out -.2s infinite alternate; }
@keyframes cs-batte-dx { from { transform: rotate(14deg); } to { transform: rotate(28deg); } }
.cs .scrive .pg-testa { transform-origin: 35px 42px; animation: cs-controlla 5s ease-in-out infinite; }
@keyframes cs-controlla { 0%, 55%, 100% { transform: translateY(1px); } 65%, 88% { transform: translate(1px, 0) rotate(7deg); } }
.cs .scrive .pg-volto { animation: cs-occhiata 5s ease-in-out infinite; }
@keyframes cs-occhiata { 0%, 55%, 100% { transform: translate(0, 2px); } 65%, 88% { transform: translate(4px, 0); } }
.cs .sedia { position: absolute; left: 8%; bottom: 12%; width: 30%; height: 50%; border-radius: 26px 26px 6px 6px; background: #1d0f18; border: 3px solid #6b4256; }
.cs .scrivania { position: absolute; left: 4%; right: 4%; bottom: 0; height: 27%; background: #8a5a34; border-top: 7px solid #b27a47; border-radius: 8px 8px 0 0; }
.cs .portatile { position: absolute; left: 12%; bottom: 27%; width: 22%; aspect-ratio: 3 / 2; display: grid; place-items: center; border-radius: 8px 8px 2px 2px; background: #cfd4da; color: var(--vino); box-shadow: 0 0 26px #8ecbff66; }
.cs .portatile b { font: 700 16px ui-monospace, monospace; }
.cs .tazza { position: absolute; left: 39%; bottom: 27%; width: 7%; height: 9%; border-radius: 3px 3px 9px 9px; background: var(--lava); }
.cs .tazza i { position: absolute; left: 20%; bottom: 100%; width: 4px; height: 14px; border-radius: 4px; background: #ffffff66; opacity: 0; animation: cs-fumo 2.400s ease-out infinite; }
@keyframes cs-fumo { 30% { opacity: 1; } 100% { opacity: 0; translate: 4px -20px; } }
.cs .tazza i:nth-child(2) { left: 45%; animation-delay: .8s; }
.cs .tazza i:nth-child(3) { left: 68%; animation-delay: 1.600s; }
.cs .editor { position: absolute; right: 3%; top: 8%; width: 56%; min-height: 34%; padding: 24px 10px 10px; border-radius: 12px; background: #16202e; border: 1px solid #ffffff22; font: 600 11.500px/1.7 ui-monospace, monospace; }
.cs .editor::before { content: ""; position: absolute; left: 10px; top: 8px; width: 7px; height: 7px; border-radius: 50%; background: var(--lava); box-shadow: 12px 0 var(--oro), 24px 0 #8fc24a; }
.cs .editor i { display: block; min-height: 1.7em; white-space: pre; overflow: hidden; font-style: normal; }
.cs .editor i[data-penna]::after { content: ""; display: inline-block; width: 2px; height: 1em; margin-left: 1px; vertical-align: -2px; background: #fff; }
.cs .pioggia { animation: cs-piove .5s linear infinite; }
@keyframes cs-piove { from { transform: translate(2px, -5px); } to { transform: translate(-2px, 8px); } }
```


#### Sfondi fermi

Generati da `scripts/vignette/Fermi.tsx`: non si modificano a mano.

- `src/sezioni/chi-siamo/sfondi/cratere-davanti.svg` (2 KB)
- `src/sezioni/chi-siamo/sfondi/cratere.svg` (2 KB)
- `src/sezioni/chi-siamo/sfondi/faraglioni.svg` (12 KB)
- `src/sezioni/chi-siamo/sfondi/prato.svg` (14 KB)
- `src/sezioni/chi-siamo/sfondi/sentiero.svg` (5 KB)
- `src/sezioni/chi-siamo/sfondi/stanza.svg` (563 B)
- `src/sezioni/chi-siamo/sfondi/tenda.svg` (4 KB)


### Tour privati

**Compito:** `Privati.tsx` tiene insieme mappa, giornata sull'Etna e scene dei luoghi, e sa dove ci si trova. La mappa è sempre aperta. Un pallino porta dentro la scena del posto; chi non ce l'ha (Plemmirio, "Su misura") apre subito la scheda. I pezzi parlano solo con lui, non tra loro.


**`src/sezioni/privati/Privati.tsx`**

```tsx
// Tour privati: la mappa della Sicilia, sempre aperta (andrea, 29/12). Un pallino porta dentro la scena del posto: la giornata sull'Etna
// (Giorno.tsx) o quella di un luogo (Luogo.tsx). Chi non ha una scena (Plemmirio, "Su misura") apre subito la scheda. I pezzi parlano solo con questo file.
import { useEffect, useRef, useState } from "react"
import { gi, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import { schedaDi } from "@/dati/luoghi"
import { DEBOLE, RISPARMIO } from "@/servizi/leggero"
import { Giorno } from "./giorno/Giorno"
import { conScena, Luogo, scaricaScene, type ConScena } from "./luoghi/Luogo"
import { Mappa } from "./mappa/Mappa"
import "./privati.css"

type Props = {
  lang: Lang
  reduced: boolean
  paused: boolean
  onOpen: (id: string, el: HTMLElement) => void
  onBook: (id: string) => void
}

export function Privati({ lang: l, reduced, paused, onOpen, onBook }: Props) {
  const riquadro = useRef<HTMLDivElement>(null)
  /** La scena in cui si è entrati; null = si guarda tutta la Sicilia. */
  const [dentro, setDentro] = useState<ConScena | "etna" | null>(null)
  const [scelto, setScelto] = useState<string | null>("etna")
  const [mappaPronta, setMappaPronta] = useState(false)
  /** La mappa si prepara appena la pagina è caricata. Prima si vede la sua figura ferma. */
  const [montata, setMontata] = useState(false)
  useEffect(() => {
    let attesa = 0
    const monta = () => setMontata(true)
    // Prima l'apertura del sito, poi la mappa nel primo momento libero.
    const via = () => (attesa = "requestIdleCallback" in window ? requestIdleCallback(monta, { timeout: 1500 }) : setTimeout(monta, 400) as unknown as number)
    if (document.readyState === "complete") via()
    else window.addEventListener("load", via, { once: true })
    return () => {
      window.removeEventListener("load", via)
      if ("cancelIdleCallback" in window) cancelIdleCallback(attesa)
      else clearTimeout(attesa)
    }
  }, [])
  /** Il luogo esiste solo mentre ci si è dentro (e finché non è sfumato): al telefono pesano meno scene 3D in memoria. */
  const [luogo, setLuogo] = useState<ConScena | null>(null)
  useEffect(() => {
    if (dentro && dentro !== "etna") return setLuogo(dentro)
    const fine = setTimeout(() => setLuogo(null), 1000)
    return () => clearTimeout(fine)
  }, [dentro])
  useEffect(() => void (mappaPronta && !RISPARMIO && scaricaScene()), [mappaPronta])

  const allinea = () => {
    const nav = document.querySelector(".nv")?.getBoundingClientRect().bottom ?? 0
    window.scrollTo({ top: riquadro.current!.getBoundingClientRect().top + scrollY - nav - (innerWidth < 980 ? 0 : 8), behavior: reduced ? "instant" : "smooth" })
  }
  const scegli = (punto: string, el?: HTMLElement) => {
    setScelto(punto)
    if (punto !== "etna" && !conScena(punto)) {
      if (el) onOpen(punto === "misura" ? "tailor-made" : schedaDi(punto), el)
      return
    }
    setDentro(punto)
    allinea()
  }
  const esci = () => {
    setDentro(null)
    setScelto("etna")
    allinea()
  }
  return (
    <section className="pv" id="privati" aria-labelledby="pv-title">
      <div className="wrap pv-testa" data-rv="">
        <p className="pv-sopra">{tr(gi.title, l)}</p>
        <h2 id="pv-title">{tr(ui.heroCta, l)}</h2>
        <p>{tr(gi.text, l)}</p>
      </div>
      <div className="pv-riquadro" ref={riquadro} data-vista={dentro === "etna" ? "etna" : dentro ? "luogo" : "sicilia"}>
        <div className="pv-strato" data-di="sicilia" ref={(el) => el?.toggleAttribute("inert", !!dentro)}>
          {montata && <Mappa lang={l} reduced={reduced} paused={paused} scelto={scelto} dentro={dentro} onScegli={scegli} onPronta={() => setMappaPronta(true)} />}
        </div>
        <div className="pv-strato" data-di="etna" ref={(el) => el?.toggleAttribute("inert", dentro !== "etna")}>
          {montata && (
            <Giorno
              lang={l}
              reduced={reduced}
              paused={paused}
              attiva={dentro === "etna"}
              carica={dentro === "etna" || (mappaPronta && !DEBOLE)}
              onIndietro={esci}
              onOpen={onOpen}
              onBook={onBook}
            />
          )}
        </div>
        <div className="pv-strato" data-di="luogo" ref={(el) => el?.toggleAttribute("inert", !dentro || dentro === "etna")}>
          {luogo && <Luogo key={luogo} id={luogo} lang={l} reduced={reduced} paused={paused} attiva={dentro === luogo} onIndietro={esci} onOpen={onOpen} onBook={onBook} />}
        </div>
      </div>
    </section>
  )
}
```

**`src/sezioni/privati/privati.css`**

```css
/* Tour privati: la mappa della Sicilia, la giornata sull'Etna e le scene dei luoghi nello stesso riquadro */
.pv { --mappa: 42svh; --giorno: calc(100svh - 96px); background: var(--mare); color: var(--panna); overflow-x: clip; padding-bottom: 28px; }
.pv-testa { display: grid; gap: 8px; padding-block: clamp(28px, 7vw, 88px) clamp(12px, 2vw, 24px); }
.pv-testa p { font-size: 18px; line-height: 1.5; color: var(--panna); max-width: 46ch; }
.pv-riquadro { position: relative; height: max(var(--mappa), 290px); overflow: clip; transition: height .9s cubic-bezier(.6, 0, .2, 1); }
.pv-riquadro:not([data-vista="sicilia"]) { height: max(var(--giorno), 500px); }
.pv-strato { position: absolute; inset: 0 0 auto; transition: opacity .7s; }

/* Si vola sopra il posto scelto, poi le due scene si danno il cambio. */
.pv-riquadro:not([data-vista="sicilia"]) [data-di="sicilia"] { opacity: 0; pointer-events: none; transition-delay: .8s; }
.pv-riquadro:not([data-vista="etna"]) [data-di="etna"], .pv-riquadro:not([data-vista="luogo"]) [data-di="luogo"] { opacity: 0; pointer-events: none; }
[data-vista="etna"] [data-di="etna"], [data-vista="luogo"] [data-di="luogo"] { transition-delay: .7s; }
.pv-sfondo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
@media (min-width: 900px) {
  .pv { --mappa: min(76svh, 720px); padding-bottom: 56px; }
}

/* Telefono e tavoletta: la barra è attaccata in alto (80 px), la giornata riempie quello che resta. */
@media (max-width: 979px) {
  .pv { --giorno: calc(100svh - 80px); }
}
@media (prefers-reduced-motion: reduce) {
  .pv-riquadro, .pv-strato { transition-duration: 1ms; transition-delay: 0s; }
}
```


#### Mappa della Sicilia

**Compito:** `Mappa.tsx` gestisce nomi, tocchi e volo verso l'Etna; `isola.ts` disegna.

**Attenzione:** l'inquadratura di partenza è quella approvata, per ora non va cambiata.


**`src/sezioni/privati/mappa/Mappa.tsx`**

```tsx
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
```

**`src/sezioni/privati/mappa/isola.ts`**

```ts
// La Sicilia illustrata, nello stesso stile di etna.ts: altezze vere (Terrain Tiles, dati SRTM/GMTED2010/ETOPO1), esagerate in verticale.
// sicilia.webp: rosso = radice dell'altezza (0..3400 m), verde = distanza dalla riva (0.5 = riva, sopra = mare).
// Usata da Mappa.tsx, che la scarica solo quando la sezione sta per comparire.
import * as THREE from "three"
import mappa from "./sicilia.webp?inline"
import { DEBOLE } from "@/servizi/leggero"
import { caso, FINE, gabbiano, LUCE, passo, rumore, RUMORE } from "@/sezioni/privati/scena3d/stile"

const LON = [12.2, 15.8]
const LAT = [36.5, 38.5]
const LARGO = 10
const PROFONDO = (LARGO * (LAT[1] - LAT[0])) / ((LON[1] - LON[0]) * Math.cos((37.5 * Math.PI) / 180))
/** Altezza di 3400 metri nella scena, in unità. */
const ALTO = 0.62
/** L'Etna, a coordinate della scena. È alzata oltre il vero, perché si veda da lontano e venga voglia di toccarla. */
const ETNA = { x: ((14.995 - LON[0]) / (LON[1] - LON[0]) - 0.5) * LARGO, z: ((LAT[1] - 37.751) / (LAT[1] - LAT[0]) - 0.5) * PROFONDO }
/** Il cono in più, solo sulla terra (riva = distanza dalla riva, 0.5 sul mare), con la cima tronca e la bocca. Uguale a "alto" in TERRENO. */
const cono = (x: number, z: number, riva: number) => {
  const d = Math.hypot(x - ETNA.x, z - ETNA.z)
  return (1.28 * Math.pow(Math.max(0, 1 - Math.max(d, 0.085) / 1.05), 1.45) - 0.1 * Math.exp(-((d / 0.05) ** 2))) * passo(0.5, 0.4, riva)
}

/** Le nuvole: x di partenza, z, grandezza. Vanno da ovest a est e ricominciano. */
const NUVOLE = [[-4.6, -1.5, 1.05], [-1.4, 0.7, 0.8], [1.1, -2.3, 1.15], [3.0, 2.3, 0.85], [-3.2, 2.7, 1.1], [5.2, -1.1, 0.8]]
const VIAGGIO = "mod(centro + 6.5 + uT * .16, 13.0) - 6.5"

const TERRENO = /* glsl */ `
  uniform sampler2D uMappa;
  float alto(vec2 p){
    vec2 u = p / vec2(${LARGO.toFixed(3)}, ${PROFONDO.toFixed(3)}) + .5, e = p - vec2(${ETNA.x.toFixed(3)}, ${ETNA.z.toFixed(3)});
    vec2 m = texture2D(uMappa, u).rg; float d = length(e);
    float pieghe = 1.0 + (abs(rumore(e / (d + .01) * 5.0 + 9.0) * 2.0 - 1.0) - .5) * .3 * smoothstep(.1, .3, d);
    return m.r * ${ALTO.toFixed(3)} * (1.0 - .6 * smoothstep(.8, .1, d)) + (1.28 * pow(max(0.0, 1.0 - max(d, .085) / 1.05), 1.45) * pieghe - .1 * exp(-d * d / .0025)) * smoothstep(.5, .4, m.g);
  }`
const VERTICI = /* glsl */ `
  ${RUMORE} ${TERRENO} varying vec3 vP;
  void main(){ vP = position; if (abs(vP.x) < ${(LARGO / 2 + 0.01).toFixed(2)} && abs(vP.z) < ${(PROFONDO / 2 + 0.01).toFixed(2)}) vP.y += alto(vP.xz); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`
const SUOLO = /* glsl */ `
  uniform float uT; varying vec3 vP;
  ${RUMORE} ${LUCE} ${TERRENO}
  float taglio(float a, float v){ float f = max(fwidth(v), .006); return smoothstep(a - f, a + f, v); }
  void main(){
    vec2 fuori = vP.xz / vec2(${LARGO.toFixed(3)}, ${PROFONDO.toFixed(3)}) + .5, u = clamp(fuori, 0.0, 1.0), m = texture2D(uMappa, u).rg;
    float d = (m.g - .5) * 2.0 + length(fuori - u) * 5.0, E = max(.014, fwidth(vP.x) * 1.2);
    float re = length(vP.xz - vec2(${ETNA.x.toFixed(3)}, ${ETNA.z.toFixed(3)})), etna = 1.0 - smoothstep(.62, .95, re);
    float a = mix(m.r * 3400.0, alto(vP.xz) * 2250.0, etna);
    vec3 n = normalize(vec3(alto(vP.xz - vec2(E, 0.0)) - alto(vP.xz + vec2(E, 0.0)), E * 1.15, alto(vP.xz - vec2(0.0, E)) - alto(vP.xz + vec2(0.0, E))));
    float g1 = rumore(vP.xz * 3.1 + 5.0), g2 = rumore(vP.xz * 11.0), g3 = rumore(vP.xz * 34.0), b = a + (g1 - .5) * 420.0 + (g2 - .5) * 200.0;

    // Pianure di erba secca, macchia e ginestre; colline verdi; boschi sui monti
    vec3 t = mix(vec3(.45, .50, .20), vec3(.74, .62, .28), taglio(.5, rumore(vP.xz * 2.2 + 13.0) * .6 + g2 * .4));
    t = mix(t, vec3(.33, .42, .19), taglio(.6, rumore(vP.zx * 5.0 + 31.0) * .65 + g3 * .35));
    t = mix(t, vec3(.47, .52, .20), taglio(430.0, b));
    t = mix(t, mix(vec3(.27, .33, .13), vec3(.58, .32, .12), smoothstep(.45, .7, g1)), taglio(760.0, b) * .85);
    // Sull'Etna: lava, ruggine, cenere, neve
    t = mix(t, vec3(.23, .15, .18), taglio(1420.0, b) * etna);
    t = mix(t, vec3(.42, .19, .14), taglio(.56, g2 * .6 + g1 * .4) * taglio(1500.0, b) * etna * .8);
    t = mix(t, vec3(.36, .26, .31), taglio(2150.0, b) * etna);
    vec2 e = vP.xz - vec2(${ETNA.x.toFixed(3)}, ${ETNA.z.toFixed(3)});
    t = mix(t, vec3(.97, .93, .90), taglio(.52, rumore(vec2(atan(e.y, e.x) * 5.0, re * 5.0)) + (a - 2650.0) * .0007) * step(2350.0, a) * etna);
    t = mix(t, vec3(1.0, .42, .12) * (1.7 + .7 * sin(uT * 2.1) * sin(uT * .9)), 1.0 - smoothstep(.03, .06, re));
    t *= .93 + .14 * g3;
    vec3 c = tempera(t, n);
    float ombra = 0.0, centro;
    ${NUVOLE.map(([x, z, k]) => `centro = ${x.toFixed(2)}; ombra = max(ombra, 1.0 - smoothstep(.2, .42, length((vP.xz - vec2(${VIAGGIO} + .55, ${(z - 0.45).toFixed(2)})) * vec2(.8, 1.5)) / ${k.toFixed(2)}));`).join("\n    ")}

    // Mare a pennellate, più chiaro vicino a riva
    float o = rumore(vec2(vP.x * 2.2 + uT * .1, vP.z * 6.0)) * .55 + rumore(vec2(vP.x * 5.0 - uT * .22, vP.z * 15.0)) * .45;
    vec3 mare = mix(vec3(.17, .50, .56), vec3(.06, .29, .42), smoothstep(.0, .55, d));
    mare = mix(mare, mare * 1.24 + .012, smoothstep(.6, .64, o));
    mare = mix(mare, mare * .84, smoothstep(.36, .32, o));
    float fg = max(fwidth(m.g), 1e-4);
    float onda = d * 24.0 - uT * .16;
    mare += vec3(.5, .55, .5) * (1.0 - smoothstep(.0, .16, abs(fract(onda) - .5))) * exp(-d * 13.0) * .35 * step(.35, rumore(vP.xz * 6.0));
    c = mix(c, mare, smoothstep(-fg, fg, m.g - .5));
    c *= 1.0 - ombra * .26;
    c = mix(c, vec3(.93, .88, .76), (1.0 - smoothstep(.6, 1.7, abs(m.g - .5) / fg)) * .75);
    // Foschia chiara verso il fondo
    c = mix(c, vec3(.62, .78, .76), smoothstep(-2.4, -9.0, vP.z) * .9);
    ${FINE}
  }`

export type Mira = { x: number; z: number; r: number; alto: number }


export class Isola {
  private r: THREE.WebGLRenderer
  private s = new THREE.Scene()
  private cam = new THREE.PerspectiveCamera(36, 1, 0.05, 60)
  private u = { uMappa: { value: null as THREE.Texture | null }, uT: { value: 0 }, uPx: { value: 1 } }
  private quote = new Float32Array(0)
  private riva = new Float32Array(0)
  private w = 0
  private h = 0
  private ora: Mira = { x: 0, z: 0, r: 1, alto: 1 }
  private da: Mira = this.ora
  private a: Mira = this.ora
  private volo = 1
  private durata = 1
  private v = new THREE.Vector3()
  /** 1 = nitidezza piena. Si abbassa da sola sui telefoni che non tengono il passo. */
  qualita = 1

  static async crea(canvas: HTMLCanvasElement) {
    const i = new Isola(canvas)
    const img = new Image()
    img.src = mappa
    await img.decode()
    i.costruisci(img)
    // Il programma della scheda grafica si prepara senza bloccare la pagina.
    await i.r.compileAsync(i.s, i.cam)
    return i
  }

  private constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: !DEBOLE, powerPreference: DEBOLE ? "default" : "high-performance" })
    this.r.outputColorSpace = THREE.SRGBColorSpace
  }

  private costruisci(img: HTMLImageElement) {
    const c = document.createElement("canvas")
    const w = (this.w = c.width = img.width), h = (this.h = c.height = img.height)
    const g = c.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" })!
    g.drawImage(img, 0, 0)
    const px = g.getImageData(0, 0, w, h).data
    const q = (this.quote = new Float32Array(w * h))
    const riva = (this.riva = new Float32Array(w * h))
    const dati = new Uint16Array(w * h * 2)
    const grezza = (x: number, y: number) => {
      const v = px[(Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))) * 4] / 255
      return v * v
    }
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        // Una media leggera toglie gli scalini degli 8 bit, senza spianare i canyon.
        const v = grezza(x, y) * 0.4 + (grezza(x - 1, y) + grezza(x + 1, y) + grezza(x, y - 1) + grezza(x, y + 1)) * 0.15
        const i = y * w + x
        q[i] = v
        riva[i] = px[i * 4 + 1] / 255
        dati[i * 2] = THREE.DataUtils.toHalfFloat(v)
        dati[i * 2 + 1] = THREE.DataUtils.toHalfFloat(px[i * 4 + 1] / 255)
      }
    const t = new THREE.DataTexture(dati, w, h, THREE.RGFormat, THREE.HalfFloatType)
    t.minFilter = t.magFilter = THREE.LinearFilter
    t.needsUpdate = true
    this.u.uMappa.value = t

    // Il plastico dell'isola, e sotto un mare che arriva oltre i bordi.
    const terra = new THREE.PlaneGeometry(LARGO, PROFONDO, DEBOLE ? 210 : 420, DEBOLE ? 146 : 292).rotateX(-Math.PI / 2)
    const mare = new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2).translate(0, -0.012, 0)
    const m = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VERTICI, fragmentShader: SUOLO })
    this.s.add(new THREE.Mesh(mare, m), new THREE.Mesh(terra, m))
    this.creaVerde()
    this.creaFaraglioni()
    this.creaVele()
    this.creaFumo()
    this.creaNuvole()
    this.creaGabbiani()
  }

  /** Altezza nella scena, a coordinate della scena. */
  private suolo(x: number, z: number) {
    const u = x / LARGO + 0.5, v = z / PROFONDO + 0.5
    if (u < 0 || v < 0 || u > 1 || v > 1) return 0
    const i = Math.round(v * (this.h - 1)) * this.w + Math.round(u * (this.w - 1))
    return this.quote[i] * ALTO * (1 - 0.6 * passo(0.8, 0.1, Math.hypot(x - ETNA.x, z - ETNA.z))) + cono(x, z, this.riva[i])
  }

  private tempera(extra: string, corpo: string) {
    return new THREE.ShaderMaterial({
      uniforms: this.u,
      vertexShader: `attribute vec3 aTinta; varying vec3 vN, vC; varying float vY; uniform float uT;
        void main(){ vN = normalize(mat3(instanceMatrix) * normal); vC = aTinta; vY = position.y; vec4 p = instanceMatrix * vec4(position, 1.0); ${extra} gl_Position = projectionMatrix * viewMatrix * p; }`,
      fragmentShader: `${LUCE} varying vec3 vN, vC; varying float vY; void main(){ vec3 c = vC; ${corpo} c = tempera(c, normalize(vN)); ${FINE} }`,
    })
  }
  private semina(g: THREE.BufferGeometry, m: THREE.Material, posti: { p: number[]; s: number[]; r?: number; c: string }[]) {
    const f = new THREE.InstancedMesh(g, m, posti.length), o = new THREE.Object3D(), tinte = new Float32Array(posti.length * 3)
    posti.forEach((q, i) => {
      o.position.set(q.p[0], q.p[1], q.p[2])
      o.scale.set(q.s[0], q.s[1], q.s[0])
      o.rotation.y = q.r ?? 0
      o.updateMatrix()
      f.setMatrixAt(i, o.matrix)
      new THREE.Color(q.c).toArray(tinte, i * 3)
    })
    g.setAttribute("aTinta", new THREE.InstancedBufferAttribute(tinte, 3))
    f.frustumCulled = false
    this.s.add(f)
  }

  /** Pini sui monti, querce d'autunno più in basso, macchia e ulivi in pianura. */
  private creaVerde() {
    const pini: Parameters<Isola["semina"]>[2] = [], chiome: typeof pini = []
    for (let i = 0; i < (DEBOLE ? 4500 : 9000); i++) {
      const x = (caso(i, 1) - 0.5) * LARGO, z = (caso(i, 2) - 0.5) * PROFONDO, h = this.suolo(x, z)
      const re = Math.hypot(x - ETNA.x, z - ETNA.z), a = re < 0.95 ? h * 2250 : (h / ALTO) * 3400, k = 0.7 + caso(i, 3) * 0.6
      if (a < 25) continue
      const n = rumore(x * 2.6 + 9, z * 2.6), monte = a + (n - 0.5) * 500
      if (monte > 780 && a < (re < 0.95 ? 1450 : 2200) && n > 0.42) pini.push({ p: [x, h - 0.006, z], s: [0.03 * k, 0.1 * k], c: ["#3f6146", "#4c7048", "#35553f"][i % 3] })
      else if (a < 1100 && n > 0.56 && caso(i, 5) < 0.62) {
        const alto = a > 480
        chiome.push({ p: [x, h + 0.012, z], s: [0.031 * k, 0.027 * k], c: (alto ? ["#b9622f", "#d08a3a", "#66743c", "#7e8a46"] : ["#6f7f4a", "#7f8c5c", "#8d9a68", "#d9b13c"])[Math.floor(caso(i, 6) * 4)] })
      }
    }
    this.semina(new THREE.ConeGeometry(1, 1, 6).translate(0, 0.5, 0), this.tempera("", "c *= .72 + .5 * vY;"), pini)
    this.semina(new THREE.SphereGeometry(1, 7, 5), this.tempera("", "c *= .85 + .25 * vY;"), chiome)
  }

  /** I faraglioni di Aci Trezza, fuori scala perché si riconoscano. */
  private creaFaraglioni() {
    const p = this.punto(15.163, 37.562)
    this.semina(new THREE.ConeGeometry(1, 1, 7).translate(0, 0.5, 0), this.tempera("", ""), [[0.17, 0.02, 0.055, 0.17], [0.25, 0.1, 0.04, 0.11], [0.12, 0.13, 0.035, 0.08]].map(([x, z, r, h], i) => ({ p: [p.x + x, -0.01, p.z + z], s: [r, h], r: i, c: "#4f383d" })))
  }

  private creaVele() {
    const vela = new THREE.BufferGeometry()
    vela.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.12, 0, 0, 1, 0, 0.55, 0.14, 0, -0.06, 0.14, 0, -0.06, 0.86, 0, -0.42, 0.14, 0, -0.5, 0.08, 0.02, 0.62, 0.08, 0.02, 0.05, -0.05, 0.02], 3))
    vela.setAttribute("normal", new THREE.Float32BufferAttribute(Array.from({ length: 27 }, (_, i) => [0, 0.8, 0.6][i % 3]), 3))
    const m = this.tempera("p.y += sin(uT * 1.3 + instanceMatrix[3].x * 5.0) * .012; p.x += sin(uT * .2 + instanceMatrix[3].z * 3.0) * .5;", "if (vY < .1) c = vec3(.62, .27, .14);")
    m.side = THREE.DoubleSide
    this.semina(vela, m, [[4.35, 1.15], [3.95, 2.75], [-1.9, 1.95], [0.2, -2.35], [-3.9, 1.1]].map(([x, z], i) => ({ p: [x, 0, z], s: [0.2, 0.22], r: (i % 3) * 0.3 - 0.3, c: "#fbf3ea" })))
  }

  /** Nuvole a batuffoli che attraversano l'isola col vento; la loro ombra la disegna SUOLO. */
  private creaNuvole() {
    const posti = NUVOLE.flatMap(([x, z, k], i) =>
      [[0, 0, 0.2], [0.2, 0.03, 0.15], [-0.21, -0.02, 0.14], [0.08, 0.09, 0.14], [-0.36, 0.03, 0.09], [0.36, -0.02, 0.09]].map(([dx, dz, r], j) => ({ p: [x + dx * k, 1.25 + r * 0.25 * k + caso(i, j) * 0.02, z + dz * k], s: [r * k, r * 0.62 * k], c: "#ffffff" })),
    )
    const m = this.tempera(`float n = ${VIAGGIO}; p.x += n - centro; p.xyz = mix(vec3(n, p.y, p.z), p.xyz, smoothstep(6.4, 5.2, abs(n)));`, "c = vec3(1.02, .99, .96);")
    // Il centro della nuvola di ogni batuffolo
    const g = new THREE.SphereGeometry(1, 12, 8)
    g.setAttribute("aCentro", new THREE.InstancedBufferAttribute(Float32Array.from({ length: posti.length }, (_, i) => NUVOLE[Math.floor(i / 6)][0]), 1))
    m.vertexShader = "attribute float aCentro;\n" + m.vertexShader.replace("float n =", "float centro = aCentro; float n =")
    this.semina(g, m, posti)
  }

  private creaGabbiani() {
    const m = this.tempera("float f = uT * .5 + instanceMatrix[3].y * 9.0; p.xz += vec2(sin(f), cos(f) * .6) * .55; p.y += (.5 + .5 * sin(uT * 7.0 + instanceMatrix[3].x * 9.0)) * abs(position.z) * .07 + sin(f * 1.7) * .05;", "c = vec3(1.1);")
    m.side = THREE.DoubleSide
    this.semina(gabbiano(), m, [[4.2, 0.2], [4.45, 0.35], [4.05, 0.5], [3.6, 2.9], [3.8, 3.05], [-2.2, 1.4], [-2.0, 1.55], [-2.6, -1.9]].map(([x, z], i) => ({ p: [x, 0.55 + caso(i, 8) * 0.25, z], s: [0.11, 0.11], r: caso(i, 9) * 6, c: "#ffffff" })))
  }

  private creaFumo() {
    const n = 34, g = new THREE.BufferGeometry()
    const cima = this.punto(15.0, 37.752)
    g.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => [cima.x, cima.y, cima.z][i % 3]), 3))
    g.setAttribute("aK", new THREE.Float32BufferAttribute(Array.from({ length: n }, (_, i) => i / n), 1))
    const m = new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: `attribute float aK; uniform float uT, uPx; varying float vK; void main(){ vK = fract(aK + uT * .035); float s = fract(aK * 7.31) - .5;
        vec3 p = position + vec3(vK * 1.5 + s * .14 * vK, .03 + sqrt(vK) * .72 + s * .14 * vK, -vK * .3);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); gl_PointSize = uPx * (.12 + vK * .5) / gl_Position.w; }`,
      fragmentShader: `varying float vK; void main(){ float d = length(gl_PointCoord - .5) * 2.0; float a = (1.0 - smoothstep(.35, 1.0, d)) * smoothstep(0.0, .06, vK) * (1.0 - vK) * .46; gl_FragColor = vec4(mix(vec3(.93, .74, .66), vec3(.97, .95, .95), vK), a); #include <colorspace_fragment>
      }`.replace("; #include", ";\n#include"),
    })
    const f = new THREE.Points(g, m)
    f.frustumCulled = false
    this.s.add(f)
  }

  /** Punto della scena per una longitudine e una latitudine. */
  punto(lon: number, lat: number) {
    const u = (lon - LON[0]) / (LON[1] - LON[0]), v = (LAT[1] - lat) / (LAT[1] - LAT[0])
    const x = (u - 0.5) * LARGO, z = (v - 0.5) * PROFONDO
    return new THREE.Vector3(x, this.suolo(x, z), z)
  }

  misura(w: number, h: number) {
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, DEBOLE ? 1.25 : 2) * this.qualita)
    this.r.setSize(w, h, false)
    this.cam.aspect = w / h
    this.u.uPx.value = (h * this.r.getPixelRatio()) / (2 * Math.tan((this.cam.fov * Math.PI) / 360)) / 1
  }

  /** L'inquadratura che fa stare tutta l'isola nello schermo. sposta = quanto lasciare libero a destra (0..1). */
  intera(sposta: number): Mira {
    const mezza = Math.tan((this.cam.fov * Math.PI) / 360)
    const r = Math.max(8.6 / (2 * mezza * this.cam.aspect * (1 - sposta)), 6.4 / (2 * mezza) / 1.05)
    return { x: 0.1 + (sposta * r * mezza * this.cam.aspect), z: 0.15, r, alto: 0.86 }
  }

  /** Vola verso un'inquadratura; durata in secondi, 0 = subito. */
  vai(m: Mira, durata: number) {
    this.da = { ...this.ora }
    this.a = m
    this.durata = durata
    this.volo = durata ? 0 : 1
    if (!durata) this.ora = { ...m }
  }
  get inVolo() {
    return this.volo < 1
  }

  disegna(tempo: number, dt: number) {
    if (this.volo < 1) {
      this.volo = Math.min(1, this.volo + dt / this.durata)
      const k = passo(0, 1, this.volo)
      const m = (p: number, q: number) => p + (q - p) * k
      // Negli spostamenti lunghi la camera si alza un po' a metà strada.
      const lontano = Math.hypot(this.a.x - this.da.x, this.a.z - this.da.z)
      const arco = Math.sin(k * Math.PI) * Math.min(1.4, lontano * 0.35)
      this.ora = { x: m(this.da.x, this.a.x), z: m(this.da.z, this.a.z), r: m(this.da.r, this.a.r) + arco, alto: m(this.da.alto, this.a.alto) }
    }
    const { x, z, r, alto } = this.ora
    // La vista è fissa: a muoversi sono mare, nuvole, vele e fumo
    this.cam.position.set(x, Math.sin(alto) * r, z + Math.cos(alto) * r)
    this.cam.lookAt(x, 0.1, z)
    this.cam.updateProjectionMatrix()
    this.u.uT.value = tempo
    this.r.render(this.s, this.cam)
  }

  /** Posizione di un punto sullo schermo, da 0 a 1. */
  proietta(p: THREE.Vector3) {
    this.v.copy(p).project(this.cam)
    return { x: (this.v.x + 1) / 2, y: (1 - this.v.y) / 2 }
  }

  chiudi() {
    this.r.dispose()
  }
}
```

**`src/sezioni/privati/mappa/mappa.css`**

```css
/* La mappa */
.si { position: relative; height: max(var(--mappa), 290px); user-select: none; -webkit-user-select: none; overflow: clip; }
.si canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; opacity: 0; transition: opacity .6s; }
.si[data-pronta] canvas { opacity: 1; }

/* Il mare nasce dal colore della sezione e ci ritorna. */
.si::before { content: ""; position: absolute; z-index: 1; inset: 0; pointer-events: none; background: linear-gradient(var(--mare), rgb(var(--mare-rgb) / 0) 12%), linear-gradient(rgb(var(--mare-rgb) / 0) 86%, var(--mare)); }
.si-punto { position: absolute; z-index: 2; left: -22px; top: -22px; width: 44px; height: 44px; padding: 0; border: 0; background: none; color: var(--panna); cursor: pointer; -webkit-tap-highlight-color: transparent; }
.si-punto i { position: absolute; inset: 15px; border-radius: 50%; background: var(--oro); box-shadow: 0 0 0 3px var(--vino), 0 2px 8px rgba(0, 0, 0, .5); transition: scale .35s cubic-bezier(.2, .8, .2, 1), background-color .3s; }
@media (hover: hover) {
  .si-punto:hover i { scale: 1.25; }
}
.si-punto[data-on] { z-index: 3; }
.si-punto[data-on] i { background: var(--lava); scale: 1.3; }
.si-punto[data-on] i::after, .si-punto[data-invito] i::after { content: ""; position: absolute; inset: 0; border-radius: 50%; box-shadow: 0 0 0 2px var(--panna); animation: si-onda 1.8s cubic-bezier(.2, .6, .3, 1) infinite; }
@keyframes si-onda { to { scale: 3.6; opacity: 0; } }
.si-punto span { position: absolute; z-index: 1; left: 22px; top: 22px; white-space: nowrap; padding: 4px 8px 5px; border-radius: 99px; background: rgb(var(--vino-rgb) / .9); font: 650 13.5px/1 var(--serif); transition: background-color .25s, color .25s, opacity .25s; }
/* I posti con una scena da vedere hanno il triangolo di "play" accanto al nome. */
.si-punto span:not(.si-invito) svg { width: 1.05em; height: 1.05em; margin: -.1em .25em -.18em -.2em; color: var(--oro); }
.si-punto[data-on] span:not(.si-invito) svg { color: inherit; }
.si-punto em { position: absolute; left: 22px; top: 21px; height: 2px; transform-origin: 0 50%; background: var(--vino); pointer-events: none; }
.si-punto i { z-index: 1; }
.si-punto:not([data-nome]) :is(span, em) { opacity: 0; }
.si-punto[data-on] > span:not(.si-invito) { background: var(--lava); color: var(--vino); }
.si-punto[data-invito] { z-index: 4; }
.si-punto[data-invito] i { background: var(--rosa); }

/* Su misura non ha un posto sulla mappa: sta in basso, a portata di dito. */
.si-misura { position: absolute; z-index: 5; left: 12px; bottom: 26px; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 17px 0 7px; border: 0; border-radius: 99px; background: var(--panna); color: var(--vino); font: 600 15px/1 var(--sans); box-shadow: 0 8px 20px -8px rgb(var(--ombra-rgb) / .8); cursor: pointer; }
.si-misura:hover { background: var(--oro); }
.si-misura b { width: 30px; height: 30px; display: grid; place-items: center; border-radius: 50%; background: var(--vino); color: var(--panna); font: 600 19px/1 var(--sans); }

/* L'invito: triangolo di play, titolo e che cosa succede. Compare con uno scatto quando Anna lo indica.
 * È rosso fuoco con il bordo d'oro, un colore che nessun altro tasto ha: non è un posto come gli altri, fa partire l'animazione. */
.si-punto .si-invito, .si-entra .si-invito { display: grid; width: max-content; grid-template-columns: auto auto; align-items: center; column-gap: 9px; row-gap: 3px; padding: 7px 15px 8px 7px; border-radius: 99px; background: linear-gradient(135deg, var(--rosa), var(--viola)); color: #fff; text-align: left; box-shadow: 0 0 0 2.500px var(--oro), 0 8px 24px -6px rgb(var(--ombra-rgb) / .85); animation: si-invito .5s cubic-bezier(.3, 1.6, .5, 1), si-brace 1.8s .5s ease-in-out infinite; }
@keyframes si-brace { 50% { box-shadow: 0 0 0 2.500px var(--oro), 0 0 26px 8px rgba(255, 196, 90, .75); } }
@keyframes si-invito { from { scale: .6; opacity: 0; } }
.si-invito svg { grid-row: 1 / 3; width: 36px; height: 36px; padding: 6px; border-radius: 50%; background: var(--oro); color: var(--vino); }
.si-invito b { align-self: end; font: 650 16px/1 var(--serif); }
.si-invito small { align-self: start; font: 500 12.500px/1.1 var(--sans); }
.si-entra { position: absolute; z-index: 2; left: 50%; bottom: 18%; translate: -50% 0; min-height: 44px; padding: 0; border: 0; background: none; color: var(--panna); white-space: nowrap; cursor: pointer; }
.si-entra > span:not(.si-invito) { padding: 4px 8px 5px; border-radius: 99px; background: rgb(var(--vino-rgb) / .9); font: 650 13.500px/1 var(--serif); }
@media (min-width: 900px) {
  .si-punto span { font-size: 17px; padding: 7px 12px 8px; }
  .si-punto .si-invito, .si-entra .si-invito { padding: 9px 20px 10px 9px; column-gap: 12px; }
  .si-invito svg { width: 46px; height: 46px; padding: 8px; }
  .si-invito b { font-size: 20px; }
  .si-invito small { font-size: 14.500px; }
}
@media (max-width: 899px) {
  .si-entra { left: auto; right: 26%; bottom: auto; top: 26%; translate: none; }
}
/* sul telefono in basso coprirebbe i posti: sta in alto a sinistra, sul mare */
@media (max-width: 899px) { .si-misura { top: 12px; bottom: auto; } }
@media (prefers-reduced-motion: reduce) {
  .si-punto i::after, .si-invito { animation: none !important; }
}
```

- `src/sezioni/privati/mappa/sicilia.webp` (101 KB)
- `public/scene/etna-pc.webp` (42 KB)
- `public/scene/etna-tel.webp` (38 KB)
- `public/scene/sicilia-pc.webp` (74 KB)
- `public/scene/sicilia-tel.webp` (48 KB)


#### Un giorno sull'Etna

**Compito:** `Giorno.tsx` gestisce ora, tappe, pausa e sole da trascinare; `etna.ts` disegna il vulcano a quell'ora.


**`src/sezioni/privati/giorno/Giorno.tsx`**

```tsx
// "Un giorno sul vulcano", dentro Privati.tsx: entrando nell'Etna la giornata scorre da sola, dall'alba alla notte, quando l'Etna erutta, e lì si ferma:
// inquadratura ferma, eruzione in corso e tutti i tour in vista. Sceglierne uno cambia solo l'ora; il tasto riavvolge e si rivede.
// Il riquadro mostra sempre il tour dell'ora in cui si è: ora, sole da trascinare, nome, prezzo e pulsanti. La descrizione sta in "Come si svolge".
// Sul sentiero c'è una tappa per ogni tour: scegliendone una il giorno si ferma a quell'ora. Da lì si può anche trascinare il sole.
import { useEffect, useRef, useState } from "react"
import { COUPLE_TOURS } from "@/dati/tour"
import { gi, TAPPE_CORTE, tv, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import { oggi } from "@/servizi/date"
import { sunTime } from "@/servizi/sole"
import { euro } from "@/servizi/prezzi"
import { Foto } from "@/comuni/Foto"
import { RISPARMIO } from "@/servizi/leggero"
import { daSaltare, regolatore, Sfondo, useVicinanza } from "@/sezioni/privati/scena3d/scena"
import { TornaAllaSicilia } from "@/sezioni/privati/scena3d/TornaAllaSicilia"
import "./giorno.css"

/** I momenti della giornata. L'ordine segue le inquadrature di etna.ts. Il picnic ha la sua sezione. */
const ORE = ["alba-etna", "avventura-acqua", "tramonto-etna", "tailor-made"].map((id) => ({ id, tour: COUPLE_TOURS.find((t) => t.id === id)! }))
/** La giornata va da 0 a FINE: ogni unità è un momento, e dura MOMENTO secondi. */
const FINE = ORE.length
const MOMENTO = 5
/** L'alba dura un po' di più: parte dal buio. */
const ALBA = 7
/** Dove ci si ferma scegliendo un momento: poco dopo il suo inizio, con la camera già ferma. */
const FERMATA = 0.45
/** Ora solare (0 = alba, 1 = tramonto) lungo la giornata: si apre al buio con le stelle, il sole sorge dal mare, corre fino al pomeriggio, tramonta, ed è notte. */
const SOLE = [[0, -0.2], [0.14, -0.13], [0.34, -0.012], [0.45, 0.014], [0.82, 0.036], [1.2, 0.6], [1.45, 0.68], [1.8, 0.75], [2.2, 0.925], [2.45, 0.957], [2.82, 1.0], [3.2, 1.17], [4, 1.2]]
/** Sul telefono il sole sale più piano: è piccolo, e deve vedersi spuntare dal mare. */
const SOLE_TELEFONO = [[0, -0.16], [0.12, -0.09], [0.26, -0.028], [0.64, 0.008], [0.85, 0.018], ...SOLE.slice(5)]
const oraSolare = (p: number) => {
  const ore = innerWidth < 900 ? SOLE_TELEFONO : SOLE
  const i = Math.max(1, ore.findIndex(([x]) => x >= p)), [a, b] = [ore[i - 1], ore[i]]
  return a[1] + ((b[1] - a[1]) * (p - a[0])) / (b[0] - a[0])
}
/** L'inquadratura: ferma durante un momento, si sposta a cavallo fra due. */
const inquadratura = (p: number) => {
  const j = Math.min(FINE - 1, Math.max(1, Math.round(p))), x = Math.min(1, Math.max(0, (p - j + 0.22) / 0.44))
  return j - 1 + x * x * (3 - 2 * x)
}
const momento = (p: number) => Math.min(FINE - 1, Math.floor(p))
/** La prima volta il sentiero si disegna insieme alla giornata: fin dove è arrivato al punto p. Ogni tratto nasce mentre la camera è
 * ferma (così lo si vede tutto) e finisce nella tappa dopo prima che la camera riparta; l'ultimo (dopo la notte) chiude il giro. */
const traccia = (p: number, tappe: number[]) => {
  const punti = [[0, 0], ...tappe.slice(1).flatMap((k, i) => [[i + 0.25, tappe[i]], [i + 0.85, k]]), [FINE - 0.5, tappe[FINE - 1]], [FINE - 0.1, 1]]
  const i = punti.findIndex(([x]) => x >= p)
  if (i < 1) return i ? 1 : 0
  const [a, b] = [punti[i - 1], punti[i]]
  return a[1] + ((b[1] - a[1]) * (p - a[0])) / (b[0] - a[0])
}

type Props = {
  lang: Lang
  reduced: boolean
  paused: boolean
  /** La vista è dentro l'Etna. */
  attiva: boolean
  /** Si può cominciare a scaricare la scena. */
  carica: boolean
  onIndietro: () => void
  onOpen: (id: string, foto: HTMLElement) => void
  onBook: (id: string) => void
}

export function Giorno({ lang: l, reduced, paused, attiva, carica, onIndietro, onOpen, onBook }: Props) {
  const sezione = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const sole = useRef<HTMLInputElement>(null)
  const orologio = useRef<HTMLElement>(null)
  const { visibile } = useVicinanza(sezione)
  const [stato, setStato] = useState<"attesa" | "pronta" | "senza">("attesa")
  /** Tappa scelta (indice in ORE), o null mentre la giornata scorre da sola. */
  const [ora, setOra] = useState<number | null>(null)
  /** Il tour nel riquadro: quello dell'ora che scorre, o la tappa scelta. */
  const [corrente, setCorrente] = useState(0)
  const nomi = useRef<(HTMLButtonElement | null)[]>([])
  /** Dove si sta andando, letto a ogni fotogramma: p = punto della giornata, da 0 a FINE. */
  const meta = useRef({ dentro: false, p: 0 })
  const acceso = useRef(false)
  acceso.current = visibile && attiva && !paused
  const entrata = useRef(false)
  /** Quanto sentiero si è già scoperto. Arrivati in fondo una volta, le volte dopo si ridisegna tutto subito. */
  const scoperto = useRef(0)
  /** Si è vista l'eruzione fino in fondo: la scena resta quella, con tutte le tappe. Prima si scoprono una alla volta, seguendo l'ora. */
  const finita = useRef(false)
  const [finito, setFinito] = useState(false)
  if (!attiva) entrata.current = false

  useEffect(() => {
    if (!carica) return
    let vivo = true
    let spegni = () => {}
    const box = sezione.current!, c = tela.current!
    const alba = +sunTime(oggi(), "sunrise"), tramonto = +sunTime(oggi(), "sunset")

    const avvia = (scena: import("./etna").Scena | null) => {
      let larghezze: number[] = []
      const misura = () => {
        larghezze = nomi.current.map((n) => n?.querySelector("span")?.offsetWidth ?? 0)
        scena?.misura(c.clientWidth, c.clientHeight)
      }
      const regola = scena && regolatore(scena, misura)
      const inizio = performance.now()
      let raf = 0, tocco = false, x0 = 0, g0 = 0, prima = "", ultimo = inizio
      let via = 0, p = 0
      const giro = (adesso: number) => {
        raf = requestAnimationFrame(giro)
        if (!acceso.current || document.hidden || daSaltare(adesso, ultimo)) return
        const m = meta.current
        const dt = Math.min(0.1, (adesso - ultimo) / 1000)
        ultimo = adesso
        const verso = (v: number, a: number, durata: number) => (reduced ? a : v < a ? Math.min(a, v + dt / durata) : Math.max(a, v - dt / durata))
        // Ogni volta che si entra nell'Etna (o si riavvolge) la giornata ricomincia dall'alba.
        if (!entrata.current) {
          entrata.current = true
          p = m.dentro ? m.p : 0
          via = 0
          if (!m.dentro) {
            finita.current = false
            scoperto.current = 0
            setFinito(false)
          }
        }
        if (m.dentro) {
          p = reduced ? m.p : p + (m.p - p) * (1 - Math.exp(-dt * 3.2))
        } else if (reduced) p = 1 + FERMATA // Senza animazioni: fermi al pomeriggio, con tutte le tappe in vista.
        // Arrivati in fondo si resta lì: non si ricomincia da soli.
        else if (!tocco) p = Math.min(FINE, p + dt / (p < 0.8 ? ALBA : MOMENTO))
        // Conta solo la giornata che scorre: trascinare il sole in fondo non basta.
        if (!reduced && !finita.current && !m.dentro && p >= FINE) {
          finita.current = true
          setFinito(true)
        }
        if (scena && scoperto.current < 1) scoperto.current = reduced ? 1 : Math.max(scoperto.current, traccia(p, scena.tappe))
        via = verso(via, scoperto.current, 2.6)
        // Finita l'animazione la camera resta sull'eruzione: cambiano solo l'ora e la luce.
        const cap = finita.current ? FINE - 1 : inquadratura(p), t = oraSolare(p)
        const adessoSono = new Date(alba + (tramonto - alba) * t).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" })
        if (orologio.current && orologio.current.textContent !== adessoSono) orologio.current.textContent = adessoSono
        const corrente = momento(p)
        if (!m.dentro) setCorrente(corrente)
        // Durante l'eruzione restano i punti e solo il nome dell'ultima tappa: lo spettacolo è suo.
        box.toggleAttribute("data-eruzione", !finita.current && p > FINE - 1.45 && p < FINE)
        if (sole.current) {
          if (document.activeElement !== sole.current) sole.current.value = String(p)
          sole.current.setAttribute("aria-valuetext", orologio.current?.textContent ?? "")
        }
        if (!scena) return
        if (!tocco) scena.giro *= 0.93
        const ora = [cap, via, scena.giro].map((x) => x.toFixed(3)).join()
        if (reduced && ora === prima) return
        prima = ora
        regola!(adesso)
        scena.disegna(cap, t, reduced ? 3 : (adesso - inizio) / 1000, via)
        const posa = (el: HTMLElement | null, [x, y]: number[]) => el && (el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`)
        const viste: number[][] = [], mezza = innerWidth < 900 ? 15 : 19
        // Prima la tappa dell'ora corrente: un'altra che le finisce sopra aspetta che la scena giri.
        scena.tappe.map((k, i) => [k, i]).sort((a, b) => +(b[1] === corrente) - +(a[1] === corrente)).forEach(([k, i]) => {
          const p = scena.punto(k)
          posa(nomi.current[i], p)
          nomi.current[i]?.toggleAttribute("data-ora", !m.dentro && !reduced && i === corrente)
          // L'ultima tappa sta a destra del cratere, quindi il suo nome va verso destra come gli altri: a sinistra coprirebbe l'eruzione.
          const sinistra = p[0] + 22 + larghezze[i] > innerWidth
          nomi.current[i]?.toggleAttribute("data-sinistra", sinistra)
          // Due nomi vicini possono sfiorarsi di qualche pixel: meglio che far sparire una tappa
          // Punto e nome insieme: x da, y da, x a, y a
          const q = [sinistra ? p[0] - 24 - larghezze[i] : p[0] - 16, p[1] - mezza, sinistra ? p[0] + 16 : p[0] + 24 + larghezze[i], p[1] + mezza]
          const libera = (reduced || finita.current || i <= corrente) && via >= k - 0.001 && p[0] > 0 && p[0] < innerWidth - 12 && !scena.coperto(k) && !viste.some((o) => q[0] < o[2] && q[2] > o[0] && q[1] < o[3] - 8 && q[3] > o[1] + 8)
          if (libera) viste.push(q)
          nomi.current[i]?.toggleAttribute("data-su", libera)
        })
      }
      // Il dito che si muove di lato gira attorno al vulcano; in verticale la pagina scorre come sempre.
      const giu = (e: PointerEvent) => {
        if (!scena || (e.target as HTMLElement).closest("button, a, input")) return
        tocco = true
        x0 = e.clientX
        g0 = scena.giro
      }
      const muovi = (e: PointerEvent) => {
        if (!tocco || !scena) return
        scena.giro = Math.max(-28, Math.min(28, g0 + (e.clientX - x0) * 0.16))
      }
      const su = () => (tocco = false)
      box.addEventListener("pointerdown", giu)
      window.addEventListener("pointermove", muovi)
      window.addEventListener("pointerup", su)
      window.addEventListener("pointercancel", su)
      const ro = new ResizeObserver(() => {
        misura()
        prima = ""
      })
      ro.observe(c)
      misura()
      // Un primo disegno a vuoto: il lavoro pesante si fa adesso e non quando si tocca l'Etna.
      scena?.disegna(0, oraSolare(0), 0, 0)
      raf = requestAnimationFrame(giro)
      setStato(scena ? "pronta" : "senza")
      spegni = () => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        box.removeEventListener("pointerdown", giu)
        window.removeEventListener("pointermove", muovi)
        window.removeEventListener("pointerup", su)
        window.removeEventListener("pointercancel", su)
        scena?.chiudi()
      }
    }
    ;(RISPARMIO ? Promise.resolve(null) : import("./etna").then((m) => m.Scena.crea(c)))
      .catch(() => null) // Niente WebGL o niente rete: restano le foto, una per ora.
      .then((s) => (vivo ? avvia(s) : s?.chiudi()))
    return () => {
      vivo = false
      spegni()
    }
  }, [carica, reduced])

  /** Il giorno si ferma a quest'ora. */
  const ferma = (i: number, p = i + FERMATA) => {
    Object.assign(meta.current, { dentro: true, p })
    setOra(i)
    setCorrente(i)
  }
  const scegli = (i: number) => {
    ferma(i)
  }
  const riparti = () => {
    meta.current.dentro = false
    setOra(null)
  }
  /** Riavvolge: al prossimo fotogramma si ricomincia dall'alba, col sentiero da ridisegnare. */
  const daCapo = () => {
    riparti()
    entrata.current = false
  }
  useEffect(() => {
    if (!attiva) riparti()
  }, [attiva])

  return (
    <div className="gi" id="etna" ref={sezione} data-stato={stato} role="group" aria-label={tr(gi.day, l)}>
      <Sfondo nome="etna" />
      {stato === "senza" && ORE.map((o, i) => <Foto key={o.id} className="gi-foto" data-on={i === corrente ? "" : undefined} src={o.tour.img} sizes="100vw" alt="" style={{ objectPosition: o.tour.focus }} />)}
      <canvas ref={tela} aria-hidden="true" />
      <TornaAllaSicilia lang={l} onClick={onIndietro} />
      {stato !== "senza" && (
        <div className="gi-tappe" role="group" aria-label={tr(gi.pick, l)}>
          {ORE.map((o, i) => (
            <button key={i} type="button" data-id={o.id} data-on={i === ora ? "" : undefined} ref={(el) => void (nomi.current[i] = el)} onClick={() => scegli(i)}>
              <i />
              <span>{o.id === "avventura-acqua" ? "Aci Trezza" : tr(TAPPE_CORTE[o.id as keyof typeof TAPPE_CORTE], l)}</span>
            </button>
          ))}
        </div>
      )}
      <div className="gi-pannello">
        <button type="button" className="gi-pausa" onClick={() => (finito ? daCapo() : ora === null ? ferma(corrente) : riparti())} aria-label={tr(finito ? gi.again : ora === null ? gi.stop : gi.play, l)}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={finito ? "M11 6v12l-8.5-6zM21 6v12l-8.5-6z" : ora === null ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5l11 7-11 7z"} /></svg>
        </button>
        <div className="gi-ore">
          <b ref={orologio as never} aria-hidden="true" />
          <input ref={sole} id="gi-sole" type="range" min={0} max={FINE} step={0.01} defaultValue={0} aria-label={tr(gi.sun, l)} onInput={(e) => {
            const v = +e.currentTarget.value
            ferma(momento(v), v)
          }} onPointerUp={(e) => e.currentTarget.blur()} />
        </div>
        <div className="gi-schede">
          {ORE.map(({ id, tour: t }, i) => (
            <article key={id} data-id={id} className="gi-scheda" data-on={i === corrente ? "" : undefined} ref={(el) => el?.toggleAttribute("inert", i !== corrente)}>
              <button type="button" className="gi-mini" onClick={(e) => { ferma(i); onOpen(id, e.currentTarget) }} aria-label={tr(tv.how, l) + ": " + tr(t.name, l)}>
                <Foto src={t.img} sizes="160px" alt="" style={{ objectPosition: t.focus }} loading="lazy" />
              </button>
              <div className="gi-nome">
              <h3>{t.custom ? tr(gi.night, l) : tr(t.name, l)}</h3>
              <p className="gi-prezzo">
                {t.price === null ? <b>{tr(ui.onRequest, l)}</b> : <><span>{tr(ui.from, l)}</span> <b>{euro(t.price, l)}</b> <span>{tr(ui.perCouple, l)}</span></>}
                {t.badge && <em>{tr(t.badge, l)}</em>}
              </p>
              </div>
              <div className="row-links">
                <button type="button" className="btn btn-lava" onClick={() => { ferma(i); onBook(id) }}>{t.custom ? tr(gi.idea, l) : tr(ui.navBook, l)}</button>
                <button type="button" className="btn btn-ghost" onClick={(e) => { ferma(i); onOpen(id, e.currentTarget.closest("article")!.querySelector<HTMLElement>(".gi-mini")!) }}>{tr(tv.how, l)}</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
```

**`src/sezioni/privati/giorno/etna.ts`**

```ts
// L'Etna illustrata: la forma è quella vera, dal rilievo; colori, boschi e luci sono disegnati qui.
// etna-quote.webp: 46 × 46 km, quote in unità di 2 m, a passi di 8, in rosso e verde (Terrain Tiles).
// Vicino alla cima le proporzioni sono reali (altezze × 2); più lontano le distanze si accorciano, così il mare
// e Aci Trezza stanno nella stessa scena del vulcano.
// Usata da Giorno.tsx, che la scarica solo quando la sezione sta per comparire.
import * as THREE from "three"
import mappa from "./etna-quote.webp?inline"
import { DEBOLE } from "@/servizi/leggero"
import { caso, gabbiano, passo, rumore, RUMORE } from "@/sezioni/privati/scena3d/stile"
import { respiro } from "@/sezioni/privati/scena3d/scena"

/* ---------- terreno ---------- */
const LATO = 20
/** Punti per lato della griglia delle quote e della maglia. */
const K = 480
const N = DEBOLE ? 200 : 340

/** Creste: 1 sul filo, 0 in fondo ai canaloni. */
const cresta = (v: number) => 1 - Math.abs(v * 2 - 1)
const campana = (x: number, z: number, cx: number, cz: number, r: number) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r))

/** Unità per metro: 20 unità = 46 km, con le altezze raddoppiate. */
const SCALA = (LATO / 46000) * 2
/** Dove sta la cima nella mappa, in unità dal centro. Nella scena la cima è l'origine. */
const CENTRO = [-0.56, -0.7]
/** Lato della mappa in punti, e quote già in unità, con creste e valli un po' marcate. */
let lato = 0
let rilievo = new Float32Array(0)

async function leggiRilievo() {
  if (lato) return
  const img = new Image()
  img.src = mappa
  await img.decode()
  const c = document.createElement("canvas")
  const n = (c.width = c.height = img.width)
  const g = c.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" })!
  g.drawImage(img, 0, 0)
  const px = g.getImageData(0, 0, n, n).data
  const h = new Float32Array(n * n)
  for (let i = 0; i < n * n; i++) h[i] = (px[i * 4] * 256 + px[i * 4 + 1]) * 2 * SCALA
  // Media dei dintorni, a colonne e poi a righe: quello che ne esce viene accentuato.
  const media = (q: Float32Array, r: number) => {
    let a = q
    for (const [passoP, passoR] of [[1, n], [n, 1]]) {
      const b = new Float32Array(n * n)
      for (let k = 0; k < n; k++) {
        let s = 0
        for (let i = -r; i < n; i++) {
          if (i + r < n) s += a[k * passoR + (i + r) * passoP]
          if (i - r - 1 >= 0) s -= a[k * passoR + (i - r - 1) * passoP]
          if (i >= 0) b[k * passoR + i * passoP] = s / (Math.min(n - 1, i + r) - Math.max(0, i - r) + 1)
        }
      }
      a = b
    }
    return a
  }
  const liscia = media(h, 1), larga = media(media(h, 13), 13)
  for (let i = 0; i < n * n; i++) if (h[i] > 0) h[i] = Math.max(0.09, liscia[i] + (liscia[i] - larga[i]) * 0.75 * passo(0.5, 1.2, larga[i]))
  rilievo = h
  lato = n
}

/** I crateri sommitali, più grandi del vero perché si riconoscano: x, z, altezza, raggio del cono, raggio della bocca. */
const CRATERI = [
  [0.02, 0.0, 0.05, 0.24, 0.1], // Voragine
  [-0.17, 0.15, 0.05, 0.2, 0.09], // Bocca Nuova
  [0.08, -0.36, 0.27, 0.19, 0.065], // Nord-Est
  [0.4, 0.33, 0.36, 0.2, 0.065], // Sud-Est
]
/** Dentro una bocca = 1. */
const bocca = (x: number, z: number) => CRATERI.reduce((m, [cx, cz, , , rb]) => Math.max(m, campana(x, z, cx, cz, rb * 1.15)), 0)

function quota(x: number, z: number) {
  const r = Math.hypot(x, z) + 1e-4
  // Oltre i fianchi alti le distanze si accorciano
  const f = Math.max(0, r - 2.7), k = 1 + (0.95 * f * f) / (f + 0.9) / r
  const u = ((x * k + CENTRO[0]) / LATO + 0.5) * lato - 0.5, v = ((z * k + CENTRO[1]) / LATO + 0.5) * lato - 0.5
  const lim = (a: number) => Math.min(lato - 1.001, Math.max(0, a))
  const a = lim(u), b = lim(v), i = Math.floor(a), j = Math.floor(b), fa = a - i, fb = b - j
  const q = (i: number, j: number) => rilievo[j * lato + i]
  let h = (q(i, j) * (1 - fa) + q(i + 1, j) * fa) * (1 - fb) + (q(i, j + 1) * (1 - fa) + q(i + 1, j + 1) * fa) * fb
  // Oltre il bordo della mappa e lontano dalla scena i monti si abbassano
  const orlo = passo(0, 40, Math.min(u, v, lato - u, lato - v)) * (1 - 0.6 * passo(5, 7.5, r) * passo(1.5, -1, x))
  if (h > 0.09) h = 0.09 + (h - 0.09) * orlo
  // Il mare è solo a est; altrove la terra continua
  if (h < 0.012) return x > 1 ? -0.12 : 0.05
  // La Valle del Bove, un po' più incavata del vero
  h -= 0.2 * Math.exp(-(((x - 1.95) / 1.05) ** 2 + ((z - 0.8) / 0.62) ** 2))
  // Qualche piega in più sui fianchi, per il disegno
  const dx = x / r, dz = z / r
  const fianco = passo(0.35, 1.1, r) * Math.exp(-r / 3)
  h += (cresta(rumore(dx * 6.5 + 31 + r * 0.5, dz * 6.5 + r * 0.35)) - 0.5) * 0.14 * fianco
  if (r < 1) {
    h = Math.min(h, 2.7 + (rumore(x * 9, z * 9) - 0.5) * 0.06)
    for (const [cx, cz, alto, rc] of CRATERI) h += alto * campana(x, z, cx, cz, rc)
    for (const [cx, cz, , , rb] of CRATERI) h -= 0.24 * campana(x, z, cx, cz, rb)
  }
  return h
}
/** Lava senza boschi: 1 = lava. Il fondo della Valle del Bove e le vecchie colate che scendono nel verde. */
const colataVecchia = (x: number, z: number, h: number) => {
  const r = Math.hypot(x, z) + 1e-4
  const bove = Math.hypot((x - 1.95) / 1.3, (z - 0.85) / 0.8) + (rumore(x * 2.6, z * 2.6) - 0.5) * 0.35
  const lingua = passo(0.69, 0.76, rumore((x / r) * 6.4 + 7 + Math.sin(r * 2.6) * 0.16, (z / r) * 6.4 + 2 + r * 0.12) + (rumore(x * 4, z * 4) - 0.5) * 0.16) * passo(1, 1.3, h + (rumore(x * 2, z * 2) - 0.5) * 0.4)
  return Math.max(1 - passo(0.86, 1, bove), lingua)
}
/** Dove crescono i boschi. */
const bosco = (x: number, z: number, h: number, lava: number) => {
  const n = rumore(x * 1.15 + 40, z * 1.15) * 0.65 + rumore(x * 3.1, z * 3.1 + 8) * 0.35
  const a = h * 0.85 + (n - 0.5) * 0.5
  return passo(0.46, 0.6, a) * (1 - passo(1.12, 1.34, a)) * (1 - lava) * passo(0.24, 0.4, n)
}

/** Aci Trezza: il mare davanti ai faraglioni. Nella realtà è più a sud. */
const ACI = [5.95, 2.5]

/** La bocca del vulcano. */
const CIMA = [0, 2.72, 0]

/* ---------- luce ---------- */
const C = (s: string) => new THREE.Color(s)
type Luce = { t: number; alto: THREE.Color; basso: THREE.Color; sole: THREE.Color; amb: THREE.Color; foschia: number }
const L = (t: number, alto: string, basso: string, sole: string, amb: string, foschia: number): Luce => ({ t, alto: C(alto), basso: C(basso), sole: C(sole), amb: C(amb), foschia })
/** t = 0 all'alba, 1 al tramonto. Sotto 0 e sopra 1 è notte. */
const LUCI: Luce[] = [
  L(-0.2, "#070b1f", "#1b2145", "#000000", "#2b3160", 0.2),
  L(-0.12, "#141a40", "#4a3560", "#000000", "#3a3c6c", 0.3),
  L(-0.055, "#38346a", "#c0607a", "#5a2a30", "#5a4e80", 0.45),
  L(-0.02, "#51427a", "#ee7f66", "#e8663c", "#6f5a86", 0.5),
  L(0.014, "#6a6aa8", "#ff9a62", "#ff8f45", "#7d6b95", 0.42),
  L(0.05, "#7f8fc0", "#ffc48e", "#ffab62", "#8a7fa6", 0.38),
  L(0.22, "#3f9bc6", "#f6e0ba", "#f7d79a", "#7f93b4", 0.2),
  L(0.5, "#2f8fc0", "#cfe6e4", "#f5deb0", "#8199b8", 0.1),
  L(0.72, "#2f90c6", "#d3e6e2", "#fbd890", "#7c8eb0", 0.14),
  L(0.88, "#8a7bae", "#ffce84", "#ffb056", "#8d789c", 0.34),
  L(0.957, "#74426e", "#ff9350", "#ff8238", "#825a7c", 0.42),
  L(1.04, "#3a2048", "#c4524e", "#6a2224", "#604468", 0.35),
  L(1.2, "#170d2a", "#55294c", "#000000", "#473a66", 0.22),
]

/** La colata della notte: dalla bocca segue la discesa, come farebbe davvero. Punti in uColata. */
const PASSI = 14
/** I rami: da che punto della colata si staccano, da che lato, e di quanti pezzi sono fatti. */
const RAMI = [[5, -1], [7, 1]]
const PEZZI = 4
const COLATA_GLSL = `
  uniform vec2 uColata[${PASSI}];
  uniform vec4 uRami[${RAMI.length * PEZZI}];
  uniform float uRamoDa[${RAMI.length * PEZZI}];
  // x = distanza, y = quanto a valle (0..1), z = larghezza rispetto al ramo principale
  vec3 colata(vec2 p){
    vec3 m = vec3(9.0, 0.0, 1.0);
    for (int i = 0; i < ${PASSI - 1}; i++){
      vec2 a = uColata[i], e = uColata[i + 1] - a;
      float t = clamp(dot(p - a, e) / dot(e, e), 0.0, 1.0), d = length(p - a - e * t);
      if (d < m.x) m = vec3(d, (float(i) + t) / ${(PASSI-1)}.0, 1.0);
    }
    for (int i = 0; i < ${RAMI.length * PEZZI}; i++){
      vec2 a = uRami[i].xy, e = uRami[i].zw - a;
      float t = clamp(dot(p - a, e) / max(dot(e, e), 1e-5), 0.0, 1.0), d = length(p - a - e * t);
      // Ogni ramo si assottiglia verso la punta
      float giu = mod(float(i), ${PEZZI}.0) + t, largo = .68 * (1.0 - giu / ${PEZZI + 1}.0);
      if (d / largo < m.x / m.z) m = vec3(d, min(uRamoDa[i] + t / ${(PASSI-1)}.0, .96), largo);
    }
    return m;
  }`

/* ---------- shader ---------- */
const COMUNE = /* glsl */ `
  uniform vec3 uSole, uSoleCol, uAmb, uBasso, uAlto, uMare;
  uniform float uNotte, uLava, uT, uFoschia;
  ${RUMORE}
  vec3 cielo(vec3 d){
    float y = max(d.y, 0.0);
    vec3 c = mix(uBasso, uAlto, 1.0 - exp(-y * 4.6));
    float s = max(dot(d, uSole), 0.0);
    return c + uSoleCol * (pow(s, 5.0) * .14 + pow(s, 50.0) * .3) * (1.0 - uNotte);
  }
  // Aria: lontananza, foschia bassa e bordi che si perdono nell'orizzonte.
  vec3 aria(vec3 c, vec3 p){
    vec3 v = p - cameraPosition; float d = length(v);
    vec3 dir = normalize(vec3(v.x, .03, v.z));
    float a = (1.0 - exp(-pow(d * .037, 2.6))) * .92;
    a = max(a, uFoschia * .7 * exp(-max(p.y, 0.0) * 3.4) * (1.0 - exp(-max(d - 4.0, 0.0) * .16)));
    a = max(a, smoothstep(7.6, 10.6, max(-p.x, abs(p.z))));
    return mix(c, cielo(dir), min(a, 1.0));
  }
  // Luce a campiture: ombra colorata, mezza luce e luce piena, con passaggi morbidi come a tempera
  vec3 tempera(vec3 t, vec3 n, float ombra){
    float l = dot(n, uSole) * ombra;
    float r = smoothstep(.0, .16, l) * .42 + smoothstep(.34, .66, l) * .58;
    vec3 luna = vec3(.16, .15, .3) * smoothstep(.1, .7, dot(n, normalize(vec3(.65, .55, -.2)))) * uNotte;
    return t * (uAmb * (.62 + .4 * n.y) + uSoleCol * r * 1.12 + luna);
  }
  vec3 acqua(vec3 p){
    vec3 v = normalize(p - cameraPosition); float d = length(p - cameraPosition);
    vec3 c = mix(uMare, cielo(vec3(v.x, abs(v.y) + .04, v.z)), .2 + .6 * pow(1.0 - max(-v.y, 0.0), 4.0));
    // Onde come pennellate orizzontali
    float o = rumore(vec2(p.x * 3.0 + uT * .12, p.z * 1.1)) * .55 + rumore(vec2(p.x * 9.0 - uT * .3, p.z * 2.6)) * .45;
    c = mix(c, c * 1.18 + uBasso * .06, smoothstep(.56, .6, o) * exp(-d * .07));
    c = mix(c, c * .86, smoothstep(.40, .36, o) * exp(-d * .07));
    vec3 r = reflect(v, normalize(vec3((o - .5) * .12, 1.0, (o - .5) * .1)));
    return c + uSoleCol * smoothstep(.9, .99, dot(r, uSole)) * smoothstep(.5, .62, o) * .8 * (1.0 - uNotte);
  }`
const FINE = /* glsl */ `
  c = c / (c * .2 + .84);
  c += (caso(gl_FragCoord.xy) - .5) / 220.0;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>`

type Vista = { ang: number; r: number; y: number; mira: [number, number, number] }
/** Inquadrature delle ore, da 0 a 3: sempre tutta la montagna. ang in gradi: 0 = da est (mare), 90 = da sud, 180 = da ovest, -90 = da nord. */
const VISTE: Vista[] = [
  { ang: 119, r: 12.8, y: 3.4, mira: [1.5, 1, 1] }, // alba: da sud, il sole sorge dal mare accanto alla montagna
  { ang: 25, r: 12, y: 1.9, mira: [2.3, 0.85, 0.9] }, // Aci Trezza e i faraglioni, con l'Etna intera
  { ang: 26, r: 12.6, y: 1.8, mira: [1.3, 1.15, 0.7] }, // tramonto: il sole scende dietro il fianco
  { ang: 25, r: 12.6, y: 2.3, mira: [1.1, 1.15, 0.5] }, // notte: l'eruzione e la colata nella Valle del Bove, con la luna
]

/** Su uno schermo stretto il sole dell'alba resterebbe dietro la montagna: si guarda più da est, e sorge dal mare lì accanto. */
const ALBA_STRETTA: Vista = { ang: 101, r: 13.2, y: 3.1, mira: [2.2, 1, 0.8] }

/** Direzione del sentiero, in gradi come sopra: verso il mare. */
const VERSANTE = 27
/**
 * Un sentiero di fantasia: l'alba a sud-ovest, giù nei boschi fino alla costa, poi su a est per il tramonto e ai crateri per la notte.
 * Alba e tramonto stanno così perché il primo tratto, dall'alba ad Aci Trezza, nasce tutto sul fianco che la camera dell'alba guarda
 * (da sud): al contrario la montagna lo nascondeva. La fine passa a nord della colata, senza attraversarla. Distanza dalla cima e
 * scarto di lato (+ = sud-ovest). NON è una traccia vera.
 */
const CAMMINO = [[1.15, 2.05], [2.2, 2.0], [3.0, 1.6], [3.8, 1.55], [4.5, 0.95], [5.2, 0.7], [5.75, -0.1], [5.0, -0.6], [4.3, -0.95], [3.6, -0.9], [3.0, -1.2], [2.45, -1.25], [2.0, -0.95], [1.55, -0.95], [1.15, -0.85], [0.8, -0.65]]
/** Punti di CAMMINO dove stanno le tappe, nell'ordine delle ore: alba, Aci Trezza, tramonto, notte. */
const SOSTE = [0, 6, 12, 15]
const PUNTI = 260

export class Scena {
  private r: THREE.WebGLRenderer
  private s = new THREE.Scene()
  private cam = new THREE.PerspectiveCamera(40, 1, 0.05, 90)
  private u = {
    uSole: { value: new THREE.Vector3(0, 1, 0) }, uSoleCol: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() },
    uBasso: { value: new THREE.Color() }, uAlto: { value: new THREE.Color() }, uFoschia: { value: 0 },
    uNotte: { value: 0 }, uLava: { value: 0 }, uVia: { value: 0 }, uSchermo: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 },
    uMare: { value: new THREE.Color() }, uQuote: { value: null as THREE.Texture | null },
    uColata: { value: [] as THREE.Vector2[] },
    uRami: { value: [] as THREE.Vector4[] },
    uRamoDa: { value: [] as number[] },
  }
  private vie: THREE.Vector3[] = []
  private eruzione: THREE.Object3D[] = []
  /** Quello che si sposta sul mare: a ogni disegno riceve i secondi e rimette a posto i suoi pezzi. */
  private mobili: ((t: number) => void)[] = []
  /** Dove stanno le tappe lungo il sentiero (0 = inizio, 1 = fine), nell'ordine delle ore. */
  tappe: number[] = []
  private dati = new Float32Array(K * K * 4)
  /** Rotazione data dal dito, in gradi. */
  giro = 0
  /** 1 = nitidezza piena. Si abbassa da sola sui telefoni che non tengono il passo. */
  qualita = 1
  private largo = 1
  private alto = 1

  static async crea(canvas: HTMLCanvasElement) {
    const s = new Scena(canvas)
    await leggiRilievo()
    await s.creaQuote()
    // Un pezzo alla volta, lasciando respirare la pagina.
    for (const pezzo of ["creaCielo", "creaMonti", "creaTerra", "creaMare", "creaAlberi", "creaMacchia", "creaFaraglioni", "creaSup", "creaSentiero", "creaFumo", "creaEruzione", "creaGabbiani", "creaDelfini"] as const) {
      s[pezzo]()
      await respiro()
    }
    await s.r.compileAsync(s.s, s.cam)
    return s
  }

  private constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: !DEBOLE, powerPreference: DEBOLE ? "default" : "high-performance" })
    this.r.outputColorSpace = THREE.SRGBColorSpace
  }

  private mat(vs: string, fs: string, extra: THREE.ShaderMaterialParameters = {}) {
    return new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: COMUNE + vs, fragmentShader: COMUNE + fs, ...extra })
  }

  /** Quote, boschi e vecchie colate in una texture: servono al suolo, alle ombre e a chi ci si appoggia sopra. */
  private async creaQuote() {
    const d = this.dati, mezzi = new Uint16Array(K * K * 4)
    for (let j = 0; j < K; j++) {
      if (j % 24 === 0) await respiro()
      for (let i = 0; i < K; i++) {
        const x = ((i + 0.5) / K - 0.5) * LATO, z = ((j + 0.5) / K - 0.5) * LATO, o = (j * K + i) * 4
        const h = quota(x, z), lava = colataVecchia(x, z, h)
        d.set([h, bosco(x, z, h, lava), lava, bocca(x, z)], o)
        for (let k = 0; k < 4; k++) mezzi[o + k] = THREE.DataUtils.toHalfFloat(d[o + k])
      }
    }
    const t = new THREE.DataTexture(mezzi, K, K, THREE.RGBAFormat, THREE.HalfFloatType)
    t.minFilter = t.magFilter = THREE.LinearFilter
    t.needsUpdate = true
    this.u.uQuote.value = t
    // La colata: si parte dal bordo della bocca e si scende
    let x = 0.38, z = 0.3, vx = 1, vz = 0.1
    for (let i = 0; i < PASSI; i++) {
      this.u.uColata.value.push(new THREE.Vector2(x, z))
      for (let k = 0; k < 5; k++) {
        const e = 0.07
        const gx = quota(x - e, z) - quota(x + e, z), gz = quota(x, z - e) - quota(x, z + e), g = Math.hypot(gx, gz) + 1e-4
        vx = vx * 0.72 + (gx / g) * 0.28
        vz = vz * 0.72 + (gz / g) * 0.28
        const v = Math.hypot(vx, vz)
        x += (vx / v) * 0.032
        z += (vz / v) * 0.032
      }
    }
    // I rami: si staccano di lato e poi scendono anche loro, seguendo il pendio
    for (const [da, lato] of RAMI) {
      const p = this.u.uColata.value[da], q = this.u.uColata.value[da + 1], l = p.distanceTo(q) || 1
      let x = p.x, z = p.y
      let vx = (0.6 * (q.x - p.x) - lato * (q.y - p.y)) / l, vz = (0.6 * (q.y - p.y) + lato * (q.x - p.x)) / l
      for (let i = 0; i < PEZZI; i++) {
        const x0 = x, z0 = z
        for (let k = 0; k < 3; k++) {
          const e = 0.07
          const gx = quota(x - e, z) - quota(x + e, z), gz = quota(x, z - e) - quota(x, z + e), g = Math.hypot(gx, gz) + 1e-4
          vx = vx * 0.95 + (gx / g) * 0.05
          vz = vz * 0.95 + (gz / g) * 0.05
          const v = Math.hypot(vx, vz) || 1
          x += (vx / v) * 0.1
          z += (vz / v) * 0.1
        }
        this.u.uRami.value.push(new THREE.Vector4(x0, z0, x, z))
        this.u.uRamoDa.value.push((da + i + 0.5) / (PASSI - 1))
      }
    }
  }

  private leggi(x: number, z: number, k = 0) {
    const i = Math.floor((x / LATO + 0.5) * K), j = Math.floor((z / LATO + 0.5) * K)
    return i < 0 || j < 0 || i >= K || j >= K ? 0 : this.dati[(j * K + i) * 4 + k]
  }
  private quota(x: number, z: number) {
    return this.leggi(x, z)
  }

  private creaCielo() {
    const m = this.mat(
      `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`,
      `varying vec3 vD;
      void main(){
        vec3 d = normalize(vD); vec3 c = cielo(d);
        // Nuvole lunghe e piatte, a due toni
        vec2 p = vec2(atan(d.z, -d.x) * 1.5, d.y * 9.0);
        float v = rumore(p + vec2(uT * .006, 0.0)) * .62 + rumore(p * vec2(2.7, 2.3) + 7.0) * .38;
        float alta = smoothstep(.04, .16, d.y);
        c = mix(c, mix(uBasso, vec3(1.0, .97, .92), .45) * (1.0 - uNotte * .75), smoothstep(.55, .62, v) * .38 * alta);
        c = mix(c, uSoleCol * .35 + uBasso * .75, smoothstep(.66, .72, v) * .3 * alta * (1.0 - uNotte));
        // Il sole: un disco pieno con un alone
        float s = dot(d, uSole);
        c = mix(c, min(uSoleCol * .5 + vec3(.62, .58, .48), vec3(1.15)), smoothstep(.9983, .9986, s) * (1.0 - uNotte));
        c += uSoleCol * (pow(max(s, 0.0), 22.0) * .55 + pow(max(s, 0.0), 160.0) * .5) * (1.0 - smoothstep(.12, .4, uSole.y)) * (1.0 - uNotte);
        // La luna, di notte
        float lu = dot(d, normalize(vec3(-.93, .3, -.33)));
        c = mix(c, vec3(1.0, .95, .84), smoothstep(.9990, .9992, lu) * uNotte);
        c += vec3(.5, .42, .5) * pow(max(lu, 0.0), 180.0) * .5 * uNotte;
        vec2 q = vec2(atan(d.z, d.x) * 60.0, d.y * 62.0), k = floor(q); float st = caso(k);
        c += vec3(1.0, .93, .82) * step(.94, st) * smoothstep(.17, .05, length(fract(q) - .5)) * uNotte * smoothstep(.05, .3, d.y) * (.5 + .5 * sin(uT + st * 900.0));
        ${FINE}
      }`,
      { side: THREE.BackSide, depthWrite: false, depthTest: false },
    )
    const c = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 20), m)
    c.renderOrder = -1
    c.frustumCulled = false
    this.s.add(c)
  }

  /** Profili di monti lontani, a ovest e a nord: strati di carta che sfumano nel cielo. */
  private creaMonti() {
    for (const [raggio, alto, seme] of [[19, 1.5, 3], [16, 1.0, 17], [13.5, 0.62, 41]]) {
      const pos: number[] = [], ind: number[] = [], n = 160
      for (let i = 0; i <= n; i++) {
        const a = Math.PI * (0.42 + (i / n) * 1.16), b = Math.sin((i / n) * Math.PI)
        const h = alto * Math.pow(b, 0.5) * (0.35 + rumore(a * 5 + seme, seme) * 0.75 + rumore(a * 14, seme) * 0.22)
        const x = Math.cos(a) * raggio, z = Math.sin(a) * raggio
        pos.push(x, -0.3, z, x, h, z)
        if (i < n) ind.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
      }
      const g = new THREE.BufferGeometry()
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
      g.setIndex(ind)
      const m = this.mat(
        `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
        `varying vec3 vP; void main(){
          vec3 v = normalize(vP - cameraPosition); vec3 o = cielo(normalize(vec3(v.x, .03, v.z)));
          vec3 c = mix(o, uAlto * .75 + uAmb * .15, ${((19.5 - raggio) * 0.05 + 0.1).toFixed(2)} * smoothstep(-.1, .7, vP.y + .35));
          ${FINE}
        }`,
        { side: THREE.DoubleSide },
      )
      this.s.add(new THREE.Mesh(g, m))
    }
  }

  private creaTerra() {
    const g = new THREE.PlaneGeometry(LATO, LATO, N, N)
    g.rotateX(-Math.PI / 2)
    const m = this.mat(
      `uniform sampler2D uQuote; varying vec3 vP; varying float vO;
      void main(){
        vP = position; vP.y = texture2D(uQuote, position.xz / ${LATO.toFixed(1)} + .5).r;
        // Ombre lunghe del mattino e della sera
        float o = 1.0;
        for (int i = 1; i < 24; i++){
          vec3 a = vP + vec3(0.0, .03, 0.0) + uSole * (float(i) * .06 + float(i * i) * .008);
          o = min(o, 1.0 - smoothstep(.0, .1, texture2D(uQuote, a.xz / ${LATO.toFixed(1)} + .5).r - a.y));
        }
        vO = o;
        gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
      }`,
      `uniform sampler2D uQuote; varying vec3 vP; varying float vO;
      ${COLATA_GLSL}
      const float E = ${(1 / K).toFixed(7)};
      float q(vec2 u){ return texture2D(uQuote, u).r; }
      // Bordo netto ma non seghettato, a qualsiasi distanza
      float taglio(float a, float v){ float f = max(fwidth(v), .006); return smoothstep(a - f, a + f, v); }
      void main(){
        vec2 u = vP.xz / ${LATO.toFixed(1)} + .5;
        vec4 dati = texture2D(uQuote, u);
        float h = dati.r, dist = length(vP - cameraPosition), r = length(vP.xz);
        vec3 n = normalize(vec3(q(u - vec2(E, 0.0)) - q(u + vec2(E, 0.0)), 2.0 * E * ${LATO.toFixed(1)}, q(u - vec2(0.0, E)) - q(u + vec2(0.0, E))));
        float g1 = rumore(vP.xz * 2.3 + 5.0), g2 = rumore(vP.xz * 7.0), g3 = rumore(vP.xz * 22.0);
        float bordo = (g1 - .5) * .34 + (g2 - .5) * .16;
        float a = h * .85 + bordo;

        // In basso: macchia mediterranea, erba secca, ginestre e qualche affioramento di lava
        float m1 = rumore(vP.xz * 1.5 + 13.0) * .6 + g2 * .4, m2 = rumore(vP.zx * 3.4 + 31.0) * .65 + g3 * .35;
        vec3 t = mix(vec3(.45, .50, .20), vec3(.74, .62, .28), taglio(.52, m1));
        t = mix(t, vec3(.33, .42, .19), taglio(.60, m2));
        t = mix(t, vec3(.86, .68, .20), taglio(.73, rumore(vP.xz * 5.0 + 77.0) * .7 + g3 * .3) * .8);
        t = mix(t, vec3(.27, .20, .22), taglio(.74, rumore(vP.xz * 1.9 + 51.0) * .75 + g2 * .25));
        // Prati, poi il sottobosco
        t = mix(t, vec3(.47, .52, .20), taglio(.40, a));
        t = mix(t, mix(vec3(.27, .33, .13), vec3(.62, .30, .10), smoothstep(.45, .7, g1)), smoothstep(.15, .6, dati.g));
        // Lava, ruggine e cenere
        vec3 lava = mix(vec3(.17, .11, .15), vec3(.24, .16, .19), g2);
        t = mix(t, lava, max(taglio(1.16, a), smoothstep(.3, .6, dati.b)));
        t = mix(t, vec3(.40, .17, .13), smoothstep(.56, .62, g1 * .6 + g2 * .4) * taglio(1.3, a) * .85);
        t = mix(t, vec3(.29, .20, .26), taglio(1.75, a));
        t = mix(t, vec3(.42, .31, .34), taglio(2.12, a));
        // Neve nei canaloni, dove il sole arriva meno
        float neve = taglio(.62, rumore(vec2(atan(vP.z, vP.x) * 8.0, r * 1.3)) * .8 + g2 * .2 + (h - 2.5) * .28) * smoothstep(1.72, 1.8, a);
        t = mix(t, vec3(.97, .93, .90), neve * smoothstep(.12, .3, r));
        // Fondo della Valle del Bove: colate nere una sull'altra
        float strati = rumore(vP.xz * vec2(2.2, 7.0) + g1 * 2.0);
        t = mix(t, mix(vec3(.12, .08, .11), vec3(.25, .18, .21), smoothstep(.42, .55, strati)), smoothstep(.35, .65, dati.b));
        // Bocche: orlo giallo di zolfo, dentro rosso bruno
        t = mix(t, vec3(.72, .52, .26), smoothstep(.12, .3, dati.a) * .75);
        t = mix(t, vec3(.34, .09, .07), smoothstep(.42, .6, dati.a));
        for (int i = 0; i < 1; i++) t *= .93 + .14 * g3;
        // Spiaggia nera e schiuma
        t = mix(vec3(.24, .18, .20), t, smoothstep(.06, .13, h));

        vec3 c = tempera(t, n, vO);
        // Filo di luce sulle creste in controluce
        vec3 v = normalize(vP - cameraPosition);
        c += uSoleCol * pow(1.0 - max(dot(-v, n), 0.0), 4.0) * pow(max(dot(v, uSole), 0.0), 2.0) * .5 * vO * (1.0 - uNotte);
        float schiuma = smoothstep(.022, .03, h + sin(uT * .7 + vP.z * 5.0) * .006) * (1.0 - smoothstep(.04, .05, h));
        c = mix(c, (uAmb + uSoleCol * .6) * vec3(1.0, .98, .95), schiuma * .4 * step(3.0, vP.x));

        c = aria(c, vP);
        if (uLava > .01){
          vec3 l = colata(vP.xz + (vec2(rumore(vP.zx * 9.0), rumore(vP.xz * 9.0)) - .5) * .09);
          float largo = mix(.075, .145, l.y) * (1.0 - smoothstep(.86, 1.0, l.y) * .7) * l.z;
          float fronte = 1.0 - smoothstep(uLava * 1.1 - .12, uLava * 1.1, l.y);
          float viva = (1.0 - smoothstep(largo * .8, largo, l.x)) * smoothstep(.0, .02, 1.0 - l.y) * fronte;
          float cuore = 1.0 - smoothstep(largo * .3, largo * .55, l.x + (rumore(vP.xz * 16.0 - vec2(uT * .05, uT * .16)) - .5) * .05);
          float bocca = smoothstep(.5, .7, dati.a);
          // Dentro la colata: croste scure che scendono e vene più chiare fra una e l'altra
          float crosta = smoothstep(.52, .68, rumore(vP.xz * 21.0 - vec2(uT * .07, uT * .22))) * (1.0 - bocca);
          float vene = pow(1.0 - abs(rumore(vP.xz * 11.0 - vec2(uT * .04, uT * .13) + 7.0) - .5) * 2.0, 8.0);
          vec3 fuoco = mix(vec3(.95, .17, .04), vec3(1.0, .66, .20), cuore);
          fuoco = mix(fuoco, vec3(.34, .05, .03), crosta * .4) + vec3(.9, .5, .1) * vene * (1.0 - crosta) * .25;
          c = mix(c, fuoco, max(viva, bocca) * uLava);
          c += vec3(1.0, .22, .06) * (exp(-l.x * 7.0) * .30 * fronte + exp(-r * 2.2) * .4) * uLava * (.92 + .08 * sin(uT * 1.3));
        }
        ${FINE}
      }`.replace("for (int i = 0; i < 1; i++) t *=", "t *="),
    )
    this.s.add(new THREE.Mesh(g, m))
  }

  private creaMare() {
    const g = new THREE.RingGeometry(0.1, 70, 64, 1)
    g.rotateX(-Math.PI / 2)
    const m = this.mat(
      `varying vec3 vP; void main(){ vP = position + vec3(0.0, .015, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
      `varying vec3 vP; void main(){
        vec3 v = vP - cameraPosition; float d = length(v);
        vec3 o = cielo(normalize(vec3(v.x, .03, v.z)));
        // Schiuma che va e viene attorno ai faraglioni
        vec3 a = acqua(vP); float s = 0.0, r;
        ${[[0, 0, 0.27], [0.28, 0.51, 0.22], [-0.2, -0.45, 0.18], [0.5, -0.15, 0.14], [0.1, 1, 0.15]].map(([x, z, r], i) => `r = length(vP.xz - vec2(${(ACI[0] + x).toFixed(2)}, ${(ACI[1] + z).toFixed(2)})) + (rumore(vP.xz * 14.0) - .5) * .05; s = max(s, (1.0 - smoothstep(.012, .03, abs(r - ${r} - .02 - .09 * fract(uT * .3 + ${(i * 0.23).toFixed(2)})))) * (1.0 - fract(uT * .3 + ${(i * 0.23).toFixed(2)})));`).join("\n        ")}
        a = mix(a, uAmb * .6 + uSoleCol * .9, s * .7);
        vec3 c = mix(o, mix(a, o, 1.0 - exp(-pow(d * .04, 2.2))), smoothstep(3.0, 6.0, vP.x));
        ${FINE}
      }`,
    )
    this.s.add(new THREE.Mesh(g, m))
  }

  /** Una forma ripetuta, con colore e luce propri: alberi e cespugli. */
  private ripeti(g: THREE.BufferGeometry, posti: { m: THREE.Matrix4; c: THREE.Color }[], corpo: string, extra = "", prima = "") {
    const im = new THREE.InstancedMesh(g, this.mat(
      `attribute vec3 aTinta; varying vec3 vP, vC, vN; varying float vY;
      void main(){
        vec3 q = position; ${prima}
        vec4 w = instanceMatrix * vec4(q, 1.0); vP = w.xyz; vY = position.y; vC = aTinta;
        vN = normalize(mat3(instanceMatrix) * normal); ${extra}
        gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
      }`,
      `varying vec3 vP, vC, vN; varying float vY; void main(){ vec3 n = normalize(vN); vec3 c; ${corpo} c = aria(c, vP); ${FINE} }`,
    ), posti.length)
    const tinte = new Float32Array(posti.length * 3)
    posti.forEach((p, i) => {
      im.setMatrixAt(i, p.m)
      p.c.toArray(tinte, i * 3)
    })
    g.setAttribute("aTinta", new THREE.InstancedBufferAttribute(tinte, 3))
    im.frustumCulled = false
    this.s.add(im)
    return im
  }

  /** Fa girare i pezzi di una forma ripetuta su un'ovale attorno a un punto del mare, sempre con la prua avanti. */
  private naviga(im: THREE.InstancedMesh[], centro: number[], raggi: number[], passoT: number, fasi: number[], y: number, scala: number, prua = 0) {
    const o = new THREE.Object3D()
    this.mobili.push((t) => {
      fasi.forEach((fase, i) => {
        const a = fase + t * passoT, k = 1 + (caso(i, 91) - 0.5) * 0.3
        const dx = -Math.sin(a) * raggi[0], dz = Math.cos(a) * raggi[1]
        o.position.set(centro[0] + Math.cos(a) * raggi[0] * k, y, centro[1] + Math.sin(a) * raggi[1] * k)
        o.rotation.y = Math.atan2(-dz, dx) + prua
        o.scale.setScalar(scala)
        o.updateMatrix()
        for (const m of im) m.setMatrixAt(i, o.matrix)
      })
      for (const m of im) m.instanceMatrix.needsUpdate = true
    })
  }

  /** Unisce forme semplici in una sola, tenendo le normali. */
  private unisci(parti: THREE.BufferGeometry[]) {
    const pos: number[] = [], nor: number[] = []
    for (const p of parti) {
      const q = p.index ? p.toNonIndexed() : p
      pos.push(...(q.attributes.position.array as Float32Array))
      nor.push(...(q.attributes.normal.array as Float32Array))
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3))
    return g
  }

  private creaAlberi() {
    const chioma = (r: number, h: number, y: number) => new THREE.ConeGeometry(r, h, 8, 1, true).translate(0, y, 0)
    const pino = this.unisci([chioma(0.046, 0.085, 0.052), chioma(0.036, 0.075, 0.092), chioma(0.024, 0.06, 0.13)])
    const palla = (r: number, x: number, y: number, z: number) => new THREE.SphereGeometry(r, 8, 6).scale(1, 0.92, 1).translate(x, y, z)
    const quercia = this.unisci([palla(0.045, 0, 0.056, 0), palla(0.033, 0.03, 0.045, 0.014), palla(0.031, -0.026, 0.046, -0.016)])
    const verdi = ["#3f5a35", "#4d6a38", "#35503a", "#5b7340"].map(C)
    const autunno = ["#cf8a3a", "#bf6630", "#d9a94e", "#8f9145", "#6f8040"].map(C)
    const pini: { m: THREE.Matrix4; c: THREE.Color }[] = [], querce: typeof pini = []
    const o = new THREE.Object3D()
    const cammino = this.linea()
    for (let i = 0; pini.length + querce.length < (DEBOLE ? 1800 : 4200) && i < 40000; i++) {
      // Metà sparsi ovunque, metà sul versante che si guarda da vicino
      const x = i % 2 ? (caso(i, 11) - 0.5) * 9 : 0.7 + (caso(i, 11) - 0.5) * 5
      const z = i % 2 ? (caso(i, 12) - 0.5) * 9 : 2.0 + (caso(i, 12) - 0.5) * 3.6
      if (this.leggi(x, z, 1) < 0.35 + caso(i, 17) * 0.5) continue
      if (cammino.some((p) => Math.abs(p.x - x) < 0.09 && Math.abs(p.z - z) < 0.09)) continue
      const h = this.quota(x, z), k = 0.75 + caso(i, 13) * 0.65
      o.position.set(x, h - 0.006, z)
      o.scale.set(k, k * (0.9 + caso(i, 14) * 0.35), k)
      o.rotation.y = caso(i, 15) * 6
      o.updateMatrix()
      // I pini in alto e a macchie, le querce d'autunno in mezzo
      const macchia = rumore(x * 1.6 + 9, z * 1.6) + (h - 0.8) * 0.5
      const pinoSi = macchia > 0.5
      const c = pinoSi ? verdi[Math.floor(caso(i, 16) * 3.99)] : autunno[Math.floor(caso(i, 16) * 4.99)]
      ;(pinoSi ? pini : querce).push({ m: o.matrix.clone(), c })
    }
    const corpo = `n = normalize(n + vec3(0.0, .25, 0.0)); c = tempera(vC, n, 1.0) * mix(.55, 1.08, smoothstep(.0, .11, vY));`
    const vento = `vP.x += sin(uT * 1.1 + vP.x * 3.0 + vP.z * 2.0) * .004 * smoothstep(.03, .15, position.y);`
    this.ripeti(pino, pini, corpo, vento)
    this.ripeti(quercia, querce, corpo, vento)
  }

  /** Ulivi, lentischi e ginestre fra i boschi e il mare. */
  private creaMacchia() {
    const palla = (r: number, x: number, y: number, z: number) => new THREE.SphereGeometry(r, 7, 5).scale(1, 0.8, 1).translate(x, y, z)
    const g = this.unisci([palla(0.034, 0, 0.022, 0), palla(0.025, 0.028, 0.017, 0.01), palla(0.023, -0.024, 0.018, -0.012)])
    const tinte = ["#6f7f4a", "#7f8c5c", "#55683a", "#8d9a68", "#5f7040", "#d9b13c"].map(C)
    const posti: { m: THREE.Matrix4; c: THREE.Color }[] = []
    const o = new THREE.Object3D()
    for (let i = 0; posti.length < (DEBOLE ? 1100 : 2600) && i < 30000; i++) {
      const x = i % 2 ? 1 + caso(i, 31) * 5.4 : (caso(i, 31) - 0.5) * 15, z = i % 2 ? (caso(i, 32) - 0.42) * 8 : (caso(i, 32) - 0.5) * 15
      const h = this.quota(x, z)
      if (h < 0.1 || h > 1.1 || this.leggi(x, z, 1) > 0.3 || this.leggi(x, z, 2) > 0.3) continue
      // A macchie, con radure in mezzo
      if (rumore(x * 2.1 + 3, z * 2.1) + (caso(i, 36) - 0.5) * 0.3 < 0.46) continue
      o.position.set(x, h - 0.004, z)
      o.rotation.y = caso(i, 33) * 6
      const k = 0.6 + caso(i, 34) * 1.1
      o.scale.set(k, k * (0.8 + caso(i, 37) * 0.5), k)
      o.updateMatrix()
      posti.push({ m: o.matrix.clone(), c: tinte[Math.floor(Math.pow(caso(i, 35), 1.15) * 5.99)] })
    }
    this.ripeti(g, posti, `n = normalize(n + vec3(0.0, .25, 0.0)); c = tempera(vC, n, 1.0) * mix(.6, 1.06, smoothstep(.0, .045, vY));`)
  }

  /** I faraglioni di Aci Trezza, e due vele. */
  private creaFaraglioni() {
    const posti: { m: THREE.Matrix4; c: THREE.Color }[] = []
    const g = new THREE.CylinderGeometry(0.1, 0.24, 1, 40, 24).translate(0, 0.5, 0)
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i))
      // Colonne di basalto, con la cima arrotondata
      const k = (0.86 + 0.14 * Math.abs(Math.cos(a * 5.0)) + (rumore(Math.cos(a) * 2 + 4, Math.sin(a) * 2 + y * 4) - 0.5) * 0.55) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, y - 0.55) / 0.46, 2)))
      p.setX(i, p.getX(i) * k + y * 0.05)
      p.setZ(i, p.getZ(i) * k)
    }
    g.computeVertexNormals()
    const o = new THREE.Object3D()
    for (const [x, z, h, l] of [[0, 0, 0.72, 1.05], [0.28, 0.51, 0.46, 0.85], [-0.2, -0.45, 0.3, 0.7], [0.5, -0.15, 0.2, 0.55], [0.1, 1, 0.16, 0.6], [-0.35, 0.25, 0.13, 0.5]]) {
      o.position.set(ACI[0] + x, -0.02, ACI[1] + z)
      o.scale.set(l, h, l)
      o.rotation.y = x * 7
      o.updateMatrix()
      posti.push({ m: o.matrix.clone(), c: C("#70555a") })
    }
    this.ripeti(g, posti, `vec3 t = mix(vC, vec3(.40, .46, .18), smoothstep(.55, .8, n.y) * smoothstep(.12, .2, vP.y)); c = tempera(mix(t * .55, t, smoothstep(.02, .06, vP.y)), n, 1.0);`)

    const vela = new THREE.Shape([new THREE.Vector2(0.012, 0.03), new THREE.Vector2(0.012, 0.3), new THREE.Vector2(0.14, 0.03)])
    const fiocco = new THREE.Shape([new THREE.Vector2(-0.006, 0.03), new THREE.Vector2(-0.006, 0.25), new THREE.Vector2(-0.09, 0.03)])
    const scafo = new THREE.SphereGeometry(0.11, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.24, 0.3).translate(0.01, 0.026, 0)
    const barca = this.unisci([new THREE.ShapeGeometry(vela), new THREE.ShapeGeometry(vela).rotateY(Math.PI).scale(-1, 1, 1), new THREE.ShapeGeometry(fiocco), new THREE.ShapeGeometry(fiocco).rotateY(Math.PI).scale(-1, 1, 1), scafo])
    const vele = [[0.9, -1.25, 0.9], [1.4, 2.05, 0.6], [0.7, -3.75, 0.3]].map(([x, z, a]) => {
      o.position.set(ACI[0] + x, 0.012, ACI[1] + z)
      o.scale.setScalar(1)
      o.rotation.y = Math.PI / 2 + a
      o.updateMatrix()
      return { m: o.matrix.clone(), c: C("#fbf3ea") }
    })
    const barche = this.ripeti(barca, vele, `c = mix(vec3(.62, .22, .12), vC, step(.029, vY)) * (uAmb * .9 + uSoleCol * .75);`, `vP.y += sin(uT * 1.2 + vP.z) * .008;`)
    this.naviga([barche], [ACI[0] + 1.7, ACI[1] - 0.9], [0.75, 2.7], 0.05, [2.6, 5.6, 0.7], 0.012, 1, Math.PI)
  }

  /** Il pennacchio: tante velature morbide portate dal vento. */
  private creaFumo() {
    const n = 46
    const g = new THREE.InstancedBufferGeometry()
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3))
    g.setIndex([0, 1, 2, 0, 2, 3])
    g.setAttribute("aK", new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 3 }, (_, i) => (i % 3 ? caso(i, i % 3) : i / 3 / n))), 3))
    g.instanceCount = n
    const m = this.mat(
      `attribute vec3 aK; varying vec2 vU; varying float vA; varying vec3 vK, vP;
      void main(){
        float v = fract(aK.x + uT * .012);
        vec3 c = vec3(${CIMA.map((x) => x.toFixed(2)).join(", ")}) + vec3(v * 3.0 + v * v * 1.6, .02 + sqrt(v) * .62, v * .5) + (vec3(aK.y, aK.z, fract(aK.y * 7.0)) - .5) * vec3(.5, .42, .6) * v;
        c.y += uLava * (sqrt(v) * 1.1 + v * .5);
        float r = .09 + v * (.8 + uLava * .35);
        vU = position.xy; vK = aK; vP = c;
        vA = smoothstep(0.0, .06, v) * pow(1.0 - v, 1.6);
        vec4 e = viewMatrix * vec4(c, 1.0); e.xy += position.xy * r * vec2(1.25, .8);
        gl_Position = projectionMatrix * e;
      }`,
      `varying vec2 vU; varying float vA; varying vec3 vK, vP;
      void main(){
        float d = length(vU);
        float f = rumore(vU * 2.0 + vK.yz * 40.0 + uT * .05) * .6 + rumore(vU * 4.6 + vK.zy * 30.0) * .4;
        float a = smoothstep(1.0, .1, d + (f - .5) * .9) * vA * .62;
        vec3 v = normalize(vP - cameraPosition);
        vec3 c = mix(uAmb * 1.25 + uSoleCol * (.38 + .5 * pow(max(dot(v, uSole), 0.0), 3.0)) + vU.y * uSoleCol * .12, cielo(v), .3);
        c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, .7) * 1.08;
        c += vec3(1.0, .24, .06) * uLava * exp(-length(vP - vec3(${CIMA.map((x) => x.toFixed(2)).join(", ")})) * 2.6) * .9;
        c = c / (c * .2 + .84);
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
      { transparent: true, depthWrite: false },
    )
    const f = new THREE.Mesh(g, m)
    f.frustumCulled = false
    f.renderOrder = 2
    this.s.add(f)
  }

  /** L'eruzione di fine giornata: una fontana di lava dal cratere di Sud-Est, a sbuffi, con l'alone sul cielo. */
  private creaEruzione() {
    const n = 520, [x, z] = CRATERI[3], y = this.quota(x, z)
    const bocca = `vec3(${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)})`
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3))
    g.setAttribute("aK", new THREE.Float32BufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => caso(i, 71)), 4))
    const lapilli = this.mat(
      `attribute vec4 aK; uniform vec2 uSchermo; varying float vE, vA;
      void main(){
        float giro = uT * (.42 + aK.y * .16) + aK.x, v = fract(giro), t = v * 2.3;
        // Ogni lancio ha la sua forza: la fontana pulsa
        float forza = (.55 + .45 * rumore(vec2(floor(giro) * 3.7 + aK.x * 2.0, uT * .5))) * (.6 + aK.z * .6) * smoothstep(.15, 1.0, uLava);
        float a = aK.w * 6.283, largo = (.05 + aK.y * aK.y * .5) * forza;
        vec3 p = ${bocca} + vec3(cos(a) * largo * t, 2.35 * forza * t - 1.0 * t * t, sin(a) * largo * t);
        vE = v; vA = smoothstep(.1, .4, uLava) * (1.0 - smoothstep(.7, 1.0, v));
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        gl_PointSize = uSchermo.y * mix(.034, .02, v) * (.6 + aK.z * .8) * 2.4 / gl_Position.w;
      }`,
      `varying float vE, vA;
      void main(){
        float d = length(gl_PointCoord - .5) * 2.0;
        vec3 c = mix(vec3(1.0, .62, .18), vec3(1.0, .17, .03), smoothstep(.0, .5, vE));
        gl_FragColor = vec4(c, (1.0 - smoothstep(.35, 1.0, d)) * vA * .75);
        #include <colorspace_fragment>
      }`,
      { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending },
    )
    const alone = this.mat(
      `varying vec2 vU; void main(){ vU = position.xy; vec4 e = viewMatrix * vec4(${bocca} + vec3(0.0, .45, 0.0), 1.0); e.xy += position.xy * vec2(2.8, 2.6); gl_Position = projectionMatrix * e; }`,
      `varying vec2 vU; void main(){
        float d = length(vU), battito = .82 + .18 * rumore(vec2(uT * 1.7, 3.0));
        gl_FragColor = vec4(vec3(1.0, .30, .08) * exp(-d * 3.0) * pow(max(1.0 - d, 0.0), 1.6) * .8 * uLava * battito, 1.0);
        #include <colorspace_fragment>
      }`,
      { transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending },
    )
    for (const [o, ordine] of [[new THREE.Mesh(new THREE.PlaneGeometry(2, 2), alone), 3], [new THREE.Points(g, lapilli), 4]] as const) {
      o.frustumCulled = false
      o.renderOrder = ordine
      this.s.add(o)
      this.eruzione.push(o)
    }
  }

  private linea() {
    const a = (VERSANTE * Math.PI) / 180
    const curva = new THREE.CatmullRomCurve3(CAMMINO.map(([d, l]) => new THREE.Vector3(CIMA[0] + Math.cos(a) * d - Math.sin(a) * l, 0, CIMA[2] + Math.sin(a) * d + Math.cos(a) * l)))
    const vie = curva.getSpacedPoints(PUNTI)
    this.tappe = SOSTE.map((k) => {
      const lontano = vie.map((p) => p.distanceTo(curva.points[k]))
      return lontano.indexOf(Math.min(...lontano)) / PUNTI
    })
    return vie
  }

  /** Una linea d'oro posata sul rilievo, larga sempre uguale sullo schermo. */
  private creaSentiero() {
    this.vie = this.linea()
    const y = this.vie.map((p) => this.quota(p.x, p.z))
    this.vie.forEach((p, i) => {
      // Altezza media dei passi vicini: la linea scorre senza scalini
      const v = y.slice(Math.max(0, i - 4), i + 5)
      p.y = Math.max(y[i], v.reduce((a, b) => a + b) / v.length) + 0.035
    })
    const pos: number[] = [], dopo: number[] = [], lato: number[] = [], ind: number[] = []
    this.vie.forEach((p, i) => {
      const q = this.vie[Math.min(PUNTI, i + 1)], o = this.vie[Math.max(0, i - 1)]
      for (const l of [-1, 1]) {
        pos.push(p.x, p.y, p.z)
        dopo.push(q.x - o.x, q.y - o.y, q.z - o.z)
        lato.push(l, i / PUNTI)
      }
      if (i < PUNTI) ind.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute("aDopo", new THREE.Float32BufferAttribute(dopo, 3))
    g.setAttribute("aLato", new THREE.Float32BufferAttribute(lato, 2))
    g.setIndex(ind)
    const m = this.mat(
      `attribute vec3 aDopo; attribute vec2 aLato; uniform vec2 uSchermo; varying vec2 vL;
      void main(){
        vL = aLato;
        vec4 a = projectionMatrix * viewMatrix * vec4(position, 1.0), b = projectionMatrix * viewMatrix * vec4(position + aDopo, 1.0);
        vec2 d = normalize((b.xy / b.w - a.xy / a.w) * uSchermo + vec2(1e-5, 0.0));
        a.xy += vec2(-d.y, d.x) * aLato.x * 9.0 / uSchermo * a.w;
        a.z -= .004 * a.w;
        gl_Position = a;
      }`,
      `varying vec2 vL; uniform float uVia;
      void main(){
        float d = abs(vL.x) * 9.0;
        float testa = exp(-(uVia - vL.y) * 26.0) * step(uVia, .999);
        float a = (1.0 - smoothstep(1.4, 2.6, d)) + exp(-d * .42) * (.38 + testa * .5);
        vec3 c = mix(vec3(.93, .60, .20), vec3(1.0, .93, .78), testa);
        gl_FragColor = vec4(c, min(a, 1.0) * step(vL.y, uVia));
        #include <colorspace_fragment>
      }`,
      { transparent: true, depthWrite: false, side: THREE.DoubleSide },
    )
    const f = new THREE.Mesh(g, m)
    f.frustumCulled = false
    f.renderOrder = 1
    this.s.add(f)
  }

  /** Dove cade sullo schermo un punto del sentiero, in px. */
  punto(k: number) {
    const v = this.vie[Math.round(k * PUNTI)].clone()
    v.project(this.cam)
    return [(v.x * 0.5 + 0.5) * this.largo, (0.5 - v.y * 0.5) * this.alto]
  }

  /** Le tavole da SUP fra i faraglioni, con chi pagaia. */
  private creaSup() {
    const tavola = new THREE.SphereGeometry(0.16, 20, 8).scale(1, 0.07, 0.24).translate(0, 0.012, 0)
    const gamba = (z: number) => new THREE.CapsuleGeometry(0.011, 0.045, 3, 8).translate(0, 0.055, z)
    const busto = new THREE.CapsuleGeometry(0.021, 0.04, 4, 10).rotateZ(-0.12).translate(0.003, 0.125, 0)
    const testa = new THREE.SphereGeometry(0.0185, 12, 10).translate(0.012, 0.188, 0)
    const pagaia = this.unisci([new THREE.CylinderGeometry(0.0035, 0.0035, 0.2, 6), new THREE.SphereGeometry(0.02, 8, 6).scale(0.35, 1.2, 0.8).translate(0, -0.105, 0)]).rotateZ(-0.3).rotateX(0.16).translate(0.055, 0.095, 0.045)
    const braccio = (z: number, y: number) => new THREE.CapsuleGeometry(0.007, 0.05, 3, 6).rotateZ(1.15).translate(0.034, y, z)
    const g = this.unisci([tavola, gamba(0.014), gamba(-0.014), busto, testa, pagaia, braccio(0.018, 0.14), braccio(-0.012, 0.158)])
    const o = new THREE.Object3D()
    const posti = [[0.95, -0.07, 0.5, "#e9c46a"], [1.12, 0.27, 0.8, "#e9c46a"], [1.25, 0.75, 0.4, "#f2673a"], [0.8, 0.97, 0.7, "#fbf3ea"]].map(([x, z, a, c]) => {
      o.position.set(ACI[0] + (x as number), 0.014, ACI[1] + (z as number))
      o.scale.setScalar(0.95)
      o.rotation.y = 1.9 + (a as number)
      o.updateMatrix()
      return { m: o.matrix.clone(), c: C(c as string) }
    })
    // Chi pagaia gira il busto a ogni colpo; dietro la tavola resta la scia
    const sup = this.ripeti(g, posti, `vec3 t = vY < .024 ? vec3(.96, .86, .66) : vY < .092 ? vec3(.23, .12, .18) : vY < .166 ? vC : vec3(.42, .24, .15);
      c = tempera(t, n, 1.0) + t * uSoleCol * .12;`, `vP.y += sin(uT * 1.4 + float(gl_InstanceID) * 2.0) * .006;`,
      `if (q.y > .024 || abs(q.z) > .04) { float a = sin(uT * 2.6 + float(gl_InstanceID) * 1.7) * .55 * smoothstep(.0, .12, q.y); q.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.xz; q.x += abs(sin(uT * 2.6 + float(gl_InstanceID) * 1.7)) * q.y * .14; }`)
    const scia = new THREE.PlaneGeometry(0.8, 0.22, 1, 1).rotateX(-Math.PI / 2).translate(-0.5, 0.006, 0)
    const scie = new THREE.InstancedMesh(scia, this.mat(
      `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }`,
      `varying vec2 vU; void main(){
        // Una V che si allarga e si spegne
        float k = 1.0 - vU.x, d = abs(abs(vU.y - .5) - k * .42);
        float a = (1.0 - smoothstep(.03, .09, d)) * (1.0 - k) * smoothstep(.2, .5, rumore(vec2(vU.x * 9.0 + uT * 1.6, vU.y * 4.0)));
        gl_FragColor = vec4(min(uAmb * .6 + uSoleCol * .9, vec3(1.0)), a * .75);
        #include <colorspace_fragment>
      }`,
      { transparent: true, depthWrite: false },
    ), posti.length)
    scie.frustumCulled = false
    this.s.add(scie)
    this.naviga([sup, scie], [ACI[0] + 1.0, ACI[1] + 0.35], [0.3, 1.05], 0.16, [0.2, 1.7, 3.3, 4.9], 0.014, 0.95)
  }

  /** Gabbiani in cerchio sopra i faraglioni. */
  private creaGabbiani() {
    const posti = Array.from({ length: 9 }, () => ({ m: new THREE.Matrix4(), c: C("#ffffff") }))
    const g = this.ripeti(gabbiano(), posti, `c = vec3(.98, .96, .94) * (uAmb * .8 + uSoleCol * .7);`, "", `q.y += sin(uT * 6.0 + float(gl_InstanceID) * 2.3) * abs(q.z) * .5;`)
    ;(g.material as THREE.ShaderMaterial).side = THREE.DoubleSide
    const o = new THREE.Object3D()
    this.mobili.push((t) => {
      for (let i = 0; i < 9; i++) {
        const a = caso(i, 81) * 6.28 + t * (0.32 + caso(i, 82) * 0.18), r = 0.45 + caso(i, 83) * 0.75
        o.position.set(ACI[0] + 0.35 + Math.cos(a) * r, 0.75 + caso(i, 84) * 0.55 + Math.sin(a * 2) * 0.06, ACI[1] + 0.2 + Math.sin(a) * r * 1.2)
        o.rotation.set(0.3, Math.atan2(-Math.cos(a), -Math.sin(a)), 0)
        o.scale.setScalar(0.075 + caso(i, 85) * 0.03)
        o.updateMatrix()
        g.setMatrixAt(i, o.matrix)
      }
      g.instanceMatrix.needsUpdate = true
    })
  }

  /** Tre delfini che saltano al largo, uno dopo l'altro. */
  private creaDelfini() {
    const corpo = new THREE.SphereGeometry(1, 14, 10).scale(0.15, 0.036, 0.034)
    const pinna = new THREE.ConeGeometry(0.018, 0.05, 5).rotateZ(0.5).translate(-0.02, 0.05, 0)
    const coda = new THREE.SphereGeometry(1, 8, 6).scale(0.03, 0.007, 0.055).translate(-0.16, 0, 0)
    const muso = new THREE.SphereGeometry(1, 8, 6).scale(0.045, 0.014, 0.014).translate(0.15, -0.006, 0)
    const posti = [0, 1, 2].map(() => ({ m: new THREE.Matrix4(), c: C("#5f7f93") }))
    const d = this.ripeti(this.unisci([corpo, pinna, coda, muso]), posti, `c = tempera(mix(vec3(.82, .86, .86), vC, smoothstep(-.012, .008, vY)), n, 1.0) + uSoleCol * .06;`, "", `q.y -= q.x * q.x * 1.6;`)
    const o = new THREE.Object3D()
    this.mobili.push((t) => {
      for (let i = 0; i < 3; i++) {
        // Un salto ogni quattro secondi e mezzo, poi sott'acqua
        const v = ((t + 40 - i * 0.45) % 4.5) / 1.5, s = Math.min(1, v)
        o.position.set(ACI[0] + 1.55 + i * 0.13, v > 1 ? -1 : Math.sin(s * Math.PI) * 0.34 - 0.06, ACI[1] + 0.95 - s * 0.95 + i * 0.12)
        o.rotation.set(0, Math.PI / 2, (0.5 - s) * 2.1)
        o.scale.setScalar(0.85)
        o.updateMatrix()
        d.setMatrixAt(i, o.matrix)
      }
      d.instanceMatrix.needsUpdate = true
    })
  }

  /** Vero se la montagna copre quel punto del sentiero. */
  coperto(k: number) {
    const p = this.vie[Math.round(k * PUNTI)], c = this.cam.position
    for (let i = 1; i < 40; i++) {
      const f = (i / 40) ** 1.5
      if (this.quota(p.x + (c.x - p.x) * f, p.z + (c.z - p.z) * f) > p.y + 0.06 + (c.y - p.y) * f) return true
    }
    return false
  }

  misura(w: number, h: number) {
    this.largo = w
    this.alto = h
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, DEBOLE ? 1.25 : w < 700 ? 2 : 1.5) * this.qualita)
    this.r.setSize(w, h, false)
    this.u.uSchermo.value.set(w, h)
    this.cam.aspect = w / h
  }

  /**
   * cap = inquadratura con decimali (0.5 = a metà fra alba e Aci Trezza), t = ora solare 0..1, tempo = secondi.
   * via = quanto sentiero è già disegnato, 0..1.
   */
  disegna(cap: number, t: number, tempo: number, via: number) {
    const u = this.u
    let i = 0
    while (i < LUCI.length - 2 && LUCI[i + 1].t < t) i++
    const a = LUCI[i], b = LUCI[i + 1]
    const k = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)))
    u.uAlto.value.lerpColors(a.alto, b.alto, k)
    u.uBasso.value.lerpColors(a.basso, b.basso, k)
    u.uSoleCol.value.lerpColors(a.sole, b.sole, k)
    u.uAmb.value.lerpColors(a.amb, b.amb, k)
    u.uMare.value.setRGB(0.02, 0.2, 0.27).multiplyScalar(0.25 + u.uAmb.value.b * 0.9 + u.uSoleCol.value.g * 0.75)
    u.uFoschia.value = a.foschia + (b.foschia - a.foschia) * k
    // Il sole d'estate: sorge dal mare verso nord-est, a mezzogiorno è a sud, tramonta dietro il fianco dell'Etna.
    const ang = ((-62 + 273 * t) * Math.PI) / 180, su = Math.sin(t * Math.PI)
    // Prima dell'alba e dopo il tramonto il sole è sotto l'orizzonte
    const altezza = Math.sign(su) * Math.pow(Math.abs(su), 1.25) * 1.05
    u.uSole.value.set(Math.cos(ang), altezza, Math.sin(ang)).normalize()
    u.uNotte.value = Math.max(passo(1.02, 1.15, t), passo(-0.045, -0.13, t))
    u.uT.value = tempo
    for (const m of this.mobili) m(tempo)
    u.uLava.value = passo(2.45, 2.98, cap)
    u.uVia.value = via
    for (const o of this.eruzione) o.visible = u.uLava.value > 0.01

    const j = Math.min(VISTE.length - 2, Math.max(0, Math.floor(cap)))
    const f = passo(0, 1, cap - j)
    const alto = this.alto > this.largo
    const fra = (p: Vista, q: Vista, k: number): Vista => {
      const m = (x: number, y: number) => x + (y - x) * k
      return { ang: m(p.ang, q.ang), r: m(p.r, q.r), y: m(p.y, q.y), mira: [0, 1, 2].map((i) => m(p.mira[i], q.mira[i])) as Vista["mira"] }
    }
    const v = fra(alto && !j ? ALBA_STRETTA : VISTE[j], VISTE[j + 1], f)
    const g = ((v.ang + this.giro + Math.sin(tempo * 0.3) * 2) * Math.PI) / 180
    const r = v.r * (alto ? 1.1 : 1.17)
    const x = Math.cos(g) * r, z = Math.sin(g) * r
    this.cam.position.set(x, Math.max(v.y, this.quota(x, z) + 0.35), z)
    // Sugli schermi larghi la vista d'insieme sta più indietro, per tenere dentro i faraglioni
    this.cam.lookAt(v.mira[0], v.mira[1] - (alto ? 0 : 0.14), v.mira[2])
    this.cam.fov = alto ? 46 : 34
    // La scena sta un po' più in alto (o a destra), per lasciare posto alla scheda.
    this.cam.setViewOffset(this.largo, this.alto, alto ? 0 : -this.largo * 0.07, alto ? this.alto * 0.13 : 0, this.largo, this.alto)
    this.cam.updateProjectionMatrix()
    this.r.render(this.s, this.cam)
  }

  chiudi() {
    this.r.dispose()
  }
}
```

**`src/sezioni/privati/giorno/giorno.css`**

```css
.gi::before { content: ""; position: absolute; z-index: 1; inset: 0; pointer-events: none; background: linear-gradient(var(--mare), rgb(var(--mare-rgb) / 0) 12%), linear-gradient(rgb(var(--mare-rgb) / 0) 86%, var(--mare)); }

/* Un giorno sul vulcano */
.gi { position: relative; height: max(var(--giorno), 500px); overflow: clip; touch-action: pan-y; }
.gi canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; opacity: 0; transition: opacity 1s; cursor: grab; }
.gi canvas:active { cursor: grabbing; }
.gi[data-stato="pronta"] canvas { opacity: 1; }
.gi-sicilia { position: absolute; z-index: 4; left: 12px; top: 12px; display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 17px 0 11px; border: 0; border-radius: 99px; background: var(--panna); color: var(--vino); font: 600 15px/1 var(--sans); cursor: pointer; box-shadow: 0 8px 20px -8px rgb(var(--ombra-rgb) / .8); }
.gi-sicilia:hover { background: var(--oro); }
.gi-tappe button { position: absolute; z-index: 2; left: -24px; top: -24px; width: 48px; height: 48px; padding: 0; border: 0; background: none; color: var(--panna); cursor: pointer; opacity: 0; transition: opacity .15s; -webkit-tap-highlight-color: transparent; }
.gi-tappe button[data-su] { opacity: 1; }
/* Ogni escursione ha il suo colore, sul punto, sul nome e nel riquadro: così non si confondono. */
.gi [data-id="alba-etna"] { --tinta: var(--oro); --sopra: var(--vino); }
.gi [data-id="avventura-acqua"] { --tinta: var(--tappa-mare); --sopra: #fff; }
.gi [data-id="tramonto-etna"] { --tinta: var(--tappa-tramonto); --sopra: #fff; }
.gi [data-id="tailor-made"] { --tinta: var(--viola); --sopra: #fff; }
.gi-tappe i { position: absolute; inset: 15px; border-radius: 50%; background: var(--tinta); box-shadow: 0 0 0 3px var(--panna), 0 4px 14px rgba(0, 0, 0, .5); scale: .2; transition: scale .5s cubic-bezier(.2, 1.4, .4, 1); }
.gi-tappe [data-su] i { scale: 1; }
.gi-tappe button:not([data-su]) { pointer-events: none; }
/* La tappa dell'ora in cui si è, o quella scelta: più grande, col bordo chiaro */
.gi-tappe :is([data-ora], [data-on]) { z-index: 3; }
.gi-tappe [data-su]:is([data-ora], [data-on]) i { scale: 1.35; }
.gi-tappe :is([data-ora], [data-on]) span { box-shadow: 0 0 0 3px var(--panna), 0 6px 18px -4px rgba(0, 0, 0, .6); }
@media (hover: hover) {
  .gi-tappe button:hover i { scale: 1.25; }
}
.gi-tappe span { position: absolute; top: 50%; left: 45px; translate: 0 -50%; white-space: nowrap; padding: 8px 12px 9px; border-radius: 99px; background: var(--tinta); color: var(--sopra); font: 650 16px/1 var(--serif); transition: box-shadow .25s; }
.gi-tappe [data-sinistra] span { left: auto; right: 45px; }
.gi[data-eruzione] .gi-tappe button:not([data-on], [data-ora]) span { opacity: 0; }
.gi-pannello { position: absolute; z-index: 3; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); padding: 8px 14px 14px; border-radius: var(--r-l); background: rgb(var(--vino-rgb) / .93); box-shadow: 0 24px 44px -20px rgb(var(--ombra-rgb) / .8); }
.gi-pausa { position: absolute; z-index: 1; right: 9px; top: 10px; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: rgba(255, 250, 242, .14); color: var(--panna); cursor: pointer; }
.gi-pausa:hover { background: var(--panna); color: var(--vino); }

/* Senza 3D: le foto, una per ora */
.gi-foto { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .8s; }
.gi-foto[data-on] { opacity: 1; }
.gi-schede { display: grid; align-items: end; }
.gi-scheda { grid-area: 1 / 1; display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 10px 12px; opacity: 0; transform: translateY(18px); visibility: hidden; transition: opacity .35s, transform .6s cubic-bezier(.2, .8, .2, 1), visibility 0s .35s; }
.gi-scheda[data-on] { opacity: 1; transform: none; visibility: visible; transition: opacity .5s .2s, transform .7s cubic-bezier(.2, .8, .2, 1) .2s, visibility 0s; }
.gi-mini { width: 60px; height: 60px; padding: 0; border: 0; border-radius: var(--r-s); overflow: hidden; cursor: pointer; }
.gi-mini img { width: 100%; height: 100%; object-fit: cover; transition: scale .6s cubic-bezier(.2, .8, .2, 1); }
.gi-mini:hover img { scale: 1.08; }
.gi-scheda h3 { font-size: 22px; line-height: 1.15; }
.gi-scheda h3::before { content: ""; display: inline-block; width: .55em; height: .55em; margin-right: .4em; border-radius: 50%; background: var(--tinta); box-shadow: 0 0 0 2px var(--panna); }
.gi-scheda .row-links { grid-column: 1 / -1; flex-wrap: nowrap; gap: 8px; }
.gi-scheda .btn { padding: 0 17px; min-height: 44px; font-size: 15px; white-space: nowrap; }
.gi-scheda p { font-size: 16px; line-height: 1.45; color: var(--panna); max-width: 44ch; }
.gi-prezzo { margin-top: 3px; }
.gi-prezzo span { white-space: nowrap; }
.gi-prezzo b { font: 650 20px/1 var(--serif); color: var(--oro); }
.gi-prezzo em { font-style: normal; font-size: 12px; font-weight: 600; margin-left: 6px; padding: 2px 9px; border-radius: 99px; background: var(--oro); color: var(--vino); white-space: nowrap; }
.gi .btn-ghost { color: var(--panna); }
.gi-ore { display: flex; align-items: center; gap: 12px; padding-right: 56px; }
.gi-ore b { flex: none; width: 2.9em; font: 650 18px var(--serif); font-variant-numeric: lining-nums tabular-nums; color: var(--oro); }
.gi-ore input { flex: 1; max-width: 520px; height: 48px; margin: 0; background: none; -webkit-appearance: none; appearance: none; cursor: grab; touch-action: none; }
.gi-ore input::-webkit-slider-runnable-track { height: 4px; border-radius: 4px; background: linear-gradient(90deg, var(--viola), var(--oro) 22%, var(--panna) 45%, var(--oro) 66%, var(--lava) 80%, var(--viola)); }
.gi-ore input::-moz-range-track { height: 4px; border-radius: 4px; background: linear-gradient(90deg, var(--viola), var(--oro) 22%, var(--panna) 45%, var(--oro) 66%, var(--lava) 80%, var(--viola)); }
.gi-ore input::-webkit-slider-thumb { -webkit-appearance: none; width: 28px; height: 28px; margin-top: -12px; border-radius: 50%; background: var(--oro); border: 0; box-shadow: 0 0 0 6px rgba(255, 190, 11, .22), 0 0 26px rgba(255, 190, 11, .6); }
.gi-ore input::-moz-range-thumb { width: 28px; height: 28px; border-radius: 50%; background: var(--oro); border: 0; box-shadow: 0 0 0 6px rgba(255, 190, 11, .22), 0 0 26px rgba(255, 190, 11, .6); }
@media (min-width: 900px) {
  .gi-sicilia { left: max(24px, calc(50vw - 600px)); top: 24px; }
  .gi-tappe span { font-size: 20px; padding: 9px 16px 10px; }
  .gi-pannello { left: max(24px, calc(50vw - 600px)); right: auto; bottom: 28px; width: 430px; padding: 12px 20px 20px; }
  .gi-scheda h3 { font-size: 27px; }
  .gi-mini { width: 76px; height: 76px; }
  .gi-scheda .row-links { padding-right: 0; }
}
@media (max-width: 420px) {
  .gi-scheda .gi-prezzo { font-size: 14.5px; }
  .gi-prezzo em { margin-left: 3px; padding: 2px 7px; font-size: 11px; }
}
@media (prefers-reduced-motion: reduce) {
  .gi-scheda, .gi-scheda[data-on] { transition-duration: 1ms; transition-delay: 0s; }
}
```

- `src/sezioni/privati/giorno/etna-quote.webp` (78 KB)


#### Le scene dei luoghi

**Compito:** `Luogo.tsx` mostra la scena di un posto con la sua scheda in basso (Prenota, "Come si svolge") e il ritorno alla mappa. Ogni posto ha un file che lo disegna: `anapo.ts` (Pantalica), `noto-antica.ts`, `cavagrande.ts`, `vendicari.ts`. Le parti comuni stanno in `paesaggio.ts` (cielo, terreno, alberi, entrata), `gola.ts` (le due valli col fiume), `fiori.ts` e `libellule.ts`.

**Attenzione:** pochi elementi in movimento per scena. La scena esiste solo mentre la si guarda, così il telefono tiene in memoria al massimo tre disegni 3D. Per aggiungere un posto: un file con la classe `Scena`, una riga in `Luogo.tsx` e il suo colore in `luogo.css`.


**`src/sezioni/privati/luoghi/Luogo.tsx`**

```tsx
// La scena di un luogo, dentro Privati.tsx: toccando Pantalica, Noto Antica, Cavagrande o Vendicari sulla mappa ci si scende dentro.
// In basso la scheda del posto, come nell'Etna: usa gli stili di giorno.css (gi-...), quindi stesso aspetto e stessi pulsanti.
import { useEffect, useRef, useState } from "react"
import { Foto } from "@/comuni/Foto"
import { SCHEDE } from "@/dati/luoghi"
import { tv, ui } from "@/dati/testi"
import { RISPARMIO } from "@/servizi/leggero"
import { tr, type Lang } from "@/servizi/lingua"
import { euro } from "@/servizi/prezzi"
import { TornaAllaSicilia } from "@/sezioni/privati/scena3d/TornaAllaSicilia"
import { daSaltare, regolatore, useVicinanza } from "@/sezioni/privati/scena3d/scena"
import type { Paesaggio } from "./paesaggio"
import "@/sezioni/privati/giorno/giorno.css"
import "./luogo.css"

export type ConScena = "pantalica" | "noto-antica" | "cavagrande" | "vendicari"
/** I luoghi che hanno una scena. Per aggiungerne uno: un file con la classe Scena, una riga qui, e una tinta in luogo.css. */
const SCENE: Record<ConScena, () => Promise<{ Scena: new (c: HTMLCanvasElement) => Paesaggio }>> = {
  pantalica: () => import("./anapo"),
  "noto-antica": () => import("./noto-antica"),
  cavagrande: () => import("./cavagrande"),
  vendicari: () => import("./vendicari"),
}
export const conScena = (id: string): id is ConScena => id in SCENE
/** Scarica in anticipo il disegno di tutti i luoghi: al tocco è già qui. */
export const scaricaScene = () => void Promise.all(Object.values(SCENE).map((s) => s())).catch(() => {})

/** Quanto ci mette il luogo a spuntare e la camera a scenderci dentro, in secondi. */
const ENTRATA = 3.4

type Props = {
  id: ConScena
  lang: Lang
  reduced: boolean
  paused: boolean
  /** La vista è dentro il luogo. */
  attiva: boolean
  onIndietro: () => void
  onOpen: (id: string, foto: HTMLElement) => void
  onBook: (id: string) => void
}

export function Luogo({ id, lang: l, reduced, paused, attiva, onIndietro, onOpen, onBook }: Props) {
  const t = SCHEDE.find((x) => x.id === id)!
  const box = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const mini = useRef<HTMLButtonElement>(null)
  const { visibile } = useVicinanza(box)
  const [stato, setStato] = useState<"attesa" | "pronta" | "senza">("attesa")
  const acceso = useRef(false)
  acceso.current = visibile && !paused

  useEffect(() => {
    if (RISPARMIO) return setStato("senza")
    let vivo = true, spegni = () => {}
    const el = box.current!, c = tela.current!
    const avvia = (scena: Paesaggio) => {
      const misura = () => scena.misura(c.clientWidth, c.clientHeight)
      const regola = regolatore(scena, misura)
      let raf = 0, ultimo = 0, tempo = 0, entrata = reduced ? 1 : 0, disegnata = false
      let tocco = false, x0 = 0, g0 = 0
      const giro = (adesso: number) => {
        raf = requestAnimationFrame(giro)
        if (!acceso.current || document.hidden) return void (ultimo = 0)
        if (daSaltare(adesso, ultimo)) return
        const dt = ultimo ? Math.min(0.1, (adesso - ultimo) / 1000) : 0.016
        ultimo = adesso
        // Con le animazioni ridotte la scena è ferma: si ridisegna solo se la si gira o cambia misura.
        if (reduced && disegnata && !tocco && Math.abs(scena.giro) < 0.05) return
        disegnata = true
        if (!reduced) tempo += dt
        entrata = Math.min(1, entrata + dt / ENTRATA)
        if (!tocco) scena.giro *= 0.93
        regola(adesso)
        scena.disegna(tempo, entrata)
      }
      // Il dito che si muove di lato gira lo sguardo; in verticale la pagina scorre come sempre.
      const giu = (e: PointerEvent) => {
        if ((e.target as HTMLElement).closest("button, a")) return
        tocco = true
        x0 = e.clientX
        g0 = scena.giro
      }
      const muovi = (e: PointerEvent) => {
        if (tocco) scena.giro = Math.max(-9, Math.min(9, g0 - (e.clientX - x0) * 0.05))
      }
      const su = () => (tocco = false)
      el.addEventListener("pointerdown", giu)
      window.addEventListener("pointermove", muovi)
      window.addEventListener("pointerup", su)
      window.addEventListener("pointercancel", su)
      const ro = new ResizeObserver(() => {
        misura()
        disegnata = false
      })
      ro.observe(c)
      misura()
      scena.disegna(0, entrata)
      raf = requestAnimationFrame(giro)
      setStato("pronta")
      spegni = () => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        el.removeEventListener("pointerdown", giu)
        window.removeEventListener("pointermove", muovi)
        window.removeEventListener("pointerup", su)
        window.removeEventListener("pointercancel", su)
        scena.chiudi()
      }
    }
    SCENE[id]()
      .then((m) => new m.Scena(c).prepara())
      .then((s) => (vivo ? avvia(s) : s.chiudi()))
      .catch(() => vivo && setStato("senza")) // Niente WebGL o niente rete: resta la foto.
    return () => {
      vivo = false
      spegni()
    }
  }, [id, reduced])

  return (
    <div className="gi lg" id="luogo" data-luogo={id} ref={box} data-stato={stato} role="group" aria-label={tr(t.name, l)}>
      {stato === "senza" && <Foto className="gi-foto" data-on="" src={t.img} sizes="100vw" alt="" style={{ objectPosition: t.focus }} />}
      <canvas ref={tela} aria-hidden="true" />
      <TornaAllaSicilia lang={l} onClick={onIndietro} />
      <div className="gi-pannello">
        <article className="gi-scheda" data-id={t.id} data-on={attiva ? "" : undefined}>
          <button type="button" className="gi-mini" ref={mini} onClick={(e) => onOpen(t.id, e.currentTarget)} aria-label={tr(tv.how, l) + ": " + tr(t.name, l)}>
            <Foto src={t.img} sizes="160px" alt="" style={{ objectPosition: t.focus }} />
          </button>
          <div className="gi-nome">
            <h3>{tr(t.name, l)}</h3>
            <p className="gi-prezzo">
              {t.price === null ? <b>{tr(ui.onRequest, l)}</b> : <><span>{tr(ui.from, l)}</span> <b>{euro(t.price, l)}</b> <span>{tr(ui.perCouple, l)}</span></>}
            </p>
            {t.badge && <p className="gi-prezzo lg-nota"><em>{tr(t.badge, l)}</em></p>}
          </div>
          <div className="row-links">
            <button type="button" className="btn btn-lava" onClick={() => onBook(t.id)}>{tr(ui.navBook, l)}</button>
            <button type="button" className="btn btn-ghost" onClick={() => onOpen(t.id, mini.current!)}>{tr(tv.how, l)}</button>
          </div>
        </article>
      </div>
    </div>
  )
}
```

**`src/sezioni/privati/luoghi/luogo.css`**

```css
/* Le scene dei luoghi. Pulsante, riquadro e scheda sono quelli dell'Etna (giorno.css); qui solo quello che cambia. */
.lg { background: linear-gradient(#7fb6c0, #dfe3cb 45%, #7d8f4c 80%); }
/* Ogni luogo ha il suo colore, come le tappe dell'Etna. */
.lg [data-id="pantalica"] { --tinta: var(--rosa); }
.lg [data-id="noto-antica"] { --tinta: var(--azzurro); }
.lg [data-id="cavagrande"] { --tinta: var(--oro); }
.lg [data-id="vendicari"] { --tinta: var(--tappa-tramonto); }
.lg .lg-nota em { margin-left: 0; }
```

**`src/sezioni/privati/luoghi/paesaggio.ts`**

```ts
// Quello che le scene dei luoghi (Pantalica, Noto Antica, Cavagrande, Vendicari) hanno in comune: cielo, luce, terreno, forme ripetute, entrata.
// Lo stile è quello della mappa: luce e colori vengono da stile.ts. Sono luoghi illustrati, non il rilievo vero.
// Regola di andrea (29/12): pochi elementi che si muovono in ogni scena.
import * as THREE from "three"
import { DEBOLE } from "@/servizi/leggero"
import { FINE, LUCE, passo, rumore, RUMORE } from "@/sezioni/privati/scena3d/stile"

/** Il cielo, che è anche il colore in cui si perde la lontananza. uSu = quanto la valle è già spuntata dalla mappa (0..1). */
const COMUNE = /* glsl */ `
  uniform float uT, uSu;
  ${RUMORE} ${LUCE}
  vec3 cielo(float y){ return mix(vec3(.80, .84, .70), vec3(.20, .50, .62), smoothstep(-.02, .5, y)); }
  vec3 aria(vec3 c, vec3 p){
    vec3 v = p - cameraPosition; float d = length(v);
    return mix(c, cielo(max(0.0, v.y / d)), (1.0 - exp(-pow(max(0.0, d - 2.0) * .105, 1.7))) * .93);
  }`
/** Il terreno: prati e macchia, e le pareti di calcare. Con TOMBE le pareti hanno le tombe scavate nella roccia, come a Pantalica. */
export const TERRA = /* glsl */ `
  varying vec3 vP, vN, vR; varying float vS; // vR: parete (0 o 1), altezza dalla base della parete, altezza della parete. vS: strada lungo la parete
  float taglio(float a, float v){ float f = max(fwidth(v), .006); return smoothstep(a - f, a + f, v); }
  void main(){
    vec3 n = normalize(vN);
    float g1 = rumore(vP.xz * 2.6 + 5.0), g2 = rumore(vP.xz * 8.0), g3 = rumore(vP.xz * 30.0);
    // Prati di primavera, macchia, e il calcare che affiora
    vec3 t = mix(vec3(.36, .45, .15), vec3(.55, .56, .21), taglio(.5, g1 * .6 + g2 * .4));
    t = mix(t, vec3(.24, .35, .15), taglio(.6, rumore(vP.zx * 5.0 + 31.0) * .65 + g3 * .35));
    t = mix(t, vec3(.72, .66, .52), taglio(.70, rumore(vP.xz * vec2(7.0, 4.0) + 77.0) * .7 + g3 * .3));
    t = mix(vec3(.62, .57, .44), t, smoothstep(.02, .10, vP.y + (g2 - .5) * .05));
    if (vR.x > .5) {
      // Le pareti: strati orizzontali, colature scure, macchie d'ocra
      float strati = rumore(vec2(vS * 1.2, vP.y * 16.0)) * .6 + rumore(vec2(vS * 5.0, vP.y * 34.0)) * .4;
      vec3 r = mix(vec3(.82, .75, .60), vec3(.67, .57, .42), taglio(.54, strati));
      r = mix(r, vec3(.70, .48, .29), taglio(.66, rumore(vec2(vS, vP.y) * vec2(2.4, 3.6) + 17.0)) * .6);
      r = mix(r, vec3(.50, .47, .42), taglio(.63, rumore(vec2(vS * 13.0, vP.y * 1.6))) * .55);
      t = r;
      #ifdef TOMBE
      // Le tombe: bocche scavate a mano nella roccia, ognuna diversa, a gruppi sparsi e mai in fila perfetta
      const vec2 CELLA = vec2(.135, .15);
      float lato = step(0.0, vN.x) * 13.0;
      vec2 q = vec2(vS + (rumore(vec2(vS * 9.0, vR.y * 30.0)) - .5) * .02, vR.y - .05 + (rumore(vec2(vS * 1.4, 9.0 + lato)) - .5) * .07 + (rumore(vec2(vR.y * 40.0, vS * 40.0)) - .5) * .009) / CELLA;
      q.x += caso(vec2(floor(q.y), lato)) * 7.0;
      vec2 k = floor(q), mezza = vec2(.13 + .11 * caso(k + 3.0), .15 + .13 * caso(k + 9.0));
      vec2 f = abs(fract(q) - .5 - (vec2(caso(k + 21.0), caso(k + 27.0)) - .5) * (.86 - mezza * 2.0)), fw = fwidth(vec2(vS, vR.y) / CELLA) * .8;
      float qui = step(.5, caso(k + lato)) * step(.47, rumore(vec2(vS * .9 + lato * 3.0, 4.0 + k.y * .35))) * step(0.0, k.y) * step((k.y + 1.0) * CELLA.y + .03, vR.z);
      vec2 orlo = 1.0 - smoothstep(mezza + .05 - fw, mezza + .05 + fw, f), buco = 1.0 - smoothstep(mezza - fw, mezza + fw, f);
      r = mix(r, r * 1.13, orlo.x * orlo.y * qui);
      t = mix(r, vec3(.17, .115, .09) * (1.0 + .9 * smoothstep(.75, .25, fract(q.y))), buco.x * buco.y * qui);
      #endif
      t *= .82 + .22 * smoothstep(0.0, .16, vR.y);
    }
    t *= .93 + .14 * g3;
    vec3 c = tempera(t, n) * (.74 + .3 * smoothstep(.0, 1.2, vP.y));
    c = aria(c, vP);
    ${FINE}
  }`


/** Un posto per una forma ripetuta: dove, quanto grande (largo, alto), girata di quanto, di che colore. */
export type Posto = { p: number[]; s: number[]; r?: number; c?: string }
/** Mette insieme forme semplici, ognuna col suo colore. */
export const unisci = (parti: [THREE.BufferGeometry, string][]) => {
  const pos: number[] = [], nor: number[] = [], col: number[] = []
  for (const [p, c] of parti) {
    const q = p.index ? p.toNonIndexed() : p, tinta = new THREE.Color(c).toArray()
    pos.push(...(q.attributes.position.array as Float32Array))
    nor.push(...(q.attributes.normal.array as Float32Array))
    for (let i = 0; i < q.attributes.position.count; i++) col.push(...tinta)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute("aCol", new THREE.Float32BufferAttribute(col, 3))
  return g
}

/** Una riga del terreno: i punti del profilo a una certa strada lungo la parete. */
export type Riga = { lungo: number; p: number[][] }
/** Da dove si guarda: posizione, punto guardato, apertura. */
type Vista = { da: [number, number, number]; mira: [number, number, number]; fov: number }

export abstract class Paesaggio {
  private r: THREE.WebGLRenderer
  protected s = new THREE.Scene()
  private cam = new THREE.PerspectiveCamera(40, 1, 0.05, 60)
  private u = { uT: { value: 0 }, uSu: { value: 1 } }
  /** Quello che si sposta: a ogni disegno riceve i secondi e rimette a posto i suoi pezzi. */
  protected mobili: ((t: number) => void)[] = []
  private largo = 1
  private alto = 1
  /** Rotazione data dal dito, in gradi. */
  giro = 0
  /** 1 = nitidezza piena. Si abbassa da sola sui telefoni che non tengono il passo. */
  qualita = 1
  /** Le inquadrature: schermo stretto (telefono) e largo. */
  protected abstract viste: { stretta: Vista; larga: Vista }

  constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: !DEBOLE, powerPreference: DEBOLE ? "default" : "high-performance" })
    this.r.outputColorSpace = THREE.SRGBColorSpace
  }

  protected abstract costruisci(): void

  async prepara() {
    this.creaCielo()
    this.costruisci()
    await this.r.compileAsync(this.s, this.cam)
    return this
  }

  protected mat(vs: string, fs: string, extra: THREE.ShaderMaterialParameters = {}) {
    return new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: COMUNE + vs, fragmentShader: COMUNE + fs, ...extra })
  }
  protected metti(g: THREE.BufferGeometry, m: THREE.Material) {
    const o = new THREE.Mesh(g, m)
    o.frustumCulled = false
    this.s.add(o)
    return o
  }

  private creaCielo() {
    const m = this.mat(
      `varying vec3 vD; void main(){ vD = position; gl_Position = (projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0)).xyww; }`,
      `varying vec3 vD; void main(){
        vec3 d = normalize(vD), c = cielo(max(0.0, d.y));
        // Nuvole lunghe e piatte, ferme
        vec2 p = vec2(atan(d.x, -d.z) * 1.6, d.y * 9.0);
        c = mix(c, vec3(.97, .94, .86), smoothstep(.56, .62, rumore(p + 3.0) * .62 + rumore(p * 2.6 + 7.0) * .38) * .6 * smoothstep(.05, .16, d.y));
        ${FINE}
      }`,
      { side: THREE.BackSide, depthWrite: false, depthTest: false },
    )
    this.metti(new THREE.SphereGeometry(20, 24, 16), m).renderOrder = -1
  }

  /** Il terreno a strisce, una per tratto del profilo: così lo spigolo fra prato e parete resta netto. pareti = quali tratti sono di roccia. */
  protected terreno(gruppi: { righe: Riga[]; rovescia?: boolean }[], pareti: boolean[], tombe = false) {
    const pos: number[] = [], roc: number[] = [], nor: number[] = [], lun: number[] = [], ind: number[] = []
    gruppi.forEach(({ righe, rovescia }, seme) => pareti.forEach((parete, tratto) => {
      const n = parete ? 2 : 5, qui: number[] = [], lati: number[] = [], inizio = pos.length / 3
      righe.forEach(({ lungo, p }, j) => {
        const a = p[tratto], b = p[tratto + 1], su = b[1] - a[1]
        for (let i = 0; i <= n; i++) {
          const t = i / n, gobba = parete ? 0 : (rumore(lungo * 3 + seme * 18, tratto * 5 + t * 3) - 0.5) * 0.09 * Math.sin(t * Math.PI)
          qui.push(a[0] + (b[0] - a[0]) * t, a[1] + su * t + gobba, a[2] + (b[2] - a[2]) * t)
          roc.push(parete ? 1 : 0, su * t, su)
          lun.push(lungo)
          if (j < righe.length - 1 && i < n) {
            const k = j * (n + 1) + i, giu = k + n + 1
            lati.push(...(rovescia ? [k, giu, k + 1, k + 1, giu, giu + 1] : [k, k + 1, giu, k + 1, giu + 1, giu]))
          }
        }
      })
      const g = new THREE.BufferGeometry()
      g.setAttribute("position", new THREE.Float32BufferAttribute(qui, 3))
      g.setIndex(lati)
      g.computeVertexNormals()
      for (const v of qui) pos.push(v)
      for (const v of g.attributes.normal.array) nor.push(v)
      for (const v of lati) ind.push(v + inizio)
    }))
    const g = new THREE.BufferGeometry()
    for (const [nome, dati, n] of [["position", pos, 3], ["normal", nor, 3], ["aRoccia", roc, 3], ["aLungo", lun, 1]] as const) g.setAttribute(nome, new THREE.Float32BufferAttribute(dati, n))
    g.setIndex(ind)
    this.metti(g, this.mat(
      `attribute vec3 aRoccia; attribute float aLungo; varying vec3 vP, vN, vR; varying float vS;
      void main(){ vP = position; vN = normal; vR = aRoccia; vS = aLungo; vec4 p = vec4(vP, 1.0); p.y *= uSu; gl_Position = projectionMatrix * viewMatrix * p; }`,
      (tombe ? "\n#define TOMBE\n" : "") + TERRA, { side: THREE.DoubleSide }))
  }

  /** Una forma ripetuta, con colore e luce propri. extra = come si muove (p nella scena, position nella forma). */
  protected semina(g: THREE.BufferGeometry, posti: Posto[], corpo: string, extra = "", altro: THREE.ShaderMaterialParameters = {}) {
    const f = new THREE.InstancedMesh(g, this.mat(
      `attribute vec3 aTinta; ${g.attributes.aCol ? "attribute vec3 aCol;" : ""} varying vec3 vP, vN, vC; varying float vY;
      void main(){
        vC = aTinta${g.attributes.aCol ? " * aCol" : ""}; vY = position.y; vN = normalize(mat3(instanceMatrix) * normal);
        vec4 p = instanceMatrix * vec4(position, 1.0); vec3 piede = instanceMatrix[3].xyz; ${extra}
        vP = p.xyz; p.y += piede.y * (uSu - 1.0); p.xyz = mix(vec3(piede.x, piede.y * uSu, piede.z), p.xyz, smoothstep(.55, 1.0, uSu));
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
      `varying vec3 vP, vN, vC; varying float vY; void main(){ vec3 c = vC, n = normalize(vN); ${corpo} c = aria(c, vP); ${FINE} }`,
      { side: g.attributes.aCol ? THREE.DoubleSide : THREE.FrontSide, ...altro },
    ), posti.length)
    const o = new THREE.Object3D(), tinte = new Float32Array(posti.length * 3)
    posti.forEach((q, i) => {
      o.position.set(q.p[0], q.p[1], q.p[2])
      o.scale.set(q.s[0], q.s[1], q.s[0])
      o.rotation.y = q.r ?? 0
      o.updateMatrix()
      f.setMatrixAt(i, o.matrix)
      new THREE.Color(q.c ?? "#ffffff").toArray(tinte, i * 3)
    })
    g.setAttribute("aTinta", new THREE.InstancedBufferAttribute(tinte, 3))
    f.frustumCulled = false
    this.s.add(f)
    return f
  }

  /** Quello che vola: posa rimette a posto ogni pezzo a ogni disegno. */
  protected vola(g: THREE.BufferGeometry, quanti: number, corpo: string, extra: string, posa: (o: THREE.Object3D, i: number, t: number) => void) {
    const f = this.semina(g, Array.from({ length: quanti }, () => ({ p: [0, 0, 0], s: [1, 1] })), corpo, extra), o = new THREE.Object3D()
    this.mobili.push((t) => {
      for (let i = 0; i < quanti; i++) {
        posa(o, i, t)
        o.updateMatrix()
        f.setMatrixAt(i, o.matrix)
      }
      f.instanceMatrix.needsUpdate = true
    })
  }

  /** Alberi e cespugli: ciuffi di palle, più chiari in cima. */
  protected chiome(posti: Posto[], corpo = "") {
    const palla = (r: number, x: number, y: number, z: number): [THREE.BufferGeometry, string] => [new THREE.SphereGeometry(r, 8, 6).translate(x, y, z), "#ffffff"]
    const g = unisci([palla(1, 0, 0.9, 0), palla(0.72, 0.68, 0.66, 0.3), palla(0.68, -0.6, 0.7, -0.3), palla(0.6, 0.05, 1.5, 0.1)])
    g.deleteAttribute("aCol")
    return this.semina(g, posti, corpo + "c = tempera(c, normalize(n + vec3(0.0, .25, 0.0))) * mix(.62, 1.08, smoothstep(.1, 1.9, vY));")
  }
  protected massi(posti: Posto[]) {
    return this.semina(new THREE.IcosahedronGeometry(1, 1), posti, "c = tempera(c, n);")
  }

  misura(w: number, h: number) {
    this.largo = w
    this.alto = h
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, DEBOLE ? 1.25 : w < 700 ? 2 : 1.5) * this.qualita)
    this.r.setSize(w, h, false)
    this.cam.aspect = w / h
  }

  /** tempo = secondi; entrata = 0..1: si parte dall'alto, sulla mappa piatta, poi il luogo spunta e la camera ci scende dentro. */
  disegna(tempo: number, entrata: number) {
    this.u.uT.value = tempo
    for (const m of this.mobili) m(tempo)
    const k = passo(0, 1, entrata), stretta = this.alto > this.largo, v = stretta ? this.viste.stretta : this.viste.larga
    this.u.uSu.value = 0.02 + 0.98 * passo(0.05, 0.75, entrata)
    const fra = (a: number, b: number) => a + (b - a) * k
    const mira = [v.mira[0], fra(0, v.mira[1]), fra(v.mira[2] + 2.4, v.mira[2])]
    const g = ((this.giro + Math.sin(tempo * 0.25) * 1.6 * k) * Math.PI) / 180, dx = fra(0, v.da[0] - mira[0]), dz = fra(v.da[2] + 1.2, v.da[2]) - mira[2]
    this.cam.position.set(mira[0] + dx * Math.cos(g) + dz * Math.sin(g), fra(v.da[1] + 4, v.da[1]), mira[2] + dz * Math.cos(g) - dx * Math.sin(g))
    this.cam.lookAt(mira[0], mira[1], mira[2])
    this.cam.fov = v.fov
    // La scena sta un po' più in alto (o a destra), per lasciare posto alla scheda.
    this.cam.setViewOffset(this.largo, this.alto, stretta ? 0 : -this.largo * 0.07, stretta ? this.alto * 0.12 : 0, this.largo, this.alto)
    this.cam.updateProjectionMatrix()
    this.r.render(this.s, this.cam)
  }

  chiudi() {
    this.s.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.geometry.dispose()
      ;(o.material as THREE.Material).dispose()
    })
    this.r.dispose()
    // Il luogo si ricostruisce a ogni visita: il telefono deve liberare subito la memoria.
    this.r.forceContextLoss()
  }
}
```

**`src/sezioni/privati/luoghi/gola.ts`**

```ts
// Una gola iblea: due versanti a gradoni di calcare e il fiume in mezzo. La usano Pantalica (anapo.ts) e Cavagrande (cavagrande.ts).
import * as THREE from "three"
import { DEBOLE } from "@/servizi/leggero"
import { FINE, rumore } from "@/sezioni/privati/scena3d/stile"
import { Paesaggio } from "./paesaggio"

/** La gola va da z = DAVANTI (alle spalle di chi guarda) a z = FONDO. */
const DAVANTI = 6.4
export const FONDO = -13

const ACQUA = /* glsl */ `
  varying vec3 vP; varying float vL, vG, vF; // vL: -1 e 1 sulle rive; vG: quanto è un laghetto; vF: cascatella
  void main(){
    float riva = abs(vL), z = vP.z - uT * .34;
    // Pennellate lunghe che scendono con la corrente, più svelte in mezzo; nei laghetti l'acqua è quasi ferma
    float o = mix(rumore(vec2(vL * 4.0 + 3.0, z * 2.6)) * .5 + rumore(vec2(vL * 9.0, (vP.z - uT * .5) * 6.0)) * .5,
      rumore(vec2(vP.x * 5.0 + sin(uT * .3) * .4, vP.z * 9.0 - uT * .25)) * .6 + rumore(vec2(vP.x * 11.0, vP.z * 19.0 - uT * .5)) * .4, vG);
    vec3 c = mix(mix(vec3(.05, .34, .36), vec3(.02, .40, .42), vG), mix(vec3(.24, .58, .48), vec3(.36, .74, .62), vG), smoothstep(.25, 1.0, riva));
    c = mix(c, c * 1.45 + .03, smoothstep(.55, .6, o) * mix(1.0, .55, vG));
    c = mix(c, c * .78, smoothstep(.40, .35, o) * mix(1.0, .6, vG));
    // Le rapide: qua e là l'acqua si increspa di bianco
    float rapida = smoothstep(.56, .74, rumore(vec2(vP.z * 1.1 + 8.0, 2.0))) * (1.0 - vG);
    c = mix(c, vec3(.90, .95, .88), smoothstep(.62, .68, rumore(vec2(vL * 7.0, (vP.z - uT * .62) * 9.0))) * rapida * .85);
    c = mix(c, vec3(.86, .92, .82), smoothstep(.80, .9, riva + (rumore(vec2(vP.z * 13.0 - uT * .8, 1.0)) - .5) * .22) * .6 * (1.0 - vG * .6));
    // Le cascatelle fra un laghetto e l'altro, e la schiuma ai loro piedi
    float fili = rumore(vec2(vP.x * 26.0, vP.y * 5.0 + uT * 2.4)) * .6 + rumore(vec2(vP.x * 55.0, vP.y * 9.0 + uT * 3.2)) * .4;
    c = mix(c, mix(vec3(.38, .68, .68), vec3(.95, .98, .95), smoothstep(.36, .54, fili)), smoothstep(.1, .5, vF));
    c = aria(c, vP);
    ${FINE}
  }`

type Punto = [number, number]
export type Forma = {
  /** x del fiume a una certa z. */
  fiume: (z: number) => number
  /** Mezza larghezza dell'acqua, e quota dell'acqua. */
  mezza: (z: number) => number
  livello: (z: number) => number
  /** 0 = acqua che corre, 1 = laghetto. */
  lago: (z: number) => number
  /** Il profilo di un versante, dall'acqua all'altopiano: distanza dalla riva, altezza, gradone (0 = nessuno).
   * Fra due punti dello stesso gradone c'è una parete di roccia, altrove il terreno è verde. */
  profilo: number[][]
  /** Quanto le pareti cambiano altezza lungo la gola: la più bassa e la più alta, rispetto al profilo. */
  pareti: [number, number]
  tombe?: boolean
}

export abstract class Gola extends Paesaggio {
  protected abstract forma: Forma

  /** Il profilo a una certa z, irregolare come la roccia vera. verso = -1 riva sinistra, 1 riva destra. */
  private versante(z: number, verso: number): Punto[] {
    const { profilo, pareti: [bassa, alta] } = this.forma, seme = verso > 0 ? 40 : 0, gradoni = [0, 1, 2, 3]
    const largo = gradoni.map((g) => (g ? (rumore(z * 0.8 + seme, g * 7.3) - 0.5) * 0.62 + (rumore(z * 4.5 + seme, g * 3.1) - 0.5) * 0.13 + (rumore(z * 14 + seme, g) - 0.5) * 0.035 : 0))
    // Qua e là la parete si abbassa e lascia passare il verde
    const parete = gradoni.map((g) => Math.min(alta, Math.max(bassa, rumore(z * 0.55 + seme, g * 11.7 + 3) * 2.1 - 0.15)))
    const m = this.forma.mezza(z), l = this.forma.livello(z)
    let prima = 0
    return profilo.map(([d, h, g], i) => {
      let y = h + (i > 1 ? (rumore(z * 0.6 + seme, i * 1.7) - 0.5) * 0.12 : 0)
      if (i && g && profilo[i - 1][2] === g) y = prima + (h - profilo[i - 1][1]) * parete[g]
      prima = y
      // Vicino all'acqua il terreno segue la forma della riva, più su sempre meno
      return [d + largo[g] + m * Math.max(0.35, 1 - i * 0.12) + (i ? 0 : (rumore(z * 2.4 + seme, 5) - 0.5) * 0.1), y + l]
    })
  }
  /** Un punto del terreno: riva, z, tratto del profilo e quanto si è avanti nel tratto (0..1). */
  protected suolo(verso: number, z: number, tratto: number, t: number): [number, number, number] {
    const p = this.versante(z, verso), [a, b] = [p[tratto], p[tratto + 1]]
    return [this.forma.fiume(z) + verso * (a[0] + (b[0] - a[0]) * t), a[1] + (b[1] - a[1]) * t, z]
  }

  protected creaVersanti() {
    const n = DEBOLE ? 220 : 400, { profilo } = this.forma
    this.terreno([-1, 1].map((verso) => ({
      rovescia: verso < 0,
      righe: Array.from({ length: n + 1 }, (_, j) => {
        // Più fitto vicino a chi guarda
        const z = DAVANTI + (FONDO - DAVANTI) * Math.pow(j / n, 1.25), x = this.forma.fiume(z)
        return { lungo: z, p: this.versante(z, verso).map(([d, h]) => [x + verso * d, h, z]) }
      }),
    })), profilo.slice(1).map((p, i) => p[2] > 0 && p[2] === profilo[i][2]), this.forma.tombe)
  }

  protected creaFiume() {
    const righe = 420, pos: number[] = [], lat: number[] = [], che: number[] = [], ind: number[] = [], { fiume, livello, lago } = this.forma
    for (let j = 0; j <= righe; j++) {
      const z = DAVANTI + (FONDO - DAVANTI) * Math.pow(j / righe, 1.2), y = livello(z), cade = Math.abs(livello(z + 0.02) - livello(z - 0.02)) / 0.04
      const riva = [this.versante(z, -1)[0][0] + 0.07, this.versante(z, 1)[0][0] + 0.07]
      for (let i = 0; i <= 6; i++) {
        const l = i / 3 - 1
        pos.push(fiume(z) + l * riva[l < 0 ? 0 : 1], y + 0.004, z)
        lat.push(l)
        che.push(lago(z), cade)
        if (j < righe && i < 6) ind.push(j * 7 + i, j * 7 + i + 1, j * 7 + i + 7, j * 7 + i + 1, j * 7 + i + 8, j * 7 + i + 7)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute("aLato", new THREE.Float32BufferAttribute(lat, 1))
    g.setAttribute("aChe", new THREE.Float32BufferAttribute(che, 2))
    g.setIndex(ind)
    this.metti(g, this.mat(
      `attribute float aLato; attribute vec2 aChe; varying vec3 vP; varying float vL, vG, vF;
      void main(){ vP = position; vL = aLato; vG = aChe.x; vF = aChe.y; gl_Position = projectionMatrix * viewMatrix * vec4(position.x, position.y * uSu, position.z, 1.0); }`, ACQUA))
  }
}
```

**`src/sezioni/privati/luoghi/anapo.ts`**

```ts
// La valle dell'Anapo a Pantalica: gole di calcare a gradoni con le tombe scavate nella roccia, il fiume in fondo.
// Si muovono solo l'acqua e i fiori: orchidee selvatiche ed erica rupicola, che dondolano o volano col vento (andrea, 29/12).
import * as THREE from "three"
import { DEBOLE } from "@/servizi/leggero"
import { caso, passo, rumore } from "@/sezioni/privati/scena3d/stile"
import { erica, orchidea, petalo } from "./fiori"
import { FONDO, Gola } from "./gola"
import { unisci, type Posto } from "./paesaggio"

const fiume = (z: number) => 0.62 * Math.sin(z * 0.62 + 0.5) + 0.24 * Math.sin(z * 1.35 + 1.9)

export class Scena extends Gola {
  protected forma = {
    fiume, mezza: () => 0.17, livello: () => 0, lago: () => 0,
    profilo: [[0, -0.04, 0], [0.18, 0.06, 0], [0.6, 0.13, 0], [0.88, 0.34, 1], [0.93, 0.8, 1], [1.28, 1.02, 2], [1.33, 1.5, 2], [1.75, 1.72, 3], [1.8, 2.12, 3], [2.5, 2.28, 0], [9, 2.7, 0]],
    pareti: [0.18, 1.25] as [number, number], tombe: true,
  }
  protected viste = {
    stretta: { da: [fiume(5.05), 1.62, 5.05], mira: [fiume(1.2) * 0.45, 0.98, 0], fov: 50 },
    larga: { da: [fiume(5.05), 1.62, 5.05], mira: [fiume(1.2) * 0.45, 0.92, 0], fov: 36 },
  } as Gola["viste"]

  protected costruisci() {
    this.creaVersanti()
    this.creaFiume()
    this.creaVerde()
    this.creaFiori()
  }

  /** Platani e salici lungo l'acqua, lecci e macchia sui gradoni, cuscini di erica ai piedi e in cima alle pareti, massi nel fiume. */
  private creaVerde() {
    const alberi: Posto[] = [], macchia: Posto[] = [], cuscini: Posto[] = [], massi: Posto[] = []
    const z = (i: number, k: number) => 4.6 + (FONDO - 4.6) * Math.pow(caso(i, k), 1.5)
    for (let i = 0; i < (DEBOLE ? 60 : 110); i++) {
      const q = z(i, 1), k = 0.75 + caso(i, 3) * 0.6
      if (q > 3.6) continue
      alberi.push({ p: this.suolo(i % 2 ? 1 : -1, q, 1, 0.25 + caso(i, 2) * 0.7), s: [0.085 * k, 0.11 * k], r: caso(i, 4) * 6, c: ["#8aa544", "#a3b552", "#6f9040", "#7b9a4a"][i % 4] })
    }
    for (let i = 0; i < (DEBOLE ? 420 : 900); i++) {
      const q = z(i, 11), tratto = [2, 4, 6, 8, 9][Math.floor(caso(i, 12) * 5)], p = this.suolo(i % 2 ? 1 : -1, q, tratto, tratto === 9 ? caso(i, 13) * 0.4 : 0.1 + caso(i, 13) * 0.8)
      if (rumore(p[0] * 2.4 + 9, q * 2.4) < 0.4) continue
      const k = 0.55 + caso(i, 14) * 0.9
      macchia.push({ p, s: [0.05 * k, 0.048 * k], r: caso(i, 15) * 6, c: ["#4f6a35", "#5f7a3e", "#73874a", "#3f5a34", "#8d9a5c"][Math.floor(caso(i, 16) * 5)] })
    }
    for (let i = 0; i < (DEBOLE ? 70 : 130); i++) {
      // Rupicola: sta sull'orlo dei gradoni, appena sopra o sotto la parete
      const q = z(i, 21), tratto = [2, 4, 6, 8][Math.floor(caso(i, 22) * 4)], k = 0.7 + caso(i, 24) * 0.7
      cuscini.push({ p: this.suolo(i % 2 ? 1 : -1, q, tratto, caso(i, 23) < 0.5 ? 0.04 : 0.94), s: [0.042 * k, 0.03 * k], r: caso(i, 25) * 6, c: ["#d8558f", "#e77fae", "#c4457f"][i % 3] })
    }
    for (let i = 0; i < 46; i++) {
      const q = 4.8 - caso(i, 31) * 10, v = i % 2 ? 1 : -1, k = 0.4 + caso(i, 33) * 0.9
      const riva = this.suolo(v, q, 0, 0.1 + caso(i, 32) * 0.7)
      massi.push({ p: [riva[0], 0.0, q], s: [0.05 * k, 0.034 * k], r: caso(i, 34) * 6, c: ["#d9cdb2", "#c4b799", "#aaa08a"][i % 3] })
    }
    this.chiome(alberi)
    this.chiome(macchia)
    // L'erica: rosa con il verde che traspare
    this.chiome(cuscini, "c = mix(c, vec3(.20, .30, .12), smoothstep(.56, .62, rumore(vP.xy * 90.0 + vP.z * 70.0)) * .7);")
    this.massi(massi)
  }

  /** Le orchidee e l'erica vicine a chi guarda, che dondolano, e quelle che il vento porta in giro per la valle. */
  private creaFiori() {
    const vivo = "if (!gl_FrontFacing) n = -n; c *= .62 + .5 * smoothstep(-.3, .8, dot(n, normalize(SOLE))) + .12 * n.z;"
    const dondola = "float alza = position.y * instanceMatrix[1].y; p.x += sin(uT * 1.2 + piede.z * 4.0 + piede.x * 2.0) * alza * alza * .55 + sin(uT * 2.3 + piede.x * 7.0) * alza * .035;"
    // Una pianta di orchidea: stelo, due foglie alla base, tre fiori
    const pianta: [THREE.BufferGeometry, string][] = [[new THREE.CylinderGeometry(0.05, 0.07, 4.4, 5).translate(0, 2.2, 0), "#7f9a45"]]
    for (const g of [35, -50, 160]) pianta.push([petalo(2.1, 0.42, 0, 0, 0.7).rotateX(0.5).rotateY((g * Math.PI) / 180), "#6f9140"])
    for (const [x, y, z, k] of [[0.35, 2.7, 0.15, 0.8], [-0.35, 3.45, 0.15, 0.72], [0.12, 4.3, 0.1, 0.6]]) for (const [g, c] of orchidea()) pianta.push([g.scale(k, k, k).translate(x, y, z), c])
    const orchidee: Posto[] = [], ericaFitta: Posto[] = []
    for (let i = 0; i < 26; i++) {
      const v = i % 2 ? 1 : -1, q = 4.35 - caso(i, 41) * 2.4, k = 0.03 + caso(i, 43) * 0.016
      orchidee.push({ p: this.suolo(v, q, caso(i, 44) < 0.6 ? 1 : 2, 0.2 + caso(i, 42) * 0.75), s: [k, k], r: (caso(i, 45) - 0.5) * 1.2 })
    }
    for (let i = 0; i < 60; i++) {
      // A ciuffi di cinque rametti
      const c = Math.floor(i / 5), v = c % 2 ? 1 : -1, q = 4.3 - caso(c, 51) * 2.6, [x, y, z] = this.suolo(v, q, 2, 0.55 + caso(c, 52) * 0.4)
      ericaFitta.push({ p: [x + (caso(i, 53) - 0.5) * 0.09, y - 0.01, z + (caso(i, 54) - 0.5) * 0.09], s: [0.055 + caso(i, 55) * 0.025, 0.06 + caso(i, 56) * 0.03], r: i })
    }
    this.semina(unisci(pianta), orchidee, vivo, dondola)
    this.semina(unisci(erica()), ericaFitta, vivo, dondola)

    // Pochi fiori in volo: attraversano la valle da sinistra a destra, girando su se stessi, e ricominciano
    const n = DEBOLE ? 5 : 8
    for (const [forma, seme, grande] of [[unisci(orchidea()), 60, 0.05], [unisci(erica().map(([g, c]) => [g.translate(0, -1.1, 0), c])), 80, 0.043]] as const)
      this.vola(forma, n, vivo, "", (o, i, t) => {
        const k = (caso(i, seme) + i / n + t * (0.032 + caso(i, seme + 1) * 0.014)) % 1, lontano = caso(i, seme + 2)
        const z = 3.5 - lontano * 2.6, mezzo = 1.1 + lontano * 1.4, fase = caso(i, seme + 3) * 6
        o.position.set(fiume(z) * 0.4 + (k * 2 - 1) * mezzo, 0.95 + caso(i, seme + 4) + Math.sin(t * 0.7 + fase) * 0.13 + Math.sin(k * 7 + fase) * 0.16, z + Math.sin(k * 5 + fase) * 0.25)
        o.rotation.set(Math.sin(t * 0.6 + fase) * 0.7 - 0.2, Math.sin(t * 0.45 + fase * 2) * 0.9, fase + t * (i % 2 ? 0.5 : -0.4))
        // Nascono e svaniscono piccoli, senza comparire di colpo
        o.scale.setScalar(grande * (0.75 + caso(i, seme + 5) * 0.5) * passo(0, 0.08, k) * passo(1, 0.92, k) + 1e-5)
      })
  }
}
```

**`src/sezioni/privati/luoghi/fiori.ts`**

```ts
// Le orchidee selvatiche e l'erica, costruite petalo per petalo, e il loro volo. Le usa la valle dell'Anapo.
import * as THREE from "three"

/** Un petalo: goccia piatta che parte dal centro, lunga e larga quanto si dice, girata di tanti gradi e un po' piegata. */
export const petalo = (lungo: number, largo: number, gradi: number, z = 0, piega = 0.25) => {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(largo * 0.9, lungo * 0.25, largo * 0.75, lungo * 0.9, 0, lungo)
  s.bezierCurveTo(-largo * 0.75, lungo * 0.9, -largo * 0.9, lungo * 0.25, 0, 0)
  const g = new THREE.ShapeGeometry(s, 7), p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, z - piega * (p.getY(i) / lungo) ** 2)
  g.computeVertexNormals()
  return g.rotateZ((gradi * Math.PI) / 180)
}
/** Un'orchidea selvatica (Ophrys): tre sepali rosa, due petali piccoli, il labello bruno e vellutato con l'orlo giallo. Raggio 1, guarda verso z. */
export const orchidea = () => [
  [petalo(1, 0.42, 0), "#f0a3cb"], [petalo(0.98, 0.42, 112), "#e98fc0"], [petalo(0.98, 0.42, -112), "#e98fc0"],
  [petalo(0.55, 0.2, 52, 0.05), "#c9508f"], [petalo(0.55, 0.2, -52, 0.05), "#c9508f"],
  [petalo(1.0, 0.56, 180, 0.08, 0.1), "#e8bd3f"], [petalo(0.88, 0.45, 180, 0.11, 0.1), "#5b2a1d"],
  [petalo(0.42, 0.2, 180, 0.14, 0.02).translate(0, -0.18, 0), "#a9b6d6"], [new THREE.SphereGeometry(0.13, 7, 5).translate(0, 0.04, 0.1), "#cfd86a"],
] as [THREE.BufferGeometry, string][]
/** Un rametto di erica: campanelle rosa attorno a uno stelo con le foglioline. Alto circa 2, parte da y = 0. */
export const erica = () => {
  const parti: [THREE.BufferGeometry, string][] = [[new THREE.CylinderGeometry(0.035, 0.05, 1.9, 5).translate(0, 0.95, 0), "#6d5a35"]]
  for (let i = 0; i < 9; i++) parti.push([new THREE.ConeGeometry(0.045, 0.42, 4).translate(0, 0.21, 0).rotateZ(1.0).rotateY(i * 2.4).translate(0, 0.12 + i * 0.1, 0), i % 2 ? "#5f7f3c" : "#4d6d35"])
  for (let i = 0; i < 15; i++) {
    const g = new THREE.SphereGeometry(0.15, 7, 5).scale(0.85, 1.25, 0.85).translate(0, -0.13, 0).rotateZ(0.75).translate(0.2, 0, 0).rotateY(i * 2.4)
    parti.push([g.translate(0, 0.88 + i * 0.077, 0), ["#e2559b", "#f07fb6", "#cf3f86"][i % 3]])
  }
  return parti
}
```

**`src/sezioni/privati/luoghi/noto-antica.ts`**

```ts
// Noto Antica: il laghetto tondo con la cascata, nella Cava Carosello, chiuso da un anfiteatro di calcare e verde (andrea, 29/12).
// Sull'altopiano, una torre in rovina ricorda la città vecchia. Si muovono solo l'acqua e tre libellule.
import * as THREE from "three"
import { DEBOLE } from "@/servizi/leggero"
import { caso, FINE, passo, rumore } from "@/sezioni/privati/scena3d/stile"
import { libellule } from "./libellule"
import { Paesaggio, unisci, type Posto } from "./paesaggio"

/** Raggio del laghetto, e centro in z. */
const R = 1.12
const Z = 0.2
/** Da che parte cade l'acqua: 0 = in fondo, davanti a chi guarda; positivo = a destra. In radianti. */
const SALTO = -0.16
/** Irregolarità attorno al laghetto: gira su un cerchio, così il punto dove il giro si chiude non si vede. */
const giro = (a: number, k: number, seme: number) => rumore(seme + Math.sin(a) * k, seme * 2 + Math.cos(a) * k) - 0.5
/** L'altezza della parete a un certo angolo: alta in fondo e ai lati, bassa davanti, dove si sta a guardare. */
const alta = (a: number) => {
  const davanti = passo(2.0, 1.25, Math.abs(a)), tacca = 0.24 * Math.exp(-(((a - SALTO) / 0.13) ** 2))
  return 0.1 + davanti * (1.38 + giro(a, 3, 9) * 0.5 - tacca)
}
const PROFILO = [[0, -0.05], [0.09, 0.07], [0.3, 0.17], [0.36, 1], [0.72, 1.12], [0.79, 1.5], [1.5, 1.66], [9, 2.0]]
const PARETI = [false, false, true, false, true, false, false]
const profilo = (a: number) => {
  const h = alta(a), dentro = passo(0.5, 0.1, Math.abs(a - SALTO))
  const largo = giro(a, 2.2, 20) * 0.3 + giro(a, 9, 20) * 0.1
  return PROFILO.map(([d, y], i) => {
    // Il secondo gradone sta sopra il primo e davanti sparisce anche lui
    const q = i < 3 ? y : i === 3 ? h : h + (y - 1) * passo(0.2, 1.1, h)
    // Dietro la cascata la parete rientra e la riva non c'è: l'acqua cade nel laghetto
    return [R + d * (i < 3 ? 1 - dentro * 0.75 : 1) + (i > 1 ? largo * (1 - dentro) : 0), q]
  })
}
const punto = (a: number, d: number, y: number): [number, number, number] => [Math.sin(a) * d, y, Z - Math.cos(a) * d]

const LAGO = /* glsl */ `
  varying vec3 vP;
  void main(){
    float r = length(vP.xz - vec2(0.0, ${Z.toFixed(2)})) / ${R.toFixed(2)}, d = length((vP.xz - PIEDE) * vec2(1.0, 1.25));
    vec3 c = mix(vec3(.02, .36, .38), vec3(.33, .70, .56), smoothstep(.55, 1.02, r + (rumore(vP.xz * 5.0) - .5) * .12));
    // L'ombra della parete, in fondo
    c *= mix(.72, 1.0, smoothstep(-.9, -.1, vP.z));
    float o = rumore(vec2(vP.x * 5.0 + sin(uT * .3) * .4, vP.z * 10.0 - uT * .3)) * .6 + rumore(vec2(vP.x * 12.0, vP.z * 22.0 - uT * .6)) * .4;
    c = mix(c, c * 1.4 + .03, smoothstep(.57, .61, o) * .6);
    // I cerchi che partono da dove cade l'acqua
    float onda = d * 5.5 - uT * .85 + (rumore(vP.xz * 7.0) - .5) * .5;
    c = mix(c, vec3(.80, .95, .88), (1.0 - smoothstep(.05, .13, abs(fract(onda) - .5))) * exp(-d * 1.9) * .75);
    c = mix(c, vec3(.96, .99, .95), smoothstep(.34, .10, d + (rumore(vP.xz * 20.0 + uT * vec2(.7, 1.3)) - .5) * .2));
    c = mix(c, vec3(.86, .92, .82), smoothstep(.985, 1.0, r + (rumore(vec2(atan(vP.x, vP.z) * 9.0, uT * .5)) - .5) * .03) * .5);
    c = aria(c, vP);
    ${FINE}
  }`

export class Scena extends Paesaggio {
  protected viste = {
    stretta: { da: [0.25, 1.35, 4.75], mira: [-0.05, 0.78, 0], fov: 46 },
    larga: { da: [0.35, 1.3, 4.9], mira: [-0.05, 0.86, 0], fov: 34 },
  } as Paesaggio["viste"]

  protected costruisci() {
    const n = DEBOLE ? 220 : 380
    this.terreno([{ rovescia: true, righe: Array.from({ length: n + 1 }, (_, j) => {
      const a = -Math.PI + (j / n) * Math.PI * 2
      return { lungo: a * 1.6, p: profilo(a).map(([d, y]) => punto(a, d, y)) }
    }) }], PARETI)
    this.creaAcqua()
    this.creaVerde()
    this.creaTorre()
    libellule(this.vola.bind(this), 3, (i) => [(i - 1) * 0.5, 0.3 + i * 0.09, 0.75 - i * 0.15])
  }

  private creaAcqua() {
    const h = profilo(SALTO)[3][1], piede = punto(SALTO, R - 0.02, 0)
    const lago = new THREE.CircleGeometry(R + 0.12, 72).rotateX(-Math.PI / 2).translate(0, 0.006, Z)
    this.metti(lago, this.mat(`varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      LAGO.replace("PIEDE", `vec2(${piede[0].toFixed(3)}, ${(piede[2] + 0.02).toFixed(3)})`)))
    // La cascata: arriva da dietro lungo la tacca, si piega sull'orlo e scende allargandosi
    const g = new THREE.PlaneGeometry(1, 1, 8, 40), p = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i) - 0.5, v = 1 - uv.getY(i), giu = Math.max(0, (v - 0.22) / 0.78)
      const d = v < 0.22 ? R + 0.36 + (0.22 - v) * 1.9 : R + 0.36 - 0.36 * Math.pow(giu, 0.5) - 0.02, largo = 0.16 + giu * 0.12
      const [x, y, z] = punto(SALTO + (u * largo) / R, d - Math.cos(u * 5) * 0.02, v < 0.22 ? h + 0.03 + (0.22 - v) * 0.1 : (h + 0.03) * (1 - giu * giu * 0.55 - giu * 0.45))
      p.setXYZ(i, x, y, z)
    }
    this.metti(g, this.mat(
      `varying vec3 vP; varying vec2 vU; void main(){ vP = position; vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position.x, position.y * uSu, position.z, 1.0); }`,
      `varying vec3 vP; varying vec2 vU; void main(){
        float v = 1.0 - vU.y, corre = pow(v, .7) * 3.4 - uT * .95, lato = abs(vU.x - .5) * 2.0;
        float o = rumore(vec2(vU.x * 13.0, corre * 1.6)) * .6 + rumore(vec2(vU.x * 27.0, corre * 3.4)) * .4;
        if (lato + (o - .5) * .5 > .93) discard;
        vec3 c = mix(vec3(.50, .78, .80), vec3(.95, .99, .97), smoothstep(.36, .56, o + v * .12));
        c = mix(c, vec3(.36, .66, .70), smoothstep(.36, .3, o) * .6);
        c = aria(c, vP);
        ${FINE}
      }`, { side: THREE.DoubleSide }))
  }

  /** Bosco in alto, edera e capelvenere che pendono dalle pareti, oleandri e massi attorno all'acqua. */
  private creaVerde() {
    const bosco: Posto[] = [], edera: Posto[] = [], oleandri: Posto[] = [], massi: Posto[] = []
    const su = (a: number, tratto: number, t: number) => {
      const p = profilo(a), [q, w] = [p[tratto], p[tratto + 1]]
      return punto(a, q[0] + (w[0] - q[0]) * t, q[1] + (w[1] - q[1]) * t)
    }
    for (let i = 0; i < (DEBOLE ? 380 : 760); i++) {
      const a = (caso(i, 1) - 0.5) * 5.2, tratto = [3, 5, 6, 6][i % 4], t = tratto === 6 ? caso(i, 2) ** 2 * 0.55 : 0.1 + caso(i, 2) * 0.85, k = 0.6 + caso(i, 3) * 0.8
      // Il corso dell'acqua, in alto, resta libero. Davanti niente alberi: coprirebbero il laghetto.
      if (Math.abs(a - SALTO) < (tratto === 3 ? 0.2 : 0.13) || Math.abs(a) > 1.9) continue
      bosco.push({ p: su(a, tratto, t), s: [0.075 * k, 0.082 * k], r: caso(i, 4) * 6, c: ["#4c6b38", "#5b7a40", "#6f8c46", "#3f5f33", "#8aa04e"][Math.floor(caso(i, 5) * 5)] })
    }
    for (let i = 0; i < (DEBOLE ? 130 : 240); i++) {
      // A colate: fitte vicino alla cascata e in certi punti della parete
      const a = i % 3 ? SALTO + (i % 2 ? 1 : -1) * (0.17 + caso(i, 11) * 0.3) : (caso(i, 11) - 0.5) * 3
      if (i % 3 === 0 && rumore(a * 4, 8) < 0.5) continue
      const [x, y, z] = su(a, 2, 1 - caso(i, 12) ** 1.6 * 0.85), k = 0.5 + caso(i, 13) * 0.7
      edera.push({ p: [x, y - 0.03, z + 0.015], s: [0.04 * k, 0.05 * k], r: caso(i, 14) * 6, c: ["#5f8f3c", "#4a7a36", "#7ba348"][i % 3] })
    }
    for (let i = 0; i < 26; i++) {
      const a = (i % 2 ? 1 : -1) * (0.6 + caso(i, 21) * 1.9), k = 0.7 + caso(i, 22) * 0.6
      oleandri.push({ p: su(a, 1, 0.3 + caso(i, 23) * 0.6), s: [0.05 * k, 0.062 * k], r: i, c: "#5f8040" })
    }
    for (let i = 0; i < 60; i++) {
      const a = (caso(i, 31) - 0.5) * 6.2, k = 0.4 + caso(i, 32) * 1.1
      if (Math.abs(a - SALTO) < 0.25) continue
      const [x, y, z] = su(a, i % 3 ? 0 : 1, caso(i, 33))
      massi.push({ p: [x, Math.max(0, y), z], s: [0.065 * k, 0.045 * k], r: caso(i, 34) * 6, c: ["#ddd2b8", "#c8bb9d", "#aba288"][i % 3] })
    }
    this.chiome(bosco)
    this.chiome(edera)
    this.chiome(oleandri, "c = mix(c, vec3(.86, .30, .48), smoothstep(.60, .66, rumore(vP.xy * 70.0 + vP.z * 60.0)));")
    this.massi(massi)
  }

  /** La torre tonda del castello, mezza crollata, e due pezzi di mura. */
  private creaTorre() {
    const torre = new THREE.CylinderGeometry(0.2, 0.23, 0.62, 18, 6, true), p = torre.attributes.position
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.05) p.setY(i, p.getY(i) - (0.18 + 0.16 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 1 + 0.6)) * ((p.getY(i) - 0.05) / 0.26))
    torre.computeVertexNormals()
    const muro = (l: number, h: number, x: number, z: number, r: number): [THREE.BufferGeometry, string] => [new THREE.BoxGeometry(l, h, 0.07).rotateY(r).translate(x, h / 2 - 0.31, z), "#d9bd8c"]
    this.semina(unisci([[torre, "#dcc293"], muro(0.42, 0.3, 0.42, 0.02, 0.2), muro(0.26, 0.2, 0.78, 0.1, 0.35), muro(0.22, 0.36, -0.33, -0.05, -0.2)]), [{ p: [0.92, 1.98, -2.35], s: [1.05, 1.05] }],
      "if (!gl_FrontFacing) { n = -n; c *= .6; } c *= .88 + .2 * rumore(vec2(vP.x * 40.0, vP.y * 60.0)); c = tempera(c, n);")
  }
}
```

**`src/sezioni/privati/luoghi/cavagrande.ts`**

```ts
// Cavagrande del Cassibile: la gola profonda e i laghetti di acqua verde, uno sotto l'altro, uniti da cascatelle.
// Il più grande, davanti, è tondo come l'Uruvu Tunnu (andrea, 29/12). Si muovono solo l'acqua e tre libellule.
import { DEBOLE } from "@/servizi/leggero"
import { caso, passo, rumore } from "@/sezioni/privati/scena3d/stile"
import { FONDO, Gola } from "./gola"
import { libellule } from "./libellule"
import type { Posto } from "./paesaggio"

/** I laghetti: z del centro e raggio. Fra l'uno e l'altro c'è un salto: più lontano = più in alto. */
const LAGHI = [[4.5, 0.5], [2.35, 0.92], [0.66, 0.54], [-0.62, 0.5], [-1.95, 0.56], [-3.5, 0.6]]
const SALTI = LAGHI.slice(1).map(([z, r], i) => (z + r + LAGHI[i][0] - LAGHI[i][1]) / 2)
const ALTI = [0.12, 0.2, 0.15, 0.17, 0.14]
const fiume = (z: number) => 0.34 * Math.sin(z * 0.8 + 2.6) + 0.12 * Math.sin(z * 1.9)
const corda = (z: number, [c, r]: number[]) => (Math.abs(z - c) < r ? Math.sqrt(1 - ((z - c) / r) ** 2) * r : 0)

export class Scena extends Gola {
  protected forma = {
    fiume,
    mezza: (z: number) => Math.max(0.13, ...LAGHI.map((l) => corda(z, l))),
    livello: (z: number) => SALTI.reduce((y, s, i) => y + ALTI[i] * passo(s + 0.05, s - 0.05, z), 0),
    lago: (z: number) => Math.max(0, ...LAGHI.map(([c, r]) => passo(r * 1.02, r * 0.8, Math.abs(z - c)))),
    // Più stretta e più profonda dell'Anapo: lastre chiare attorno all'acqua, poi pareti alte
    profilo: [[0, -0.05, 1], [0.03, 0.07, 1], [0.34, 0.14, 0], [0.62, 0.42, 2], [0.68, 1.05, 2], [1.05, 1.42, 3], [1.12, 2.3, 3], [1.9, 2.75, 0], [9, 3.3, 0]],
    pareti: [0.45, 1.3] as [number, number],
  }
  protected viste = {
    stretta: { da: [0.05, 2.7, 5.9], mira: [0.0, 0.42, 1.0], fov: 50 },
    larga: { da: [0.05, 2.6, 6.1], mira: [0.0, 0.52, 0.9], fov: 37 },
  } as Gola["viste"]

  protected costruisci() {
    this.creaVersanti()
    this.creaFiume()
    this.creaVerde()
    libellule(this.vola.bind(this), 3, (i) => [fiume(2.35) + (i - 1) * 0.45, 0.42 + i * 0.1, 2.9 - i * 0.35])
  }

  /** Lecci fitti sui fianchi, oleandri vicino all'acqua, massi chiari sulle rive. */
  private creaVerde() {
    const lecci: Posto[] = [], oleandri: Posto[] = [], massi: Posto[] = []
    for (let i = 0; i < (DEBOLE ? 520 : 1150); i++) {
      const q = 4.4 + (FONDO - 4.4) * Math.pow(caso(i, 1), 1.45), tratto = [2, 4, 4, 6, 7][Math.floor(caso(i, 2) * 5)], v = i % 2 ? 1 : -1
      const p = this.suolo(v, q, tratto, tratto === 7 ? caso(i, 3) * 0.3 : 0.12 + caso(i, 3) * 0.8), k = 0.6 + caso(i, 4) * 0.8
      if (rumore(p[0] * 2 + 4, q * 2) < 0.34) continue
      lecci.push({ p, s: [0.062 * k, 0.064 * k], r: caso(i, 5) * 6, c: ["#3f5f33", "#4c6b38", "#5b7a40", "#6c8745", "#35532f"][Math.floor(caso(i, 6) * 5)] })
    }
    for (let i = 0; i < 34; i++) {
      const q = 4.2 - caso(i, 11) * 7, k = 0.7 + caso(i, 12) * 0.6
      oleandri.push({ p: this.suolo(i % 2 ? 1 : -1, q, 2, 0.3 + caso(i, 13) * 0.6), s: [0.055 * k, 0.07 * k], r: i, c: ["#5f8040", "#6c8c48"][i % 2] })
    }
    for (let i = 0; i < 70; i++) {
      const q = 4.8 - caso(i, 21) * 9, k = 0.35 + caso(i, 23) * 1.1
      const [x, y] = this.suolo(i % 2 ? 1 : -1, q, 1, 0.1 + caso(i, 22) * 0.8)
      massi.push({ p: [x, y + 0.005, q], s: [0.055 * k, 0.036 * k], r: caso(i, 24) * 6, c: ["#e9e0c9", "#d9cdb2", "#c9bda0"][i % 3] })
    }
    this.chiome(lecci)
    this.chiome(oleandri, "c = mix(c, vec3(.86, .30, .48), smoothstep(.60, .66, rumore(vP.xy * 70.0 + vP.z * 60.0)));")
    this.massi(massi)
  }
}
```

**`src/sezioni/privati/luoghi/libellule.ts`**

```ts
// Le libellule che volano basse sull'acqua: Noto Antica e Cavagrande.
import * as THREE from "three"
import { caso } from "@/sezioni/privati/scena3d/stile"
import { unisci } from "./paesaggio"

/** Una libellula lunga 2, con la testa verso x. */
const libellula = () => {
  const ala = (x: number, giro: number) => new THREE.SphereGeometry(1, 8, 4).scale(0.17, 0.012, 0.62).translate(0, 0.08, 0.62).rotateY(giro).translate(x, 0, 0)
  return unisci([
    [new THREE.CylinderGeometry(0.05, 0.07, 1.5, 6).rotateZ(Math.PI / 2).translate(-0.45, 0, 0), "#1f8fc4"],
    [new THREE.SphereGeometry(0.15, 8, 6).scale(1.4, 1, 1).translate(0.4, 0, 0), "#1a6fa0"], [new THREE.SphereGeometry(0.12, 8, 6).translate(0.68, 0, 0), "#0f4f66"],
    [ala(0.45, 0.2), "#dff3f2"], [ala(0.25, -0.25), "#dff3f2"], [ala(0.45, Math.PI - 0.2), "#dff3f2"], [ala(0.25, Math.PI + 0.25), "#dff3f2"],
  ])
}
export type Volo = (g: THREE.BufferGeometry, quanti: number, corpo: string, extra: string, posa: (o: THREE.Object3D, i: number, t: number) => void) => void

/** centro = attorno a che punto gira ognuna. */
export const libellule = (vola: Volo, quante: number, centro: (i: number) => number[]) =>
  vola(libellula(), quante, "c = tempera(c, vec3(0.0, 1.0, 0.0)) * 1.1;", "p.y += sin(uT * 42.0 + piede.x) * abs(position.z) * .012;", (o, i, t) => {
    // Vanno a scatti: un tratto veloce, poi si fermano a mezz'aria
    const f = t * 0.42 + caso(i, 5) * 9, k = Math.floor(f), s = Math.min(1, (f - k) * 3.2), m = s * s * (3 - 2 * s)
    const meta = (n: number, a: number, r: number) => (caso(n + i * 31, a) - 0.5) * r
    const [x, y, z] = centro(i), da = [meta(k, 1, 0.9), meta(k, 2, 0.16), meta(k, 3, 0.8)], a = [meta(k + 1, 1, 0.9), meta(k + 1, 2, 0.16), meta(k + 1, 3, 0.8)]
    o.position.set(x + da[0] + (a[0] - da[0]) * m, y + da[1] + (a[1] - da[1]) * m + Math.sin(t * 3 + i) * 0.008, z + da[2] + (a[2] - da[2]) * m)
    o.rotation.set(0, Math.atan2(-(a[2] - da[2]), a[0] - da[0]), 0)
    o.scale.setScalar(0.062)
  })
```

**`src/sezioni/privati/luoghi/vendicari.ts`**

```ts
// Vendicari: le vecchie saline con i fenicotteri, la tonnara in rovina con la ciminiera, la torre e il mare (andrea, 29/12).
// Si muovono gli uccelli, poche increspature e la riva del mare.
import * as THREE from "three"
import { DEBOLE } from "@/servizi/leggero"
import { caso, FINE, gabbiano, rumore } from "@/sezioni/privati/scena3d/stile"
import { Paesaggio, unisci, type Posto } from "./paesaggio"

/** Le vasche: larghezza e profondità, e di quanto è girata la scacchiera. Da VICINO alla riva della terra (LONTANO). */
const VASCA = [1.35, 0.78]
const LONTANO = 0.25
const MARE = -2.75
/** Coordinate della scacchiera di un punto, e ritorno. */
const GIRO = 0.12
const inVasca = (x: number, z: number) => [(x * Math.cos(GIRO) - z * Math.sin(GIRO)) / VASCA[0], (x * Math.sin(GIRO) + z * Math.cos(GIRO)) / VASCA[1]]
const daVasca = (u: number, v: number) => {
  const a = u * VASCA[0], b = v * VASCA[1]
  return [a * Math.cos(GIRO) + b * Math.sin(GIRO), -a * Math.sin(GIRO) + b * Math.cos(GIRO)]
}
const argine = (x: number, z: number) => {
  const [u, v] = inVasca(x, z)
  return Math.min((0.5 - Math.abs(((u % 1) + 1) % 1 - 0.5)) * VASCA[0], (0.5 - Math.abs(((v % 1) + 1) % 1 - 0.5)) * VASCA[1])
}

const SUOLO = /* glsl */ `
  varying vec3 vP;
  float taglio(float a, float v){ float f = max(fwidth(v), .004); return smoothstep(a - f, a + f, v); }
  void main(){
    float dist = length(vP - cameraPosition), vicino = exp(-dist * .10);
    float g1 = rumore(vP.xz * 2.4 + 5.0), g2 = rumore(vP.xz * 9.0), g3 = rumore(vP.xz * 32.0);
    // Le vasche: ognuna col suo colore, dall'azzurro al rosa del sale
    vec2 q = vec2(vP.x * ${Math.cos(GIRO).toFixed(4)} - vP.z * ${Math.sin(GIRO).toFixed(4)}, vP.x * ${Math.sin(GIRO).toFixed(4)} + vP.z * ${Math.cos(GIRO).toFixed(4)}) / vec2(${VASCA[0]}, ${VASCA[1]});
    vec2 k = floor(q), f = (.5 - abs(fract(q) - .5)) * vec2(${VASCA[0]}, ${VASCA[1]});
    float bordo = min(f.x, f.y) + (g2 - .5) * .035 + (g3 - .5) * .015, tinta = caso(k + 4.0);
    vec3 acqua = tinta < .34 ? vec3(.36, .64, .68) : tinta < .62 ? vec3(.80, .56, .52) : tinta < .82 ? vec3(.52, .72, .68) : vec3(.86, .70, .60);
    vec3 v = normalize(vP - cameraPosition);
    acqua = mix(acqua, cielo(abs(v.y) + .05), .22 + .3 * pow(1.0 - abs(v.y), 3.0));
    float o = rumore(vec2(vP.x * 5.0 + uT * .16, vP.z * 17.0)) * .6 + rumore(vec2(vP.x * 11.0 - uT * .22, vP.z * 34.0)) * .4;
    acqua = mix(acqua, acqua * 1.16 + .02, smoothstep(.57, .62, o) * vicino);
    acqua = mix(acqua, acqua * .88, smoothstep(.40, .35, o) * vicino);
    // La crosta di sale lungo gli argini
    acqua = mix(acqua, vec3(.97, .93, .86), (1.0 - smoothstep(.07, .14, bordo + (g2 - .5) * .06)) * .8);
    vec3 terra = mix(vec3(.74, .62, .42), vec3(.62, .52, .32), taglio(.52, g2 * .6 + g1 * .4));
    terra = mix(terra, vec3(.58, .28, .22), taglio(.62, rumore(vP.xz * 6.0 + 40.0) * .7 + g3 * .3) * .7);
    vec3 c = mix(terra, acqua, taglio(.05, bordo));
    // La lingua di terra della tonnara: sabbia e macchia bassa
    float lido = taglio(0.0, ${LONTANO.toFixed(2)} - vP.z + (g1 - .5) * .22);
    vec3 prato = mix(vec3(.84, .74, .52), vec3(.52, .54, .24), taglio(.5, g1 * .55 + g2 * .45));
    prato = mix(vec3(.90, .82, .64), prato, smoothstep(0.0, .35, vP.z - (${MARE.toFixed(2)}) + (g2 - .5) * .2));
    c = mix(c, tempera(prato * 1.05, vec3(0.0, 1.0, 0.0)), lido);
    if (bordo < .05 && lido < .5) c = tempera(c * 1.15, vec3(0.0, 1.0, 0.0));
    // Il mare, con la riva che va e viene
    float riva = ${MARE.toFixed(2)} - vP.z + (rumore(vec2(vP.x * 1.3, 3.0)) - .5) * .4 + sin(uT * .6 + vP.x * 1.5) * .035;
    float om = rumore(vec2(vP.x * 1.6 + uT * .1, vP.z * 5.0)) * .55 + rumore(vec2(vP.x * 4.0 - uT * .2, vP.z * 12.0)) * .45;
    vec3 mare = mix(vec3(.24, .60, .60), vec3(.06, .33, .46), smoothstep(.1, 2.4, riva));
    mare = mix(mare, mare * 1.24 + .012, smoothstep(.58, .63, om) * exp(-dist * .05));
    mare = mix(mare, mare * .86, smoothstep(.38, .33, om) * exp(-dist * .05));
    mare = mix(mare, vec3(.95, .97, .92), 1.0 - smoothstep(.03, .09, abs(riva - .07)));
    c = mix(c, mare, taglio(0.0, riva));
    c = aria(c, vP);
    ${FINE}
  }`

/* ---------- uccelli ---------- */
const palla = (rx: number, ry: number, rz: number, x: number, y: number, z = 0) => new THREE.SphereGeometry(1, 10, 7).scale(rx, ry, rz).translate(x, y, z)
const collo = (punti: number[][], r = 0.026) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti.map(([x, y]) => new THREE.Vector3(x, y, 0))), 14, r, 6)
/** Un fenicottero alto circa 1, con i piedi a y = 0 e il becco verso x. giu = con la testa nell'acqua, a cercare cibo. */
const fenicottero = (giu: boolean) => {
  const testa = giu ? [0.34, 0.1] : [0.31, 1.02]
  const zampa = (x: number, z: number): [THREE.BufferGeometry, string] => [new THREE.CylinderGeometry(0.011, 0.011, 0.5, 5).translate(x, 0.25, z), "#d9577a"]
  return unisci([
    [palla(0.21, 0.125, 0.115, 0, 0.58), "#f7b3b8"], [palla(0.15, 0.085, 0.13, -0.05, 0.6), "#ef8f9d"], [palla(0.1, 0.045, 0.05, -0.22, 0.56), "#e0607c"],
    zampa(0.02, 0.035), zampa(-0.04, -0.035),
    [collo(giu ? [[0.17, 0.6], [0.3, 0.64], [0.4, 0.46], [0.36, 0.24], testa] : [[0.17, 0.6], [0.29, 0.66], [0.24, 0.8], [0.2, 0.93], [0.25, 1.03], testa]), "#f7b3b8"],
    [palla(0.05, 0.038, 0.034, testa[0], testa[1]), "#f9c3c5"],
    [new THREE.ConeGeometry(0.022, 0.1, 6).rotateZ(giu ? 2.6 : -2.3).translate(testa[0] + (giu ? -0.03 : 0.06), testa[1] - 0.045, 0), "#3a2a30"],
  ])
}
/** Un fenicottero in volo: collo e zampe distesi, ali rosse e nere. Lungo x. */
const inVolo = () => {
  const ali = gabbiano(), p = ali.attributes.position
  ali.deleteAttribute("uv")
  const punta = ali.clone(), q = punta.attributes.position
  for (let i = 0; i < p.count; i++) q.setXYZ(i, p.getX(i) * 0.98 - 0.07, p.getY(i) - 0.004, p.getZ(i) * 0.98)
  return unisci([
    [ali.scale(1.1, 1, 0.8), "#ee6f86"], [punta, "#3a2530"], [palla(0.2, 0.06, 0.06, 0, 0), "#f7b3b8"],
    [new THREE.CylinderGeometry(0.02, 0.025, 0.5, 5).rotateZ(Math.PI / 2).translate(0.42, 0.01, 0), "#f7b3b8"], [palla(0.05, 0.03, 0.03, 0.69, 0), "#f9c3c5"],
    [new THREE.CylinderGeometry(0.01, 0.014, 0.5, 5).rotateZ(Math.PI / 2).translate(-0.42, -0.01, 0), "#d9577a"],
  ])
}

export class Scena extends Paesaggio {
  protected viste = {
    stretta: { da: [0.1, 1.05, 4.9], mira: [0.02, 0.46, -0.4], fov: 43 },
    larga: { da: [0.2, 0.95, 4.7], mira: [0.1, 0.5, -0.4], fov: 32 },
  } as Paesaggio["viste"]

  protected costruisci() {
    this.metti(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2).translate(0, 0, -18), this.mat(`varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`, SUOLO))
    this.creaTonnara()
    this.creaVerde()
    this.creaUccelli()
  }

  /** La tonnara: pilastri senza più il tetto, muri con gli archi, la ciminiera. A sinistra la torre, sul mare. */
  private creaTonnara() {
    const P = "#e3c08a", O = "#d3a873", parti: [THREE.BufferGeometry, string][] = []
    const blocco = (l: number, h: number, p: number, x: number, z: number, c = P, y = 0) => parti.push([new THREE.BoxGeometry(l, h, p).translate(x, y + h / 2, z), c])
    /** Un muro con le aperture ad arco; h1 = altezza a sinistra, h2 a destra: la cima è crollata a gradini. */
    const archi = (l: number, h: number, n: number, x: number, z: number, vano = 0.5) => {
      const s = new THREE.Shape(), passi = 9
      s.moveTo(0, 0)
      for (let i = 0; i <= passi; i++) {
        const y = h * (1 - 0.3 * rumore(i * 1.7 + x * 3, z))
        s.lineTo((l * i) / passi, y)
        if (i < passi) s.lineTo((l * (i + 1)) / passi, y)
      }
      s.lineTo(l, 0)
      for (let i = 0; i < n; i++) {
        const c = (l * (i + 0.5)) / n, m = (l / n) * vano * 0.5, a = h * 0.4, f = new THREE.Path()
        f.moveTo(c - m, 0.004)
        f.lineTo(c + m, 0.004)
        f.lineTo(c + m, a)
        f.absarc(c, a, m, 0, Math.PI, false)
        f.lineTo(c - m, 0.004)
        s.holes.push(f)
      }
      parti.push([new THREE.ExtrudeGeometry(s, { depth: 0.055, bevelEnabled: false, curveSegments: 6 }).translate(x, 0, z), P])
    }
    archi(1.75, 0.52, 6, -0.55, -1.5)
    archi(0.8, 0.36, 2, 0.95, -0.9, 0.36)
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 6; i++) {
        const h = 0.44 - 0.16 * +(caso(i, r + 3) > 0.72)
        blocco(0.062, h, 0.062, -0.42 + i * 0.26, -0.62 - r * 0.42)
        blocco(0.085, 0.022, 0.085, -0.42 + i * 0.26, -0.62 - r * 0.42, O, h)
      }
    // Le case dei pescatori, basse
    blocco(0.52, 0.24, 0.3, 1.5, -1.35, O)
    blocco(0.3, 0.3, 0.3, 1.86, -1.4)
    for (const x of [1.36, 1.6, 1.86]) blocco(0.05, 0.11, 0.01, x, x > 1.8 ? -1.245 : -1.195, "#4a3330")
    // La ciminiera
    parti.push([new THREE.CylinderGeometry(0.043, 0.07, 1.2, 12).translate(0.98, 0.66, -1.28), "#cf9a68"], [new THREE.CylinderGeometry(0.056, 0.052, 0.05, 12).translate(0.98, 1.27, -1.28), "#b97f52"])
    blocco(0.2, 0.12, 0.2, 0.98, -1.28, O)
    // La torre: un blocco alto, uno più basso, e il torrino
    blocco(0.42, 0.66, 0.42, -1.12, -1.95)
    blocco(0.26, 0.46, 0.38, -1.46, -1.95, O)
    blocco(0.16, 0.12, 0.16, -1.0, -1.98, P, 0.66)
    blocco(0.055, 0.12, 0.01, -1.16, -1.735, "#4a3330")
    blocco(0.04, 0.07, 0.01, -1.46, -1.755, "#4a3330", 0.24)
    this.semina(unisci(parti), [{ p: [0, 0, 0], s: [1, 1] }],
      `float fila = floor(vP.y * 42.0), g = caso(vec2(floor((vP.x + vP.z) * 24.0 + mod(fila, 2.0) * .5), fila)); c *= .9 + .16 * g; if (!gl_FrontFacing) n = -n; c = tempera(c, n) * (.82 + .2 * smoothstep(0.0, .25, vP.y));`)
  }

  /** Salicornia rossa e verde sugli argini, lentisco e palma nana vicino alla tonnara, l'isolotto al largo. */
  private creaVerde() {
    const salicornia: Posto[] = [], macchia: Posto[] = []
    for (let i = 0; salicornia.length < (DEBOLE ? 230 : 480) && i < 9000; i++) {
      const x = (caso(i, 1) - 0.5) * 9, z = LONTANO + caso(i, 2) * 3.9
      if (argine(x, z) > 0.045 || rumore(x * 2 + 7, z * 2) < 0.38) continue
      const k = 0.5 + caso(i, 3) * 0.8
      salicornia.push({ p: [x, 0, z], s: [0.026 * k, 0.024 * k], r: i, c: ["#b5503f", "#8f9a4a", "#c96f4a", "#77883f"][i % 4] })
    }
    for (let i = 0; i < (DEBOLE ? 150 : 300); i++) {
      const x = (caso(i, 11) - 0.5) * 11, z = 0.1 - caso(i, 12) * 2.5, k = 0.5 + caso(i, 13) * 0.9
      if ((x > -0.7 && x < 2.2 && z < -0.4 && z > -1.75) || (x < -0.75 && x > -1.8 && z < -1.5) || (Math.abs(x) < 1.6 && z > -0.45 && k > 0.8)) continue
      macchia.push({ p: [x, 0, z], s: [0.055 * k, 0.045 * k], r: i, c: ["#5f7a3e", "#73874a", "#4f6a35", "#8d9a5c"][i % 4] })
    }
    for (let i = 0; i < 26; i++) macchia.push({ p: [-3.4 + caso(i, 21) * 2.6, -0.02, -7.6 + caso(i, 22) * 0.5], s: [0.17, 0.07], r: i, c: ["#a89a6c", "#8d9a5c", "#73874a"][i % 3] })
    this.chiome(salicornia)
    this.chiome(macchia)
  }

  private creaUccelli() {
    const luce = "if (!gl_FrontFacing) n = -n; c *= .74 + .36 * smoothstep(-.3, .8, dot(n, normalize(SOLE)));"
    const o = new THREE.Object3D()
    // Fermi nell'acqua: metà con la testa alta, metà che cercano cibo. Ognuno sta nella sua vasca, col suo riflesso.
    const quanti = DEBOLE ? 7 : 11
    for (const giu of [false, true]) {
      const posti = Array.from({ length: quanti }, (_, i) => {
        // A gruppetti, dove si vedono bene anche dal telefono
        const [u, v] = inVasca((caso(i, giu ? 31 : 41) - 0.5) * 3.6, 0.5 + caso(i, giu ? 32 : 42) * 2.5), dentro = (x: number, m: number) => Math.floor(x) + m + (x - Math.floor(x)) * (1 - 2 * m)
        const [x, z] = daVasca(dentro(u, 0.2), dentro(v, 0.24))
        return { x, z, r: caso(i, 33) < 0.5 ? caso(i, 34) - 0.5 : Math.PI + caso(i, 34) - 0.5, s: 0.29 + caso(i, 35) * 0.05, f: caso(i, 36) * 6 }
      })
      const vuoti = () => posti.map(() => ({ p: [0, 0, 0], s: [1, 1] }))
      const riflesso = this.semina(fenicottero(giu), vuoti(), luce, "", { transparent: true, depthTest: false, depthWrite: false })
      const m = riflesso.material as THREE.ShaderMaterial
      m.fragmentShader = m.fragmentShader.replace("vec4(c, 1.0)", "vec4(c, .26)")
      riflesso.renderOrder = 1
      const veri = this.semina(fenicottero(giu), vuoti(), luce)
      veri.renderOrder = 2
      this.mobili.push((t) => {
        posti.forEach(({ x, z, r, s, f }, i) => {
          // Qualche passo avanti e indietro, e il dondolio di chi mangia
          const passi = Math.sin(t * 0.16 + f) * 0.05
          o.position.set(x + Math.cos(r) * passi, 0, z - Math.sin(r) * passi)
          o.rotation.set(0, r + Math.sin(t * 0.3 + f) * 0.12, giu ? Math.sin(t * 1.3 + f) * 0.035 : 0)
          o.scale.set(s, s, s)
          o.updateMatrix()
          veri.setMatrixAt(i, o.matrix)
          o.scale.y = -s
          o.updateMatrix()
          riflesso.setMatrixAt(i, o.matrix)
        })
        veri.instanceMatrix.needsUpdate = riflesso.instanceMatrix.needsUpdate = true
      })
    }
    // Uno stormo a V che attraversa il cielo, poi ricomincia
    const n = 7
    this.vola(inVolo(), n, "if (!gl_FrontFacing) n = -n; c *= .78 + .3 * abs(n.y);", "p.y += sin(uT * 5.0 + piede.z * 3.0) * abs(position.z) * .1;", (q, i, t) => {
      const fila = Math.ceil(i / 2) * (i % 2 ? 1 : -1), giro = ((t + 9) % 26) / 26
      q.position.set(-4.6 + giro * 9.2 - Math.abs(fila) * 0.3, 1.32 + Math.sin(t * 0.5) * 0.04 + fila * 0.02 + giro * 0.12, -1.5 + fila * 0.3)
      q.rotation.set(0, 0, 0)
      q.scale.setScalar(0.24)
    })
  }
}
```


#### In comune tra le scene 3D

**Compito:** `scena.tsx` decide quando scaricare e quando disegnare una scena, `stile.ts` contiene rumore, luce, colori e gabbiani usati da tutte, `TornaAllaSicilia.tsx` è il pulsante che riporta alla mappa.


**`src/sezioni/privati/scena3d/scena.tsx`**

```tsx
// Le scene 3D: si preparano appena la pagina è caricata e si disegnano solo mentre si vedono.
import { useEffect, useState, type RefObject } from "react"
import { DEBOLE } from "@/servizi/leggero"

/** Vero solo mentre l'elemento si vede: una scena 3D si disegna solo allora. */
export function useVicinanza(el: RefObject<HTMLElement>) {
  const [visibile, setVisibile] = useState(false)
  useEffect(() => {
    const occhio = new IntersectionObserver((e) => setVisibile(e[e.length - 1].isIntersecting))
    occhio.observe(el.current!)
    return () => occhio.disconnect()
  }, [el])
  return { visibile }
}

/** Una pausa breve, perché la pagina resti pronta al tocco mentre si costruisce una scena. */
export const respiro = () => new Promise<void>((ok) => setTimeout(ok))
/** I dispositivi deboli disegnano un fotogramma su due. Vero = questo si salta. */
export const daSaltare = (adesso: number, ultimo: number) => DEBOLE && adesso - ultimo < 30

/** Se per un po' i fotogrammi sono lenti, abbassa la nitidezza della scena. */
export function regolatore(scena: { qualita: number }, rimisura: () => void) {
  let ultimo = 0, lenti = 0
  return (adesso: number) => {
    lenti = ultimo && adesso - ultimo > (DEBOLE ? 48 : 30) ? lenti + 1 : Math.max(0, lenti - 1)
    ultimo = adesso
    if (lenti < 24 || scena.qualita <= 0.5) return
    scena.qualita *= 0.8
    lenti = 0
    rimisura()
  }
}

/** La figura ferma sotto una scena 3D: si vede subito, mentre la scena si scarica. Le figure stanno in public/scene. */
export function Sfondo({ nome }: { nome: "sicilia" | "etna" }) {
  const base = import.meta.env.BASE_URL + "scene/" + nome
  return (
    <picture className="pv-sfondo">
      <source media="(min-width: 700px)" srcSet={base + "-pc.webp"} />
      <img src={base + "-tel.webp"} alt="" decoding="async" />
    </picture>
  )
}
```

**`src/sezioni/privati/scena3d/stile.ts`**

```ts
import { BufferGeometry, Float32BufferAttribute } from "three"

// Quello che le scene illustrate hanno in comune.

export const caso = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
export const rumore = (x: number, y: number) => {
  const ix = Math.floor(x), iy = Math.floor(y)
  let fx = x - ix, fy = y - iy
  fx = fx * fx * (3 - 2 * fx)
  fy = fy * fy * (3 - 2 * fy)
  const a = caso(ix, iy), b = caso(ix + 1, iy), c = caso(ix, iy + 1), d = caso(ix + 1, iy + 1)
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}
export const passo = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export const RUMORE = /* glsl */ `
  float caso(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float rumore(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(caso(i), caso(i + vec2(1.0, 0.0)), f.x), mix(caso(i + vec2(0.0, 1.0)), caso(i + 1.0), f.x), f.y);
  }`

/** Un gabbiano: due ali larghe 2 in tutto, lungo x. Il battito lo dà chi lo disegna, muovendo in su i punti lontani da z = 0. */
export const gabbiano = () => {
  const g = new BufferGeometry()
  const ala = (l: number) => [0.16, 0, 0, -0.2, 0, 0, 0, 0.05, 0.5 * l, -0.2, 0, 0, -0.2, 0.05, 0.45 * l, 0, 0.05, 0.5 * l, 0, 0.05, 0.5 * l, -0.2, 0.05, 0.45 * l, -0.26, 0, l]
  g.setAttribute("position", new Float32BufferAttribute([...ala(1), ...ala(-1)], 3))
  g.setAttribute("normal", new Float32BufferAttribute(Array.from({ length: 54 }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3))
  return g
}

/** Luce di metà mattina della mappa e delle scene dei luoghi, con gli stessi colori della scena dell'Etna. */
export const LUCE = /* glsl */ `
  const vec3 SOLE = vec3(-.62, .58, .53);
  vec3 tempera(vec3 t, vec3 n){
    float l = dot(n, normalize(SOLE)), r = smoothstep(.0, .16, l) * .42 + smoothstep(.34, .66, l) * .58;
    return t * (vec3(.219, .319, .479) * (.72 + .4 * n.y) + vec3(.913, .73, .47) * r * 1.12);
  }`
export const FINE = /* glsl */ `
  c = c / (c * .2 + .84);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>`
```

**`src/sezioni/privati/scena3d/TornaAllaSicilia.tsx`**

```tsx
// Il pulsante che riporta alla mappa, uguale nell'Etna e nelle scene dei luoghi.
import { si } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"

export const TornaAllaSicilia = ({ lang: l, onClick }: { lang: Lang; onClick: () => void }) => (
  <button type="button" className="gi-sicilia" onClick={onClick}>
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
    {tr(si.whole, l)}
  </button>
)
```


### Coppie e tovaglia

**Compito:** `Coppie.tsx` mostra i due pulsanti (Proposta e Regalo per due) e sotto lascia il posto ad Anna e Andre in piccolo, che raccontano del picnic (personaggi/guide). I pulsanti aprono `SchedaCoppia.tsx` (testi e prezzi di prova), con dentro il cestino (parte vuoto; le scelte, col menù, finiscono nel messaggio WhatsApp): `Tovaglia.tsx` lo gestisce, `oggetti.tsx` sono i disegni.


**`src/sezioni/coppie/Coppie.tsx`**

```tsx
// Tour di coppia: prima le due idee (proposta e regalo), sotto il posto da cui Anna e Andre raccontano del picnic. Il cestino sta dentro le due schede.
import { Icona } from "@/comuni/Icona"
import { gf, PICNIC, pp, ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import "./coppie.css"

/** Le due schede che si aprono da qui. */
export type Idea = "proposta" | "regalo"

export function Coppie({ lang: l, onApri }: { lang: Lang; onApri: (idea: Idea) => void }) {
  const t = (k: keyof typeof ui) => tr(ui[k], l)
  const idee = [["proposta", "proposta", pp], ["regalo", "buono regalo", gf]] as const

  return (
    <section className="band couples" id="coppie" aria-labelledby="couples-title">
      <div className="wrap">
        <div className="sec-head" data-rv="">
          <h2 id="couples-title">{t("couplesTitle")}</h2>
        </div>
        <div className="pp-links">
          {idee.map(([idea, dato, testi]) => (
            <button key={idea} type="button" className="pp-link" data-id={dato} onClick={() => onApri(idea)}>
              <span>
                <b>{tr(testi.linkTitle, l)}</b>
                {tr(testi.linkText, l)}
              </span>
              <Icona name="arrow" />
            </button>
          ))}
        </div>
        {/* Qui arrivano Anna e Andre in piccolo e lo dicono loro (personaggi/guide). La riga nascosta è per chi usa un lettore di schermo. */}
        <div className="pp-picnic">
          <p className="sr">{tr(PICNIC, l)}</p>
        </div>
      </div>
    </section>
  )
}
```

**`src/sezioni/coppie/coppie.css`**

```css
/* Tour di coppia */
.couples { background: var(--panna); overflow-x: clip; }
/* la riga piccola sopra il titolo */
.pv-sopra { font-weight: 600; color: var(--accento-2); }

/* Le due idee: proposta di matrimonio e regalo per due. */
.pp-link { width: 100%; border: 0; font: inherit; text-align: left; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 18px 24px; border-radius: var(--r-m); background: var(--vino); color: var(--panna); text-decoration: none; transition: transform .25s; }
.pp-links { display: grid; gap: 14px; margin-top: 40px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); }
.pp-link:hover { transform: translateY(-2px); }
.pp-link b { display: block; font-family: var(--serif); font-size: 22px; font-weight: 650; line-height: 1.25; color: var(--oro); }
.pp-link svg { width: 24px; height: 24px; flex: none; }

.couples { padding-bottom: clamp(48px, 7vw, 88px); }
.couples .sec-head { margin-bottom: 26px; }
.couples .pp-links { margin-top: 0; }
/* La striscia libera dove arrivano Anna e Andre, col fumetto sopra la testa */
.pp-picnic { height: 220px; margin-top: 8px; }
@media (max-width: 699px) {
  .couples { padding-bottom: 32px; }
}
```

**`src/sezioni/coppie/tovaglia/Tovaglia.tsx`**

```tsx
// La tovaglia: al centro un cestino chiuso e vuoto. Aprendolo spuntano le cose da metterci, toccandole o trascinandole,
// e sotto la scelta del menù. Niente è obbligatorio. Quello che si sceglie lo tiene la scheda (finestre/coppia).
import { useEffect, useRef, useState, type CSSProperties, type Dispatch, type SetStateAction } from "react"
import { tv } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import foglie from "./ombra-foglie.webp"
import { CestoDavanti, CestoDietro, Formica, Oggetto, Tovagliolo } from "./oggetti"
import "./tovaglia.css"

export type Cesto = { cose: string[]; menu: "" | "vegano" | "vegetariano"; glutine: boolean }
export const CESTO_VUOTO: Cesto = { cose: [], menu: "", glutine: false }

/** Posto sulla tovaglia: x, y e larghezza in % del campo, prima su telefono e poi su computer. Dove finisce nel cesto: cx e giro. */
const POSTI: Record<keyof typeof tv.names, { tel: number[]; pc: number[]; rot: number; cx: number; giro: number }> = {
  "kit-proposta": { tel: [17, 12, 23], pc: [13, 27, 11], rot: -5, cx: -0.3, giro: -13 },
  vini: { tel: [50, 11, 20], pc: [31, 20, 10], rot: 4, cx: -0.15, giro: -6 },
  calici: { tel: [83, 12, 23], pc: [69, 20, 11], rot: 4, cx: 0.02, giro: 4 },
  antipasti: { tel: [27, 41, 30], pc: [87, 27, 13], rot: -4, cx: 0.18, giro: 8 },
  kodak: { tel: [77, 41, 21], pc: [85, 70, 10.5], rot: 8, cx: 0.31, giro: 14 },
}
/** Quanto si può sbagliare la mira lasciando un oggetto vicino al cesto, in px. */
const MARGINE = 30

export function Tovaglia({ lang: l, scelto, onScelto }: { lang: Lang; scelto: Cesto; onScelto: Dispatch<SetStateAction<Cesto>> }) {
  const [aperto, setAperto] = useState(false)
  const [salta, setSalta] = useState(0)
  const [preso, setPreso] = useState<string | null>(null)
  const campo = useRef<HTMLDivElement>(null)
  const cesto = useRef<HTMLDivElement>(null)

  const dentro = (id: string) => scelto.cose.includes(id)
  const metti = (id: string) => {
    setSalta((n) => n + 1)
    onScelto((c) => (c.cose.includes(id) ? c : { ...c, cose: [...c.cose, id] }))
  }
  const togli = (id: string) => onScelto((c) => ({ ...c, cose: c.cose.filter((y) => y !== id) }))
  const apri = () => {
    setAperto(true)
    // Il pulsante sparisce: chi usa la tastiera riparte dal cestino.
    campo.current!.querySelector<HTMLElement>(".tv-apri")!.focus({ preventScroll: true })
  }
  const chiudi = () => {
    setAperto(false)
    // La tovaglia si accorcia: se l'inizio è uscito dalla scheda che la contiene, lo si riporta in vista.
    const scheda = campo.current!.closest<HTMLElement>("[data-scorre]")!
    const alto = campo.current!.getBoundingClientRect().top - scheda.getBoundingClientRect().top
    if (alto < 0) scheda.scrollBy({ top: alto - 20, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
    campo.current!.querySelector<HTMLElement>(".tv-apri")!.focus({ preventScroll: true })
  }
  const agire = useRef({ metti, togli })
  agire.current = { metti, togli }
  /** true subito dopo un trascinamento: il "click" che segue non deve contare. */
  const fatto = useRef(false)

  // Trascinamento: col mouse subito; col dito dopo una breve pressione, così scorrere la pagina resta facile.
  useEffect(() => {
    const c = campo.current!
    let el: HTMLElement | null = null
    let id = "", x0 = 0, y0 = 0, attivo = false, mosso = false, timer = 0, dito = false
    const sopraCesto = (e: PointerEvent) => {
      const r = cesto.current!.getBoundingClientRect()
      return e.clientY > r.top - MARGINE && e.clientX > r.left - MARGINE && e.clientX < r.right + MARGINE
    }
    const prendi = () => {
      if (!el) return
      attivo = true
      setPreso(id)
      if (dito) navigator.vibrate?.(12)
    }
    const lascia = (e?: PointerEvent) => {
      clearTimeout(timer)
      if (el) {
        el.style.removeProperty("--dx")
        el.style.removeProperty("--dy")
        if (attivo && mosso && e) {
          fatto.current = true
          setTimeout(() => (fatto.current = false), 60)
          if (sopraCesto(e)) agire.current.metti(id)
          else agire.current.togli(id)
        }
      }
      cesto.current?.classList.remove("tv-sopra")
      el = null
      attivo = false
      setPreso(null)
    }
    const giu = (e: PointerEvent) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>(".tv-ogg")
      if (!b || e.button) return
      el = b
      id = b.dataset.id!
      x0 = e.clientX
      y0 = e.clientY
      attivo = mosso = false
      dito = e.pointerType !== "mouse"
      if (dito) timer = window.setTimeout(prendi, 170)
    }
    const muovi = (e: PointerEvent) => {
      if (!el) return
      const dx = e.clientX - x0, dy = e.clientY - y0
      if (Math.hypot(dx, dy) > 6) {
        mosso = true
        if (!attivo) {
          // Un dito che parte di lato vuole trascinare, uno che parte in verticale vuole scorrere.
          if (dito && Math.abs(dx) <= Math.abs(dy) * 1.3) return lascia()
          clearTimeout(timer)
          prendi()
        }
      }
      if (!attivo) return
      el.style.setProperty("--dx", dx + "px")
      el.style.setProperty("--dy", dy + "px")
      cesto.current!.classList.toggle("tv-sopra", sopraCesto(e))
    }
    const su = (e: PointerEvent) => lascia(e)
    const annulla = () => lascia()
    const fermaScroll = (e: TouchEvent) => {
      if (attivo) e.preventDefault()
    }
    const menu = (e: Event) => {
      if ((e.target as HTMLElement).closest(".tv-ogg")) e.preventDefault()
    }
    c.addEventListener("pointerdown", giu)
    c.addEventListener("contextmenu", menu)
    c.addEventListener("touchmove", fermaScroll, { passive: false })
    window.addEventListener("pointermove", muovi)
    window.addEventListener("pointerup", su)
    window.addEventListener("pointercancel", annulla)
    return () => {
      clearTimeout(timer)
      c.removeEventListener("pointerdown", giu)
      c.removeEventListener("contextmenu", menu)
      c.removeEventListener("touchmove", fermaScroll)
      window.removeEventListener("pointermove", muovi)
      window.removeEventListener("pointerup", su)
      window.removeEventListener("pointercancel", annulla)
    }
  }, [])

  return (
    <div className="tv" ref={campo} data-aperto={aperto ? "" : undefined}>
      <img className="tv-foglie" src={foglie} alt="" loading="lazy" decoding="async" />
      <div className="tv-formiche" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <span key={i} style={{ "--i": i } as CSSProperties}><Formica /></span>
        ))}
      </div>
      <div className="tv-campo">
        <div className="tv-cesto tv-dietro" key={"d" + salta}><CestoDietro /></div>
        {Object.entries(POSTI).map(([id, p], i) => {
          const nome = tr(tv.names[id as keyof typeof tv.names], l)
          return (
            <button
              key={id}
              type="button"
              data-id={id}
              aria-pressed={dentro(id)}
              className={"tv-ogg tv-extra" + (dentro(id) ? " tv-dentro" : "") + (preso === id ? " tv-preso" : "")}
              style={{ "--tx": p.tel[0], "--ty": p.tel[1], "--tl": p.tel[2], "--px": p.pc[0], "--py": p.pc[1], "--pl": p.pc[2], "--rot": p.rot + "deg", "--i": i, ...(dentro(id) ? { "--cx": p.cx, "--giro": p.giro + "deg" } : {}) } as CSSProperties}
              onClick={() => {
                if (fatto.current) return
                if (dentro(id)) togli(id)
                else metti(id)
              }}
              aria-label={nome.replace("\n", " ")}
            >
              <Oggetto id={id} />
              <span>{nome}</span>
            </button>
          )
        })}
        <div className="tv-cesto tv-telo"><Tovagliolo /></div>
        <div className="tv-cesto tv-davanti" ref={cesto}>
          <button type="button" className="tv-apri" aria-expanded={aperto} aria-label={tr(aperto ? tv.close : tv.open, l)} onClick={aperto ? chiudi : apri}>
            <CestoDavanti key={salta} />
          </button>
          <p className="tv-cartellino">
            <b>{tr(tv.included, l)}</b>
            {tr(tv.rest, l)}
          </p>
        </div>
        <button type="button" className="btn btn-lava tv-invito" onClick={apri}>{tr(tv.open, l)}</button>
      </div>
      {aperto && (
        <div className="tv-piede">
          <fieldset className="tv-menu">
            <legend><span>{tr(tv.menu, l)}</span></legend>
            {/* Vegano o vegetariano: uno solo, e toccandolo di nuovo si toglie. Senza glutine si aggiunge a parte. */}
            {(["vegano", "vegetariano", "glutine"] as const).map((m) => {
              const su = m === "glutine" ? scelto.glutine : scelto.menu === m
              return (
                <button key={m} type="button" aria-pressed={su} onClick={() => onScelto((c) => (m === "glutine" ? { ...c, glutine: !c.glutine } : { ...c, menu: c.menu === m ? "" : m }))}>
                  <Oggetto id={m} />
                  <span>{tr(tv[m], l)}</span>
                </button>
              )
            })}
          </fieldset>
          {!scelto.cose.length && <p>{tr(tv.empty, l)}</p>}
          <button type="button" className="tv-chiudi" onClick={chiudi} aria-label={tr(tv.close, l)}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
            {tr(tv.shut, l)}
          </button>
        </div>
      )}
    </div>
  )
}
```

**`src/sezioni/coppie/tovaglia/oggetti.tsx`**

```tsx
// Gli oggetti sulla tovaglia, disegnati a mano in SVG (200 × 200). Luce da in alto a sinistra.
import type { ReactNode } from "react"

const D: Record<string, ReactNode> = {
  // Macchina fotografica istantanea
  kodak: (
    <>
      <path d="M52 118h96v66H52z" fill="#fff" stroke="#d8d8e0" strokeWidth="2" />
      <path d="M60 118h80v48H60z" fill="#ff8a45" />
      <path d="M60 166 88 136l16 14 12-10 24 26z" fill="#4a2a5c" />
      <circle cx="122" cy="132" r="7" fill="#ffe08a" />
      <path d="M36 44c0-8 6-14 14-14h100c8 0 14 6 14 14v68c0 8-6 14-14 14H50c-8 0-14-6-14-14z" fill="#ffd84a" />
      <path d="M36 92h128v20c0 8-6 14-14 14H50c-8 0-14-6-14-14z" fill="#d3202f" />
      <circle cx="100" cy="76" r="33" fill="#22222c" />
      <circle cx="100" cy="76" r="22" fill="#3c4a78" />
      <circle cx="91" cy="67" r="7" fill="#b9c8f5" />
      <path d="M134 38h22v14h-22z" fill="#eef2f7" />
      <circle cx="50" cy="46" r="7" fill="#d3202f" />
    </>
  ),
  // Bottiglia dell'Etna
  vini: (
    <>
      <path d="M84 12h32v46c0 14 20 20 20 44v76c0 8-4 12-12 12H76c-8 0-12-4-12-12v-76c0-24 20-30 20-44z" fill="#1f4a33" />
      <path d="M84 12h12v46c0 14-18 20-18 44v88h-2c-8 0-12-4-12-12v-76c0-24 20-30 20-44z" fill="#3b7a55" />
      <path d="M82 8h36v30H82z" fill="#d3202f" />
      <path d="M64 108h72v54H64z" fill="#fff" />
      <path d="m72 154 22-32 8 8 6-6 20 30z" fill="#22222c" />
      <path d="m88 131 6-9 8 8-4 5z" fill="#d3202f" />
    </>
  ),
  // Prosecco e due calici: il brindisi
  "kit-proposta": (
    <>
      <path d="M36 30h26v40c0 14 16 20 16 42v66c0 8-4 12-10 12H30c-6 0-10-4-10-12v-66c0-22 16-28 16-42z" fill="#2f5c3b" />
      <path d="M36 62h8c0 24-14 28-14 52v76c-6 0-10-4-10-12v-66c0-22 16-28 16-50z" fill="#5d8f5a" />
      <path d="M33 24h32l4 50c-12 8-28 8-40 0z" fill="#e2b33c" />
      <path d="M33 24h12l-4 54c-4 0-8-2-12-4z" fill="#ffe08a" />
      <path d="M36 8h26v18H36z" fill="#c9772e" />
      <path d="M20 118h58v42H20z" fill="#fbf3ea" />
      <path d="M49 152c-17-11-14-22-6-22 3 0 5 2 6 5 1-3 3-5 6-5 8 0 11 11-6 22z" fill="#d3202f" />
      <g transform="rotate(12 112 110)">
        <path d="M109 120h7v56h-7z" fill="#a9c9d8" /><path d="M94 174h37v9H94z" fill="#a9c9d8" />
        <path d="M96 46h33c2 40-2 78-16.5 78S94 86 96 46z" fill="#e6f3f8" />
        <path d="M95.5 66h34c0 34-4 54-17 54s-17-20-17-54z" fill="#ffcf4a" /><path d="M95.5 66h13c-2 24 0 42 4 54-13 0-17-20-17-54z" fill="#ffe594" />
        <circle cx="117" cy="80" r="3.5" fill="#fff" /><circle cx="110" cy="96" r="3" fill="#fff" />
      </g>
      <g transform="rotate(-12 166 110)">
        <path d="M163 120h7v56h-7z" fill="#a9c9d8" /><path d="M148 174h37v9h-37z" fill="#a9c9d8" />
        <path d="M150 46h33c2 40-2 78-16.5 78S148 86 150 46z" fill="#e6f3f8" />
        <path d="M149.5 66h34c0 34-4 54-17 54s-17-20-17-54z" fill="#ffcf4a" /><path d="M149.5 66h13c-2 24 0 42 4 54-13 0-17-20-17-54z" fill="#ffe594" />
        <circle cx="171" cy="84" r="3.5" fill="#fff" /><circle cx="164" cy="100" r="3" fill="#fff" />
      </g>
      <path d="M140 34V12M122 36l-8-16M158 36l8-16" stroke="#e2b33c" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  // Due calici, bianco e rosso: la degustazione di vini
  calici: (
    <>
      <g transform="rotate(-9 64 100)">
        <path d="M60 108h8v66h-8z" fill="#a9c9d8" /><path d="M38 172h52v11H38z" fill="#a9c9d8" />
        <path d="M34 22h60c6 52-6 90-30 90S28 74 34 22z" fill="#e6f3f8" />
        <path d="M33 58h62c0 34-9 50-31 50S33 92 33 58z" fill="#8f1f3c" /><path d="M33 58h18c0 26 4 40 13 50-22 0-31-16-31-50z" fill="#b93a58" />
      </g>
      <g transform="rotate(9 138 100)">
        <path d="M134 108h8v66h-8z" fill="#a9c9d8" /><path d="M112 172h52v11h-52z" fill="#a9c9d8" />
        <path d="M108 22h60c6 52-6 90-30 90s-36-38-30-90z" fill="#e6f3f8" />
        <path d="M107 58h62c0 34-9 50-31 50s-31-16-31-50z" fill="#f2c94c" /><path d="M107 58h18c0 26 4 40 13 50-22 0-31-16-31-50z" fill="#ffe594" />
      </g>
    </>
  ),
  // Il tagliere con olive, formaggio, pomodorini e salame: gli antipasti siciliani
  antipasti: (
    <>
      <path d="M22 62h132c22 0 40 17 40 38s-18 38-40 38H22c-9 0-16-7-16-16V78c0-9 7-16 16-16z" fill="#b9813f" />
      <path d="M22 62h132c18 0 33 11 38 26H8V76c1-8 7-14 14-14z" fill="#d9a55c" />
      <circle cx="177" cy="100" r="7" fill="#7a4a1e" />
      <path d="m28 122 18-56 42 36z" fill="#ffd45c" /><path d="m28 122 60-20v14z" fill="#e0a82e" />
      <circle cx="52" cy="92" r="5" fill="#e0a82e" /><circle cx="63" cy="102" r="3.500" fill="#e0a82e" />
      <circle cx="108" cy="78" r="21" fill="#a8323f" /><circle cx="132" cy="90" r="21" fill="#c04250" />
      <path d="M100 70h4M116 82h4M126 84h4M138 98h4M104 86h4" stroke="#f7d5cd" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="90" cy="134" rx="13" ry="10" fill="#5d7a24" /><ellipse cx="112" cy="124" rx="13" ry="10" fill="#7d9a2e" /><ellipse cx="116" cy="146" rx="13" ry="10" fill="#3f5418" />
      <circle cx="145" cy="128" r="14" fill="#d3202f" /><circle cx="162" cy="142" r="13" fill="#e0303c" />
      <path d="M139 122c2-4 5-5 8-6M157 136c2-3 4-4 7-5" stroke="#ff8d8d" strokeWidth="5" strokeLinecap="round" fill="none" />
    </>
  ),
  // I tre menù, adesivi come il resto: foglie per il vegano, una carota per il vegetariano, la spiga barrata per il senza glutine
  vegano: (
    <>
      <path d="M96 176C40 168 18 116 28 52c60 2 92 42 72 112z" fill="#3f9b4b" />
      <path d="M100 176c-8-76 24-134 78-148 14 74-16 134-74 144z" fill="#7cc35a" />
      <path d="M46 72c24 26 40 54 52 104M164 50c-32 34-52 74-62 126" fill="none" stroke="#d8f0b0" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  vegetariano: (
    <>
      <path d="M126 62c-6-28 4-46 20-52 8 18 4 34-6 46 18-18 36-20 50-10-10 20-28 26-48 22z" fill="#4c9a3f" />
      <path d="M112 50c22-8 48 16 40 40-18 42-66 72-124 98-6 2-11-3-9-9 24-56 52-108 93-129z" fill="#ff8a2a" />
      <path d="M112 50c-41 21-69 73-93 129-2 6 3 11 9 9 14-62 50-112 96-134z" fill="#ffab52" />
      <path d="m84 96 20 12M62 128l18 10M112 70l18 14" stroke="#c95f12" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  glutine: (
    <>
      <path d="M62 180 132 60" stroke="#c98a22" strokeWidth="10" strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${96 + i * 20} ${122 - i * 34}) rotate(30)`}>
          <path d="M0 0c-30 0-42-22-36-44 26 2 40 20 36 44z" fill="#ffd45c" />
          <path d="M0 0c30 0 42-22 36-44C10-42-4-24 0 0z" fill="#e9ab30" />
        </g>
      ))}
      <path d="M146 44c-6-20 0-32 10-38 10 8 14 22 4 38z" fill="#ffd45c" />
      <path d="m30 40 140 130" stroke="#d3202f" strokeWidth="18" strokeLinecap="round" />
    </>
  ),
}

/** L'oggetto con l'ombra sulla tovaglia e il bordo bianco da adesivo. */
export function Oggetto({ id }: { id: string }) {
  return (
    <svg viewBox="-12 -12 228 228" aria-hidden="true">
      <g className="tv-ombra" transform="translate(7 11)">{D[id]}</g>
      <g className="tv-bordo">{D[id]}</g>
      <g>{D[id]}</g>
    </svg>
  )
}

const TRAMA = (
  <pattern id="tv-vimini" width="40" height="24" patternUnits="userSpaceOnUse">
    <path d="M0 0h40v24H0z" fill="#b97a35" />
    <rect x="1" y="1" width="18" height="10" rx="5" fill="#e0a75a" /><rect x="21" y="13" width="18" height="10" rx="5" fill="#e0a75a" />
    <rect x="21" y="1" width="18" height="10" rx="5" fill="#cc8f45" /><rect x="1" y="13" width="18" height="10" rx="5" fill="#cc8f45" />
  </pattern>
)
export const CestoDietro = () => (
  <svg viewBox="0 0 420 220" aria-hidden="true">
    <path d="M60 90C60-20 360-20 360 90" stroke="#8a5320" strokeWidth="20" fill="none" />
    <path d="M60 90C60-20 360-20 360 90" stroke="#e0a75a" strokeWidth="11" strokeDasharray="14 7" fill="none" />
    <ellipse cx="210" cy="96" rx="196" ry="40" fill="#5e3512" />
  </svg>
)
/** Il tovagliolo che copre il cesto quando è chiuso. */
export const Tovagliolo = () => (
  <svg viewBox="0 0 420 220" aria-hidden="true">
    <defs>
      <pattern id="tv-telo" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
        <path d="M0 0h28v28H0z" fill="#fff" /><path d="M0 0h14v28H0z" fill="#1746c7" opacity=".3" /><path d="M0 0h28v14H0z" fill="#1746c7" opacity=".3" />
      </pattern>
    </defs>
    <path d="M18 100C40 40 120 34 170 44c50-22 130-16 172 12 34 10 56 28 60 46l-52 24-34 44-46-38-62 40-58-42-50 30-32-42z" fill="url(#tv-telo)" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
    <path d="M170 44c-24 22-40 48-46 74M342 56c-34 14-56 40-66 70M100 60c-8 18-12 30-12 48" stroke="#0f2f8d" strokeWidth="5" opacity=".22" fill="none" strokeLinecap="round" />
  </svg>
)
export const CestoDavanti = () => (
  <svg viewBox="0 0 420 220" aria-hidden="true">
    <defs>{TRAMA}</defs>
    <path d="M14 96c0 52 392 52 392 0l-26 104c-4 14-336 14-340 0z" fill="url(#tv-vimini)" />
    <path d="M14 96c0 52 392 52 392 0l-5 18c-20 46-362 46-382 0z" fill="#8a5320" opacity=".45" />
    <path d="M14 96c0 52 392 52 392 0" stroke="#8a5320" strokeWidth="22" fill="none" strokeLinecap="round" />
    <path d="M14 96c0 52 392 52 392 0" stroke="#ebb86e" strokeWidth="13" strokeDasharray="17 7" fill="none" />
  </svg>
)
export const Formica = () => (
  <svg viewBox="0 0 40 24" width="26" aria-hidden="true">
    <path d="M12 12 6 4M12 12 6 20M19 12l0-9M19 12l0 9M25 12l6-8M25 12l6 8M34 11l5-5M34 13l5 5" stroke="#22111a" strokeWidth="1.6" fill="none" />
    <ellipse cx="9" cy="12" rx="7" ry="5" fill="#22111a" /><ellipse cx="20" cy="12" rx="5" ry="3.4" fill="#22111a" /><circle cx="31" cy="12" r="4.4" fill="#22111a" />
  </svg>
)
```

**`src/sezioni/coppie/tovaglia/tovaglia.css`**

```css
.tv {
  --q: 40px; --rosso: var(--tovaglia);
  position: relative; overflow: clip; padding: 40px 0 30px;
  background:
    linear-gradient(90deg, rgb(var(--tovaglia-rgb) / .55) 50%, transparent 0) 50% 0 / calc(var(--q) * 2) calc(var(--q) * 2),
    linear-gradient(rgb(var(--tovaglia-rgb) / .55) 50%, transparent 0) 50% 0 / calc(var(--q) * 2) calc(var(--q) * 2),
    #fff;
}
.tv::before, .tv::after { content: ""; position: absolute; z-index: 1; left: 0; right: 0; height: 20px; pointer-events: none; background: radial-gradient(circle at 50% 100%, transparent 16px, #fff 16.5px 19.5px, var(--panna) 20px) 50% 0 / 40px 20px repeat-x; }
.tv::before { top: -1px; }
.tv::after { bottom: -1px; rotate: 180deg; }
.tv-formiche span { position: absolute; left: 0; top: 0; offset-path: path("M-40 60 C 90 20 160 90 260 60 S 420 20 560 70 760 40 900 60 1200 90 1400 50 1800 80 2600 50"); animation: tv-fila 52s linear infinite; animation-delay: calc(var(--i) * -.85s); }
@keyframes tv-fila { from { offset-distance: 0%; } to { offset-distance: 100%; } }
.tv-formiche svg { display: block; animation: tv-zampe .22s steps(2) infinite; }
@keyframes tv-zampe { 50% { transform: scaleY(.86) rotate(2deg); } }
.tv-foglie { position: absolute; width: 780px; max-width: none; right: -260px; top: -170px; opacity: .42; pointer-events: none; -webkit-mask: linear-gradient(#000 45%, transparent 92%); mask: linear-gradient(#000 45%, transparent 92%); transform-origin: 80% 0; animation: tv-vento 9s ease-in-out infinite alternate; }
@keyframes tv-vento { from { transform: rotate(-3deg); } to { transform: rotate(4deg) translate(14px, 10px); } }
.tv-campo { --largo: min(48vw, 270px); --alza: 52px; position: relative; height: 420px; transition: height .6s cubic-bezier(.2, .8, .2, 1); max-width: 1240px; margin: 0 auto; user-select: none; -webkit-user-select: none; }
.tv-cesto { position: absolute; left: 50%; bottom: var(--alza); width: var(--largo); translate: -50% 0; pointer-events: none; z-index: 4; transform-origin: 50% 100%; transition: scale .5s cubic-bezier(.2, .8, .2, 1), translate .5s cubic-bezier(.2, .8, .2, 1), rotate .5s, opacity .35s; }
.tv-cesto svg { display: block; width: 100%; animation: tv-tonfo .5s .28s; transform-origin: 50% 100%; }
@keyframes tv-tonfo { 30% { transform: scale(1.03, .95); } 60% { transform: scale(.99, 1.02); } }
.tv-dietro { z-index: 1; filter: drop-shadow(0 16px 14px rgb(var(--vino-rgb) / .3)); }
.tv-sopra { scale: 1.05; }

/* Cestino chiuso: una striscia bassa con il cesto coperto dal tovagliolo. Aprendolo la tovaglia si allunga e spunta il resto. */
.tv:not([data-aperto]) .tv-campo { height: 184px; }
.tv:not([data-aperto]) .tv-cesto { translate: -50% -18px; scale: 1.08; }
.tv[data-aperto] .tv-campo { --alza: 92px; height: 450px; }
.tv[data-aperto] .tv-telo { translate: -130% 40px; rotate: -38deg; opacity: 0; }
.tv-apri { display: block; width: 100%; padding: 0; border: 0; background: none; cursor: pointer; border-radius: 30px; -webkit-tap-highlight-color: transparent; }
.tv-apri path, .tv:not([data-aperto]) .tv-apri { pointer-events: auto; }
.tv:not([data-aperto]) .tv-ogg { opacity: 0; scale: .2; visibility: hidden; }
.tv[data-aperto] .tv-ogg { animation: tv-spunta .7s cubic-bezier(.25, 1.15, .45, 1) calc(var(--i) * 55ms + 120ms) backwards; }
@keyframes tv-spunta { from { left: 50%; top: calc(100% - var(--alza) - var(--largo) * .4); scale: .2; opacity: 0; } 35% { opacity: 1; } }
.tv-cartellino { position: absolute; left: 50%; top: 74%; translate: -50% 0; width: max(100%, 208px); padding: 9px 10px 10px; font-size: 13px; line-height: 1.3; text-align: center; transition: opacity .3s .35s; }
.tv-cartellino b { display: block; font: 650 16px/1.2 var(--serif); }
/* Le informazioni (non si toccano) sono etichette di stoffa cucite: angoli dritti, punti a vista, nessuna ombra. Le scelte invece sono
 * adesivi chiari e tondi, e di pieno e scuro resta solo il pulsante "Chiudete". */
.tv-cartellino, .tv-piede p, .tv-menu legend span { background: var(--lino); color: var(--vino); border-radius: 5px; outline: 1.5px dashed rgb(var(--vino-rgb) / .5); outline-offset: -4px; }
.tv:not([data-aperto]) .tv-cartellino { opacity: 0; visibility: hidden; transition: none; }
.tv-invito { position: absolute; z-index: 5; left: 50%; bottom: 0; translate: -50% 0; white-space: nowrap; transition: opacity .25s, visibility .25s; }
.tv[data-aperto] .tv-invito { opacity: 0; visibility: hidden; }
/* Sulla tovaglia e nella scheda i pulsanti sono scuri come "Chiudete": l'arancio sul rosa stonava (andrea, 28/12). */
.tv .btn.tv-invito { background: var(--vino); color: var(--panna); box-shadow: 0 8px 18px -10px rgb(var(--vino-rgb) / .7); }
.tv-ogg {
  --dx: 0px; --dy: 0px;
  position: absolute; left: calc(var(--tx) * 1%); top: calc(var(--ty) * 1%); width: min(calc(var(--tl) * 1%), 21svh, 180px); aspect-ratio: 1; padding: 0; border: 0; background: none; cursor: grab; z-index: 2; border-radius: 24px;
  transform: translate(-50%, -50%) translate(var(--dx), var(--dy)) rotate(var(--rot)); touch-action: pan-y; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent;
  transition: left .55s cubic-bezier(.3, 1.2, .5, 1), top .55s cubic-bezier(.5, -.4, .6, 1), width .55s, transform .4s cubic-bezier(.2, .8, .2, 1), scale .3s, opacity .3s, visibility .3s;
}
.tv-ogg svg { display: block; width: 100%; height: 100%; overflow: visible; transition: scale .35s cubic-bezier(.2, .8, .2, 1); }
.tv-ombra * { fill: rgba(80, 4, 44, .36); stroke: rgba(80, 4, 44, .36); stroke-width: 12; stroke-linejoin: round; opacity: 1; }
.tv-ombra { opacity: .5; transition: translate .2s; }
.tv-bordo * { fill: #fff; stroke: #fff; stroke-width: 15; stroke-linejoin: round; stroke-dasharray: none; opacity: 1; }
.tv-ogg > span { position: absolute; left: 50%; top: 93%; translate: -50% 0; rotate: calc(var(--rot) * -1); white-space: pre; text-align: center; background: var(--panna); color: var(--vino); font: 650 15px/1 var(--serif); padding: 5px 11px 6px; border-radius: 20px; box-shadow: 0 5px 12px -5px rgb(var(--vino-rgb) / .7); transition: opacity .2s; }
.tv-extra > span { font-size: 14px; }
.tv-preso { z-index: 6; cursor: grabbing; transition: none; }
.tv-preso svg { scale: 1.1; }
.tv-preso .tv-ombra { translate: 10px 16px; }
.tv-preso > span, .tv-dentro > span { opacity: 0; }
.tv-dentro { left: calc(50% + var(--cx) * var(--largo)); top: calc(100% - var(--alza) - var(--largo) * .42); width: min(17vw, 104px); --rot: var(--giro); z-index: 3; }
.tv-dentro.tv-preso { z-index: 6; }
.tv-dentro .tv-ombra { opacity: 0; }
@media (hover: hover) {
  .tv-ogg:not(.tv-preso):hover svg { scale: 1.06; }
}
.tv-piede { position: relative; z-index: 5; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; margin-top: 10px; }
.tv-piede p { padding: 8px 14px 9px; font-size: 14px; line-height: 1.3; }
.tv-chiudi { display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 22px 0 16px; border: 0; border-radius: 99px; background: var(--vino); color: var(--panna); font-size: 16px; font-weight: 600; cursor: pointer; box-shadow: 0 8px 18px -10px rgb(var(--vino-rgb) / .7); }
.tv-chiudi:hover { background: var(--oro); color: var(--vino); }
/* La scelta del menù: tre adesivi posati sulla tovaglia, come gli oggetti. Niente riquadri. */
.tv-menu { flex-basis: 100%; display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start; gap: 6px 4px; border: 0; margin: 0 0 4px; padding: 0 6px; min-width: 0; }
.tv-menu legend { float: left; width: 100%; padding: 0; text-align: center; }
.tv-menu legend span { display: inline-block; padding: 9px 18px 10px; font: 650 16px/1.2 var(--serif); }
.tv-menu button { display: flex; flex-direction: column; align-items: center; width: 114px; padding: 3px 0 4px; border: 0; border-radius: 22px; background: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.tv-menu svg { width: 74px; height: 74px; overflow: visible; rotate: -5deg; transition: scale .35s cubic-bezier(.2, 1.5, .4, 1), rotate .35s, translate .35s; }
.tv-menu button span { margin-top: -6px; position: relative; white-space: nowrap; padding: 5px 9px 6px; border-radius: 99px; background: var(--panna); color: var(--vino); font: 650 13px/1.1 var(--serif); box-shadow: 0 6px 14px -8px rgb(var(--vino-rgb) / .8); }
.tv-menu button[aria-pressed="true"] svg { scale: 1.18; rotate: 7deg; translate: 0 -6px; }
.tv-menu button[aria-pressed="true"] span { background: var(--oro); color: var(--vino); box-shadow: 0 0 0 3px var(--vino); }
.tv-menu button[aria-pressed="true"] span::before { content: "✓ "; }
@media (hover: hover) { .tv-menu button:hover svg { scale: 1.1; } }
/* Sui telefoni i nomi lunghi devono stare nello schermo */
@media (max-width: 480px) {
  .tv-menu { gap: 4px 2px; padding: 0 4px; }
  .tv-menu button { width: 106px; }
  .tv-menu button span { padding: 5px 7px 6px; font-size: 12.5px; }
  .tv-menu button[aria-pressed="true"] span { padding-inline: 5px; font-size: 12px; }
  .tv-extra > span { padding: 4px 9px 5px; border-radius: 13px; font-size: 13px; line-height: 1.15; }
}
@media (min-width: 760px) {
  .tv { --q: 46px; padding: 46px 0 38px; }
  .tv-campo { height: 410px; }
  .tv[data-aperto] .tv-campo { --alza: 78px; height: 440px; }
  .tv:not([data-aperto]) .tv-campo { height: 216px; }
  .tv-ogg { left: calc(var(--px) * 1%); top: calc(var(--py) * 1%); width: calc(var(--pl) * 1%); max-width: 128px; }
  .tv-ogg > span { font-size: 18px; }
  .tv-extra > span { font-size: 16px; }
  .tv-dentro { left: calc(50% + var(--cx) * var(--largo)); top: calc(100% - var(--alza) - var(--largo) * .42); width: 86px; }
}
@media (prefers-reduced-motion: reduce) {
  .tv-formiche { display: none; }
  .tv-menu svg { transition: none; }
  .tv-foglie, .tv-cesto svg, .tv .tv-ogg { animation: none !important; }
  .tv-campo, .tv-ogg, .tv-cesto { transition-duration: 1ms; transition-delay: 0s; }
}
[data-fuori] .tv-foglie { visibility: hidden; }
[data-debole] .tv-foglie { animation: none; }
[data-debole] .tv-formiche span:nth-child(even) { display: none; }
```

**`src/finestre/coppia/SchedaCoppia.tsx`**

```tsx
// La scheda della proposta di matrimonio e del regalo per due. Testi e prezzi sono di PROVA, da riscrivere con quelli veri.
// Dentro c'è il cestino da picnic da aprire.
import { useCallback, useEffect, useRef, useState } from "react"
import { Foto } from "@/comuni/Foto"
import { Icona } from "@/comuni/Icona"
import { cp, gf, pp, tv, ui } from "@/dati/testi"
import { COUPLE_TOURS } from "@/dati/tour"
import { useFinestra } from "@/finestre/useFinestra"
import { linkWhatsApp } from "@/servizi/contatti"
import { tr, type Lang } from "@/servizi/lingua"
import { CESTO_VUOTO, Tovaglia, type Cesto } from "@/sezioni/coppie/tovaglia/Tovaglia"
import type { Idea } from "@/sezioni/coppie/Coppie"
import "./coppia.css"

const DATI = {
  proposta: { titolo: pp.linkTitle, foto: "tramonto-etna", ...cp.proposta },
  regalo: { titolo: gf.linkTitle, foto: "picnic-boschi", ...cp.regalo },
}

type Props = {
  idea: Idea
  lang: Lang
  /** C'è un'altra finestra aperta sopra. */
  coperta: boolean
  onClose: () => void
}

export function SchedaCoppia({ idea, lang: l, coperta, onClose }: Props) {
  const d = DATI[idea]
  const foto = COUPLE_TOURS.find((t) => t.id === d.foto)!
  const [aperta, setAperta] = useState(false)
  const [cesto, setCesto] = useState<Cesto>(CESTO_VUOTO)
  const cose = cesto.cose.map((c) => tr(tv.names[c as keyof typeof tv.names], l).replace("\n", " "))
  const menu = [cesto.menu && tr(tv[cesto.menu], l), cesto.glutine && tr(tv.glutine, l)].filter(Boolean)
  const messaggio = [tr(ui.waHello, l) + " (" + tr(d.titolo, l) + ")", cose.length && tr(cp.nelCesto, l) + ": " + cose.join(", "), menu.length && tr(cp.menu, l) + ": " + menu.join(", ")].filter(Boolean).join("\n")
  const x = useRef<HTMLButtonElement>(null)
  const chiudi = useCallback(() => onClose(), [onClose])
  useFinestra(chiudi, !coperta)
  useEffect(() => {
    setAperta(true)
    x.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="cp" data-aperta={aperta ? "" : undefined} lang={l}>
      <div className="cp-velo" onClick={chiudi} />
      <div className="cp-scheda" data-scorre="" role="dialog" aria-modal="true" aria-label={tr(d.titolo, l)}>
        <button type="button" className="cp-x" ref={x} onClick={chiudi} aria-label={tr(ui.close, l)}>
          <Icona name="close" />
        </button>
        <div className="cp-media">
          <Foto src={foto.img} sizes="(max-width: 899px) 100vw, 900px" alt="" style={{ objectPosition: foto.focus }} />
        </div>
        <div className="cp-testo">
          <span className="tag tag-gold">{tr(cp.prova, l)}</span>
          <h2>{tr(d.titolo, l)}</h2>
          <p>{tr(d.testo, l)}</p>
          <ol className="steps">
            {d.passi.map((p) => <li key={p.it}>{tr(p, l)}</li>)}
          </ol>
          <p className="cp-prezzo">{tr(ui.from, l)} <b>XX €</b> {tr(ui.perCouple, l)}</p>
          <h3>{tr(cp.cesto, l)}</h3>
        </div>
        <Tovaglia lang={l} scelto={cesto} onScelto={setCesto} />
        <div className="cp-chiedi">
          <a className="btn" href={linkWhatsApp(messaggio)} target="_blank" rel="noopener">
            <Icona name="whatsapp" />
            {tr(ui.askQuestion, l)}
          </a>
        </div>
      </div>
    </div>
  )
}
```

**`src/finestre/coppia/coppia.css`**

```css
/* Scheda di proposta e regalo: larga quanto serve alla tovaglia, scorre per intero. Sta sotto la scheda dei tour (90). */
.cp { position: fixed; inset: 0; z-index: 86; display: grid; place-items: center; padding: 10px; }
.cp-velo { position: absolute; inset: 0; background: var(--velo); opacity: 0; transition: opacity .4s; }
.cp-scheda { position: relative; width: min(940px, 100%); height: 100%; max-height: 900px; overflow: hidden auto; overscroll-behavior: contain; border-radius: var(--r-l); background: var(--panna); color: var(--ink); box-shadow: 0 50px 100px -30px rgba(0, 0, 0, .6); opacity: 0; translate: 0 40px; transition: opacity .35s, translate .55s cubic-bezier(.2, .8, .2, 1); }
.cp[data-aperta] .cp-velo, .cp[data-aperta] .cp-scheda { opacity: 1; }
.cp[data-aperta] .cp-scheda { translate: none; }
.cp-x { position: sticky; float: right; top: 12px; z-index: 8; margin: 12px 12px -56px 0; }
.cp-media { height: clamp(150px, 28svh, 260px); }
.cp-media img { width: 100%; height: 100%; object-fit: cover; }
.cp-testo { display: grid; gap: 12px; justify-items: start; max-width: 620px; margin: 0 auto; padding: 20px 20px 8px; }
.cp-testo h2 { font-size: clamp(30px, 3vw, 36px); line-height: 1.12; }
.cp-testo p { color: var(--mute); }
/* I passi come in "Come si prenota", un po' più piccoli */
.cp-testo .steps { margin: 4px 0; gap: 10px; }
.cp-testo .steps li { font-size: 16px; line-height: 1.4; gap: 12px; }
.cp-testo .steps li::before { width: 32px; height: 32px; font-size: 17px; }
.cp-prezzo b { font: 650 24px var(--serif); color: var(--vino); }
.cp-testo h3 { justify-self: center; margin-top: 14px; font-size: 22px; text-align: center; color: var(--vino); }
@media (prefers-reduced-motion: reduce) { .cp-velo, .cp-scheda { transition-duration: 1ms; } }
/* Sotto il cestino: la domanda parte su WhatsApp con dentro quello che si è scelto. Pulsante scuro, non arancio (andrea, 28/12) */
.cp-chiedi { display: flex; justify-content: center; padding: 18px 16px 26px; }
```

- `src/sezioni/coppie/tovaglia/ombra-foglie.webp` (29 KB)


### Uscite di gruppo

**Compito:** `uscite.ts` legge il calendario e lo traduce in un elenco di uscite, `Gruppi.tsx` lo mostra. È l'unica sezione con i prezzi veri.

**Attenzione:** il messaggio di prenotazione dei gruppi è sempre in italiano, per scelta.

**Dati tecnici:** percorso, dislivello e simili non sono nel calendario: stanno in `src/dati/dati-tecnici.ts`, una voce per uscita. Dove ci sono, orario, zona e difficoltà prendono il posto di quelli del calendario.


**`src/dati/dati-tecnici.ts`**

```ts
// I dati tecnici delle uscite di gruppo, che il calendario dell'app escursioni non prevede.
// Si aggiunge una voce per uscita: vale solo se il giorno coincide e il nome contiene `nome`, così un cambio di data non lascia dati sbagliati.
// Mai scrivere qui il punto d'incontro: si manda solo su WhatsApp a chi prenota.
import type { T } from "@/servizi/lingua"

export type DatiTecnici = {
  /** Giorno dell'uscita, "AAAA-MM-GG", e una parola del suo nome. */
  giorno: string
  nome: string
  /** Prendono il posto di orario, durata e difficoltà del calendario. */
  orario: string
  zona: T
  difficolta: T
  /** Ogni voce è una coppia, es. Dislivello: +350 m. */
  voci: { cosa: T; quanto: T }[]
}

const uguale = (s: string): T => ({ it: s, en: s, de: s })

const DATI: DatiTecnici[] = [
  {
    giorno: "2026-12-29",
    nome: "vischio",
    orario: "9:00-16:00",
    zona: { it: "Etna Sud-Ovest", en: "South-west Etna", de: "Südwestlicher Ätna" },
    difficolta: { it: "E (media)", en: "E (moderate)", de: "E (mittel)" },
    voci: [
      { cosa: { it: "Percorso", en: "Route", de: "Strecke" }, quanto: { it: "9,5 km ad anello", en: "9.5 km loop", de: "9,5 km Rundweg" } },
      { cosa: { it: "Dislivello", en: "Ascent", de: "Aufstieg" }, quanto: uguale("+350 m") },
      { cosa: { it: "Pranzo", en: "Lunch", de: "Mittagessen" }, quanto: { it: "al sacco", en: "bring your own", de: "selbst mitbringen" } },
      { cosa: { it: "Incluso", en: "Included", de: "Inklusive" }, quanto: { it: "cioccolata calda con latte d'avena", en: "hot chocolate with oat milk", de: "heiße Schokolade mit Hafermilch" } },
      { cosa: { it: "Gruppo", en: "Group", de: "Gruppe" }, quanto: { it: "da 5 a 15 persone", en: "5 to 15 people", de: "5 bis 15 Personen" } },
    ],
  },
]

export function datiTecnici(nome: string, data: Date) {
  const giorno = [data.getFullYear(), data.getMonth() + 1, data.getDate()].map((n) => String(n).padStart(2, "0")).join("-")
  return DATI.find((d) => d.giorno === giorno && nome.toLowerCase().includes(d.nome))
}
```


**`src/sezioni/gruppi/Gruppi.tsx`**

```tsx
// Prossime uscite di gruppo, lette dal calendario dell'app escursioni (vedi uscite.ts e src/dati/config.ts).
import { useEffect, useRef, useState } from "react"
import { INSTAGRAM, WHATSAPP_CHANNEL } from "@/dati/config"
import { datiTecnici } from "@/dati/dati-tecnici"
import { bk, ui } from "@/dati/testi"
import { linkWhatsApp } from "@/servizi/contatti"
import { LOCALE, tr, type Lang } from "@/servizi/lingua"
import { Specifiche } from "./Specifiche"
import { caricaUscite, type Outing } from "./uscite"
import { Foto } from "@/comuni/Foto"
import { Icona } from "@/comuni/Icona"
import "./gruppi.css"

type State = { status: "loading" } | { status: "error" } | { status: "ok"; outings: Outing[]; sample: boolean }

/** La foto di un'uscita, che arriva intera dal calendario: si scarica solo quando sta per vedersi. */
function FotoVicina({ src }: { src: string }) {
  const img = useRef<HTMLImageElement>(null)
  const [vicina, setVicina] = useState(!("IntersectionObserver" in window))
  useEffect(() => {
    if (vicina) return
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setVicina(true), { rootMargin: "500px 0px" })
    io.observe(img.current!)
    return () => io.disconnect()
  }, [vicina])
  return <img ref={img} src={vicina ? src : undefined} alt="" decoding="async" />
}

export function Gruppi({ lang: l }: { lang: Lang }) {
  const [s, setS] = useState<State>({ status: "loading" })

  useEffect(() => {
    let live = true
    caricaUscite()
      .then((r) => live && setS({ status: "ok", ...r }))
      .catch(() => live && setS({ status: "error" }))
    return () => {
      live = false
    }
  }, [])

  const day = (d: Date) => d.toLocaleDateString(LOCALE[l], { weekday: "short", day: "numeric", month: "short" })
  const book = (o: Outing) =>
    linkWhatsApp(tr(bk.msgGroup, "it") + "\n\n" + o.name + " · " + o.date.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }) + (o.time ? " · " + o.time : ""))

  return (
    <section className="band groups" id="gruppi" aria-labelledby="groups-title">
      <div className="wrap">
        <div className="head-photo">
          <div className="sec-head">
            <h2 id="groups-title">{tr(ui.groupsTitle, l)}</h2>
            <p>
              {tr(ui.groupsText, l)} {tr(ui.groupsItalian, l)}
            </p>
          </div>
          <figure className="polaroid polaroid-wide" data-rv="">
            <Foto src={import.meta.env.BASE_URL + "foto/gruppo.jpg"} sizes="320px" alt={tr(ui.photoGroup, l)} loading="lazy" />
            <figcaption>{tr(ui.photoGroup, l)}</figcaption>
          </figure>
        </div>

        {s.status === "loading" && <p className="note">{tr(ui.groupsLoading, l)}</p>}
        {s.status === "error" && <p className="note">{tr(ui.groupsError, l)}</p>}
        {s.status === "ok" && s.outings.length === 0 && <p className="note">{tr(ui.groupsEmpty, l)}</p>}
        {s.status === "ok" && s.outings.length > 0 && (
          <>
            <ul className="outings">
              {s.outings.map((o, i) => {
                const full = o.spots !== null && o.spots <= 0
                const dt = datiTecnici(o.name, o.date)
                return (
                  <li key={i} className="outing" data-id={o.name}>
                    {o.photo && <FotoVicina src={o.photo} />}
                    <div className="o-date">
                      <b>{o.date.getDate()}</b>
                      <span>{o.date.toLocaleDateString(LOCALE[l], { month: "short" })}</span>
                    </div>
                    <div className="o-main">
                      <h3>{o.name}</h3>
                      <p className="o-meta">{(dt ? [day(o.date), dt.orario, tr(dt.zona, l)] : [day(o.date), o.time, o.duration, o.level]).filter(Boolean).join(" · ")}</p>
                      {o.text && <p>{o.text}</p>}
                      {dt && <Specifiche dati={dt} lang={l} />}
                    </div>
                    <div className="o-side">
                      {o.price !== null && (
                        <p className="o-price">
                          <b>{o.price.toLocaleString(LOCALE[l]) + " €"}</b> <span>{tr(ui.perPerson, l)}</span>
                        </p>
                      )}
                      {o.spots !== null && !full && <p className="o-spots">{o.spots + " " + tr(ui.spotsLeft, l)}</p>}
                      {full ? (
                        <span className="tag">{tr(ui.soldOut, l)}</span>
                      ) : (
                        <a className="btn btn-sm btn-wa" href={book(o)} target="_blank" rel="noopener">
                          <Icona name="whatsapp" />
                          {tr(ui.bookThis, l)}
                        </a>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
            {s.sample && <p className="note small">{tr(ui.groupsSample, l)}</p>}
          </>
        )}

        <div className="row-links">
          {WHATSAPP_CHANNEL && (
            <a className="btn btn-ghost" href={WHATSAPP_CHANNEL} target="_blank" rel="noopener">
              <Icona name="whatsapp" />
              {tr(ui.joinChannel, l)}
            </a>
          )}
          <a className="btn btn-ghost" href={INSTAGRAM} target="_blank" rel="noopener">
            <Icona name="instagram" />
            {tr(ui.followIg, l)}
          </a>
        </div>
      </div>
    </section>
  )
}
```

**`src/sezioni/gruppi/Specifiche.tsx`**

```tsx
// I dati tecnici di un'uscita. Sul computer si vedono sempre; sul telefono, dove occuperebbero mezzo schermo, li apre un pulsante.
import { useId, useState } from "react"
import type { DatiTecnici } from "@/dati/dati-tecnici"
import { ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"

export function Specifiche({ dati, lang: l }: { dati: DatiTecnici; lang: Lang }) {
  const [aperte, setAperte] = useState(false)
  const id = useId()
  // La difficoltà va accanto a percorso e dislivello
  const voci = [...dati.voci.slice(0, 2), { cosa: ui.difficulty, quanto: dati.difficolta }, ...dati.voci.slice(2)]
  return (
    <div className="o-specifiche">
      <button type="button" className="o-apri" aria-expanded={aperte} aria-controls={id} onClick={() => setAperte(!aperte)}>
        {tr(ui.specs, l)}
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      <div className="o-tenda" id={id}>
        <dl className="o-dati">
          {voci.map((v) => (
            <div key={v.cosa.it}>
              <dt>{tr(v.cosa, l)}</dt>
              <dd>{tr(v.quanto, l)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
```

**`src/sezioni/gruppi/uscite.ts`**

```ts
// Legge le uscite di gruppo dal calendario dell'app escursioni (CALENDAR in src/dati/config.ts)
// oppure, se il calendario non è impostato, da un Google Sheet pubblicato come CSV.
// Colonne (la prima riga del foglio, maiuscole e accenti non contano):
//   nome · descrizione · data · ora · durata · difficolta · prezzo · posti · foto · visibile
// data: 29/12/2026 oppure 2026-12-29 · prezzo: 25 · posti: numero rimasto, vuoto = non mostrato
// visibile: "no" nasconde la riga, qualsiasi altro valore (anche vuoto) la mostra.
import { CALENDAR, GROUP_SHEET_CSV } from "@/dati/config"

export type Outing = {
  name: string
  text: string
  date: Date
  time: string
  duration: string
  level: string
  price: number | null
  spots: number | null
  photo: string
}

/** Righe e colonne di un CSV, con campi tra virgolette e a capo dentro i campi. */
function parseCsv(src: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let f = ""
  let q = false
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (q) {
      if (c === '"' && src[i + 1] === '"') (f += '"'), i++
      else if (c === '"') q = false
      else f += c
    } else if (c === '"') q = true
    else if (c === ",") row.push(f), (f = "")
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++
      row.push(f), rows.push(row), (row = []), (f = "")
    } else f += c
  }
  if (f || row.length) row.push(f), rows.push(row)
  return rows.filter((r) => r.some((x) => x.trim()))
}

const key = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "")

function parseDate(s: string): Date | null {
  s = s.trim()
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (m) return new Date(+m[1], +m[2] - 1, +m[3])
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/)
  if (m) return new Date(+m[3] < 100 ? 2000 + +m[3] : +m[3], +m[2] - 1, +m[1])
  return null
}

const num = (s: string) => {
  const n = parseFloat(s.replace(",", ".").replace(/[^\d.]/g, ""))
  return Number.isFinite(n) ? n : null
}

function toOutings(rows: string[][], today = new Date()): Outing[] {
  const [head, ...body] = rows
  if (!head) return []
  const col = Object.fromEntries(head.map((h, i) => [key(h), i]))
  const get = (r: string[], k: string) => (col[k] === undefined ? "" : (r[col[k]] || "").trim())
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return body
    .map((r) => ({ r, date: parseDate(get(r, "data")) }))
    .filter(({ r, date }) => date && date >= start && get(r, "nome") && key(get(r, "visibile")) !== "no")
    .map(({ r, date }) => ({
      name: get(r, "nome"),
      text: get(r, "descrizione"),
      date: date!,
      time: get(r, "ora"),
      duration: get(r, "durata"),
      level: get(r, "difficolta"),
      price: num(get(r, "prezzo")),
      spots: get(r, "posti") ? num(get(r, "posti")) : null,
      photo: get(r, "foto"),
    }))
    .sort((a, b) => +a.date - +b.date)
}

export type SiteEvent = {
  day: string
  name: string
  description: string
  start_time: string
  duration: string
  level: string
  price: number | null
  spots: number | null
  photo: string
}

/** Uscite caricate sul sito dall'app escursioni, dalla più vicina. */
function fromCalendar(events: SiteEvent[], today = new Date()): Outing[] {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return events
    .map((e) => ({
      name: e.name,
      text: e.description,
      date: parseDate(e.day)!,
      time: e.start_time,
      duration: e.duration,
      level: e.level,
      price: e.price,
      spots: e.spots,
      photo: e.photo,
    }))
    .filter((o) => o.date >= start)
    .sort((a, b) => +a.date - +b.date || a.time.localeCompare(b.time))
}

async function loadCalendar(): Promise<Outing[]> {
  const columns = "day,name,description,start_time,duration,level,price,spots,photo"
  const res = await fetch(CALENDAR.url + "/rest/v1/site_events?select=" + columns, {
    headers: { apikey: CALENDAR.key },
    cache: "no-store",
  })
  // 404: la tabella non è ancora stata creata (sql/uscite-sito.sql), quindi nessuna uscita
  if (res.status === 404) return []
  if (!res.ok) throw new Error("HTTP " + res.status)
  return fromCalendar(await res.json())
}

export async function caricaUscite(): Promise<{ outings: Outing[]; sample: boolean }> {
  if (import.meta.env.VITE_ANTEPRIMA === "1") {
    const { USCITE } = await import("@/anteprima/uscite")
    return { outings: await loadCalendar().catch(() => fromCalendar(USCITE)), sample: false }
  }
  if (CALENDAR.url) return { outings: await loadCalendar(), sample: false }
  const sample = !GROUP_SHEET_CSV
  // Online, senza foglio collegato, niente esempi: nessuno deve poter prenotare un'uscita finta.
  if (sample && !import.meta.env.DEV) return { outings: [], sample }
  const url = GROUP_SHEET_CSV || import.meta.env.BASE_URL + "uscite-esempio.csv"
  const res = await fetch(url, { cache: "no-store" })
  if (!res.ok) throw new Error("HTTP " + res.status)
  return { outings: toOutings(parseCsv(await res.text())), sample }
}
```

**`src/sezioni/gruppi/gruppi.css`**

```css
/* Uscite di gruppo */
.groups { background: var(--viola); color: var(--panna); }
.groups .sec-head p, .groups .note { color: var(--panna); }
.outings { list-style: none; margin: 0 0 22px; padding: 0; display: grid; gap: 12px; }
.outing { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 14px 18px; background: var(--panna); color: var(--vino); box-shadow: 0 24px 50px -28px rgb(var(--ombra-rgb) / .7); border-radius: var(--r-m); padding: 18px; align-items: start; }
.outing > img { grid-column: 1 / -1; width: 100%; aspect-ratio: 16 / 7; object-fit: cover; border-radius: var(--r-s); }
.o-date { background: var(--oro); color: var(--vino); border-radius: var(--r-s); text-align: center; padding: 8px 4px; line-height: 1.1; }
.o-date b { display: block; font-family: var(--serif); font-size: 28px; font-weight: 650; }
.o-date span { font-size: 13px; font-weight: 600; text-transform: capitalize; }
.o-main { display: grid; gap: 6px; }
.o-main h3 { font-size: 22px; }
.o-meta { color: var(--accento); font-weight: 600; font-size: 14px; }
.o-main p:not(.o-meta) { color: var(--mute); font-size: 15px; }
/* Dati tecnici: nome piccolo e valore, uno per casella */
.o-apri { display: none; }
.o-dati { display: flex; flex-wrap: wrap; gap: 8px; margin: 6px 0 0; }
.o-dati div { padding: 6px 12px 7px; border-radius: var(--r-s); background: var(--panna-2); }
.o-dati dt { font-size: 12px; line-height: 1.2; color: var(--accento); }
.o-dati dd { margin: 0; font-size: 15px; line-height: 1.25; font-weight: 600; }
.o-side { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; }
.o-price b { font-family: var(--serif); font-size: 24px; font-weight: 650; }
.o-price span, .o-spots { font-size: 14px; color: var(--mute); }
.o-side .btn, .o-side .tag { margin-left: auto; }
.groups .btn-ghost { color: var(--panna); }
.outing .btn-ghost { color: var(--vino); }

/* Accanto alla data solo titolo e ora: il racconto prende tutta la larghezza. */
@media (max-width: 759px) {
  .outing { grid-template-columns: 60px minmax(0, 1fr); gap: 0 14px; padding: 14px; }
  .outing > img { margin-bottom: 14px; }
  .o-date { grid-row: span 2; align-self: center; }
  .o-main { display: contents; }
  .o-main h3 { align-self: end; line-height: 1.2; }
  .o-meta { align-self: start; padding-top: 3px; line-height: 1.35; }
  .o-main p:not(.o-meta) { grid-column: 1 / -1; margin-top: 12px; line-height: 1.5; }
  .o-specifiche { grid-column: 1 / -1; margin-top: 12px; }
  .o-apri { display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: 44px; padding: 0 14px; border: 0; border-radius: var(--r-s); background: var(--panna-2); color: var(--vino); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .o-apri svg { color: var(--viola); transition: rotate .25s; }
  .o-apri[aria-expanded="true"] svg { rotate: 180deg; }
  /* La tenda si apre da zero alla sua altezza; chiusa, non la raggiunge nemmeno chi usa la tastiera o il lettore di schermo. */
  .o-tenda { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows .3s ease, visibility .3s; }
  .o-apri[aria-expanded="true"] + .o-tenda { grid-template-rows: 1fr; visibility: visible; }
  .o-dati { min-height: 0; margin: 0; overflow: hidden; }
  .o-dati::before { content: ""; flex: 0 0 100%; }
  .o-side { margin-top: 12px; }
}
@media (min-width: 760px) {
  .outing { grid-template-columns: 72px minmax(0, 1fr) auto; align-items: center; }
  .outing:has(> img) { grid-template-columns: 170px 72px minmax(0, 1fr) auto; }
  .outing > img { grid-column: auto; aspect-ratio: 4 / 3; }
  .o-side { grid-column: auto; flex-direction: column; align-items: flex-end; gap: 6px; }
  .o-side .btn, .o-side .tag { margin-left: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .o-tenda, .o-apri svg { transition: none; }
}
```


### Come si prenota


**`src/sezioni/come-si-prenota/ComeSiPrenota.tsx`**

```tsx
// Come si prenota: tre passi e le regole di cancellazione.
import { Regole } from "@/comuni/Regole"
import { ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import "./come-si-prenota.css"

export function ComeSiPrenota({ lang: l }: { lang: Lang }) {
  const t = (k: keyof typeof ui) => tr(ui[k], l)

  return (
    <section className="band how" aria-labelledby="how-title">
      <div className="wrap how-in">
        <div>
          <h2 id="how-title">{t("howTitle")}</h2>
          <ol className="steps">
            <li>{t("how1")}</li>
            <li>{t("how2")}</li>
            <li>{t("how3")}</li>
          </ol>
        </div>
        <Regole lang={l} ultima={ui.policyLate} data-rv="" />
      </div>
    </section>
  )
}
```

**`src/sezioni/come-si-prenota/come-si-prenota.css`**

```css
/* Come si prenota */
.how { background: var(--oro); color: var(--vino); }
```


### Recensioni

**Compito:** motivi per fidarsi e riepilogo di Google. Le recensioni scelte compaiono quando `REVIEWS` in `tour.ts` non è vuoto.


**`src/sezioni/recensioni/Recensioni.tsx`**

```tsx
// Perché fidarsi: Federescursionismo, meteo, guide del posto, e le recensioni di Google (riepilogo in src/dati/config.ts, scelte in src/dati/tour.ts).
import { Icona } from "@/comuni/Icona"
import { GOOGLE_RATING, GOOGLE_REVIEWS } from "@/dati/config"
import { ui } from "@/dati/testi"
import { REVIEWS } from "@/dati/tour"
import { LOCALE, tr, type Lang } from "@/servizi/lingua"
import "./recensioni.css"

const LOGO = import.meta.env.BASE_URL + "logo/"

export function Recensioni({ lang: l }: { lang: Lang }) {
  const t = (k: keyof typeof ui) => tr(ui[k], l)

  return (
    <section className="band about" id="recensioni" aria-label={t("reviewsTitle")}>
      <div className="wrap">
        <ul className="trust" data-rv="">
          <li>
            <img className="fes" src={LOGO + "federescursionismo-sicilia.png"} alt="Federescursionismo Sicilia" width={44} height={44} loading="lazy" />
            <span>{t("trustFes")}</span>
          </li>
          <li>
            <Icona name="cloud" />
            <span>{t("trustWeather")}</span>
          </li>
          <li>
            <Icona name="pin" />
            <span>{t("trustLocal")}</span>
          </li>
        </ul>
        <a className="rating" href={GOOGLE_REVIEWS} target="_blank" rel="noopener" data-rv="">
          <span className="rating-num">{GOOGLE_RATING.rating.toLocaleString(LOCALE[l], { minimumFractionDigits: 1 })}</span>
          <span className="rating-body">
            <span className="stars" aria-hidden="true">★★★★★</span>
            <span>
              <b>{GOOGLE_RATING.fiveStar}%</b> {t("fiveStarShare")}
              {GOOGLE_RATING.count !== null && " · " + GOOGLE_RATING.count + " " + t("reviewsCount")}
            </span>
          </span>
          <span className="rating-g" aria-hidden="true">G</span>
        </a>
        {REVIEWS.length > 0 && (
          <div className="reviews" aria-labelledby="reviews-title">
            <h3 id="reviews-title">{t("reviewsTitle")}</h3>
            <ul data-rv="">
              {REVIEWS.map((r, k) => (
                <li key={k}>
                  <span className="stars" aria-label={r.stars + "/5"}>
                    {"★★★★★".slice(0, r.stars)}
                  </span>
                  <blockquote>{r.text}</blockquote>
                  <p>
                    <b>{r.name}</b>
                    {r.when && " · " + r.when} · Google
                  </p>
                </li>
              ))}
            </ul>
            <a className="btn btn-outline btn-sm" href={GOOGLE_REVIEWS} target="_blank" rel="noopener">
              <Icona name="star" />
              {t("reviewsAll")}
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
```

**`src/sezioni/recensioni/recensioni.css`**

```css
.about { background: var(--panna); }
.trust { list-style: none; margin: 28px 0 0; padding: 0; display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); }
.trust li { display: flex; gap: 12px; align-items: center; background: var(--panna-2); border-radius: var(--r-s); padding: 16px; font-weight: 500; font-size: 15px; }
.trust svg { width: 26px; height: 26px; flex: none; color: var(--lava); }
.trust .fes { width: 44px; height: 44px; flex: none; margin: -6px 0; }
.trust a { text-underline-offset: 3px; }

/* Riepilogo recensioni Google e recensioni scelte. */
.rating { display: flex; align-items: center; gap: 16px; margin-top: 18px; padding: 18px 22px; border-radius: var(--r-m); background: var(--vino); color: var(--panna); text-decoration: none; max-width: 560px; transition: transform .25s; }
.rating:hover { transform: translateY(-2px); }
.rating-num { font-family: var(--serif); font-size: 52px; line-height: 1; font-weight: 650; color: var(--oro); }
.rating-body { display: grid; gap: 4px; font-size: 15px; line-height: 1.35; flex: 1; }
.rating-body b { color: var(--oro); }
.stars { color: var(--oro); letter-spacing: 2px; font-size: 18px; }
.rating-g { flex: none; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--panna); color: var(--vino); font-weight: 700; font-size: 18px; }
.reviews { margin-top: 36px; display: grid; gap: 18px; justify-items: start; }
.reviews h3 { font-size: 24px; }
.reviews ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; width: 100%; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); }
.reviews li { background: var(--panna-2); border-radius: var(--r-m); padding: 18px 20px; display: grid; gap: 10px; align-content: start; }
.reviews .stars { color: var(--lava); }
.reviews blockquote { margin: 0; font-size: 16px; line-height: 1.55; }
.reviews li p { margin: 0; font-size: 14px; opacity: .75; }
.about .trust { margin-top: 0; }
```


### Contatti


**`src/sezioni/contatti/Contatti.tsx`**

```tsx
// Contatti in fondo alla pagina, e il tondo di WhatsApp che resta sempre in vista.
import { Icona } from "@/comuni/Icona"
import { RigaLegale } from "@/comuni/RigaLegale"
import { EMAIL, GOOGLE_REVIEWS, INSTAGRAM, WHATSAPP_CHANNEL, WHATSAPP_SHOWN } from "@/dati/config"
import { ui } from "@/dati/testi"
import { linkWhatsApp } from "@/servizi/contatti"
import { tr, type Lang } from "@/servizi/lingua"
import "./contatti.css"

const LOGO = import.meta.env.BASE_URL + "logo/"

export function Contatti({ lang: l }: { lang: Lang }) {
  const t = (k: keyof typeof ui) => tr(ui[k], l)
  const wa = linkWhatsApp(t("waHello"))

  return (
    <>
      <footer className="band foot" id="contatti">
        <div className="wrap foot-in">
          <img className="foot-logo" src={LOGO + "anna-e-andre-bianco.svg"} alt="Anna e Andre" loading="lazy" />
          <div>
            <h2>{t("contactTitle")}</h2>
            <p>{t("contactText")}</p>
            <div className="row-links">
              <a className="btn btn-wa" href={wa} target="_blank" rel="noopener">
                <Icona name="whatsapp" />
                {WHATSAPP_SHOWN}
              </a>
              <a className="btn btn-light" href={"mailto:" + EMAIL}>
                <Icona name="mail" />
                {EMAIL}
              </a>
              <a className="btn btn-light" href={INSTAGRAM} target="_blank" rel="noopener">
                <Icona name="instagram" />
                @annaeandre._
              </a>
              {WHATSAPP_CHANNEL && (
                <a className="btn btn-light" href={WHATSAPP_CHANNEL} target="_blank" rel="noopener">
                  <Icona name="whatsapp" />
                  {t("channelShort")}
                </a>
              )}
              <a className="btn btn-light" href={GOOGLE_REVIEWS} target="_blank" rel="noopener">
                <Icona name="star" />
                {t("googleShort")}
              </a>
            </div>
          </div>
          <RigaLegale lang={l} nota={ui.rilievo} />
        </div>
      </footer>

      {/* solo su computer: sul telefono WhatsApp sta nella barra */}
      <a className="fab" href={wa} target="_blank" rel="noopener" aria-label={t("heroCta2")}>
        <Icona name="whatsapp" />
      </a>
    </>
  )
}
```

**`src/sezioni/contatti/contatti.css`**

```css
/* Contatti */
.foot { background: var(--ink); color: var(--panna); border-top: 6px solid; border-image: linear-gradient(90deg, var(--oro) 20%, var(--lava) 20% 40%, var(--rosa) 40% 60%, var(--viola) 60% 80%, var(--azzurro) 80%) 1; }
.foot-in { display: grid; gap: 40px; }
.foot-logo { width: 150px; height: auto; display: block; }
@media (min-width: 900px) {
  .foot-in { grid-template-columns: auto 1fr; column-gap: 64px; align-items: start; }
  .foot-in .legal { grid-column: 1 / -1; }
  .foot-logo { width: 190px; }
}
.foot h2 { margin-bottom: 12px; }
.foot p { color: var(--panna); max-width: 56ch; margin-bottom: 22px; }
.foot .btn { text-transform: none; }
.legal { font-size: 14px; margin: 0 !important; }

/* Pulsante WhatsApp fisso */
.fab { position: fixed; right: 18px; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 40; width: 58px; height: 58px; border-radius: 50%; display: grid; place-items: center; background: var(--wa); color: #fff; box-shadow: 0 12px 28px -10px rgba(0, 0, 0, .5); }
.fab svg { width: 30px; height: 30px; }

/* Sul telefono coprirebbe sempre qualcosa: WhatsApp sta nella barra. */
@media (max-width: 979px) {
  .fab { display: none; }
}
```


## 5. Finestre

### Comportamento comune

**Compito:** ogni finestra si chiude con Esc e con il tasto "indietro" del telefono, tiene ferma la pagina sotto e, chiudendosi, riporta il fuoco dov'era.


**`src/finestre/useFinestra.ts`**

```ts
// Quello che fanno tutte le finestre aperte sopra la pagina: si chiudono con Esc e con "indietro", intanto la pagina sotto sta ferma,
// e chiudendosi riportano il fuoco dov'era (chi usa la tastiera non ricomincia dalla cima).
import { useEffect } from "react"
import { useIndietro } from "./useIndietro"
import "./finestre.css"

/** onClose deve restare la stessa funzione (useCallback). attiva = false quando sopra ce n'è un'altra: Esc deve chiudere solo quella. */
export function useFinestra(onClose: () => void, attiva = true) {
  useIndietro(onClose)
  useEffect(() => {
    const prima = document.activeElement as HTMLElement | null
    return () => prima?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    if (!attiva) return
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", key)
    const html = document.documentElement
    const was = html.style.overflow
    html.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", key)
      html.style.overflow = was
    }
  }, [onClose, attiva])
}
```

**`src/finestre/useIndietro.ts`**

```ts
// Il tasto "indietro" del telefono chiude la scheda o il modulo aperto invece di uscire dal sito.
import { useEffect, useRef } from "react"

type Entry = { close: () => void }
const stack: Entry[] = []
const depth = () => (history.state?.overlay as number | undefined) ?? 0

// Pagina ricaricata con una scheda aperta: la scheda non c'è più, quindi si riparte da zero.
if (typeof window !== "undefined" && depth()) history.replaceState(null, "")

// Ogni finestra aperta aggiunge un passo alla cronologia, numerato: tornando indietro si chiudono quelle in più.
if (typeof window !== "undefined") window.addEventListener("popstate", () => {
  while (stack.length > depth()) stack.pop()!.close()
})

export function useIndietro(onClose: () => void) {
  const latest = useRef(onClose)
  latest.current = onClose
  useEffect(() => {
    const me: Entry = { close: () => latest.current() }
    stack.push(me)
    history.pushState({ overlay: stack.length }, "")
    return () => {
      const i = stack.indexOf(me)
      if (i < 0) return // già chiusa con "indietro"
      stack.splice(i, 1)
      if (depth() > stack.length) history.back()
    }
  }, [])
}
```

**`src/finestre/finestre.css`**

```css
/* Il tasto di chiusura è lo stesso in ogni finestra */
:is(.bk-x, .cp-x, .sh-x) { flex: none; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; display: grid; place-items: center; background: var(--panna-2); color: var(--vino); cursor: pointer; transition: background-color .2s, rotate .45s cubic-bezier(.2, .8, .2, 1), opacity .3s; }
:is(.bk-x, .cp-x, .sh-x) svg { width: 18px; height: 18px; }
@media (hover: hover) { :is(.bk-x, .cp-x, .sh-x):hover { background: var(--oro); rotate: 90deg; } }
@media (prefers-reduced-motion: reduce) { :is(.bk-x, .cp-x, .sh-x) { transition: none; } }
```


### Scheda del tour

**Compito:** i dettagli di un'esperienza. Nasce dalla foto o dal posto che si è toccato.


**`src/finestre/scheda/Scheda.tsx`**

```tsx
// Scheda di dettaglio del tour: parte esattamente sopra la card da cui nasce e si allarga al suo posto
// (e torna a rimpicciolirsi sulla card quando si chiude).
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { Foto } from "@/comuni/Foto"
import { Icona } from "@/comuni/Icona"
import { ListaExtra } from "@/comuni/ListaExtra"
import { gi, si, tp, ui } from "@/dati/testi"
import { EXTRAS, type CoupleTour } from "@/dati/tour"
import { useFinestra } from "@/finestre/useFinestra"
import { linkWhatsApp } from "@/servizi/contatti"
import { tr, type Lang } from "@/servizi/lingua"
import { euro } from "@/servizi/prezzi"
import "./scheda.css"

export type Rect = { left: number; top: number; width: number; height: number }

export function Scheda({
  tour: t,
  conGuida,
  from,
  lang: l,
  reduced,
  getRect,
  onClosed,
  onBook,
  onPagina,
  coperta,
}: {
  tour: CoupleTour
  /** Il posto si può visitare anche con una guida sola: prezzo (null = su preventivo) e prenotazione. */
  conGuida?: { price: number | null; onBook: () => void }
  from: Rect
  lang: Lang
  reduced: boolean
  getRect: () => Rect | null
  onClosed: () => void
  onBook: () => void
  /** Il tour passo per passo: per ora apre l'avviso "in via di sviluppo" (la pagina c'è già, vedi tourHref in src/dati/tour.ts). */
  onPagina: () => void
  /** C'è un'altra finestra aperta sopra la scheda. */
  coperta: boolean
}) {
  const [st, setSt] = useState("from")
  const [rect, setRect] = useState(from)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const [vp, setVp] = useState({ w: 1440, h: 900 })

  useLayoutEffect(() => {
    const fit = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    fit()
    window.addEventListener("resize", fit)
    let r2 = 0
    const r1 = requestAnimationFrame(() => (r2 = requestAnimationFrame(() => setSt("open"))))
    return () => {
      cancelAnimationFrame(r1)
      cancelAnimationFrame(r2)
      window.removeEventListener("resize", fit)
    }
  }, [])

  const close = useCallback(() => {
    const r = getRect()
    if (r) setRect(r)
    setSt("closing")
    window.setTimeout(onClosed, reduced ? 10 : 680)
  }, [getRect, onClosed, reduced])
  useFinestra(close, !coperta)

  useEffect(() => {
    if (st === "open") closeBtn.current?.focus({ preventScroll: true })
  }, [st])

  const small = vp.w < 860
  // Stretta anche su computer: foto in cima e testo sotto
  const W = small ? vp.w - 20 : Math.min(540, vp.w - 40)
  const H = small ? vp.h - 20 : Math.min(760, vp.h - 40)
  const box: CSSProperties = st === "open" ? { left: (vp.w - W) / 2, top: (vp.h - H) / 2, width: W, height: H, borderRadius: 26 } : { ...rect, borderRadius: 26 }
  const wa = linkWhatsApp(tr(ui.waHello, l) + " (" + tr(t.name, l) + ")")

  return (
    <>
      <div className="sh-veil" data-st={st} onClick={close} />
      <div className="sh" data-id={t.id} data-st={st} style={box} role="dialog" aria-modal="true" aria-label={tr(t.name, l)} lang={l}>
        <div className="sh-media">
          <Foto src={t.img} sizes="(max-width: 859px) 100vw, 540px" alt="" style={{ objectPosition: t.focus }} />
          <div className="sh-cap">
            <h3>{tr(t.name, l)}</h3>
          </div>
          {t.credito && (
            <p className="sh-credito">
              {tr(ui.photo, l)}: <a href={t.credito.fonte} target="_blank" rel="noreferrer">{t.credito.autore}</a>, <a href={t.credito.link} target="_blank" rel="noreferrer">{t.credito.licenza}</a>
            </p>
          )}
        </div>
        <button type="button" className="sh-x" ref={closeBtn} onClick={close} aria-label={tr(ui.close, l)}>
          <Icona name="close" />
        </button>
        <div className="sh-body">
          <span className="pill">{tr(gi.title, l)}</span>
          <h2>{tr(t.name, l)}</h2>
          {t.badge && <span className="tag tag-gold">{tr(t.badge, l)}</span>}
          <p>{tr(t.text, l)}</p>
          <div className="sh-meta">
            <div>
              <span>{t.price ? tr(ui.from, l) : tr(ui.price, l)}</span>
              <b>{t.price ? euro(t.price, l) : tr(ui.onRequest, l)}</b>
              {t.price && <small>{tr(ui.perCouple, l)}</small>}
            </div>
            <div>
              <span>{tr(conGuida ? si.where : ui.duration, l)}</span>
              <b>{t.custom ? tr(t.level, l) : "3-4 h"}</b>
            </div>
            {!t.custom && (
              <div>
                <span>{tr(ui.level, l)}</span>
                <b>{tr(t.level, l)}</b>
              </div>
            )}
            <div>
              <span>{tr(ui.guides, l)}</span>
              <b>Anna e Andre</b>
            </div>
          </div>
          <ul className="sh-list">
            <li>{tr(t.includes, l)}</li>
            {t.variants && <li>{t.variants.map((v) => tr(v, l)).join(" · ")}</li>}
            <li>{tr(ui.dietIncluded, l)}</li>
          </ul>
          {!t.custom && (
            <div className="sh-extras">
              <h4>{tr(ui.extrasTitle, l)}</h4>
              <ListaExtra extra={EXTRAS.filter((x) => x.price)} lang={l} />
              <p>{tr(ui.extrasText, l)}</p>
            </div>
          )}
          {t.slug[l] && (
            <button type="button" className="sh-full sh-passi" onClick={onPagina}>
              {tr(tp.full, l)}
              <Icona name="arrow" />
            </button>
          )}
          {conGuida && (
            <button type="button" className="sh-full" onClick={conGuida.onBook}>
              {tr(si.private, l) + ", " + tr(si.privateSub, l).toLowerCase() + ": " + (conGuida.price === null ? tr(ui.onRequest, l) : euro(conGuida.price, l))}
              <Icona name="arrow" />
            </button>
          )}
          <div className="sh-act">
            <button type="button" className="btn btn-lava" onClick={onBook}>
              {t.custom && !conGuida ? tr(ui.requestQuote, l) : tr(ui.customize, l)}
            </button>
            <a className="btn btn-ghost" href={wa} target="_blank" rel="noopener">
              <Icona name="whatsapp" />
              {tr(ui.askQuestion, l)}
            </a>
          </div>
        </div>
      </div>
    </>
  )
}
```

**`src/finestre/scheda/scheda.css`**

```css
/* Scheda del tour */
.sh-veil { position: fixed; inset: 0; z-index: 90; background: var(--velo); opacity: 0; transition: opacity .55s; }
.sh-veil[data-st="open"] { opacity: 1; }
.sh { position: fixed; z-index: 91; overflow: hidden; background: var(--panna); color: var(--ink); box-shadow: 0 50px 100px -30px rgba(0, 0, 0, .6); transition: left .7s cubic-bezier(.2, .8, .2, 1), top .7s cubic-bezier(.2, .8, .2, 1), width .7s cubic-bezier(.2, .8, .2, 1), height .7s cubic-bezier(.2, .8, .2, 1), border-radius .7s cubic-bezier(.2, .8, .2, 1); }
.sh { --foto: min(32%, 250px); }
.sh-media { position: absolute; left: 0; top: 0; bottom: 0; width: 100%; overflow: hidden; transition: width .7s cubic-bezier(.2, .8, .2, 1), height .7s cubic-bezier(.2, .8, .2, 1); }
.sh[data-st="open"] .sh-media { height: var(--foto); }
.sh-media img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.sh-media::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0, 0, 0, 0) 55%, rgb(var(--vino-rgb) / .6)); }
.sh-cap { position: absolute; left: 22px; right: 22px; bottom: 22px; z-index: 1; color: #fff; transition: opacity .45s; }
.sh-cap h3 { font-size: 24px; }
.sh-credito { position: absolute; left: 14px; top: 14px; z-index: 1; max-width: calc(100% - 90px); padding: 4px 10px; border-radius: 12px; background: rgb(var(--ombra-rgb) / .62); color: #fff; font-size: 11px; line-height: 1.4; transition: opacity .45s; }
.sh-credito a { color: inherit; }
.sh[data-st="from"] .sh-credito, .sh[data-st="closing"] .sh-credito { opacity: 0; }
.sh[data-st="from"] .sh-cap, .sh[data-st="closing"] .sh-cap { opacity: 0; }
.sh-x { position: absolute; top: 16px; right: 16px; z-index: 3; }
.sh[data-st="from"] .sh-x, .sh[data-st="closing"] .sh-x { opacity: 0; }
.sh-body { position: absolute; top: var(--foto); right: 0; bottom: 0; width: 100%; padding: 22px 32px 26px; overflow: auto; display: flex; flex-direction: column; gap: 14px; opacity: 0; transform: translateY(30px); transition: opacity .3s, transform .6s cubic-bezier(.2, .8, .2, 1); }
.sh[data-st="open"] .sh-body { opacity: 1; transform: none; transition: opacity .5s .25s, transform .7s cubic-bezier(.2, .8, .2, 1) .2s; }
.sh-body h2 { font-size: clamp(30px, 3vw, 36px); }
.sh-body .tag { align-self: flex-start; }
.sh-body > p { color: var(--mute); font-size: 16px; }
.sh-meta { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 4px; }
.sh-meta div { background: var(--panna-2); border-radius: var(--r-s); padding: 12px 14px; display: grid; gap: 2px; }
/* Se sono dispari l'ultima prende tutta la riga: niente buchi */
.sh-meta div:last-child:nth-child(odd) { grid-column: 1 / -1; }
.sh-meta span { font-size: 12px; color: var(--mute); }
.sh-meta b { font-family: var(--serif); font-size: 22px; font-weight: 650; color: var(--vino); line-height: 1.15; }
.sh-meta small { font-size: 12px; color: var(--mute); }
.sh-list { margin: 4px 0 0; padding-left: 20px; display: grid; gap: 6px; font-size: 15px; }
.sh-list li::marker { color: var(--lava); }

/* Extra, solo nei tour di coppia. */
.sh-extras { display: grid; gap: 8px; margin-top: 6px; }
.sh-extras h4 { margin: 0; font-family: var(--serif); font-size: 22px; font-weight: 650; color: var(--vino); }
.sh-extras ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.sh-extras li { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: var(--panna-2); border-radius: var(--r-s); padding: 10px 14px; }
.sh-extras li div { display: grid; gap: 1px; }
.sh-extras li b { font-size: 15px; }
.sh-extras li span { font-size: 13px; color: var(--mute); }
.sh-extras em { flex: none; font-style: normal; font-weight: 700; color: var(--vino); white-space: nowrap; }
.sh-extras p { margin: 0; font-size: 13px; color: var(--mute); }
.sh-act { display: flex; flex-wrap: wrap; gap: 10px; margin-top: auto; padding-top: 10px; }
/* la foto ha già il nome sotto, grande: sopra non serve ripeterlo */
.sh[data-st="open"] .sh-cap { opacity: 0; }
@media (max-width: 859px) {
  .sh-body { padding: 22px 20px 20px; }
  /* Una scritta non va mai a capo dentro il pulsante: se non ci stanno, uno sotto l'altro */
  .sh-act .btn { flex: 1 0 auto; white-space: nowrap; }
}
@media (prefers-reduced-motion: reduce) {
  .sh, .sh-media, .sh-body, .sh-veil { transition-duration: 1ms !important; }
}
.sh-full { padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: left; text-decoration: underline; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; align-self: flex-start; min-height: 44px; font-weight: 600; text-underline-offset: 3px; }
.sh-full svg { width: 18px; height: 18px; }
```


### Prenotazione

**Compito:** `Prenotazione.tsx` è il modulo, `voci.ts` cosa si può prenotare, `messaggio.ts` come si scrive il messaggio, `usePassi.ts` cosa si conta (mai cosa si scrive).

**Attenzione:** ogni modifica a `messaggio.ts` cambia ciò che arriva su WhatsApp, in tre lingue.


**`src/finestre/prenotazione/Prenotazione.tsx`**

```tsx
// Modulo di prenotazione per i tour dell'Etna, di coppia e nel resto della Sicilia.
// Non salva nulla su un server: compone un messaggio già scritto e apre WhatsApp (o l'email).
import { useEffect, useMemo, useRef, useState } from "react"
import { Icona } from "@/comuni/Icona"
import { PREZZI_DECISI } from "@/dati/config"
import { LUOGHI } from "@/dati/luoghi"
import { bk, si, ui } from "@/dati/testi"
import { COUPLE_TOURS, EXTRAS } from "@/dati/tour"
import { useFinestra } from "@/finestre/useFinestra"
import { linkEmail, linkWhatsApp } from "@/servizi/contatti"
import { domani } from "@/servizi/date"
import { LANGS, tr, type Lang } from "@/servizi/lingua"
import { daEuro, euro } from "@/servizi/prezzi"
import { segna } from "@/servizi/segna"
import { sunPlan } from "@/servizi/sole"
import { componi, NOMI_LINGUE } from "./messaggio"
import { usePassi } from "./usePassi"
import { CON_UNA_GUIDA, IN_COPPIA } from "./voci"
import "./prenotazione.css"

/** Cosa si prenota: in coppia con Anna e Andre, o con una guida sola. */
export type Scelta = { id: string; kind: "couple" | "private" }

/**
 * secret = proposta di matrimonio: occasione e kit già scelti, e il messaggio chiede riservatezza.
 * askPeople = tour privato: chiede quante persone sono (nei tour di coppia sono sempre due).
 */
export function Prenotazione({ lang: l, initial, secret = false, askPeople = false, onClose }: { lang: Lang; initial: Scelta; secret?: boolean; askPeople?: boolean; onClose: () => void }) {
  const [choice, setChoice] = useState(initial.kind + ":" + initial.id)
  const [variant, setVariant] = useState(0)
  const [date, setDate] = useState("")
  const [date2, setDate2] = useState("")
  const [tourLang, setTourLang] = useState<Lang>(l)
  const [fit, setFit] = useState(1)
  const [occ, setOcc] = useState(secret ? 2 : 0)
  const [quiet, setQuiet] = useState("")
  const [people, setPeople] = useState(2)
  const [extras, setExtras] = useState<string[]>(secret ? ["kit-proposta"] : [])
  const [diet, setDiet] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [about, setAbout] = useState("")
  const [tried, setTried] = useState(false)
  const [sent, setSent] = useState(false)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const minDate = useMemo(domani, [])

  const [kind, id] = choice.split(":") as ["couple" | "private", string]
  const couple = kind === "couple" ? IN_COPPIA.find((t) => t.id === id) : undefined
  const priv = kind === "private" ? CON_UNA_GUIDA.find((t) => t.id === id) : undefined
  const tourName = couple ? tr(couple.name, l) : priv ? tr(priv.name, l) + " · " + tr(ui.privateTitle, l) : ""
  const paidExtras = EXTRAS.filter((e) => e.price > 0)

  useFinestra(onClose)

  const { toccato, spedito } = usePassi()

  useEffect(() => closeBtn.current?.focus({ preventScroll: true }), [])
  useEffect(() => setVariant(0), [choice])
  useEffect(() => {
    if (tried) document.querySelector(".bk .err")?.scrollIntoView({ block: "center", behavior: "smooth" })
  }, [tried])

  const fromDay = couple?.fromDay ?? priv?.fromDay
  const outOfSeason = (d: string) => !!fromDay && !!d && d.slice(5) < fromDay
  const dateOk = !!date && date >= minDate && !outOfSeason(date)
  const date2Ok = !date2 || (date2 >= minDate && !outOfSeason(date2))
  const dateErr = (d: string) => tr(outOfSeason(d) && d >= minDate ? bk.waterHint : bk.dateErr, l)
  const sun = couple?.sun ?? priv?.sun
  const plan = sun && dateOk ? sunPlan(date, sun, l) : null
  const nameOk = name.trim().length > 1
  const valid = dateOk && date2Ok && nameOk

  const extrasTotal = couple && !couple.custom ? paidExtras.filter((e) => extras.includes(e.id)).reduce((s, e) => s + e.price, 0) : 0
  const base = (couple ?? priv)?.price ?? null
  const chiediPersone = !!priv || askPeople
  // I prezzi "a coppia" valgono per due: per un altro numero il totale lo confermano Anna e Andre.
  const altroNumero = PREZZI_DECISI && !!couple && askPeople && people !== 2
  const total = base === null || altroNumero ? null : base + extrasTotal

  const msg = valid ? componi({ l, voce: (couple ?? priv)!, inCoppia: !!couple, nome: tourName, secret, variant, date, date2, sole: plan?.sun, tourLang, people: chiediPersone ? people : null, fit, occ, extras: paidExtras.filter((e) => extras.includes(e.id)), diet, total, suPreventivo: altroNumero && base !== null, name, phone, quiet, about }) : ""
  const waHref = valid ? linkWhatsApp(msg) : "#"
  const mailHref = valid ? linkEmail(tr(bk.msgSubject, l) + ": " + tourName, msg) : "#"
  const send = (e: React.MouseEvent) => {
    if (!valid) {
      e.preventDefault()
      if (!dateOk || !date2Ok) segna("modulo", "errore: data")
      if (!nameOk) segna("modulo", "errore: nome")
      setTried(false)
      requestAnimationFrame(() => setTried(true))
      return
    }
    spedito.current = true
    // Lascia partire il link prima di mostrare la conferma.
    setTimeout(() => setSent(true), 400)
  }

  const toggleExtra = (x: string) => setExtras((s) => (s.includes(x) ? s.filter((y) => y !== x) : [...s, x]))

  return (
    <>
      <div className="bk-veil" onClick={onClose} />
      <div className="bk" data-id={id} role="dialog" aria-modal="true" aria-labelledby="bk-title" lang={l}>
        <div className="bk-head">
          <div>
            <h2 id="bk-title">{tr(secret ? bk.secretTitle : bk.title, l)}</h2>
            <p>{tr(secret ? bk.secretSub : bk.sub, l)}</p>
          </div>
          <button type="button" className="bk-x" ref={closeBtn} onClick={onClose} aria-label={tr(bk.close, l)}>
            <Icona name="close" />
          </button>
        </div>

        {sent ? (
          <div className="bk-body bk-done">
            <p>{tr(bk.done, l)}</p>
            <div className="bk-row">
              <button type="button" className="btn btn-ghost" onClick={() => setSent(false)}>{tr(bk.edit, l)}</button>
              <button type="button" className="btn" onClick={onClose}>{tr(bk.ok, l)}</button>
            </div>
          </div>
        ) : (
          <>
            <form className="bk-body" onFocus={toccato} onSubmit={(e) => e.preventDefault()} noValidate>
              <label className="fld">
                <span>{tr(bk.tour, l)}</span>
                <select id="bk-tour" value={choice} onChange={(e) => setChoice(e.target.value)}>
                  <optgroup label={tr(ui.couplesTitle, l)}>
                    {COUPLE_TOURS.map((t) => (
                      <option key={t.id} value={"couple:" + t.id}>
                        {tr(t.name, l) + " · " + daEuro(t.price, l)}
                      </option>
                    ))}
                  </optgroup>
                  {!secret &&
                    (["couple", "private"] as const).map((k) => (
                      <optgroup key={k} label={tr(k === "couple" ? si.groupCouple : si.groupPrivate, l)}>
                        {LUOGHI.map((p) => {
                          const prezzo = k === "couple" ? p.coppia : p.privato
                          return <option key={p.id} value={k + ":" + p.id}>{tr(p.name, l) + " · " + (prezzo === null ? tr(ui.onRequest, l) : euro(prezzo, l))}</option>
                        })}
                      </optgroup>
                    ))}
                </select>
              </label>

              {chiediPersone && (
                <div className="fld">
                  <span id="bk-ppl">{tr(bk.howMany, l)}</span>
                  <div className="stepper" role="group" aria-labelledby="bk-ppl">
                    <button type="button" onClick={() => setPeople(Math.max(1, people - 1))} disabled={people <= 1} aria-label="−1">−</button>
                    <output aria-live="polite">{people}</output>
                    <button type="button" onClick={() => setPeople(Math.min(12, people + 1))} disabled={people >= 12} aria-label="+1">+</button>
                  </div>
                  {altroNumero && base !== null && <p className="hint">{tr(bk.forTwo, l)}</p>}
                </div>
              )}

              {couple?.variants && (
                <fieldset className="fld">
                  <legend>{tr(bk.variant, l)}</legend>
                  <div className="chips">
                    {couple.variants.map((v, i) => (
                      <label key={i} className="chip">
                        <input type="radio" name="bk-variant" checked={variant === i} onChange={() => setVariant(i)} />
                        <span>{tr(v, l)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              <div className="two">
                <label className="fld">
                  <span>{tr(bk.date, l)}</span>
                  <input id="bk-date" type="date" min={minDate} value={date} onChange={(e) => setDate(e.target.value)} required />
                </label>
                <label className="fld">
                  <span>{tr(bk.date2, l)} <em>({tr(bk.optional, l)})</em></span>
                  <input id="bk-date2" type="date" min={minDate} value={date2} onChange={(e) => setDate2(e.target.value)} />
                </label>
              </div>
              {(date ? !dateOk : tried) && <p className="err" role="alert">{dateErr(date)}</p>}
              {!date2Ok && <p className="err" role="alert">{tr(bk.date2, l) + ": " + dateErr(date2)}</p>}
              {fromDay && !date && !tried && <p className="hint">{tr(bk.waterHint, l)}</p>}
              {sun && plan && (
                <div className="bk-sun" role="status">
                  <p>
                    <span>{tr(bk[sun], l)}</span>
                    <b>{plan.sun}</b>
                  </p>
                  <p>
                    <span>{tr(bk.start, l)}</span>
                    <b>{plan.start}</b>
                  </p>
                  <small>{tr(bk.sunNote, l)}</small>
                </div>
              )}

              <div className="two">
                <label className="fld">
                  <span>{tr(bk.language, l)}</span>
                  <select id="bk-lang" value={tourLang} onChange={(e) => setTourLang(e.target.value as Lang)}>
                    {LANGS.map((x) => <option key={x} value={x}>{NOMI_LINGUE[x]}</option>)}
                  </select>
                </label>
                {couple && !couple.custom && !secret ? (
                  <label className="fld">
                    <span>{tr(bk.occasion, l)}</span>
                    <select id="bk-occ" value={occ} onChange={(e) => setOcc(+e.target.value)}>
                      {bk.occ.map((o, i) => <option key={i} value={i}>{tr(o, l)}</option>)}
                    </select>
                  </label>
                ) : null}
              </div>

              {!couple?.custom && (
                <fieldset className="fld">
                  <legend>{tr(bk.fitness, l)}</legend>
                  <div className="chips">
                    {bk.fit.map((f, i) => (
                      <label key={i} className="chip">
                        <input type="radio" name="bk-fit" checked={fit === i} onChange={() => setFit(i)} />
                        <span>{tr(f, l)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {couple && !couple.custom && (
                <fieldset className="fld">
                  <legend>{tr(bk.extras, l)} <em>({tr(bk.optionalM, l)})</em></legend>
                  <div className="checks">
                    {paidExtras.map((x) => (
                      <label key={x.id} className="check">
                        <input type="checkbox" checked={extras.includes(x.id)} onChange={() => toggleExtra(x.id)} />
                        <span>{tr(x.name, l)}</span>
                        <b>+{euro(x.price, l)}</b>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {couple && (
                <label className="fld">
                  <span>{tr(bk.diet, l)} <em>({tr(bk.optional, l)})</em></span>
                  <input id="bk-diet" type="text" value={diet} onChange={(e) => setDiet(e.target.value)} placeholder={tr(bk.dietPh, l)} />
                </label>
              )}

              <div className="two">
                <label className="fld">
                  <span>{tr(bk.name, l)}</span>
                  <input id="bk-name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
                </label>
                <label className="fld">
                  <span>{tr(bk.phone, l)} <em>({tr(bk.optionalM, l)})</em></span>
                  <input id="bk-phone" type="tel" autoComplete="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </label>
              </div>
              {tried && !nameOk && <p className="err" role="alert">{tr(bk.nameErr, l)}</p>}

              {secret && (
                <label className="fld">
                  <span>{tr(bk.quiet, l)} <em>({tr(bk.optionalM, l)})</em></span>
                  <input id="bk-quiet" type="text" value={quiet} onChange={(e) => setQuiet(e.target.value)} placeholder={tr(bk.quietPh, l)} />
                </label>
              )}

              <label className="fld">
                <span>{couple?.custom ? tr(bk.idea, l) : tr(bk.about, l)} <em>({tr(bk.optionalM, l)})</em></span>
                <textarea id="bk-about" value={about} onChange={(e) => setAbout(e.target.value)} placeholder={tr(couple?.custom ? bk.ideaPh : bk.aboutPh, l)} />
              </label>
            </form>

            <div className="bk-foot">
              <div className="bk-total">
                <span>{tr(bk.total, l)}</span>
                <b>{total === null ? tr(ui.onRequest, l) : euro(total, l)}</b>
              </div>
              <a className="btn btn-wa" href={waHref} target="_blank" rel="noopener" onClick={send}>
                <Icona name="whatsapp" />
                {tr(bk.send, l)}
              </a>
              <a className="bk-mail" href={mailHref} onClick={send}>
                <Icona name="mail" />
                {tr(bk.sendMail, l)}
              </a>
            </div>
          </>
        )}
      </div>
    </>
  )
}
```

**`src/finestre/prenotazione/voci.ts`**

```ts
// Quello che il modulo sa prenotare: i tour di coppia e i luoghi del resto della Sicilia, in coppia o con una guida sola.
import { LUOGHI } from "@/dati/luoghi"
import { COUPLE_TOURS, type CoupleTour } from "@/dati/tour"

export type Voce = Pick<CoupleTour, "id" | "name" | "price" | "custom" | "variants" | "fromDay" | "sun">
export const IN_COPPIA: Voce[] = [...COUPLE_TOURS, ...LUOGHI.map((p) => ({ id: p.id, name: p.name, price: p.coppia }))]
export const CON_UNA_GUIDA: Voce[] = LUOGHI.map((p) => ({ id: p.id, name: p.name, price: p.privato }))
```

**`src/finestre/prenotazione/messaggio.ts`**

```ts
// Il messaggio già scritto che si apre in WhatsApp o nell'email, nella lingua di chi prenota.
import { PREZZI_DECISI } from "@/dati/config"
import { bk, ui } from "@/dati/testi"
import type { Extra } from "@/dati/tour"
import { dataEstesa } from "@/servizi/date"
import { tr, type Lang } from "@/servizi/lingua"
import { euro } from "@/servizi/prezzi"
import type { Voce } from "./voci"

export const NOMI_LINGUE: Record<Lang, string> = { it: "Italiano", en: "English", de: "Deutsch" }

type Dati = {
  l: Lang
  voce: Voce
  /** false = con una guida sola: niente occasione, extra e dieta. */
  inCoppia: boolean
  /** Come si chiama il tour nel messaggio. */
  nome: string
  secret: boolean
  variant: number
  date: string
  date2: string
  /** L'ora di alba o tramonto, se il tour ne ha una. */
  sole?: string
  tourLang: Lang
  /** null = non si chiede (sono in due). */
  people: number | null
  fit: number
  occ: number
  /** Solo quelli scelti. */
  extras: Extra[]
  diet: string
  total: number | null
  /** Il totale c'è ma lo confermano Anna e Andre (un numero di persone diverso da due). */
  suPreventivo: boolean
  name: string
  phone: string
  quiet: string
  about: string
}

export function componi({ l, voce, inCoppia, nome, secret, variant, date, date2, sole, tourLang, people, fit, occ, extras, diet, total, suPreventivo, name, phone, quiet, about }: Dati) {
  const L = (k: keyof typeof bk) => tr(bk[k] as never, l)
  const { custom, variants, sun } = voce
  const lines = [L(secret ? "msgSecret" : "msgHello"), "", L("tour") + ": " + nome]
  if (variants) lines.push(L("variant") + " " + tr(variants[variant], l))
  lines.push(L("date") + ": " + dataEstesa(date, l))
  if (sun && sole) lines.push(L(sun) + ": " + sole)
  if (date2) lines.push(L("date2") + ": " + dataEstesa(date2, l))
  lines.push(L("language") + ": " + NOMI_LINGUE[tourLang])
  if (people !== null) lines.push(L("people") + ": " + people)
  if (!custom) lines.push(L("fitness") + " " + tr(bk.fit[fit], l))
  if (inCoppia && !custom && occ) lines.push(L("occasion") + ": " + tr(bk.occ[occ], l))
  if (inCoppia && !custom && extras.length) lines.push(L("extras") + ": " + extras.map((e) => tr(e.name, l) + (PREZZI_DECISI ? " (+" + euro(e.price, l) + ")" : "")).join(", "))
  if (inCoppia && diet.trim()) lines.push(L("diet") + ": " + diet.trim())
  if (total !== null) lines.push(L("total") + ": " + (PREZZI_DECISI ? euro(total, l) : L("priceLater")))
  else if (suPreventivo) lines.push(L("total") + ": " + tr(ui.onRequest, l))
  lines.push("", L("name") + ": " + name.trim())
  if (phone.trim()) lines.push(L("phone") + ": " + phone.trim())
  if (secret && quiet.trim()) lines.push(L("quiet") + ": " + quiet.trim())
  if (about.trim()) lines.push("", L(custom ? "idea" : "about") + ": " + about.trim())
  return lines.join("\n")
}
```

**`src/finestre/prenotazione/usePassi.ts`**

```ts
// I marker del modulo (vedi src/servizi/segna.ts): aperto, campi toccati (mai cosa ci si scrive) e, se si rinuncia, l'ultimo campo.
import { useEffect, useRef, type FocusEvent } from "react"
import { segna } from "@/servizi/segna"

/** Come si chiamano i campi nei marker. */
const CAMPI: Record<string, string> = {
  "bk-tour": "tour", "bk-variant": "attività", "bk-date": "data", "bk-date2": "data di riserva", "bk-lang": "lingua", "bk-occ": "occasione", "bk-fit": "allenamento",
  "bk-diet": "dieta", "bk-name": "nome", "bk-phone": "telefono", "bk-quiet": "riservatezza", "bk-about": "note",
}

/** toccato va su onFocus del modulo; spedito diventa vero quando parte il messaggio. */
export function usePassi() {
  const campo = useRef("nessuno")
  const spedito = useRef(false)
  useEffect(() => {
    segna("modulo", "aperto")
    return () => {
      if (!spedito.current) segna("modulo", "lasciato dopo: " + campo.current)
    }
  }, [])
  const toccato = (e: FocusEvent) => {
    const el = e.target as HTMLInputElement
    const nome = CAMPI[el.id || el.name] ?? (el.type === "checkbox" ? "extra" : "")
    if (!nome || nome === campo.current) return
    campo.current = nome
    segna("modulo", "campo: " + nome)
  }
  return { toccato, spedito }
}
```

**`src/finestre/prenotazione/prenotazione.css`**

```css
/* Modulo di prenotazione */
.bk-veil { position: fixed; inset: 0; z-index: 100; background: var(--velo); }
.bk {
  position: fixed; z-index: 101; left: 50%; bottom: 0; transform: translateX(-50%);
  width: min(620px, 100%); max-height: 94svh; display: flex; flex-direction: column;
  background: var(--panna); color: var(--ink); border-radius: var(--r-l) var(--r-l) 0 0; box-shadow: 0 -20px 60px -20px rgba(0, 0, 0, .5);
  animation: bk-up .35s cubic-bezier(.2, .8, .2, 1) both;
}
@keyframes bk-up { from { transform: translate(-50%, 100%); } }
@media (min-width: 680px) {
  .bk { top: 50%; bottom: auto; transform: translate(-50%, -50%); border-radius: var(--r-l); max-height: min(92svh, 860px); animation-name: bk-pop; }
}
@keyframes bk-pop { from { opacity: 0; transform: translate(-50%, -47%); } }
@media (prefers-reduced-motion: reduce) {
  .bk { animation: none; }
}
.bk-head { display: flex; justify-content: space-between; gap: 16px; padding: 20px 22px 14px; border-bottom: 1px solid var(--panna-2); }
.bk-head h2 { font-size: 26px; }
.bk-head p { color: var(--mute); font-size: 14px; margin-top: 4px; }
.bk-body { flex: 1; overflow: auto; padding: 18px 22px; display: grid; gap: 14px; align-content: start; -webkit-overflow-scrolling: touch; }
.bk-foot { display: grid; gap: 8px; padding: 14px 22px calc(14px + env(safe-area-inset-bottom)); border-top: 1px solid var(--panna-2); }
.bk-foot .btn { width: 100%; }
.bk-done { padding-block: 28px; }
.bk-done p { font-size: 17px; }
.bk-row { display: flex; gap: 10px; margin-top: 18px; }
.bk-row .btn { flex: 1; }

/* Ora di alba o tramonto nel modulo. */
.bk-sun { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 14px; padding: 14px 16px; border-radius: var(--r-s); background: linear-gradient(100deg, var(--vino), var(--mare)); color: var(--panna); }
.bk-sun p { display: grid; font-size: 14px; }
.bk-sun b { font-family: var(--serif); font-size: 26px; font-weight: 650; line-height: 1.2; color: var(--oro); }
.bk-sun small { grid-column: 1 / -1; font-size: 13px; color: var(--panna); }
```


### Avviso "in via di sviluppo"

**Compito:** si apre al posto delle pagine non ancora curate. Quando una pagina è pronta si rimette il collegamento al suo posto.


**`src/finestre/avviso/InSviluppo.tsx`**

```tsx
// Avviso "in via di sviluppo": si apre al posto delle pagine non ancora curate (proposta, buono regalo, pagine dei tour).
// Quando una pagina è pronta basta rimettere il collegamento al posto del pulsante che apre l'avviso.
import { useEffect, useRef } from "react"
import { Icona } from "@/comuni/Icona"
import { bk, ui, wip } from "@/dati/testi"
import { useFinestra } from "@/finestre/useFinestra"
import { linkWhatsApp } from "@/servizi/contatti"
import { tr, type Lang } from "@/servizi/lingua"
import "./avviso.css"

export function InSviluppo({ cosa, lang: l, onClose }: { cosa: string; lang: Lang; onClose: () => void }) {
  const chiudi = useRef<HTMLButtonElement>(null)
  useFinestra(onClose)
  useEffect(() => chiudi.current?.focus({ preventScroll: true }), [])
  const wa = linkWhatsApp(tr(ui.waHello, l) + " (" + cosa + ")")
  return (
    <div className="wip" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wip-carta" role="dialog" aria-modal="true" aria-labelledby="wip-t" aria-describedby="wip-d" lang={l}>
        <button type="button" className="bk-x" onClick={onClose} aria-label={tr(bk.close, l)}>
          <Icona name="close" />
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
            <Icona name="whatsapp" />
            {tr(ui.askQuestion, l)}
          </a>
        </div>
      </div>
    </div>
  )
}
```

**`src/finestre/avviso/avviso.css`**

```css
/* Avviso "in via di sviluppo" (InSviluppo.tsx): sta sopra anche alla scheda del tour. */
.wip { position: fixed; inset: 0; z-index: 110; display: grid; place-items: center; padding: 20px; background: var(--velo); animation: wip-velo .25s both; }
@keyframes wip-velo { from { opacity: 0; } }
.wip-carta { position: relative; width: min(420px, 100%); max-height: 100%; overflow: auto; padding: 30px 24px 24px; border-radius: var(--r-l); background: var(--panna); color: var(--ink); text-align: center; box-shadow: 0 40px 90px -30px rgba(0, 0, 0, .6); animation: wip-su .4s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes wip-su { from { opacity: 0; transform: translateY(18px) scale(.97); } }
.wip-carta .bk-x { position: absolute; top: 12px; right: 12px; }
.wip-visi { display: flex; justify-content: center; }
.wip-visi img { border-radius: 50%; border: 3px solid var(--panna); background: var(--oro); }
.wip-visi img + img { margin-left: -14px; }
.wip-cosa { margin-top: 14px; font-size: 14px; font-weight: 600; color: var(--mute); }
.wip h2 { margin: 4px 0 8px; font-size: 26px; line-height: 1.15; }
.wip-azioni { display: grid; gap: 10px; margin-top: 20px; }
.wip-azioni .btn { justify-content: center; }
@media (prefers-reduced-motion: reduce) {
  .wip, .wip-carta { animation: none; }
}
```


## 6. Personaggi

### Le figure

**Compito:** il disegno di Anna e Andre, usato sia nelle vignette sia dai personaggini. Una modifica qui si vede ovunque.

**Attenzione:** ogni copia ha colori sfumati con un nome suo. Con nomi uguali le lenti sparivano quando la prima copia era nascosta.


**`src/personaggi/Figure.tsx`**

```tsx
// I due personaggi, disegnati a mano in SVG. Ogni parte che si muove è un gruppo a sé: le pose sono in guide/pose.css (e, per le vignette, nei css di chi-siamo).
// viewBox 0 0 70 128, piedi a y = 124.
import { useId, type CSSProperties, type ReactNode } from "react"
import "./figure.css"

export type Cosa = "cesto" | "pagaia" | "frontale" | "mappa" | "lente" | null

const PELLE = "#eab48d", OMBRA = "#d4946d"

function Cesto() {
  return (
    <g className="pg-cosa">
      <path d="M-9 8 Q0 -6 9 8" fill="none" stroke="#8a5a2b" strokeWidth="2.2" />
      <path d="M-11 8h22l-3 13h-16z" fill="#b9813f" />
      <path d="M-11 8h22v3h-22z" fill="#8a5a2b" />
      <path d="M-7 11l2 9M0 11v9M7 11l-2 9" stroke="#8a5a2b" strokeWidth="1" />
      <path d="M-8 8q4-5 8 0z" fill="#c8453a" />
    </g>
  )
}
function Pagaia() {
  return (
    <g className="pg-cosa">
      <path d="M0 -44v72" stroke="#d9c7a3" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M-5 26q5-3 10 0l-1 17q-4 3-8 0z" fill="#3b7d86" />
      <path d="M-4 -44h8" stroke="#3b1e2e" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}
function Cartina() {
  return (
    <g className="pg-cosa">
      <path d="M-14 -5l9 -3 9 3 9 -3v17l-9 3 -9 -3 -9 3z" fill="#f4e6c8" stroke="#8a6b42" strokeWidth=".8" />
      <path d="M-10 6q6-9 11-4t10-6" fill="none" stroke="#f2673a" strokeWidth="1.3" strokeDasharray="2 1.6" />
    </g>
  )
}
function Lente() {
  return (
    <g className="pg-cosa">
      <path d="M-1 1l-5 7" stroke="#3b1e2e" strokeWidth="3.200" strokeLinecap="round" />
      <circle cx="-11" cy="15" r="9" fill="#dff4ff" fillOpacity=".55" stroke="#3b1e2e" strokeWidth="2.400" />
      <path d="M-16 12q2-4 6-4" fill="none" stroke="#fff" strokeWidth="1.500" strokeLinecap="round" />
    </g>
  )
}
const inMano: Partial<Record<NonNullable<Cosa>, ReactNode>> = { cesto: <Cesto />, pagaia: <Pagaia />, mappa: <Cartina />, lente: <Lente /> }

/** Una gamba in due pezzi, con il ginocchio e la caviglia: la camminata è in camminata.ts. s = -1 sinistra, 1 destra. */
function Gamba({ s, tinta, ombra, tasca, scarpa, suola }: { s: -1 | 1; tinta: string; ombra: string; tasca: string; scarpa: string; suola: string }) {
  const x = 35 + s * 5.5
  return (
    <g className={s < 0 ? "pg-gamba pg-sx" : "pg-gamba pg-dx"} style={{ transformOrigin: `${x}px 80px`, "--tinta": tinta, "--ombra": ombra } as CSSProperties}>
      <path className="pg-panno" d={`M${x - 5.8} 79h11.600l-.6 21h-10.400z`} />
      <g className="pg-stinco" style={{ transformOrigin: `${x}px 99px` }}>
        <path className="pg-panno" d={`M${x - 5.2} 99a5.200 5 0 0 1 10.400 0l-.5 19.500h-9.400z`} />
        <path d={`M${x - 3.5} 101h7v6h-7z`} fill="none" stroke={tasca} strokeWidth=".9" />
        <g className="pg-piede" style={{ transformOrigin: `${x}px 117px` }}>
          <g className="pg-scarpa" style={{ transformOrigin: `${x}px 117px` }}>
            <g transform={`translate(${x} 0) scale(${-s} 1)`}>
              <path d="M-5.500 115h10.500v9.500h-13.500q-.500-4 3-5.500z" fill={scarpa} />
              <path d="M-8 123.200h12.800" stroke={suola} strokeWidth="1.800" />
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}

/** Un braccio: manica, avambraccio e mano. s = -1 sinistra, 1 destra. */
function Braccio({ s, manica, corto, cosa }: { s: -1 | 1; manica: string; corto?: boolean; cosa?: Cosa }) {
  const x = 35 + s * 13
  return (
    <g className={s < 0 ? "pg-br pg-sx" : "pg-br pg-dx"} style={{ transformOrigin: `${x}px 50px` }}>
      <path d={`M${x} 50 q${s * 5} 10 ${s * 4} 28`} fill="none" stroke={corto ? PELLE : manica} strokeWidth="6.4" strokeLinecap="round" />
      {corto && <path d={`M${x} 50 q${s * 2.6} 5 ${s * 3.4} 11`} fill="none" stroke={manica} strokeWidth="8" strokeLinecap="round" />}
      <path className="pg-dito" d={`M${x + s * 4} 80v7.500`} stroke={PELLE} strokeWidth="2.600" strokeLinecap="round" />
      <circle cx={x + s * 4} cy="79" r="3.6" fill={PELLE} />
      <g className="pg-pugno">
        <circle cx={x + s * 4} cy="80" r="4.700" fill={PELLE} />
        <path d={`M${x + s * 4 - 2.4} 80.500v3M${x + s * 4} 80.800v3.400M${x + s * 4 + 2.4} 80.500v3M${x + s * 4 - 3.6} 79.400h7.200`} fill="none" stroke={OMBRA} strokeWidth="1" strokeLinecap="round" />
      </g>
      {cosa && inMano[cosa] && <g transform={`translate(${x + s * 4} 79)`}>{inMano[cosa]}</g>}
    </g>
  )
}

function Viso({ donna }: { donna?: boolean }) {
  return (
    <g>
      <ellipse className="pg-grida" cx="35" cy="38" rx="3.200" ry="2.700" fill="#6b1f24" />
      <path className="pg-broncio" d="M31.500 39q3.500-3 7 0" fill="none" stroke="#7a3b30" strokeWidth="1.500" strokeLinecap="round" />
      <path className="pg-sorriso" d="M31.500 37q3.500 2.800 7 0" fill="none" stroke={donna ? "#b4544a" : "#7a3b30"} strokeWidth={donna ? 1.700 : 1.400} strokeLinecap="round" />
      <ellipse cx="24.500" cy="34.500" rx="3" ry="1.800" fill="#e8766a" opacity=".3" />
      <ellipse cx="45.500" cy="34.500" rx="3" ry="1.800" fill="#e8766a" opacity=".3" />
    </g>
  )
}

/** Maschera da snowboard: lente unica a specchio e fascia che gira sopra il cappellino. */
function Maschera({ tinta }: { tinta: string }) {
  return (
    <g>
      <path d="M19 27.500l4-1M51 27.500l-4-1" stroke="#f2673a" strokeWidth="4.200" />
      <path d="M22 24.500q13-4 26 0 2.500 1 2 5-1 6.500-8 6.500-3.500 0-5-2.500t-4 0q-1.500 2.500-5 2.500-7 0-8-6.500-.5-4 2-5z" fill="#2a1d24" />
      <path d="M23.800 26q11.200-3.200 22.400 0 1.500.600 1.200 3.200-.800 5-6 5-3 0-4.400-2.400-2-2-4 0-1.400 2.400-4.400 2.400-5.200 0-6-5-.3-2.600 1.200-3.200z" fill={`url(#${tinta})`} />
      <path className="pg-riflesso" d="M26 26.500l3-.6-4 7.5-1.500-1z" fill="#fff" />
    </g>
  )
}

/** Occhiali sportivi avvolgenti, viola. */
function Occhiali({ tinta }: { tinta: string }) {
  return (
    <g>
      <path d="M22 27l-2.500 1M48 27l2.500 1" stroke="#3a1d5c" strokeWidth="1.800" strokeLinecap="round" />
      <path d="M21.500 25.500q6-2.500 13.500-.500 7.500-2 13.500.500 1 .400.5 2.500-2 6.500-8 5.500-3-.600-4.500-3.500-1.500-1.500-3 0-1.500 2.900-4.500 3.500-6 1-8-5.500-.5-2.100.5-2.500z" fill={`url(#${tinta})`} stroke="#4b2178" strokeWidth=".9" />
      <path d="M22.500 25.600q5.500-2 12.500-.200 7-1.800 12.500.200" fill="none" stroke="#2a1240" strokeWidth="1.700" strokeLinecap="round" />
      <path className="pg-riflesso" d="M24.500 27l2.500-.5-3 5.500-1.300-.8z" fill="#fff" />
    </g>
  )
}

function Addosso({ cosa }: { cosa: Cosa }) {
  if (cosa === "frontale")
    return (
      <g>
        <path className="pg-luce" d="M35 17 L-4 2 L-4 34 Z" fill="#ffe9a8" opacity=".35" />
        <path d="M20.5 19q14.5-6 29 0" fill="none" stroke="#2f3540" strokeWidth="2.6" />
        <circle cx="35" cy="16.3" r="3.4" fill="#2f3540" />
        <circle cx="35" cy="16.3" r="1.8" fill="#ffe9a8" />
      </g>
    )
  return null
}

/** Un nome tutto suo per i colori delle lenti: nella pagina ci sono più copie della stessa figura, e con un nome solo
 * tutte prenderebbero i colori dalla prima, che se è nascosta le lascia senza lenti. */
const useTinta = () => "pg" + useId().replace(/:/g, "")

export function Andre({ cosa = null }: { cosa?: Cosa }) {
  const specchio = useTinta()
  const giacca = "#5d6141", scuro = "#3f432c", pant = "#4d4c3c"
  return (
    <svg className="pg pg-andre" viewBox="0 0 70 128" aria-hidden="true">
      <defs>
        <linearGradient id={specchio} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset=".45" stopColor="#f2673a" />
          <stop offset="1" stopColor="#6a2a6e" />
        </linearGradient>
      </defs>
      <ellipse cx="35" cy="124" rx="19" ry="2.8" fill="#000" opacity=".18" />
      <Gamba s={-1} tinta={pant} ombra="#3a392c" tasca="#35352a" scarpa="#7a5232" suola="#3a2618" />
      <Gamba s={1} tinta={pant} ombra="#3a392c" tasca="#35352a" scarpa="#7a5232" suola="#3a2618" />
      <g className="pg-su">
      <g className="pg-busto">
        <path d="M22 48q4-4.500 13-4.500t13 4.500l-1 35q-12 3.500-24 0z" fill={giacca} />
        <path d="M22 48q4-4.500 13-4.500t13 4.500l-.300 10q-12.700 3-25.400 0z" fill={scuro} opacity=".75" />
        <path d="M29 43.500l6 9 6-9z" fill="#232a2e" />
        <path d="M29 43.500l6 9-4 3-5-9zM41 43.500l-6 9 4 3 5-9z" fill={scuro} />
        <path d="M35 52.500v31" stroke="#2c2f1f" strokeWidth="1.300" />
        <path d="M25 70l5 2M45 70l-5 2" stroke="#2c2f1f" strokeWidth="1.200" strokeLinecap="round" />
        <circle cx="27" cy="57" r="3.400" fill="#e8efe2" stroke="#4f8a4a" strokeWidth="1.200" />
      </g>
      <Braccio s={-1} manica={giacca} cosa={cosa} />
      <Braccio s={1} manica={giacca} />
      <g className="pg-testa" style={{ transformOrigin: "35px 42px" }}>
        <path d="M31.500 36h7v9q-3.500 2.500-7 0z" fill={OMBRA} />
        <ellipse cx="19.800" cy="29" rx="2.600" ry="3.600" fill={PELLE} />
        <ellipse cx="50.200" cy="29" rx="2.600" ry="3.600" fill={PELLE} />
        <path d="M20.500 25q0-15 14.500-15t14.500 15q0 9-4 14.500t-10.500 5.500q-6.500 0-10.500-5.500t-4-14.500z" fill={PELLE} />
        {/* barba corta e baffi */}
        <path d="M21 29.500q2 6 6.500 5 3-2 7.500-.500 4.500-1.500 7.500.500 4.500 1 6.500-5 .500 9-4.500 13.500-9 7-19 0-5-4.500-4.500-13.500z" fill="#3f2415" opacity=".22" />
        <g className="pg-volto"><Viso /></g>
        {/* cappellino portato al contrario, con il ciuffo che esce davanti */}
        <path d="M19.500 26q-.500-5 2-9l3 2q-2.500 4-2.500 9zM50.500 26q.500-5-2-9l-3 2q2.500 4 2.500 9z" fill="#3a2012" />
        <path d="M19.500 20q-1-15 15.500-15t15.500 15q-4-3-8-3.500 0-7-7.500-7t-7.500 7q-4 .500-8 3.500z" fill="#c9a97c" />
        <path d="M27.800 17q3-6 7.200-6t7.200 6q-4-2.500-7-.500-3-2.500-7.400.500z" fill="#38200f" />
        <path d="M27.500 17q7.500-3 15 0" fill="none" stroke="#a8875c" strokeWidth="2" strokeLinecap="round" />
        <g className="pg-volto"><Maschera tinta={specchio} /></g>
        <path className="pg-goccia" d="M52 14q-4 6 0 7t0-7z" fill="#7cc4e8" />
        <Addosso cosa={cosa} />
      </g>
      </g>
    </svg>
  )
}

/** I capelli di Anna: un rosso solo, appena più scuro dietro. */
const ROSSO = "#a63a1c", ROSSO_DIETRO = "#993418"

export function Anna({ cosa = null }: { cosa?: Cosa }) {
  const viola = useTinta()
  const giacca = "#155a66", pant = "#c9b595"
  return (
    <svg className="pg pg-anna" viewBox="0 0 70 128" aria-hidden="true">
      <defs>
        <linearGradient id={viola} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d59cff" />
          <stop offset=".5" stopColor="#8a3fd1" />
          <stop offset="1" stopColor="#3d1a6e" />
        </linearGradient>
      </defs>
      <ellipse cx="35" cy="124" rx="18" ry="2.800" fill="#000" opacity=".18" />
      <g className="pg-su">
      <g className="pg-testa" style={{ transformOrigin: "35px 42px" }}>
        {/* capelli dietro, lunghi e ricci */}
        <path d="M35 8q-17 0-18.500 17q-4 5-1.500 10q-4 4-.500 9q-3 5 1.500 9q-1 6 5 7q3 5 8 1.500l2-3h10l2 3q5 3.500 8-1.500q6-1 5-7q4.500-4 1.500-9q3.500-5-.500-9q2.500-5-1.500-10Q52 8 35 8z" fill={ROSSO_DIETRO} />
      </g>
      </g>
      <Gamba s={-1} tinta={pant} ombra="#a8946f" tasca="#a08d6e" scarpa="#6e5440" suola="#35281e" />
      <Gamba s={1} tinta={pant} ombra="#a8946f" tasca="#a08d6e" scarpa="#6e5440" suola="#35281e" />
      <g className="pg-su">
      <g className="pg-busto">
        <path d="M23.500 48q3.500-4.500 11.500-4.500t11.500 4.500l1 34q-12.500 4-25 0z" fill={giacca} />
        <path d="M29.500 43.500l5.500 8 5.500-8z" fill="#f0bd99" />
        <path d="M29.500 43.500l5.500 8-4 2.500-5-8zM40.500 43.500l-5.500 8 4 2.500 5-8z" fill="#0f464f" />
        <path d="M35 51.500v31" stroke="#0c3a42" strokeWidth="1.300" />
        <path d="M26 70l5-2M44 70l-5-2" stroke="#0c3a42" strokeWidth="1.200" strokeLinecap="round" />
        <path d="M38.500 58q3.500 1 5-2.500l1.500 1.200 2.500-.200-3 2q-1 3-4 3.500l1-2.500z" fill="#eef4ee" />
      </g>
      <Braccio s={-1} manica={giacca} cosa={cosa} />
      <Braccio s={1} manica={giacca} />
      <g className="pg-testa" style={{ transformOrigin: "35px 42px" }}>
        <path d="M31.800 36h6.400v9q-3.200 2.500-6.400 0z" fill={OMBRA} />
        <path d="M21 26q0-15 14-15t14 15q0 8.500-4 13.500t-10 5.500q-6 0-10-5.500t-4-13.500z" fill="#f0bd99" />
        <g className="pg-volto"><Viso donna /></g>
        {/* la frangia si ferma alle tempie: la chioma sta tutta dietro le spalle */}
        <path d="M35 9q-17 1-17.500 17q-1.500 3-.500 5.500q1.500 2.500 4 1.500q3-2 3-5.500q9-6 12.500-18.500z" fill={ROSSO} />
        <path d="M35 9q17 1 17.500 17q1.500 3 .500 5.500q-1.500 2.500-4 1.500q-3-2-3-5.500q-9-6-12.500-18.500z" fill={ROSSO} />
        <g className="pg-volto"><Occhiali tinta={viola} /></g>
        <path className="pg-rabbia" d="M55 8l5-5M57 13l7-1M50 5l1-7" stroke="#f2673a" strokeWidth="2.400" strokeLinecap="round" />
        <Addosso cosa={cosa} />
      </g>
      </g>
    </svg>
  )
}
```

**`src/personaggi/figure.css`**

```css
.pg { transform-origin: 50% 96%; }
.pg-su { transform-origin: 35px 82px; }
.pg { width: 40px; height: 73px; overflow: visible; filter: drop-shadow(0 0 1.500px rgba(251, 243, 234, .95)) drop-shadow(0 4px 6px rgba(42, 21, 32, .3)); }
.pg + .pg { margin-left: -8px; }
@media (min-width: 900px) {
  .pg { width: 64px; height: 117px; }
}
.pg-br, .pg-gamba, .pg-stinco, .pg-piede, .pg-scarpa, .pg-su, .pg-volto, .pg-testa { transform-box: view-box; transition: transform .45s cubic-bezier(.3, 1.4, .5, 1); }
.pg-panno { fill: var(--tinta); }

/* la gag: Andre punta "Prenota", Anna lo sgrida */
.pg-dito, .pg-grida, .pg-broncio, .pg-goccia, .pg-rabbia { opacity: 0; }

/* la fuga: Andre corre con le braccia indietro e i pugni chiusi, poi torna piano */
.pg-pugno { opacity: 0; }
.pg-luce { animation: pg-luce 2s ease-in-out infinite alternate; }
@keyframes pg-luce { to { opacity: .15; } }
[data-debole] .pg { filter: drop-shadow(0 0 1.500px rgba(251, 243, 234, .95)); }
.pg-testa { scale: 1.08; }

/* un riflesso che ogni tanto attraversa le lenti */
.pg-riflesso { animation: pg-riflesso 5.200s ease-in-out 2; opacity: 0; }
@keyframes pg-riflesso { 0%, 70% { transform: translateX(0); opacity: 0; } 76% { opacity: .9; } 90%, 100% { transform: translateX(22px); opacity: 0; } }
.pg-anna .pg-riflesso { animation-delay: 2.100s; }
```


### I personaggini

| File | Compito |
|---|---|
| `Piccoli.tsx` | Decide quando farli entrare e scaricarne il codice |
| `Guide.tsx` | Cosa mostrare e quando |
| `frasi.ts` | Cosa dicono, scena per scena, e la gag |
| `sguardo.ts` | Che cosa sta guardando la persona |
| `palchi.ts` | Il posto fisso di ogni sezione, sul telefono |
| `posto.ts` | Dove c'è spazio libero, sul computer |
| `righe.ts` | Le righe su cui poggiano i piedi |
| `movimento.ts` | Salti e fuga; la camminata solo quando la pagina è ferma da 4 secondi. Un solo ciclo, che si spegne se non si muove niente |
| `camminata.ts` | La geometria dei passi |
| `laser.ts` | Il raggio, solo verso l'Etna e nella gag |


**`src/personaggi/guide/Piccoli.tsx`**

```tsx
// Quando far entrare Anna e Andre in piccolo. Il loro codice (Guide.tsx) si scarica solo allora.
import { useEffect, useState, type ComponentType } from "react"
import "./spazi.css"

// Anna e Andre in piccolo: per ora solo nell'anteprima ("1") e nella pagina di prova online ("online").
export const PICCOLI = !!import.meta.env.VITE_ANTEPRIMA

/** Entrano dai tour privati in giù: si scaricano solo quando manca circa una schermata, e all'inizio non pesano. */
export function Piccoli() {
  const [Guide, setGuide] = useState<ComponentType | null>(null)
  useEffect(() => {
    const arrivo = document.getElementById("privati")
    if (!arrivo) return
    const carica = () => import("./Guide").then((m) => setGuide(() => m.default), () => {}) // senza rete il sito va avanti senza di loro
    if (!("IntersectionObserver" in window)) return void carica()
    // Il margine sopra è enorme perché vale anche se la sezione è già stata superata
    const occhio = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      occhio.disconnect()
      void carica()
    }, { rootMargin: "100000px 0px 100% 0px" })
    occhio.observe(arrivo)
    return () => occhio.disconnect()
  }, [])
  return Guide && <Guide />
}

/** Lo spazio per loro c'è da subito: se arrivasse dopo, la pagina si sposterebbe sotto il dito. Da chiamare prima di mostrare la pagina. */
export const tieniSpazio = () => document.documentElement.setAttribute("data-guide", "")
```

**`src/personaggi/guide/Guide.tsx`**

```tsx
// Anna e Andre in piccolo: stanno sulle righe della pagina e reagiscono a quello che si guarda e si tocca.
// Leggono la pagina da fuori (classi e attributi): i componenti del sito non cambiano. Qui c'è solo cosa mostrare e quando;
// frasi.ts = cosa dicono, sguardo.ts = quale scena, palchi.ts e posto.ts = dove stanno, movimento.ts = come ci arrivano, laser.ts = il raggio.
import { useEffect, useRef, useState } from "react"
import type { Lang } from "@/servizi/lingua"
import { Andre, Anna, type Cosa } from "@/personaggi/Figure"
import { CIAO, durata, GAG, POI, POSTO_PREFERITO, RIPOSO, SCENE, type Gag } from "./frasi"
import { bersaglio, LASER_ETNA, LASER_PRENOTA } from "./laser"
import { useMovimento, type Vai } from "./movimento"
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
  /** Hanno già salutato altrove. */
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
      const ora = telefono() ? scenaTelefono(palco.current) : scenaOra()
      if (ora) {
        setScena(ora)
        // Prima di festeggiare Pantalica, davanti alla mappa Anna indica l'Etna
        setCuore(preferito(ora) && (ora !== "mappa" || indicataOra.current))
      }
      setLang((document.documentElement.lang || "it") as Lang)
      setLargo(innerWidth)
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
  }

  // Il fumetto compare a ogni scena nuova e dopo poco se ne va, per non coprire la pagina.
  useEffect(() => {
    setDetto(true)
    // Il picnic lo devono poter leggere con calma
    if (scena === "cestino") return
    const fine = setTimeout(() => setDetto(false), telefono() || scena === "mappa" || scena === "mare" ? 6500 : 3800)
    return () => clearTimeout(fine)
  }, [scena, cuore, indicata])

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
  const testo = gag ? GAG[gag].testo : cuore ? POSTO_PREFERITO : saluto ? CIAO : !detto ? null : sc.testo
  // Toccati mentre passeggiano parlano lo stesso; durante il salto e la fuga no
  const parla = !!testo?.[lang] && (moto === "" || moto === "cammina") && !fuori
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
      {parla && <p key={gag ?? (saluto ? "ciao" : scena)} className="guide-dice" data-dove={bolla ?? (largo >= 900 && (gag || scena === "mappa") ? "sx" : "zitti")} role="status">{testo![lang]}</p>}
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
```

**`src/personaggi/guide/frasi.ts`**

```ts
// Cosa dicono e come si mettono Anna e Andre in ogni scena, e la gag del laser. Qui si cambiano le frasi, senza toccare i movimenti.
import { PICNIC } from "@/dati/testi"
import type { T } from "@/servizi/lingua"
import type { Cosa } from "@/personaggi/Figure"
import { telefono } from "./palchi"

type Posa = "ferma" | "saluta" | "indica" | "guarda" | "festa"
type Scena = { posa: Posa; andre?: Cosa; anna?: Cosa; dove: number; testo: T }

const s = (posa: Posa, dove: number, it: string, en: string, de: string, andre: Cosa = null, anna: Cosa = null): Scena => ({ posa, dove, andre, anna, testo: { it, en, de } })

export const CIAO = { it: "Ciao!", en: "Hi!", de: "Hallo!" }
/** dove: posizione sullo schermo, da 0 (sinistra) a 1 (il più a destra possibile senza coprire WhatsApp). */
export const SCENE: Record<string, Scena> = {
  mappa: s("indica", 0, "Toccate l'Etna: parte l'animazione!", "Tap Etna to play the animation!", "Tippt auf den Ätna: Die Animation startet!", null, "mappa"),
  alba: s("guarda", 0, "Sveglia presto, ne vale la pena.", "Early start, worth it.", "Früh raus, es lohnt sich.", "frontale", "frontale"),
  mare: s("guarda", 0.6, "Esploreremo la genesi dell'Etna, dal punto in cui è nata!", "We'll explore how Etna began, right where it was born!", "Wir erkunden, wie der Ätna entstand: dort, wo er geboren wurde!", "pagaia", "pagaia"),
  tramonto: s("guarda", 1, "Il nostro momento preferito.", "Our favourite moment.", "Unser Lieblingsmoment."),
  sera: s("festa", 0.5, "Organizziamo insieme la vostra giornata!", "Let's plan your day together!", "Planen wir euren Tag zusammen!"),
  /** Nelle scene dei luoghi guardano e basta; a Pantalica festeggiano (POSTO_PREFERITO). */
  luogo: s("guarda", 0, "", "", ""),
  // Sotto proposta e regalo: raccontano del picnic, coi cuori, e il fumetto resta
  cestino: { posa: "saluta", dove: 0.5, anna: "cesto", testo: PICNIC },
  gruppi: s("saluta", 0, "Vi unite a noi?", "Will you join us?", "Kommt ihr mit uns?"),
  foto: s("festa", 1, "Ecco la banda!", "Here's the gang!", "Das ist unsere Truppe!"),
  regole: s("ferma", 1, "Se piove, si sposta.", "Rain? We move it.", "Regen? Wir verschieben."),
  stelle: s("festa", 1, "Cinque stelle!", "Five stars!", "Fünf Sterne!"),
  uscite: s("saluta", 1, "Vi unite a noi?", "Will you join us?", "Kommt ihr mit uns?"),
  come: s("saluta", 0.5, "Basta un messaggio.", "Just one message.", "Eine Nachricht genügt."),
  // Sopra i tour privati Anna e Andre ci sono già in grande: i piccoli non si vedono (vedi fuori)
  prima: s("ferma", 0.5, "", "", ""),
  contatti: s("saluta", 0.3, "A presto!", "See you soon!", "Bis bald!"),
  modulo: s("guarda", 0, "Due dati e ci siamo.", "A few details and done.", "Ein paar Angaben, fertig."),
  inviato: s("festa", 0.5, "Evviva! Vi rispondiamo presto.", "Yay! We'll reply soon.", "Juhu! Wir melden uns bald."),
}

export type Gag = "punta" | "sgrida" | "scappa"
/** dura in ms; 0 = finisce quando Andre è tornato. */
export const GAG: Record<Gag, { dura: number; chi: "andre" | "anna"; testo: T | null }> = {
  punta: { dura: 2600, chi: "andre", testo: { it: "Psst… si prenota qui!", en: "Psst… book here!", de: "Psst… hier buchen!" } },
  sgrida: { dura: 3400, chi: "anna", testo: { it: "Andre! Il laser è per l'Etna, non per vendere!", en: "Andre! The laser is for Etna, not for selling!", de: "Andre! Der Laser ist für den Ätna, nicht zum Verkaufen!" } },
  scappa: { dura: 0, chi: "andre", testo: null },
}
export const POI: Record<Gag, Gag | null> = { punta: "sgrida", sgrida: "scappa", scappa: null }
/** Prima di rifarla passa almeno questo tempo. */
export const RIPOSO = 40000
/** Sul telefono si scorre in fretta: la gag ha un ritmo più svelto. */
export const durata = (g: Gag) => GAG[g].dura * (telefono() ? 0.65 : 1)

export const POSTO_PREFERITO: T = { it: "Pantalica! È il nostro posto preferito.", en: "Pantalica! It's our favourite place.", de: "Pantalica! Unser Lieblingsort." }
```

**`src/personaggi/guide/sguardo.ts`**

```ts
// Cosa sta guardando la persona: da qui dipende la scena di Anna e Andre. Legge la pagina dalle sue classi, senza toccarla.

const TAPPE: Record<string, string> = { "alba-etna": "alba", "avventura-acqua": "mare", "tramonto-etna": "tramonto", "tailor-made": "sera" }

/** Sul telefono la scena è quella del loro posto (palchi.ts), quando si vede; null = resta quella di prima. */
export function scenaTelefono(posto: { nome: string; visto: boolean }): string | null {
  if (document.querySelector(".bk, .sh, .cp")) return scenaOra()
  if (!posto.visto) return null
  return (posto.nome === "mappa" && scenaDentro()) || posto.nome
}
/** Dentro una scena: la tappa dell'Etna, o un luogo; null = si guarda la mappa. */
const scenaDentro = () => {
  const vista = document.querySelector(".pv-riquadro")?.getAttribute("data-vista")
  return vista === "etna" ? tappaOra() : vista === "luogo" ? "luogo" : null
}
const tappaOra = () => TAPPE[document.querySelector(".gi-scheda[data-on]")?.getAttribute("data-id") ?? ""] ?? "alba"

/** Cosa sta guardando la persona: prima le finestre aperte, poi ciò che sta al centro dello schermo. */
export function scenaOra(): string | null {
  if (document.querySelector(".bk-done")) return "inviato"
  if (document.querySelector(".bk")) return "modulo"
  // Con una scheda aperta restano dov'erano, dietro il velo: portarli lì sopra confondeva.
  if (document.querySelector(".sh, .cp")) return null
  const meta = innerHeight / 2
  const qui = (q: string) => {
    const r = document.querySelector(q)?.getBoundingClientRect()
    return !!r && r.top <= meta && r.bottom > meta
  }
  if (qui(".pv-riquadro")) return scenaDentro() ?? "mappa"
  // Prima della mappa non ci sono ancora: li si trova lì
  if (qui("#privati")) return document.querySelector(".pv-riquadro")!.getBoundingClientRect().top > meta ? "prima" : "mappa"
  if (qui("#coppie")) return "cestino"
  if (qui("#gruppi")) return "gruppi"
  if (qui(".how")) return "come"
  if (qui(".about")) return "stelle"
  if (qui(".foot")) return "contatti"
  return "prima"
}

/** Pantalica è il loro posto preferito: se la si sceglie (scena, mappa o modulo) fanno festa. */
export function preferito(scena: string): boolean {
  const q: Record<string, string> = { modulo: ".bk", luogo: ".gi-scheda[data-on]", mappa: ".si-punto[data-on]" }
  return !!q[scena] && !!document.querySelector(q[scena] + '[data-id="pantalica"]')
}
```

**`src/personaggi/guide/palchi.ts`**

```ts
// Sul telefono Anna e Andre hanno un posto fisso in ogni sezione, appoggiato alla pagina come un'immagine: scorre con lei.
// Lo spazio lo tiene libero spazi.css (html[data-guide]). Quando il posto di prima è quasi fuori e quello nuovo si vede bene, ci saltano.
import type { Riga } from "./posto"

/** Sotto questa larghezza i personaggi stanno sui palchi; sopra, sulle righe libere (posto.ts). */
export const telefono = () => innerWidth < 900

/** Nome (è anche la scena), elemento, bordo su cui poggiano, quanto più in basso, se stanno a destra, fin dove passeggiano. */
const PALCHI: [string, string, "top" | "bottom", number, boolean, number][] = [
  // Entrano qui: prima ci sono Anna e Andre in grande (Chi siamo)
  ["mappa", ".pv-riquadro", "bottom", -8, false, 0],
  ["cestino", ".pp-picnic", "bottom", -8, true, -170],
  ["foto", "#gruppi .polaroid", "top", 4, true, -170],
  ["uscite", ".outing", "top", 2, true, -170],
  ["gruppi", "#gruppi", "bottom", -8, true, -170],
  ["regole", ".policy", "top", 2, true, -170],
  ["come", ".how", "bottom", -8, true, -170],
  ["stelle", ".about", "bottom", -8, true, -170],
  ["contatti", ".foot .legal", "top", 54, true, -170],
]

export type Posto = { nome: string; riga: Riga; y: number; visto: boolean }

/** Il bordo di sotto della barra. */
export const sottoBarra = () => document.querySelector(".nv")?.getBoundingClientRect().bottom ?? 0

/** Dove stanno adesso: al posto di prima finché va bene, o in quello nuovo che si vede meglio. null = non sono ancora entrati.
 * fermi = non si cambia posto (gag, salto); w, h = misure della coppia. */
export function palcoOra(prima: string, fermi: boolean, w: number, h: number): Posto | null {
  const alto = sottoBarra(), H = innerHeight
  // In fondo alla pagina l'ultimo posto può restare più in basso del solito
  const fondo = scrollY + H > document.documentElement.scrollHeight - 30, basso = fondo ? H : H - 10
  // Finché al posto di prima si vedono ancora, quello nuovo deve essere entrato bene nello schermo, e una volta lì ci restano finché
  // non sono usciti del tutto: chi si ferma proprio sul confine e muove appena il dito non li fa saltare avanti e indietro.
  const qui = PALCHI.find(([nome]) => nome === prima), b = qui && document.querySelector(qui[1])?.getBoundingClientRect()
  const yPrima = b ? b[qui[2]] + qui[3] : -1
  const entra = !fondo && yPrima > alto + h * 0.5 && yPrima - h < H ? H - 60 : basso
  // Alla mappa la prima volta il posto vale da poco prima che si veda: così ci cadono appena entra nello schermo.
  let ora: Posto | null = null, meglio: Posto | null = null, costo = Infinity
  for (const [nome, q, lato, giu, destra, da] of PALCHI) {
    let el = document.querySelector(q), l = lato, g = giu
    if (!el) continue
    let y = el.getBoundingClientRect()[l] + g
    if (nome === "mappa" && el.getAttribute("data-vista") !== "sicilia") {
      // Dentro l'Etna e gli altri luoghi stanno sul riquadro del tour, appena il riquadro si è aperto abbastanza
      const pannello = el.querySelector(`[data-di="${el.getAttribute("data-vista")}"] .gi-pannello`), su = pannello?.getBoundingClientRect().top ?? Infinity
      if (pannello && su < y) [el, l, g, y] = [pannello, "top", 0, su]
    }
    const x = destra ? innerWidth - w - 14 : 12
    const p: Posto = { nome, riga: { el, lato: l, giu: g, x, da: x + da, bolla: null }, y, visto: y > alto && y - h < H }
    if (nome === prima) {
      ora = p
      if (fermi || (y > (nome === "mappa" ? alto + h * 0.6 : H * 0.3) && y < H + h)) return p
    } else if (y > alto + h + 10 && y < (nome === "gruppi" ? basso : !prima && nome === "mappa" ? H + h : entra) && Math.abs(y - H * 0.6) < costo) [meglio, costo] = [p, Math.abs(y - H * 0.6)]
  }
  return meglio ?? ora
}
```

**`src/personaggi/guide/posto.ts`**

```ts
// Dove possono stare in piedi Anna e Andre: su una riga della pagina con spazio libero sopra, mai davanti a testi, pulsanti e foto.

/** La riga su cui poggiano: il bordo di un pezzo della pagina (su = quanto più in basso del bordo alto), la x di dove stanno, fin dove
 * possono passeggiare (da) e da che parte il fumetto non copre niente (null = stanno zitti). */
export type Riga = { el: Element; lato: "top" | "bottom"; giu: number; x: number; da: number; bolla: Bolla | null }
/** Dove sta il fumetto: sopra di loro, allineato a sinistra o a destra, di fianco, un po' più in alto per scavalcare un nome, oppure sotto i piedi. */
export type Bolla = "sx" | "dx" | "lato-sx" | "lato-dx" | "basso-dx" | "su-sx" | "alto-sx" | "alto-dx" | "sotto"

const TESTI = "h1, h2, h3, p, li, blockquote, figcaption, .legal"
const PIENI = "button, a, img, input, .btn, .o-date, .rating, .tag, .tv-cesto, .tv-invito, .si-punto span, .si-misura, .gi-tappe [data-su] span, .gi-pannello, .si-entra, .fab, .nv, .trust li"
/** Riquadri vuoti dentro: ci si può stare sopra, davanti si vedrebbe male solo il loro testo. */
const RIPIANI = ".policy, .outing, .pp-link, .trust li, .rating, .band, .foot, .tv, .pv-riquadro, #gruppi figure"

/** Quanto è largo il fumetto, più o meno. */
export const FUMETTO = 176

type Rett = { l: number; t: number; r: number; b: number }
const tocca = (a: Rett, l: number, t: number, r: number, b: number) => a.l < r && a.r > l && a.t < b && a.b > t

/** Tutto quello che non va coperto, riga di testo per riga di testo. */
function ostacoli(tutti = false): { r: Rett; el: Element; testo: boolean }[] {
  const fuori: { r: Rett; el: Element; testo: boolean }[] = []
  const conta = (el: Element) => !el.closest(".guide, .segni, .pv-sfondo, .tv-foglie, [inert]") && (tutti || !el.closest(".hero"))
  const metti = (b: DOMRect, el: Element, testo: boolean) => {
    if (b.width > 2 && b.height > 2 && b.bottom > 0 && b.top < innerHeight) fuori.push({ r: { l: b.left, t: b.top, r: b.right, b: b.bottom }, el, testo })
  }
  const vicino = (el: Element) => {
    const b = el.getBoundingClientRect()
    return b.bottom > 0 && b.top < innerHeight
  }
  const giro = document.createRange()
  for (const el of document.querySelectorAll(TESTI))
    if (vicino(el) && conta(el)) {
      giro.selectNodeContents(el)
      for (const b of giro.getClientRects()) metti(b, el, true)
    }
  for (const el of document.querySelectorAll(PIENI)) if (vicino(el) && conta(el)) metti(el.getBoundingClientRect(), el, false)
  return fuori
}

/** Il posto libero più comodo; null se in questa schermata non ce n'è. w, h = misure della coppia, x = dove sono, voglio = x preferita,
 * solo = il pezzo della pagina su cui devono stare, se ce n'è uno. */
export function trovaPosto(w: number, h: number, x: number, voglio: number, solo = ""): Riga | null {
  const pieni = ostacoli()
  const alto = innerHeight * 0.36, basso = innerHeight - 6
  const righe: { el: Element; lato: "top" | "bottom"; y: number; giu: number; l: number; r: number }[] = []
  for (const { r, el, testo } of pieni) {
    if (el.matches(".fab, .nv, .si-punto span") || el.closest(".pv-riquadro")) continue
    // Sul testo i piedi toccano le lettere, non l'aria sopra la riga
    const giu = testo ? (r.b - r.t) * 0.16 : 0
    righe.push({ el, lato: "top", y: r.t + giu, giu: r.t + giu - el.getBoundingClientRect().top, l: r.l, r: r.r })
  }
  for (const el of document.querySelectorAll(RIPIANI)) {
    if (el.closest(".hero")) continue
    const b = el.getBoundingClientRect()
    if (!b.width) continue
    if (!el.matches(".pv-riquadro, .tv")) righe.push({ el, lato: "top", y: b.top, giu: 0, l: b.left, r: b.right })
    righe.push({ el, lato: "bottom", y: b.bottom, giu: 0, l: b.left, r: b.right })
  }
  // La mappa è alta quasi quanto lo schermo e il suo bordo si vede tardi: possono stare anche sul mare a sinistra della Sicilia
  const mappa = document.querySelector('.pv-riquadro[data-vista="sicilia"]')
  if (mappa) {
    const b = mappa.getBoundingClientRect(), giu = b.height * 0.62
    righe.push({ el: mappa, lato: "top", y: b.top + giu, giu, l: b.left, r: b.left + b.width * 0.14 })
  }
  const libero = (px: number, y: number) => !pieni.some((o) => tocca(o.r, px - 3, y - h - 2, px + w + 3, y - 3))
  const muto = (l: number, y: number) => l < 4 || l + FUMETTO > innerWidth - 4 || pieni.some((o) => tocca(o.r, l, y - h - 44, l + FUMETTO, y - h - 2))
  let meglio: Riga | null = null, costo = Infinity
  for (const q of righe) {
    if (q.y < alto || q.y > basso || (solo && !q.el.matches(solo))) continue
    const da = Math.max(8, q.l - 6), a = Math.min(innerWidth - w - 8, q.r - w * 0.55)
    for (let px = da; px <= a; px += 14) {
      const c0 = Math.abs(q.y - innerHeight * 0.78) * 0.5 + Math.abs(px - voglio) * 0.3 + Math.abs(px - x) * 0.12
      if (c0 >= costo) continue
      if (!libero(px, q.y)) continue
      const bolla = !muto(px, q.y) ? "sx" : !muto(px + w - FUMETTO, q.y) ? "dx" : null
      const c = c0 + (bolla ? 0 : 70)
      if (c < costo) {
        costo = c
        meglio = { el: q.el, lato: q.lato, giu: q.giu, x: px, da: px, bolla }
      }
    }
  }
  if (!meglio) return null
  // Se sulla riga c'è posto, da fermi ci passeggiano.
  const m = meglio, y = m.el.getBoundingClientRect()[m.lato] + m.giu
  const b = m.el.getBoundingClientRect(), da = Math.max(8, b.left - 6), a = Math.min(innerWidth - w - 8, b.right - w * 0.55)
  for (const verso of x < m.x ? [-1, 1] : [1, -1]) {
    let px = m.x
    while (px + verso * 10 >= da && px + verso * 10 <= a && Math.abs(px - m.x) < innerWidth * 0.45 && libero(px + verso * 10, y)) px += verso * 10
    if (Math.abs(px - m.x) > 40) return { ...m, da: px }
  }
  return m
}

/** Dove il fumetto, largo l e alto a, non copre niente; null se non c'è posto. Con y = piedi della coppia. */
export function trovaBolla(w: number, h: number, x: number, y: number, l: number, a: number, laser: Linea[] = []): Bolla | null {
  const pieni = ostacoli(true)
  return POSTI_BOLLA.find((b) => {
    const [sx, su] = angoloBolla(b, w, h, x, y, l, a)
    return sx > 5 && sx + l < innerWidth - 5 && su > 84 && su + a < innerHeight - 6 && !copreLaser(laser, sx, su, l, a) && !pieni.some((o) => tocca(o.r, sx - 2, su - 2, sx + l + 2, su + a + 2))
  }) ?? null
}

const POSTI_BOLLA: Bolla[] = ["sx", "dx", "lato-sx", "lato-dx", "su-sx", "basso-dx", "alto-sx", "alto-dx", "sotto"]
/** Angolo in alto a sinistra del fumetto in ogni posto (le stesse misure sono in guide.css). l, a = larghezza e altezza del fumetto. */
export function angoloBolla(b: Bolla, w: number, h: number, x: number, y: number, l: number, a: number): [number, number] {
  if (b === "lato-sx") return [x - l - 8, y - h * 0.5 - a / 2]
  if (b === "lato-dx") return [x + w + 8, y - h * 0.5 - a / 2]
  if (b === "su-sx") return [x, y - h - 20 - a]
  if (b === "sotto") return [x + 8, y + 8]
  if (b === "basso-dx") return [x + w + 8, y + 14 - a]
  return [b.endsWith("sx") ? x + 8 : x + w - l, y - h - (b.startsWith("alto") ? 38 : 4) - a]
}

/** Il percorso del laser sullo schermo: da x1,y1 a x2,y2. */
export type Linea = [number, number, number, number]
/** Vero se il fumetto starebbe sopra il laser (con qualche pixel di margine). */
export function copreLaser(linee: Linea[], sx: number, su: number, l: number, a: number, margine = 5): boolean {
  return linee.some(([x1, y1, x2, y2]) => {
    let da = 0, fino = 1
    for (const [p, d, min, max] of [[x1, x2 - x1, sx - margine, sx + l + margine], [y1, y2 - y1, su - margine, su + a + margine]]) {
      if (Math.abs(d) < 0.01) {
        if (p < min || p > max) return false
        continue
      }
      const u = (min - p) / d, v = (max - p) / d
      da = Math.max(da, Math.min(u, v))
      fino = Math.min(fino, Math.max(u, v))
    }
    return da <= fino
  })
}

/** Lungo una riga obbligata, la x libera più vicina a quella voluta; se non ce n'è, quella voluta. */
export function trovaX(w: number, h: number, y: number, voglio: number) {
  const pieni = ostacoli()
  for (let d = 0; d < innerWidth; d += 8)
    for (const x of [voglio + d, voglio - d]) if (x >= 8 && x + w <= innerWidth - 14 && !pieni.some((o) => tocca(o.r, x - 2, y - h, x + w + 2, y - 8))) return x
  return voglio
}

/** Vero se il posto dove stanno è ancora libero. */
export function ancoraLibero(w: number, h: number, x: number, y: number) {
  return !ostacoli().some((o) => tocca(o.r, x + 4, y - h + 6, x + w - 4, y - 8))
}
```

**`src/personaggi/guide/righe.ts`**

```ts
// Le righe della pagina su cui poggiano i piedi: a che altezza sono adesso, e quali sono obbligate.
import type { Riga } from "./posto"

/** Le finestre e la giornata sull'Etna hanno una riga sola, obbligata. */
export const FISSE: Record<string, [string, "top" | "bottom"]> = {
  alba: [".gi-pannello", "top"], mare: [".gi-pannello", "top"], tramonto: [".gi-pannello", "top"], sera: [".gi-pannello", "top"],
  luogo: ['[data-di="luogo"] .gi-pannello', "top"],
  inviato: [".bk", "top"],
  // Sulla mappa stanno sempre a sinistra, dove arrivano la prima volta: chi sta scegliendo non deve vederli girare.
  mappa: [".pv-riquadro", "top"],
  // Il picnic: hanno il loro spazio sotto proposta e regalo
  cestino: [".pp-picnic", "bottom"],
}

/** Altezza della riga sullo schermo (senza riga: il fondo); null se non si vede più bene. */
export function altezza(r: Riga | null): number | null {
  if (!r) return innerHeight - 4
  if (!r.el.isConnected) return null
  const b = r.el.getBoundingClientRect()
  const y = b[r.lato] + r.giu
  return b.width && y > 150 && y < innerHeight - 3 ? y : null
}
/** La riga obbligata di una scena, se ce l'ha. x = null: ci si mette dove dice la scena. */
export function obbligata(scena: string): Riga | null {
  const el = FISSE[scena] && document.querySelector(FISSE[scena][0])
  if (!el) return null
  // Sulla mappa i piedi poggiano sul mare, a due terzi d'altezza
  const giu = scena === "mappa" ? Math.round(el.getBoundingClientRect().height * 0.66) : 0
  return { el, lato: FISSE[scena][1], giu, x: -1, da: -1, bolla: null }
}

export const uguali = (a: Riga | null, b: Riga | null) => a?.el === b?.el && a?.lato === b?.lato && Math.abs((a?.giu ?? 0) - (b?.giu ?? 0)) < 4
```

**`src/personaggi/guide/movimento.ts`**

```ts
// Il movimento di Anna e Andre: un solo ciclo che li tiene sulla loro riga mentre la pagina scorre, li fa saltare, scappare
// e accende il laser. Mentre si scorre cambiano posto solo con un salto; camminano soltanto quando chi guarda sta fermo un po'. Non ridisegna il componente: legge cosa fare da `vai` e muove le figure direttamente.
import { useEffect, type Dispatch, type MutableRefObject, type RefObject, type SetStateAction } from "react"
import { DEBOLE } from "@/servizi/leggero"
import { apertura, cammina as faiPasso, corri, falcata, fermo } from "./camminata"
import type { Gag } from "./frasi"
import { LASER_ETNA, LASER_PRENOTA, mira, percorsoLaser } from "./laser"
import { palcoOra, sottoBarra, telefono } from "./palchi"
import { ancoraLibero, angoloBolla, copreLaser, FUMETTO, trovaBolla, trovaPosto, trovaX, type Bolla, type Riga } from "./posto"
import { altezza, FISSE, obbligata, uguali } from "./righe"

/** La fuga di Andre: quanto è veloce, quanto resta nascosto e a che passo torna (px e ms). */
const FUGA = { corsa: 330, nascosto: 1300, ritorno: 105 }
const SALTO = 720
/** Sul telefono si scorre in fretta. */
const SALTO_TELEFONO = 620
/** La prima volta che si vedono cadono da più in alto (px), ma non così tanto da passare sul testo sopra la mappa. Quando ricompaiono, da CADUTA. */
const PRIMA_CADUTA = 180
const CADUTA = 90
/** La passeggiata: dopo quanto che la pagina è ferma si svegliano, e ogni quanto ripartono se resta ferma (ms). */
const RISVEGLIO = 4000
const RIPASSO = 6500
/** Sul computer, per quanto Anna indica l'Etna (ms). */
const INDICA = 5000
/** La prima volta, arrivati alla mappa, salutano; dopo poco Anna indica l'Etna (ms). */
const SALUTO = 2600
/** Se hanno già salutato, alla mappa il laser aspetta comunque: un attimo per guardarla pulita. */
const SGUARDO = 500

/** Dove devono andare e cosa indicare. laser = il bersaglio, vuoto se non c'è. */
export type Vai = { scena: string; x: number; fuori: boolean; laser: string; gag: Gag | null; parla: boolean; salutato?: boolean }
type Ref<X> = MutableRefObject<X>
/** Tutto quello che il ciclo condivide con il componente (Guide.tsx). */
type Legami = {
  box: RefObject<HTMLDivElement>
  raggio: RefObject<SVGSVGElement>
  vai: Ref<Vai>
  /** Il loro posto sul telefono. */
  palco: Ref<{ nome: string; visto: boolean }>
  /** Quando si sono fermati al posto di adesso. */
  arrivo: Ref<number>
  /** Anna ha già indicato l'Etna, letto senza aspettare il ridisegno. */
  indicataOra: Ref<boolean>
  /** Riguarda subito la pagina; accende il ciclo; fa partire, interrompe e chiude la gag. */
  guarda: Ref<() => void>
  sveglia: Ref<() => void>
  avvia: Ref<() => void>
  interrompi: Ref<() => void>
  tornato: Ref<() => void>
  setBolla: Dispatch<SetStateAction<Bolla | "zitti" | null>>
  setIndicata: Dispatch<SetStateAction<boolean>>
  setMoto: Dispatch<SetStateAction<string>>
}

/** Riferimenti e funzioni di stato non cambiano mai: il ciclo si monta una volta sola. */
export function useMovimento({ box, raggio, vai, palco, arrivo, indicataOra, guarda, sveglia, avvia, interrompi, tornato, setBolla, setIndicata, setMoto }: Legami) {
  // Il movimento: incollati alla riga mentre la pagina scorre, un salto goffo quando cambiano posto, passi veri solo da fermi.
  // Il ciclo gira solo quando serve: se non si muove niente si spegne, e lo riaccendono lo scorrimento o il controllo qui sopra.
  useEffect(() => {
    let raf = 0
    let riga: Riga | null = null
    let x = -130, y = innerHeight - 4
    /** Da x0 a x. su = quanto sopra (o sotto) il posto nuovo comincia il salto: lo usa il telefono, dove la pagina intanto scorre. */
    let salto: { t0: number; y: number; giu: boolean; x0: number; x: number; su?: number } | null = null
    /** Quando si sono fermati loro, e quando ha smesso di scorrere la pagina. */
    let arrivati = 0, paginaFerma = 0
    /** La passeggiata: dove li ha portati lungo la riga (null = al loro posto), se è in corso, e quante da quando la pagina è ferma. */
    let sta: number | null = null, passeggiano = false, giri = 0
    let prima = 0, finoA = 0
    let stato = ""
    let puntoDa = 0, giaIndicata = false
    let posto = "", mosso: HTMLElement | null = null
    let cercato = 0, nascosti = false, via = true
    /** Non si sono ancora mai visti. attesa = sul telefono, il loro posto non è ancora entrato nello schermo. */
    let mai = true, attesa = false
    let fase = 0, corsa = 0, vel = 0, braccia = false
    let scrollPrima = scrollY
    /** La fuga: spostamento di Andre dal suo posto, e a che punto è. */
    let fuga: { dx: number; verso: number; via: number; fase: number; passo: number } | null = null
    let parlato = 0
    /** Sul computer: dove si è spostato il fumetto per non coprire il laser. Finché il laser è acceso resta lì, non saltella. */
    let spostata: Bolla | "zitti" | null = null
    /** Sul pannello dell'Etna: la x che non copre i nomi delle tappe. */
    let largoX: { x: number; t: number } | null = null
    const calmi = matchMedia("(prefers-reduced-motion: reduce)").matches
    const libera = (voglio: number, y: number, t: number) => {
      const el = box.current!, scena = vai.current.scena
      if (!["alba", "mare", "tramonto", "sera"].includes(scena)) return voglio
      const w = el.offsetWidth, h = el.offsetHeight
      // Passando da un'ora all'altra restano dove sono: si spostano (il meno possibile) solo se lì finisce il nome di una tappa.
      if (!largoX || (t - largoX.t > 500 && !ancoraLibero(w, h, largoX.x, y))) largoX = { x: trovaX(w, h, y, largoX?.x ?? voglio), t }
      else if (t - largoX.t > 500) largoX.t = t
      return largoX.x
    }
    const passo = (t: number) => {
      raf = 0
      const el = box.current
      if (!el) return
      if (DEBOLE && t - prima < 30) return void (raf = requestAnimationFrame(passo))
      const dt = prima && t - prima < 1000 ? Math.min(120, t - prima) : 16
      prima = t
      const v = vai.current
      const tel = telefono()
      const scorsi = scrollY - scrollPrima
      scrollPrima = scrollY
      if (scorsi) {
        // Chi riprende a scorrere li ferma dove sono
        paginaFerma = t
        giri = 0
        if (passeggiano) sta = x
        passeggiano = false
      }
      const rigaPrima = riga
      // Dietro una scheda aperta non cercano posti nuovi e non passeggiano: si ritrovano dov'erano.
      const coperti = !!document.querySelector(".sh, .cp")
      // Dove poggiano i piedi, sul telefono: serve anche fuori dallo schermo, così sono già al loro posto quando ci si arriva.
      let piedi: number | null = null
      if (tel) {
        const finestra = obbligata(v.scena === "inviato" ? v.scena : "")
        const p = finestra ? null : palcoOra(palco.current.nome, !!v.gag || !!salto, el.offsetWidth, el.offsetHeight)
        if (finestra) {
          riga = finestra
          salto = null
          piedi = finestra.el.getBoundingClientRect()[finestra.lato]
        } else if (p) {
          riga = p.riga
          piedi = p.y
          if (p.nome !== palco.current.nome) {
            arrivo.current = arrivati = t
            corsa = 0
            sta = null
            passeggiano = false
            // Al palco della gag sono già pronti: si passa in fretta e l'arrivo la farebbe perdere.
            if (calmi || (p.nome === "gruppi" && !mai)) x = p.riga.x
            // La prima volta aspettano che il loro posto si veda bene, poi cadono lì
            else if (mai) {
              x = p.riga.x
              attesa = true
            }
            else {
              // Scendono (o salgono) con la pagina: dal posto di prima se si vede ancora, se no dal bordo dello schermo.
              const h = el.offsetHeight, alto = sottoBarra(), ultimo = y - scorsi
              const visti = !!palco.current.nome && !mai && ultimo > alto + h * 0.4 && ultimo - h < innerHeight
              // Se il posto di prima non si vede più basta un saltello lì vicino: dal bordo la caduta sarebbe lunga
              const da = visti ? ultimo : p.y - Math.sign(p.y - ultimo) * 120
              if (!visti) x = p.riga.x
              salto = { t0: t, y: da, giu: p.y > da, x0: x, x: p.riga.x, su: da - p.y }
            }
            setBolla(null)
            parlato = 0
          }
          if (attesa && !v.fuori && p.visto && p.y < innerHeight - 6) {
            attesa = false
            salto = { t0: t, y: p.y - PRIMA_CADUTA, giu: true, x0: x, x, su: -PRIMA_CADUTA }
          }
          if (v.gag && (!p.visto || p.nome !== "gruppi")) interrompi.current()
          const cambiato = p.nome !== palco.current.nome
          palco.current = { nome: p.nome, visto: p.visto }
          // La scena nuova parte con il salto, senza aspettare il controllo a intervalli
          if (cambiato) guarda.current()
          if (p.nome === "gruppi" && !v.gag && !salto && !attesa) avvia.current()
        }
        nascosti = piedi === null || attesa
      } else if (!salto && !coperti) {
        let nuova = riga
        const fissa = obbligata(v.scena), qui = altezza(riga)
        const w = el.offsetWidth, h = el.offsetHeight
        if (v.gag && qui === null) interrompi.current()
        if (v.fuori) nuova = null
        // Durante la gag non si cambia posto.
        else if (riga && qui !== null && v.gag) nuova = riga
        else if (FISSE[v.scena]) {
          nuova = fissa && altezza(fissa) !== null ? fissa : null
          nascosti = false
        } else if (t - cercato > 340 || !riga || qui === null || riga.x < 0) {
          // Restano sulla loro riga finché si vede bene ed è libera; poi scendono (o salgono) su un'altra.
          const comoda = riga && riga.x >= 0 && qui !== null && qui > innerHeight * 0.36 && ancoraLibero(w, h, sta ?? riga.x, qui)
          if (!comoda && t - cercato > 120) nuova = trovaPosto(w, h, x, v.x, v.scena === "mappa" && !giaIndicata ? ".pv-riquadro" : "")
          if (t - cercato > 120) {
            cercato = t
            nascosti = !nuova
          }
        }
        const ny = altezza(nuova) ?? innerHeight - 4
        if (nuova && !uguali(nuova, riga) && !calmi) {
          const qui = nuova.x < 0 ? v.x : nuova.x
          // Se erano nascosti piovono dall'alto, dritti al loro posto: così non attraversano i testi.
          if (via) {
            x = qui
            y = ny - (mai ? PRIMA_CADUTA : CADUTA)
          }
          if (Math.abs(ny - y) > 14) salto = { t0: t, y, giu: ny > y, x0: x, x: qui }
        }
        riga = nuova
        if (riga !== rigaPrima) {
          sta = null
          passeggiano = false
        }
      }
      // Senza un posto libero spariscono, e tornano appena ce n'è uno.
      via = v.fuori || nascosti
      if (!via) mai = false
      const meta = via ? y : piedi ?? altezza(riga) ?? innerHeight - 4
      const etna = tel && !!riga?.el.matches(".gi-pannello")
      const due = el.querySelectorAll<SVGSVGElement>(".pg")
      if (v.gag) {
        // La gag comincia da fermi, e sul telefono al loro posto
        sta = tel ? null : passeggiano ? x : sta
        passeggiano = false
      }
      // Pagina ferma da un po', e loro senza niente da dire o da indicare: si svegliano e passeggiano fino in fondo alla riga, poi tornano.
      // Sul telefono, davanti alla mappa, al posto della passeggiata c'è il laser.
      if (riga && riga.x >= 0 && !etna && !via && !salto && !stato && !v.gag && !v.parla && !puntoDa && !calmi
        && !(tel && (!palco.current.visto || palco.current.nome === "mappa"))
        && t - Math.max(paginaFerma, arrivati) > (giri ? RIPASSO : RISVEGLIO) && !coperti) {
        const { x: a, da: b } = riga, lontano = Math.abs(a - x) > Math.abs(b - x) ? a : b
        if (Math.abs(lontano - x) > 40) {
          sta = lontano
          passeggiano = true
          giri++
        }
      }
      const metaX = via ? x : riga && riga.x >= 0 && !etna ? sta ?? riga.x : libera(v.x, meta, t)
      // Il posto cambia ma la riga no (le tappe sull'Etna, il ritorno per la gag): un salto anche qui, mai una camminata.
      if (!salto && !passeggiano && !via && !calmi && v.gag !== "scappa" && !fuga && Math.abs(metaX - x) > 14) salto = { t0: t, y: meta, giu: false, x0: x, x: metaX, su: 0 }
      let nuovo = ""
      if (Math.abs(meta - y) > 0.5) finoA = t + 300
      y = meta
      if (salto) {
        const k = (t - salto.t0) / (tel ? SALTO_TELEFONO : SALTO), alza = salto.su ?? salto.y - meta
        // Uno parte dopo l'altro: il volo con le braccia in aria, l'atterraggio schiacciato e il barcollo.
        const quanto = (i: number) => Math.max(0, Math.min(1, (k - i * 0.22) / 0.8)), strada = salto.x - salto.x0
        const primo = Math.min(1, quanto(0) / 0.75)
        due.forEach((pg, i) => {
          if (stato === "cammina") fermo(pg)
          const q = quanto(i)
          const volo = Math.min(1, q / 0.75)
          const dy = (1 - volo * volo) * alza - Math.sin(volo * Math.PI) * (salto!.giu ? 38 : 70)
          const storto = Math.sin(volo * Math.PI) * (i ? -22 : 26)
          const botta = q > 0.75 ? Math.sin(((q - 0.75) / 0.25) * Math.PI) : 0
          // Di lato si spostano solo in volo, ognuno nel suo: chi è ancora a terra non scivola
          pg.style.transform = `translate(${((volo - primo) * strada).toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${(storto + botta * (i ? 7 : -9)).toFixed(1)}deg) scale(${1 + botta * 0.22}, ${1 - botta * 0.24})`
        })
        x = salto.x0 + strada * primo
        nuovo = "salta"
        corsa = 0
        if (k >= 1.02) {
          salto = null
          due.forEach((pg) => (pg.style.transform = ""))
        }
      } else {
        const dx = metaX - x, resta = Math.abs(dx)
        if (v.gag === "scappa" && due.length > 1) {
          if (calmi) tornato.current()
          else {
            const u = due[0].clientWidth / 70 || 1
            // Scappa dalla parte dove c'è più strada, finché esce dallo schermo; poi torna piano piano.
            fuga ??= { dx: 0, verso: x > innerWidth * 0.3 ? -1 : 1, via: 0, fase: 0, passo: 0 }
            const qui = x + fuga.dx, sparito = qui < -90 || qui > innerWidth + 30
            if (!fuga.via && !sparito) {
              const strada = (Math.max(FUGA.corsa * u * 1.5, innerWidth / 2) * dt) / 1000
              fuga.dx += fuga.verso * strada
              fuga.fase = (fuga.fase + strada / u / 130) % 1
              corri(due[0], fuga.fase, fuga.verso)
              el.dataset.verso = fuga.verso > 0 ? "dx" : "sx"
              nuovo = "scappa"
            } else {
              fuga.via ||= t
              nuovo = "scappa"
              if (t - fuga.via > FUGA.nascosto * (tel ? 0.5 : 1)) {
                fuga.passo ||= Math.max(FUGA.ritorno * u, Math.abs(fuga.dx) / 2.4)
                const strada = Math.min(Math.abs(fuga.dx), (fuga.passo * dt) / 1000), a = apertura(fuga.passo / u)
                fuga.dx += -Math.sign(fuga.dx) * strada
                fuga.fase = (fuga.fase + strada / u / falcata(a)) % 1
                faiPasso(due[0], fuga.fase, -fuga.verso, a)
                el.dataset.verso = fuga.verso > 0 ? "sx" : "dx"
                nuovo = "torna"
              }
            }
            due[0].style.transform = `translateX(${fuga.dx.toFixed(1)}px)`
            if (nuovo === "torna" && Math.abs(fuga.dx) < 0.5) {
              fuga = null
              nuovo = ""
              due[0].style.transform = ""
              fermo(due[0])
              tornato.current()
            }
          }
        } else if (fuga) {
          // Interrotta: la pagina è scorsa via
          fuga = null
          due[0].style.transform = ""
          fermo(due[0])
        } else
        if (passeggiano && resta > 1 && due.length > 1) {
          const u = due[0].clientWidth / 70 || 1, verso = Math.sign(dx)
          // Se la strada è lunga allungano il passo; partono e si fermano dolcemente.
          if (!corsa) {
            corsa = Math.max(82, Math.min(190, resta / u / 3.4))
            vel = 20
          }
          vel = Math.min(corsa, vel + dt * 0.28, 16 + (resta / u) * 3.2)
          const strada = Math.min(resta, (vel * u * dt) / 1000), a = apertura(vel)
          x += verso * strada
          fase = (fase + strada / u / falcata(a)) % 1
          due.forEach((pg, i) => faiPasso(pg, fase + i * 0.36, verso, a))
          el.dataset.verso = verso > 0 ? "dx" : "sx"
          nuovo = "cammina"
        } else {
          x = metaX
          corsa = 0
          if (stato === "cammina") {
            due.forEach(fermo)
            // Sul computer il fumetto è legato al posto: dopo la passeggiata se ne cerca uno nuovo
            if (!tel && riga) riga = { ...riga, bolla: trovaBolla(el.offsetWidth, el.offsetHeight, x, y, FUMETTO, 44) }
          }
          passeggiano = false
        }
      }
      // Sul telefono sono appoggiati alla pagina e scorrono con lei, senza rincorrerla.
      const qui = tel ? `translate(${x.toFixed(1)}px, ${(y + scrollY - el.offsetHeight).toFixed(1)}px)` : `translate(${x.toFixed(1)}px, ${(y - innerHeight + 4).toFixed(1)}px)`
      if (qui !== posto || el !== mosso) {
        el.style.transform = posto = qui
        mosso = el
      }
      if (!tel) {
        if (!v.laser || !v.parla || nuovo) spostata = null
        const solita = riga?.bolla ?? (riga && riga.x >= 0 ? null : metaX > innerWidth / 2 ? "dx" : "sx")
        const f = v.laser && el.querySelector<HTMLElement>(".guide-dice"), linee = f ? percorsoLaser(due, v.laser) : []
        const w = el.offsetWidth, h = el.offsetHeight
        // Se il posto solito sta sul laser se ne cerca un altro; se non c'è, stanno zitti: l'invito è già scritto sulla mappa.
        const ora = spostata ?? solita ?? "sx"
        if (f && ora !== "zitti" && copreLaser(linee, ...angoloBolla(ora, w, h, metaX, y, f.offsetWidth, f.offsetHeight), f.offsetWidth, f.offsetHeight, spostata ? -6 : 5))
          setBolla(spostata = trovaBolla(w, h, metaX, y, f.offsetWidth, f.offsetHeight, linee) ?? "zitti")
        else if (!spostata) setBolla(solita)
      }
      else if (nuovo !== "salta" && v.parla && t - parlato > 300) {
        // Il fumetto si misura e si mette dove non copre niente; se non c'è posto, stanno zitti.
        parlato = t
        const f = el.querySelector<HTMLElement>(".guide-dice")
        if (f) setBolla(trovaBolla(el.offsetWidth, el.offsetHeight, metaX, y, f.offsetWidth, f.offsetHeight, percorsoLaser(due, v.laser)))
      }
      el.toggleAttribute("data-via", via)
      if (via && v.gag) interrompi.current()
      const laser = raggio.current
      let acceso = false
      if (laser && due.length > 1) {
        // Sul telefono il laser torna a intervalli finché si guarda la mappa, non solo appena arrivati.
        // Sul computer una volta sola, contata da quando arrivano e non da quando si vede la mappa.
        const da = t - arrivati - (giaIndicata ? 0 : v.salutato ? SGUARDO : SALUTO)
        const mostra = v.laser !== LASER_ETNA || (da >= 0 && (tel ? palco.current.nome === "mappa" && da % 9000 < 6500 : da < INDICA))
        const punta = mostra ? v.laser : ""
        const q = nuovo || via ? "" : punta
        if (q && !puntoDa) puntoDa = t + (tel ? 60 : 250)
        acceso = !!q && t >= puntoDa && mira(due, laser, q, calmi ? 1 : (t - puntoDa) / 350, q === LASER_PRENOTA)
        if (!q) puntoDa = 0
        if (acceso && q === LASER_ETNA && !giaIndicata) {
          // Da qui il cartello dell'Etna diventa l'invito (Mappa.tsx)
          giaIndicata = true
          arrivati = t
          // La frase nuova cerca il suo posto prima di farsi vedere
          if (tel) setBolla(null)
          parlato = 0
          indicataOra.current = true
          setIndicata(true)
          window.dispatchEvent(new Event("indica-etna"))
        }
        // Sul telefono anche il raggio è appoggiato alla pagina: resta attaccato mentre si scorre
        if (acceso) laser.style.transform = tel ? `translateY(${scrollY}px)` : ""
        laser.style.display = acceso ? "" : "none"
        if (acceso) braccia = true
        else if (braccia && !nuovo) {
          braccia = false
          el.querySelectorAll<SVGGElement>(".pg-br").forEach((b) => (b.style.transform = ""))
        }
      }
      // Sul telefono sono già al loro posto prima che si vedano: il saluto parte quando li si vede
      if (nuovo || via || (tel && !!riga && palco.current.nome === "mappa" && !obbligata(v.scena) && y - el.offsetHeight * 0.4 > innerHeight)) arrivo.current = arrivati = t
      if (nuovo !== stato) {
        el.dataset.moto = nuovo
        stato = nuovo
        setMoto(nuovo)
      }
      if (nuovo || puntoDa || t < finoA) raf = requestAnimationFrame(passo)
    }
    const su = () => {
      if (!raf) raf = requestAnimationFrame(passo)
    }
    const scorre = () => {
      finoA = performance.now() + 200
      su()
    }
    sveglia.current = su
    su()
    window.addEventListener("scroll", scorre, { passive: true })
    window.addEventListener("resize", scorre)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", scorre)
      window.removeEventListener("resize", scorre)
    }
  }, [])
}
```

**`src/personaggi/guide/camminata.ts`**

```ts
// La camminata, mossa dalla strada fatta e non dal tempo: il piede che appoggia resta fermo sulla riga, senza scivolare.
// Misure in unità del disegno (viewBox 70 × 128): anca a 80, ginocchio a 99, caviglia a 117.
const COSCIA = 19, STINCO = 18, GAMBA = 44
const RAD = Math.PI / 180

type Pezzi = { gambe: { anca: SVGGElement; stinco: SVGGElement; piede: SVGGElement; braccio: SVGGElement; s: number }[]; su: SVGGElement[]; volto: SVGGElement[] }
const visti = new WeakMap<Element, Pezzi>()
function pezzi(pg: Element): Pezzi {
  let p = visti.get(pg)
  if (!p) {
    const uno = (q: string) => pg.querySelector<SVGGElement>(q)!
    p = {
      gambe: [".pg-sx", ".pg-dx"].map((l, i) => ({ anca: uno(".pg-gamba" + l), stinco: uno(".pg-gamba" + l + " .pg-stinco"), piede: uno(".pg-gamba" + l + " .pg-piede"), braccio: uno(".pg-br" + l), s: i ? 1 : -1 })),
      su: [...pg.querySelectorAll<SVGGElement>(".pg-su")],
      volto: [...pg.querySelectorAll<SVGGElement>(".pg-volto")],
    }
    visti.set(pg, p)
  }
  return p
}

/** Apertura del passo in gradi per una velocità in unità al secondo: piano passi corti, di fretta passi lunghi. */
export const apertura = (v: number) => Math.min(33, 9 + v * 0.115)
/** Quanta strada fa un ciclo (due passi), in unità del disegno. */
export const falcata = (a: number) => 4 * GAMBA * Math.sin(a * RAD)

/** Mette il personaggio al punto fase (0..1) del ciclo. verso = 1 va a destra, -1 a sinistra; a = apertura in gradi. */
export function cammina(pg: Element, fase: number, verso: number, a: number) {
  const { gambe, su, volto } = pezzi(pg)
  const passi = gambe.map(({ s }) => {
    const f = (((fase + (s > 0 ? 0.5 : 0)) % 1) + 1) % 1
    // Da 0 a mezzo ciclo il piede è a terra e va indietro; poi si piega il ginocchio e la gamba torna avanti.
    const anca = -a * Math.cos(f * 2 * Math.PI) * verso
    const volo = f > 0.5 ? (f - 0.5) * 2 : 0
    const piega = (f <= 0.5 ? 7 * Math.sin(f * 2 * Math.PI) : 62 * Math.sin(Math.pow(volo, 0.8) * Math.PI) ** 1.3) * Math.min(1, a / 22)
    const stinco = anca + piega * verso
    return { anca, piega: piega * verso, stinco, volo, giu: COSCIA * Math.cos(anca * RAD) + STINCO * Math.cos(stinco * RAD) }
  })
  // Il corpo sale e scende quanto serve perché la gamba più bassa tocchi la riga.
  const alto = COSCIA + STINCO - Math.max(passi[0].giu, passi[1].giu)
  gambe.forEach((g, i) => {
    const p = passi[i]
    g.anca.style.transform = `translate(${-g.s * 3.6}px, ${alto.toFixed(2)}px) rotate(${p.anca.toFixed(1)}deg)`
    g.stinco.style.transform = `rotate(${p.piega.toFixed(1)}deg)`
    // La pianta resta quasi piatta a terra; in volo la punta pende un poco.
    g.piede.style.transform = `rotate(${(-p.stinco * (p.volo ? 0.55 : 0.85)).toFixed(1)}deg)`
    // Ogni braccio va al contrario della sua gamba.
    g.braccio.style.transform = `translate(${-g.s * 3}px, 0) rotate(${(-p.anca * 1.05).toFixed(1)}deg)`
  })
  const onda = Math.sin(fase * 2 * Math.PI)
  for (const e of su) e.style.transform = `translate(0, ${alto.toFixed(2)}px) rotate(${(verso * a * 0.16 + onda * 1.6).toFixed(1)}deg)`
  for (const e of volto) e.style.transform = `translate(${verso * 3}px, 0)`
}

/** Corre alla Naruto: busto buttato in avanti, braccia tese all'indietro, pugni chiusi. */
export function corri(pg: Element, fase: number, verso: number) {
  cammina(pg, fase, verso, 33)
  const { gambe, su } = pezzi(pg)
  const trema = Math.sin(fase * 4 * Math.PI) * 4
  for (const e of su) e.style.transform += ` rotate(${verso * 24}deg)`
  for (const g of gambe) g.braccio.style.transform = `translate(${-g.s * 5}px, 0) rotate(${verso * (68 + (g.s > 0 ? 9 : -4)) + trema}deg)`
}

/** Torna fermo: da qui le pose le dà pose.css. */
export function fermo(pg: Element) {
  const { gambe, su, volto } = pezzi(pg)
  for (const e of [...gambe.flatMap((g) => [g.anca, g.stinco, g.piede, g.braccio]), ...su, ...volto]) e.style.transform = ""
}
```

**`src/personaggi/guide/laser.ts`**

```ts
// Il puntatore laser: indica solo l'Etna sulla mappa. L'altra volta è la gag: Andre punta "Prenota" e Anna lo sgrida.
import { telefono } from "./palchi"
import type { Linea } from "./posto"

export const LASER_ETNA = '.si-punto[data-id="etna"], .si-entra'
export const LASER_PRENOTA = ".outings .o-side a"

/** Il bersaglio del laser, se si vede. */
export function bersaglio(q: string) {
  const el = document.querySelector(q)
  const b = el?.getBoundingClientRect()
  return b && b.width && (telefono() ? b.top > 88 : b.bottom > 90) && b.top < innerHeight - 20 && b.right > 20 && b.left < innerWidth - 20 ? b : null
}

/** Dove passa (o ripasserà fra poco) il laser, così il fumetto non ci si mette sopra. Nella gag balla: contano i due estremi. */
export function percorsoLaser(due: NodeListOf<SVGSVGElement>, q: string): Linea[] {
  const b = q && due.length > 1 ? bersaglio(q) : null
  if (!b) return []
  const gag = q === LASER_PRENOTA, destra = b.left + b.width / 2 >= due[0].getBoundingClientRect().right
  const a = due[destra && !gag ? 1 : 0].getBoundingClientRect(), s = a.width / 70
  return (gag ? [0.2, 0.8] : [0.25, 0.75]).map((k) => [a.left + (destra ? 48 : 22) * s, a.top + 50 * s, b.left + b.width * k, b.top + b.height / 2])
}

/** Alza il braccio verso il bersaglio e tira il raggio dalla mano fino al suo bordo. Vero se il bersaglio si vede. */
export function mira(due: NodeListOf<SVGSVGElement>, raggio: SVGSVGElement, q: string, avanti: number, gag: boolean): boolean {
  const b = bersaglio(q)
  if (!b) return false
  // Punta chi sta dal lato del bersaglio, così il raggio non attraversa l'altro.
  const destra = b.left + b.width / 2 >= due[0].getBoundingClientRect().right
  // Nella gag è sempre Andre, di nascosto dietro la schiena di Anna.
  const chi = due[destra && !gag ? 1 : 0]
  due.forEach((pg) => pg !== chi && pg.querySelectorAll<SVGGElement>(".pg-br").forEach((br) => (br.style.transform = "")))
  const a = chi.getBoundingClientRect()
  const s = a.width / 70
  const spalla = { x: a.left + (destra ? 48 : 22) * s, y: a.top + 50 * s }
  const dentro = (v: number, da: number, fino: number) => Math.max(da, Math.min(fino, v))
  const fine = { x: dentro(spalla.x, b.left + b.width * 0.25, b.right - b.width * 0.25), y: dentro(spalla.y, b.top + b.height * 0.3, b.bottom - b.height * 0.3) }
  if (gag) {
    // Lo fa ballare sul pulsante, per farsi notare
    const t = performance.now()
    fine.x = b.left + b.width * (0.5 + 0.3 * Math.sin(t / 170))
    fine.y = b.top + b.height * (0.5 + 0.18 * Math.cos(t / 110))
  }
  const verso = Math.atan2(fine.y - spalla.y, fine.x - spalla.x)
  // A riposo il braccio punta in basso, un poco in fuori: 82 gradi a destra, 98 a sinistra.
  const braccio = chi.querySelector<SVGGElement>(destra ? ".pg-br.pg-dx" : ".pg-br.pg-sx")!
  chi.querySelector<SVGGElement>(destra ? ".pg-br.pg-sx" : ".pg-br.pg-dx")!.style.transform = ""
  braccio.style.transform = `rotate(${(verso * 180) / Math.PI - (destra ? 82 : 98)}deg)`
  const punta = { x: spalla.x + Math.cos(verso) * 36 * s, y: spalla.y + Math.sin(verso) * 36 * s }
  const k = Math.min(1, avanti)
  const x2 = punta.x + (fine.x - punta.x) * k, y2 = punta.y + (fine.y - punta.y) * k
  raggio.querySelectorAll("line").forEach((l) => {
    l.setAttribute("x1", punta.x.toFixed(1))
    l.setAttribute("y1", punta.y.toFixed(1))
    l.setAttribute("x2", x2.toFixed(1))
    l.setAttribute("y2", y2.toFixed(1))
  })
  raggio.querySelectorAll("circle").forEach((c) => {
    c.setAttribute("cx", x2.toFixed(1))
    c.setAttribute("cy", y2.toFixed(1))
  })
  const penna = raggio.querySelector("path")!
  penna.setAttribute("d", `M${spalla.x + Math.cos(verso) * 27 * s} ${spalla.y + Math.sin(verso) * 27 * s}L${punta.x} ${punta.y}`)
  penna.style.strokeWidth = String(4 * s)
  return true
}
```

**`src/personaggi/guide/guide.css`**

```css
.guide { position: fixed; left: 0; bottom: 4px; z-index: 38; pointer-events: none; transition: opacity .2s; }

/* Sul telefono sono appoggiati alla pagina e scorrono con lei. */
/* Niente di loro (fumetto, fuga) allarga la pagina di lato. */
@media (max-width: 899px) {
  .guide-campo { position: absolute; top: 0; left: 0; width: 100%; height: 0; overflow-x: clip; overflow-y: visible; }
  svg.guide-raggio { position: absolute; inset: 0 auto auto 0; height: 100vh; }
  .guide { position: absolute; top: 0; bottom: auto; transform-origin: 50% 100%; }
}
.guide[data-via] { opacity: 0; visibility: hidden; transition: opacity .2s, visibility 0s .2s; }

/* Il raggio passa dietro a loro e al fumetto: non copre mai quello che dicono. */
.guide-raggio { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 37; pointer-events: none; overflow: visible; }
.guide-raggio line { stroke-linecap: round; }
.guide-raggio .guide-alone { stroke: rgba(255, 45, 45, .35); stroke-width: 6px; fill: rgba(255, 45, 45, .3); }
.guide-raggio circle.guide-alone { stroke: none; animation: pg-luce .5s ease-in-out infinite alternate; }
.guide-raggio .guide-filo { stroke: #ff2d2d; stroke-width: 1.600px; }
.guide-raggio .guide-punto { fill: #fff; stroke: #ff2d2d; stroke-width: 2px; }
.guide-due { display: flex; align-items: flex-end; pointer-events: auto; cursor: pointer; border: 0; padding: 0; background: none; -webkit-tap-highlight-color: transparent; }

/* fumetto e chiusura */
.guide-dice { position: absolute; left: 8px; bottom: 100%; margin-bottom: 4px; width: max-content; max-width: min(230px, 70vw); padding: 8px 12px; border-radius: 16px 16px 16px 4px; background: var(--panna); color: var(--vino); font-size: 13.500px; line-height: 1.3; box-shadow: 0 8px 22px -10px rgb(var(--ombra-rgb) / .6); animation: pg-dice .4s cubic-bezier(.3, 1.5, .5, 1); }
@keyframes pg-dice { from { opacity: 0; transform: translateY(8px) scale(.85); } }
.guide-dice[data-dove="dx"] { left: auto; right: 0; border-radius: 16px 16px 4px 16px; }
.guide-dice[data-dove^="lato"] { bottom: 50%; margin: 0; translate: 0 50%; }
.guide-dice[data-dove="lato-sx"] { left: auto; right: calc(100% + 8px); border-radius: 16px 16px 4px 16px; }
.guide-dice[data-dove="lato-dx"] { left: calc(100% + 8px); }
.guide-dice[data-dove="basso-dx"] { left: calc(100% + 8px); bottom: -14px; margin: 0; }
.guide-dice[data-dove="su-sx"] { left: 0; margin-bottom: 20px; }
.guide-dice[data-dove^="alto"] { margin-bottom: 38px; }
.guide-dice[data-dove="alto-dx"] { left: auto; right: 0; border-radius: 16px 16px 4px 16px; }
.guide-dice[data-dove="sotto"] { bottom: auto; top: calc(100% + 8px); margin: 0; border-radius: 4px 16px 16px 16px; }
.guide-dice[data-dove="zitti"] { visibility: hidden; left: auto; right: 0; }
@media (max-width: 899px) {
  .guide-dice { max-width: 168px; font-size: 13px; line-height: 1.25; padding: 7px 11px; }
}
/* Il picnic è la frase più lunga: fumetto un po' più largo e cuori rosa */
.guide[data-scena="cestino"] .guide-dice { max-width: min(250px, 66vw); }
.guide[data-scena="cestino"] .guide-cuori i { color: var(--rosa); }
.guide-cuori { position: absolute; left: 0; right: 0; bottom: 55%; pointer-events: none; }
.guide-cuori i { position: absolute; left: 45%; font-style: normal; font-size: 18px; color: var(--lava); text-shadow: 0 0 3px var(--panna); opacity: 0; animation: pg-cuore 1.8s ease-out infinite; }
@keyframes pg-cuore { 20% { opacity: 1; } to { opacity: 0; transform: translateY(-70px); } }
.guide-cuori i:nth-child(2) { left: 15%; font-size: 14px; animation-delay: .5s; }
.guide-cuori i:nth-child(3) { left: 75%; font-size: 14px; animation-delay: 1.1s; }
@media (prefers-reduced-motion: reduce) {
  .guide, .guide * { animation: none !important; transition: none !important; }
}
[data-debole] .guide :is(.pg, .guide-due) { animation: none !important; }
```

**`src/personaggi/guide/pose.css`**

```css
/* Il respiro muove la figura intera: la scheda grafica la sposta senza ridisegnarla. */
.guide:not([data-moto="cammina"], [data-moto="salta"], [data-moto="scappa"], [data-moto="torna"], [data-posa="festa"]) .guide-due { transform-origin: 50% 96%; animation: pg-respiro 3.400s ease-in-out infinite; }
@keyframes pg-respiro { 50% { scale: 1.012 .985; } }

/* cammino: i passi li dà camminata.ts */
[data-moto="cammina"] :is(.pg-br, .pg-gamba, .pg-stinco, .pg-piede, .pg-su, .pg-volto) { transition: none; }
[data-moto="cammina"] .pg-gamba.pg-sx .pg-panno { fill: var(--ombra); }
[data-moto="cammina"][data-verso="dx"] .pg-sx .pg-scarpa, [data-moto="cammina"][data-verso="sx"] .pg-dx .pg-scarpa { scale: -1 1; }
[data-moto="salta"] .pg { animation: none; }
[data-moto="salta"] .pg-br, [data-moto="salta"] .pg-gamba { transition-duration: .2s; }
[data-moto="salta"] .pg-gamba.pg-sx { rotate: 24deg; }
[data-moto="salta"] .pg-gamba.pg-dx { rotate: -24deg; }
[data-gag="punta"] .pg-andre .pg-volto { transform: translate(3px, 0); }
[data-gag="punta"] .pg-anna .pg-volto { transform: translate(-1px, -1px); }
[data-gag="sgrida"] .pg-anna .pg-volto { transform: translate(-3.500px, 1px); }
[data-gag="sgrida"] .pg-anna .pg-su { transform: rotate(-7deg); }
[data-gag="sgrida"] .pg-anna .pg-br.pg-sx { transform: rotate(128deg); animation: pg-sgrida .26s ease-in-out infinite alternate; }
@keyframes pg-sgrida { from { rotate: -10deg; } to { rotate: 12deg; } }
[data-gag="sgrida"] .pg-anna .pg-br.pg-dx { transform: rotate(-38deg); }
[data-gag="sgrida"] .pg-anna :is(.pg-dito, .pg-grida, .pg-rabbia) { opacity: 1; }
[data-gag="sgrida"] .pg-anna .pg-grida { animation: pg-parla .2s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
@keyframes pg-parla { from { scale: 1 .4; } to { scale: 1 1; } }
[data-gag="sgrida"] .pg-anna .pg-sorriso, [data-gag="sgrida"] .pg-andre .pg-sorriso { opacity: 0; }
[data-gag="sgrida"] .pg-andre .pg-broncio { opacity: 1; }
[data-gag="sgrida"] .pg-andre .pg-su { transform: rotate(-9deg) translate(-2px, 1px); }
[data-gag="sgrida"] .pg-andre .pg-goccia { opacity: 1; }
[data-moto="scappa"] .pg-andre .pg-pugno { opacity: 1; }
[data-gag="scappa"] .pg-andre .pg-broncio, [data-gag="scappa"] .pg-andre .pg-goccia { opacity: 1; }
[data-gag="scappa"] .pg-andre .pg-sorriso, [data-gag="scappa"] .pg-anna .pg-sorriso { opacity: 0; }
:is([data-moto="scappa"], [data-moto="torna"]) .pg-andre { animation: none !important; }
:is([data-moto="scappa"], [data-moto="torna"]) .pg-andre :is(.pg-br, .pg-gamba, .pg-stinco, .pg-piede, .pg-su, .pg-volto) { transition: none; }
:is([data-moto="scappa"], [data-moto="torna"])[data-verso="dx"] .pg-andre .pg-sx .pg-scarpa, :is([data-moto="scappa"], [data-moto="torna"])[data-verso="sx"] .pg-andre .pg-dx .pg-scarpa { scale: -1 1; }

/* Anna lo guarda scappare con le mani sui fianchi */
[data-gag="scappa"] .pg-anna .pg-broncio { opacity: 1; }
[data-gag="scappa"][data-verso="sx"] .pg-anna .pg-volto { transform: translate(-3.500px, 0); }
[data-gag="scappa"][data-verso="dx"] .pg-anna .pg-volto { transform: translate(3.500px, 0); }
[data-gag="scappa"] .pg-anna .pg-br.pg-sx { transform: rotate(28deg); }
[data-gag="scappa"] .pg-anna .pg-br.pg-dx { transform: rotate(-28deg); }
[data-moto="scappa"] .pg-anna .pg-rabbia { opacity: 1; }

/* pose: saluta (braccio di fuori alzato: quello di dentro sparisce dietro l'altro), indica, braccio (tiene qualcosa davanti) */
[data-posa="saluta"] .pg-andre .pg-br.pg-sx, [data-posa="saluta"] .pg-anna .pg-br.pg-dx { animation: pg-ciao .5s ease-in-out 9 alternate both; }
@keyframes pg-ciao { from { rotate: -12deg; } to { rotate: 14deg; } }
[data-posa="saluta"] .pg-andre .pg-br.pg-sx { transform: rotate(140deg); }
[data-posa="saluta"] .pg-anna .pg-br.pg-dx { transform: rotate(-140deg); }
[data-posa="guarda"] .pg-testa { transform: rotate(9deg) translateY(-1px); }
[data-posa="festa"] .pg-br.pg-dx { transform: rotate(-145deg); }
[data-posa="festa"] .pg-br.pg-sx { transform: rotate(145deg); }
.guide[data-posa="festa"]:not([data-moto="salta"]) .pg { animation: pg-salto .55s cubic-bezier(.3, 0, .6, 1) infinite alternate; }
@keyframes pg-salto { to { translate: 0 -14px; } }
.guide[data-posa="festa"] .pg + .pg { animation-delay: .2s; }
```

**`src/personaggi/guide/spazi.css`**

```css
/* I loro posti nella pagina (palchi.ts): una striscia libera in ogni sezione. Nelle uscite di gruppo serve anche per la fuga. */
@media (max-width: 899px) {
  html[data-guide] #gruppi { padding-bottom: 104px; }
  html[data-guide] .pv { padding-bottom: 96px; }
  html[data-guide] .outings { margin-top: 90px; }
  html[data-guide] #gruppi .polaroid, html[data-guide] .policy { margin-top: 64px; }
  html[data-guide] .how, html[data-guide] .about { padding-bottom: 104px; }
  html[data-guide] .foot .legal { padding-top: 60px; }
}
```


## 7. Pezzi comuni

### Stili di base

**Compito:** colori, caratteri, pulsanti, campi, riquadri. I colori del marchio stanno in cima a `base.css`.


**`src/comuni/stili.ts`**

```ts
// Gli stili di base, da importare per primi in ogni pagina: quelli dei componenti vengono dopo e possono cambiarli.
import "./base.css"
import "./pulsanti.css"
import "./moduli.css"
import "./riquadri.css"

// Anteprima privata e versioni di prova (mai il sito vero): il tasto delle palette, in ogni pagina, così passando dalla home a un tour i colori restano quelli scelti.
if (import.meta.env.VITE_ANTEPRIMA) void import("@/anteprima/palette").then((m) => m.mostraPalette())
```

**`src/comuni/base.css`**

```css
/* Look "Tramonto sull'Etna": vino, lava, oro, panna, ulivo. Titoli Fraunces, testi Outfit. */
@import "@fontsource-variable/fraunces/opsz.css";
@import "@fontsource-variable/outfit/index.css";
:root {
  /* La palette "Vibrant Color Fiesta" (andrea, 27/12): ambra, arancio, rosa, viola e azzurro sopra un blu notte e un bianco caldo.
   * I nomi --vino, --lava, --oro e --ulivo sono quelli di prima: ora dicono il ruolo del colore, non la tinta. */
  --vino: #0e1b3d; /* superfici scure e testo sul chiaro: blu notte */
  --vino-2: #1a2d5e;
  --lava: #fb5607; /* azione */
  --oro: #ffbe0b;
  --rosa: #ff006e;
  --viola: #8338ec;
  --azzurro: #3a86ff;
  --mare: #0b4596; /* l'azzurro scurito, per il testo chiaro: tour privati */
  --panna: #fffaf2;
  --panna-2: #f1ece4;
  --lino: #f4e3c3; /* la stoffa delle etichette cucite sulla tovaglia */
  --ulivo: #3a86ff;
  --ulivo-2: #1552c4;
  --ulivo-3: #0f3f9c;
  --ink: #0b1430;
  --mute: #535d78;
  /* Le stesse tinte scomposte, per le ombre e le sfumature trasparenti */
  --vino-rgb: 14 27 61;
  --ombra-rgb: 8 16 40;
  --mare-rgb: 11 69 150;
  --accento: #6a22d6; /* scritte colorate sul chiaro */
  --accento-2: #c4004f;
  --tovaglia: #f20a6b;
  --tovaglia-rgb: 242 10 107;
  --tappa-mare: #1a6ae0; /* le tappe dell'Etna: alba = --oro, su misura = --viola */
  --tappa-tramonto: #e00060;
  --wa: #1fa855;
  /* Tre soli angoli: riquadri piccoli e caselle, schede, finestre. I pulsanti con una scritta sono sempre a pillola. */
  --r-s: 14px;
  --r-m: 20px;
  --r-l: 26px;
  --velo: rgb(var(--ombra-rgb) / .7); /* dietro ogni finestra aperta */
  --serif: "Fraunces Variable", Georgia, "Times New Roman", serif;
  --sans: "Outfit Variable", system-ui, -apple-system, "Segoe UI", sans-serif;
  color-scheme: light;
}
* { box-sizing: border-box; min-width: 0; }

/* Il colore della tela: si intravede quando si scorre così in fretta che la pagina non è ancora disegnata. */
@media (pointer: coarse) {
  html { background: #0e1b3d; }
}
html { scrollbar-gutter: stable; overflow-x: clip; scroll-behavior: smooth; scroll-padding-top: 84px; -webkit-text-size-adjust: 100%; }

/* Con <picture> trasparente alla griglia, <source> occuperebbe una casella. */
source { display: none; }
body { margin: 0; background: var(--panna); color: var(--ink); font: 17px/1.6 var(--sans); overflow-x: clip; }
img { max-width: 100%; display: block; }
h1, h2, h3 { font-family: var(--serif); font-weight: 650; line-height: 1.08; margin: 0; font-optical-sizing: auto; }
h2 { font-size: clamp(32px, 5vw, 48px); }
h3 { font-size: 24px; }
p { margin: 0; }
a { color: inherit; }
button, input, select, textarea { font: inherit; color: inherit; }
:focus-visible { outline: 3px solid var(--oro); outline-offset: 2px; }
.wrap { max-width: 1240px; margin: 0 auto; padding-inline: max(20px, 4vw); }
.band { padding-block: clamp(56px, 8vw, 104px); }
.sec-head { max-width: 720px; display: grid; gap: 14px; margin-bottom: clamp(28px, 4vw, 48px); }
.sec-head p { font-size: 18px; line-height: 1.5; color: var(--mute); }
.note { color: var(--mute); }
.small { font-size: 14px; margin-top: 14px; }
.row-links { display: flex; flex-wrap: wrap; gap: 12px; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
}
.lead { font-size: clamp(17px, 2vw, 20px); max-width: 58ch; color: var(--panna); }

/* Comparse */
.rise { animation: rise .9s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes rise { from { opacity: 0; transform: translateY(24px); filter: blur(8px); } }
[data-rv] { opacity: 0; transform: translateY(28px); transition: opacity .8s, transform .9s cubic-bezier(.2, .8, .2, 1); }
[data-rv][data-in] { opacity: 1; transform: none; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) {
  .rise { animation: none !important; }
  [data-rv] { opacity: 1; transform: none; transition: none; }
}

/* Foto in stile istantanea (come la Kodak degli extra) accanto ai titoli di sezione. */
.head-photo { display: grid; gap: 22px; align-items: center; margin-bottom: clamp(28px, 4vw, 48px); }
.head-photo .sec-head { margin: 0; }
@media (min-width: 760px) {
  .head-photo { grid-template-columns: 1fr auto; gap: 48px; }
}

/* Sul telefono senza sfocatura: costringerebbe a ridisegnare le lettere a ogni fotogramma. */
@media (max-width: 979px) {
  @keyframes rise { from { opacity: 0; transform: translateY(24px); } }
}
```

**`src/comuni/pulsanti.css`**

```css
/* Pulsanti */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 10px;
  min-height: 50px; padding: 0 24px; border-radius: 999px; border: 0; cursor: pointer;
  background: var(--vino); color: var(--panna); font-weight: 600; font-size: 16px; text-decoration: none;
  transition: transform .15s ease, background-color .2s;
}
.btn:hover { transform: translateY(-1px); }
.btn svg { width: 20px; height: 20px; flex: none; }
.btn-lava { background: var(--lava); color: var(--vino); }
.btn-light { background: var(--panna); color: var(--vino); }
.btn-ghost { background: transparent; color: var(--vino); box-shadow: inset 0 0 0 1.6px currentColor; }
.btn-outline { background: transparent; color: var(--vino); box-shadow: inset 0 0 0 1.6px var(--vino); }
.btn-wa { background: var(--wa); color: #fff; }
.btn-sm { min-height: 44px; padding: 0 18px; font-size: 15px; }
.tag { display: inline-block; padding: 4px 12px; border-radius: 999px; background: var(--panna-2); color: var(--vino); font-size: 13px; font-weight: 600; }
.tag-gold { background: var(--oro); color: var(--vino); }
@media (prefers-reduced-motion: reduce) {
  .btn { transition: none; }
  .btn:hover { transform: none; }
}
.pill { display: inline-flex; align-items: center; height: 32px; padding: 0 16px; border-radius: 999px; background: var(--panna-2); color: var(--vino); font-size: 13px; font-weight: 600; align-self: flex-start; }
```

**`src/comuni/moduli.css`**

```css
.fld { display: grid; gap: 6px; border: 0; margin: 0; padding: 0; }
.fld > span, .fld > legend { font-size: 14px; font-weight: 600; color: var(--vino); padding: 0; margin-bottom: 2px; }
.fld em { font-style: normal; font-weight: 400; color: var(--mute); }
.fld input, .fld select, .fld textarea {
  width: 100%; min-height: 50px; padding: 12px 14px; border-radius: var(--r-s); border: 1.5px solid var(--panna-2);
  background: #fff; font-size: 16px; -webkit-appearance: none; appearance: none;
}
.fld select { background-image: linear-gradient(45deg, transparent 50%, var(--vino) 50%), linear-gradient(135deg, var(--vino) 50%, transparent 50%); background-position: calc(100% - 20px) 50%, calc(100% - 15px) 50%; background-size: 5px 5px; background-repeat: no-repeat; padding-right: 36px; }
.fld textarea { min-height: 96px; resize: vertical; }
.fld input:focus, .fld select:focus, .fld textarea:focus { outline: none; border-color: var(--vino); }
.two { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip { position: relative; }
.chip input, .check input { position: absolute; opacity: 0; pointer-events: none; }
.chip span { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 999px; background: #fff; border: 1.5px solid var(--panna-2); cursor: pointer; font-size: 15px; }
.chip input:checked + span { background: var(--vino); color: var(--panna); border-color: var(--vino); }
.chip input:focus-visible + span, .check:has(input:focus-visible) { outline: 3px solid var(--oro); outline-offset: 2px; }
.checks { display: grid; gap: 8px; }
.check { position: relative; display: flex; align-items: center; gap: 12px; min-height: 50px; padding: 10px 14px; border-radius: var(--r-s); background: #fff; border: 1.5px solid var(--panna-2); cursor: pointer; font-size: 15px; }
.check::before { content: ""; width: 22px; height: 22px; flex: none; border-radius: 6px; border: 1.5px solid var(--mute); }
.check:has(input:checked) { border-color: var(--vino); }
.check:has(input:checked)::before { background: var(--vino) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fffaf2' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m5 12 5 5 9-10'/%3E%3C/svg%3E") center / 16px no-repeat; border-color: var(--vino); }
.check b { margin-left: auto; color: var(--vino); white-space: nowrap; }
.stepper { display: flex; align-items: center; justify-content: space-between; min-height: 50px; padding: 3px; border-radius: var(--r-s); background: #fff; border: 1.5px solid var(--panna-2); }
.stepper button { width: 44px; height: 42px; border: 0; border-radius: 10px; background: var(--panna-2); font-size: 22px; cursor: pointer; }
.stepper button:disabled { opacity: .35; cursor: default; }
.stepper output { font-weight: 600; font-size: 18px; }
.hint { font-size: 14px; color: var(--ulivo-2); font-weight: 500; }
.err { font-size: 14px; color: #b3261e; font-weight: 500; }
.bk-total { display: flex; justify-content: space-between; align-items: baseline; font-size: 15px; color: var(--mute); }
.bk-total b { font-family: var(--serif); font-size: 24px; font-weight: 650; color: var(--vino); }
.bk-mail { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; font-size: 15px; text-underline-offset: 3px; }
.bk-mail svg { width: 18px; height: 18px; }
```

**`src/comuni/riquadri.css`**

```css
.price { font-size: 15px; color: var(--mute); }
.price b { font-family: var(--serif); font-size: 24px; color: var(--vino); font-weight: 650; }
.how-in { display: grid; gap: 32px; }
.steps { margin: 24px 0 0; padding: 0; list-style: none; counter-reset: s; display: grid; gap: 14px; }
.steps li { counter-increment: s; display: flex; gap: 14px; align-items: center; font-size: 18px; }
.steps li::before { content: counter(s); flex: none; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--vino); color: var(--panna); font-family: var(--serif); font-weight: 650; font-size: 20px; }
/* Le informazioni stanno su --panna-2; dove il fondo è già colorato, su --panna. Il bianco puro è solo delle caselle da compilare. */
.policy { background: var(--panna-2); border-radius: var(--r-m); padding: 24px; }
:is(.how, .pp-places) .policy { background: var(--panna); }
.policy li::marker { color: var(--lava); }
.policy ul { margin: 14px 0 0; padding-left: 20px; display: grid; gap: 10px; color: var(--mute); }
@media (min-width: 900px) {
  .how-in { grid-template-columns: 1.2fr 1fr; align-items: center; }
}
.polaroid { margin: 0 auto; width: min(240px, 70vw); background: #fffdf8; padding: 10px 10px 0; border-radius: 4px; box-shadow: 0 14px 30px -12px rgb(var(--vino-rgb) / .45); --tilt: -3deg; transform: rotate(var(--tilt)); }
.polaroid img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 2px; }
.polaroid figcaption { font-size: 13px; line-height: 1.35; color: var(--vino); text-align: center; padding: 10px 4px 14px; }
.polaroid-wide { width: min(320px, 80vw); --tilt: 2.5deg; }
.polaroid[data-rv] { transform: translateY(28px) rotate(var(--tilt)); }
.polaroid[data-rv][data-in] { transform: rotate(var(--tilt)); }
@media (prefers-reduced-motion: reduce) {
  .polaroid[data-rv] { transform: rotate(var(--tilt)); }
}
@media (min-width: 760px) {
  .polaroid { margin: 0 12px 0 0; }
}
```

**`src/comuni/marchio.css`**

```css
.brand { text-decoration: none; display: grid; grid-template-columns: auto auto; column-gap: 10px; align-items: center; line-height: 1.1; flex: none; }
.brand-logo { grid-row: span 2; height: 46px; width: auto; display: block; }
.brand b { font-family: var(--serif); font-size: 22px; font-weight: 650; }
.brand span { font-size: 12px; color: var(--oro); }
.langs { margin-left: auto; display: flex; gap: 2px; background: rgba(255, 250, 242, .12); border-radius: 999px; padding: 3px; flex: none; }
.langs button { min-width: 42px; min-height: 38px; border: 0; border-radius: 999px; background: transparent; color: var(--panna); font-size: 13px; font-weight: 600; cursor: pointer; }
.langs button[aria-pressed="true"] { background: var(--panna); color: var(--vino); }
@media (min-width: 980px) {
  .langs { margin-left: 6px; }
}
.langs-drop { display: none; margin: 6px 8px 4px; justify-self: start; }
@media (max-width: 979px) {
  .langs-bar { margin-left: 0; }
  .brand-logo { height: 34px; }
  .brand b { font-size: 18px; }
  .brand { position: relative; }
  /* fuori dalle misure: compare solo in cima, dove il posto di WhatsApp è vuoto */
  .brand span { display: block; position: absolute; grid-area: 1 / 2 / 3 / 3; left: 0; bottom: -3px; font-size: 11px; white-space: nowrap; will-change: opacity; transition: opacity .25s; }
  .langs-bar { display: flex; }
  .langs button { min-width: 32px; min-height: 28px; font-size: 11.5px; }
}
@media (max-width: 420px) {
  .brand b { font-size: 19px; }
}
@media (max-width: 345px) {
  .brand { column-gap: 6px; }
  .brand b { font-size: 16px; }
  .langs button { min-width: 28px; }
}
```

**`src/comuni/leggero.css`**

```css
/* Le animazioni di quello che non si vede stanno ferme (src/servizi/leggero.ts). */
[data-fuori], [data-fuori] *, [data-fuori]::before, [data-fuori]::after { animation-play-state: paused !important; }
```


### Componenti piccoli


**`src/comuni/Foto.tsx`**

```tsx
// Foto servita nella dimensione giusta per lo schermo. Le versioni leggere le crea scripts/foto.mjs.
import type { ImgHTMLAttributes } from "react"

const WIDTHS = [480, 960, 1600]

/** src = percorso del JPG in public/foto. sizes = larghezza a cui viene mostrata (attributo sizes di <img>). */
export function Foto({ src, sizes, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { src: string; sizes: string }) {
  const base = src.replace(/([^/]+)\.jpe?g$/i, "web/$1")
  const misure = (tipo: string) => WIDTHS.map((w) => base + "-" + w + "." + tipo + " " + w + "w").join(", ")
  return (
    <picture style={{ display: "contents" }}>
      <source type="image/avif" srcSet={misure("avif")} sizes={sizes} />
      <img srcSet={misure("webp")} sizes={sizes} src={src} {...rest} />
    </picture>
  )
}
```

**`src/comuni/Icona.tsx`**

```tsx
// Icone SVG disegnate a mano, senza librerie.
const P = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
}

export function Icona({ name }: { name: "whatsapp" | "mail" | "close" | "instagram" | "arrow" | "shield" | "cloud" | "pin" | "star" | "clock" | "phone" }) {
  switch (name) {
    case "whatsapp":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
        </svg>
      )
    case "mail":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      )
    case "close":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      )
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r=".6" fill="currentColor" />
        </svg>
      )
    case "arrow":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      )
    case "shield":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      )
    case "cloud":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9H7Z" />
          <path d="M9 21l1-2M13 21l1-2" />
        </svg>
      )
    case "pin":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" />
          <circle cx="12" cy="9" r="2.5" />
        </svg>
      )
    case "star":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
        </svg>
      )
    case "clock":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      )
    case "phone":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
        </svg>
      )
  }
}
```

**`src/comuni/Lingue.tsx`**

```tsx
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
```

**`src/comuni/ListaExtra.tsx`**

```tsx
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
```

**`src/comuni/Marchio.tsx`**

```tsx
// Il marchio in alto a sinistra: logo, nome e motto. Sta nella barra della home e nella testata delle altre pagine.
import { ui } from "@/dati/testi"
import { tr, type Lang } from "@/servizi/lingua"
import "./marchio.css"

export const Marchio = ({ href, lang }: { href: string; lang: Lang }) => (
  <a href={href} className="brand" aria-label="Anna e Andre">
    <img className="brand-logo" src={import.meta.env.BASE_URL + "logo/anna-e-andre-bianco.svg"} alt="" width={36} height={46} />
    <b>Anna e Andre</b>
    <span>{tr(ui.tagline, lang)}</span>
  </a>
)
```

**`src/comuni/Regole.tsx`**

```tsx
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
```

**`src/comuni/RigaLegale.tsx`**

```tsx
// L'ultima riga di ogni pagina: anno, Partita IVA (se c'è), la nota sui clic contati e, dove serve, un credito dovuto.
import { PIVA } from "@/dati/config"
import { ui } from "@/dati/testi"
import { tr, type Lang, type T } from "@/servizi/lingua"

export const RigaLegale = ({ lang: l, className = "legal", nota }: { lang: Lang; className?: string; nota?: T }) => (
  <p className={className}>
    © {new Date().getFullYear()} Anna e Andre · {tr(ui.tagline, l)}
    {PIVA && " · " + tr(ui.vat, l) + " " + PIVA}
    {" · " + tr(ui.conta, l)}
    {nota && " " + tr(nota, l)}
  </p>
)
```

**`src/comuni/useComparsa.ts`**

```ts
import { useEffect } from "react"

/** I pezzi con data-rv compaiono quando entrano nello schermo (lo stile è in base.css). Da chiamare una volta per pagina. */
export function useComparsa() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll("[data-rv]"))
    if (!("IntersectionObserver" in window)) return items.forEach((x) => x.setAttribute("data-in", ""))
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es)
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "")
            io.unobserve(e.target)
          }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    )
    items.forEach((x) => io.observe(x))
    return () => io.disconnect()
  }, [])
}
```


## 8. Servizi

| File | Compito |
|---|---|
| `lingua.ts` | Tipi, traduzione di un testo, lingua scelta |
| `prezzi.ts` | L'unico posto in cui si scrive un prezzo, segnaposto compreso |
| `date.ts` | Date nel formato dei campi |
| `contatti.ts` | Collegamenti a WhatsApp ed email |
| `sole.ts` | Alba e tramonto sull'Etna, senza servizi esterni |
| `moto.ts` | Molla e preferenze di movimento |
| `leggero.ts` | Quanto può chiedere il sito a questo dispositivo |
| `segna.ts` | I clic anonimi |


**`src/servizi/lingua.ts`**

```ts
// Le lingue del sito: i tipi, la traduzione di un testo e la lingua scelta da chi guarda.
import { useEffect, useState } from "react"

export type Lang = "it" | "en" | "de"
export const LANGS: Lang[] = ["it", "en", "de"]
/** Un testo nelle tre lingue insieme, così una traduzione mancante si vede subito. */
export type T = Record<Lang, string>

/** Come si scrivono date e numeri in ogni lingua. */
export const LOCALE: Record<Lang, string> = { it: "it-IT", en: "en-GB", de: "de-DE" }

/** Il testo nella lingua l. */
export const tr = (t: T, l: Lang) => t[l] || t.it

/** La lingua con cui si comincia: dal link (?lang=en), poi dall'ultima scelta, poi dal browser. */
function linguaIniziale(): Lang {
  const asked = new URLSearchParams(location.search).get("lang") as Lang | null
  if (asked && LANGS.includes(asked)) return asked
  try {
    const saved = localStorage.getItem("lang") as Lang | null
    if (saved && LANGS.includes(saved)) return saved
  } catch {
    /* localStorage non disponibile */
  }
  const nav = (navigator.language || "it").slice(0, 2) as Lang
  return LANGS.includes(nav) ? nav : "it"
}

/** Lingua corrente; tiene allineati titolo e descrizione della pagina. */
export function useLingua(title: T, desc: T) {
  const [l, setL] = useState<Lang>(linguaIniziale)
  useEffect(() => {
    document.documentElement.lang = l
    document.title = tr(title, l)
    document.querySelector('meta[name="description"]')?.setAttribute("content", tr(desc, l))
    ricordaLingua(l)
  }, [l, title, desc])
  return [l, setL] as const
}

/** La prossima pagina si aprirà in questa lingua. */
export function ricordaLingua(l: Lang) {
  try {
    localStorage.setItem("lang", l)
  } catch {
    /* localStorage non disponibile */
  }
}
```

**`src/servizi/prezzi.ts`**

```ts
// Come si scrive un prezzo, ovunque nel sito. Le cifre stanno in src/dati; finché non sono decise si vede il segnaposto.
import { PREZZI_DECISI, SEGNAPOSTO } from "@/dati/config"
import { ui } from "@/dati/testi"
import { LOCALE, tr, type Lang } from "./lingua"

/** La cifra, o il segnaposto finché i prezzi non sono decisi (PREZZI_DECISI in src/dati/config.ts). */
export const euro = (n: number, l: Lang) => (PREZZI_DECISI ? n.toLocaleString(LOCALE[l]) : SEGNAPOSTO) + " €"

/** "da 219 €", oppure "su preventivo" quando il tour non ha un prezzo. */
export const daEuro = (n: number | null, l: Lang) => (n ? tr(ui.from, l) + " " + euro(n, l) : tr(ui.onRequest, l))
```

**`src/servizi/date.ts`**

```ts
// Le date nel formato dei campi del modulo: "2027-01-15", nell'ora di chi guarda.
import { LOCALE, type Lang } from "./lingua"

const due = (n: number) => String(n).padStart(2, "0")
const iso = (d: Date) => d.getFullYear() + "-" + due(d.getMonth() + 1) + "-" + due(d.getDate())

export const oggi = () => iso(new Date())
export const domani = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return iso(d)
}
/** "venerdì 15 gennaio 2027"; vuota se la data non c'è. */
export const dataEstesa = (giorno: string, l: Lang) =>
  giorno ? new Date(giorno + "T12:00:00").toLocaleDateString(LOCALE[l], { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : ""
```

**`src/servizi/contatti.ts`**

```ts
// I collegamenti che aprono WhatsApp e l'email con un messaggio già scritto. Numero e indirizzo stanno in src/dati/config.ts.
import { EMAIL, WHATSAPP } from "@/dati/config"

export const linkWhatsApp = (messaggio: string) => "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(messaggio)
export const linkEmail = (oggetto: string, messaggio: string) => "mailto:" + EMAIL + "?subject=" + encodeURIComponent(oggetto) + "&body=" + encodeURIComponent(messaggio)
```

**`src/servizi/sole.ts`**

```ts
// Ora di alba e tramonto sull'Etna per una data, calcolata senza servizi esterni (formula NOAA).
import { SUN_START } from "@/dati/tour"
import { LOCALE, type Lang } from "@/servizi/lingua"

const LAT = 37.75
const LON = 15.0
const rad = Math.PI / 180
const MIN = 60_000

/** iso = "2027-01-15". Precisione di un paio di minuti, su un orizzonte piatto. */
export function sunTime(iso: string, kind: "sunrise" | "sunset"): Date {
  const [y, m, d] = iso.split("-").map(Number)
  const midnight = Date.UTC(y, m - 1, d)
  const day = (midnight - Date.UTC(y, 0, 1)) / 86_400_000
  const g = ((2 * Math.PI) / 365) * (day + (kind === "sunrise" ? -0.25 : 0.25))
  // Equazione del tempo (minuti) e declinazione del sole (radianti).
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g)
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(LAT * rad) * Math.cos(dec)) - Math.tan(LAT * rad) * Math.tan(dec)) / rad
  return new Date(midnight + (720 - 4 * (LON + (kind === "sunrise" ? ha : -ha)) - eq) * MIN)
}

const round = (t: Date, step: number) => new Date(Math.round(+t / (step * MIN)) * step * MIN)

/** Orari da mostrare, nell'ora italiana: il sole arrotondato a 5 minuti, la partenza consigliata a 15. */
export function sunPlan(iso: string, kind: "sunrise" | "sunset", l: Lang) {
  const sun = sunTime(iso, kind)
  const show = (t: Date) => t.toLocaleTimeString(LOCALE[l], { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" })
  return { sun: show(round(sun, 5)), start: show(round(new Date(+sun - SUN_START[kind] * MIN), 15)) }
}
```

**`src/servizi/moto.ts`**

```ts
// Piccoli strumenti per le animazioni: molla smorzata e preferenze di movimento.
import { useEffect, useState } from "react"

/** true se il dispositivo chiede di ridurre le animazioni. */
export function useMenoMoto() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)")
    const f = () => setReduced(m.matches)
    f()
    m.addEventListener("change", f)
    return () => m.removeEventListener("change", f)
  }, [])
  return reduced
}

/** Un passo di una molla smorzata (Eulero semi-implicito). Restituisce [posizione, velocità]. */
export function springStep(x: number, v: number, target: number, dt: number, k = 170, c = 24): [number, number] {
  const nv = v + ((target - x) * k - v * c) * dt
  return [x + nv * dt, nv]
}
```

**`src/servizi/leggero.ts`**

```ts
// Quanto può chiedere il sito a chi lo apre: si decide una volta, all'inizio.
import "@/comuni/leggero.css"

const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } }
const memoria = n.deviceMemory ?? 8 // Safari e Firefox non la dicono
const telefono = matchMedia("(pointer: coarse)").matches

/** Rete molto lenta o risparmio dati attivo: niente scene 3D, restano le figure ferme e le foto. */
export const RISPARMIO = !!n.connection?.saveData || /2g/.test(n.connection?.effectiveType ?? "")
/** Poca memoria o poco processore: le scene 3D ci sono, più semplici e con meno fotogrammi. */
export const DEBOLE = RISPARMIO || memoria <= 2 || (n.hardwareConcurrency || 8) <= 2 || (telefono && memoria <= 4)

/** Da chiamare all'avvio: spegne via CSS gli effetti pesanti sui dispositivi deboli, e ferma le animazioni fuori dallo schermo. */
export function avviaLeggero() {
  document.documentElement.toggleAttribute("data-debole", DEBOLE)
}
/** Ferma le animazioni di questi pezzi della pagina mentre non si vedono ([data-fuori] in comuni/leggero.css), e segna quelli a più di mezzo
 * schermo di distanza ([data-lontano]): le loro scene non si disegnano (vignette.css). */
export function fermaFuori(pezzi: Iterable<Element>) {
  if (!("IntersectionObserver" in window)) return () => {}
  const occhi = [["data-fuori", "80px 0px"], ["data-lontano", "50% 0px"]].map(([segno, rootMargin]) => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.toggleAttribute(segno, !e.isIntersecting)), { rootMargin })
    for (const p of pezzi) io.observe(p)
    return io
  })
  return () => occhi.forEach((io) => io.disconnect())
}
```

**`src/servizi/segna.ts`**

```ts
// I marker del sito: contano dove si tocca, cosa si guarda e dove ci si ferma nel modulo.
// Tutto è anonimo: niente cookie, niente nomi, niente di ciò che si scrive nei campi. Ogni apertura di pagina ha un numero
// a caso che vive solo finché la pagina è aperta. I dati vanno nella tabella site_clicks di Supabase
// (repo escursioni, sql/clic-sito.sql) e si leggono nell'app escursioni, alla voce "Clic".
// Per non contare le proprie visite: aprire il sito una volta con ?conta=no (?conta=si per tornare a contare).
import { CALENDAR } from "@/dati/config"

/**
 * clic: un comando toccato. vuoto: toccato qualcosa che non è un comando. insiste: tre tocchi di fila nello stesso punto.
 * trascina: gesto col dito. contatto: aperto WhatsApp o l'email. modulo: passi della prenotazione. tempo: secondi su una sezione.
 */
type Tipo = "visita" | "clic" | "vuoto" | "insiste" | "trascina" | "contatto" | "modulo" | "tempo"
export type Segno = { tipo: Tipo; nome: string; valore?: number; dopo: number }

/** Solo l'anteprima chiusa mostra i segni e non li salva. La pagina di prova online li salva senza mostrarli. */
const ANTEPRIMA = import.meta.env.VITE_ANTEPRIMA === "1"
/** Oltre questo numero di segni per pagina si smette: basta a capire, e un guasto non riempie la tabella. */
const MASSIMO = 300
/** Senza toccare né scorrere per tanti secondi, il tempo sulla sezione non conta più. */
const PAUSA = 60

let acceso = false
let coda: Segno[] = []
let totale = 0
let visita = ""

/** Segna un fatto che un clic da solo non racconta (per esempio un errore nel modulo). */
export function segna(tipo: Tipo, nome: string, valore?: number) {
  if (!acceso || totale >= MASSIMO) return
  totale++
  const s: Segno = { tipo, nome: nome.slice(0, 80), valore, dopo: Math.round(performance.now() / 1000) }
  coda.push(s)
  if (ANTEPRIMA) window.dispatchEvent(new CustomEvent("segno", { detail: s }))
}

const SEZIONI: [string, string][] = [
  [".guide", "Anna e Andre animati"], [".wip", "Avviso in sviluppo"], [".bk", "Modulo"], [".sh", "Scheda del tour"], [".fab, .nv-wa", "WhatsApp fisso"], [".nv, .pp-top", "Barra in alto"],
  [".hero, .pp-hero", "Apertura"], ["#etna", "Etna"], [".lg", "Scena di un luogo"], [".pv-riquadro", "Mappa della Sicilia"],
  ["#privati", "Tour privati"], [".tv", "Cestino"], ["#coppie", "Coppie e picnic"], ["#gruppi", "Gruppi"],
  [".how", "Come si prenota"], [".cs-anna", "Chi siamo Anna"], [".cs-andre", "Chi siamo Andre"], ["#chi-siamo", "Chi siamo"], ["#recensioni", "Recensioni"], [".foot", "Contatti"],
]
const sezione = (el: Element) => SEZIONI.find(([s]) => el.closest(s))?.[1] ?? "Resto della pagina"

/** Nome dei comandi, dal più preciso. Senza una voce qui vale il collegamento, l'id o la classe. */
const COMANDI: [string, string | ((el: Element) => string)][] = [
  [".guide-due", "tocca i personaggi"],
  [".bk-veil, .sh-veil", "chiude toccando fuori"], [".bk-x, .sh-x", "chiudi"],
  [".cs .freccia", (el) => (el.closest(".prima") ? "freccia indietro" : el.closest("[data-fine]") ? "da capo" : "freccia avanti")], [".cs .palco", (el) => "tocca la scena " + el.closest("[data-scena]")?.getAttribute("data-scena")],
  [".si-punto", (el) => "nome " + id(el)], [".si-entra", "nome etna"], [".si-misura", "nome su misura"],
  [".gi-sicilia", "torna alla Sicilia"], [".gi-tappe button", (el) => "tappa " + id(el)], [".gi-pausa", "pausa o riparti"], ["#gi-sole", "sole"],
  [".gi-mini, .gi-scheda .btn-ghost", (el) => "com'è " + id(el)], [".gi-scheda .btn-lava", (el) => "prenota " + id(el)],
  [".tv-ogg", (el) => "oggetto " + id(el)], [".tv-apri", "cestino"], [".tv-invito", "apri il cestino"], [".tv-chiudi", "chiudi il cestino"],
  [".tv-menu button", (el) => "menù " + (el.textContent ?? "")], [".cp-chiedi a", "domanda su proposta o regalo"],
  [".langs button", (el) => "lingua " + el.getAttribute("lang")], [".nv-menu", "menu"], [".brand", "logo"],
  [".sh-body .btn-lava", (el) => "prenota " + id(el)], [".sh-passi", (el) => "in sviluppo: pagina del tour " + id(el)], ["button.sh-full", (el) => "con una guida " + id(el)], [".pp-link", (el) => "in sviluppo: " + id(el)], [".wip .btn-lava", "ho capito"], [".sh-credito a", "autore della foto"],
  [".bk-done .btn-ghost", "modifica il messaggio"], [".bk-done .btn", "fine"], [".pp-places button", "scegli il posto"], ["button.btn-lava", "prenota"],
  [".stepper button", "numero di persone"], [".chip", "scelta"], [".check", "extra"],
]
const id = (el: Element) => el.closest("[data-id]")?.getAttribute("data-id") ?? ""

function comando(el: Element): string {
  for (const [s, nome] of COMANDI) {
    const c = el.closest(s)
    if (c) return typeof nome === "string" ? nome : nome(c).trim()
  }
  const c = el.closest("a, button, input, select, textarea, label, summary")!
  const href = c.getAttribute("href")
  if (href === "#") return "invia (modulo incompleto)"
  if (href?.startsWith("#")) return "vai a " + href.slice(1)
  // Solo l'indirizzo, mai il testo già scritto del messaggio.
  if (href) return "link " + new URL(href, location.href).pathname.split("/").pop()!.slice(0, 40) + (c.getAttribute("target") ? " (" + new URL(href, location.href).hostname + ")" : "")
  return c.id || c.querySelector("[id]")?.id || c.classList[0] || c.tagName.toLowerCase()
}

const parte = (el: Element) =>
  el.closest("canvas") ? "figura" : el.closest("img, figure, svg") ? "foto" : el.closest("h1, h2, h3") ? "titolo" : el.closest("p, li, span, b") ? "testo" : "sfondo"

/** Vero se il tocco apre davvero un messaggio per Anna e Andre. */
const contatto = (el: Element) => {
  const h = el.closest("a")?.getAttribute("href") ?? ""
  return h.startsWith("https://wa.me/") ? "WhatsApp" : h.startsWith("mailto:") ? "email" : ""
}

function ascolta() {
  const toccabile = COMANDI.map(([s]) => s).join(", ") + ", a, button, input, select, textarea, label, summary"
  let ultimo = { nome: "", ora: 0 }
  let tocchi: { x: number; y: number; ora: number }[] = []
  let giu: { x: number; y: number; dove: Element } | null = null
  let trascinato = 0
  let vivo = performance.now()

  document.addEventListener("pointerdown", (e) => {
    vivo = performance.now()
    giu = e.isPrimary && e.target instanceof Element ? { x: e.clientX, y: e.clientY, dove: e.target } : null
  }, true)
  document.addEventListener("pointerup", (e) => {
    if (!giu || Math.abs(e.clientX - giu.x) < 24) return
    const dove = giu.dove.closest(".pv-riquadro, #gi-sole")
    if (dove) {
      trascinato = performance.now()
      segna("trascina", sezione(dove))
    }
  }, true)
  document.addEventListener("scroll", () => (vivo = performance.now()), { capture: true, passive: true })
  document.addEventListener("keydown", () => (vivo = performance.now()), true)

  document.addEventListener("click", (e) => {
    const el = e.target
    const ora = performance.now()
    // Un gesto finito sopra una scheda non è un clic; i clic fatti dal codice non sono di una persona.
    if ((el as Element).closest?.(".segni")) return
    if (!e.isTrusted || !(el instanceof Element) || ora - trascinato < 80) return
    const attivo = !!el.closest(toccabile)
    // I campi del modulo hanno già i loro marker (vedi Prenotazione).
    if (el.closest(".bk-body") && el.closest("label, input, select, textarea")) return
    const nome = sezione(el) + " · " + (attivo ? comando(el) : parte(el))
    // Toccando un'etichetta il browser manda un secondo clic al suo campo.
    if (attivo && ora - ultimo.ora < 60) return
    ultimo = { nome, ora }
    const come = attivo && contatto(el)
    if (come) segna("contatto", sezione(el) + " · " + come + (id(el) ? " · " + id(el) : ""))
    else if (attivo) segna("clic", nome)
    else if (!getSelection()?.toString()) segna("vuoto", nome)

    // Chi insiste nello stesso punto si aspettava qualcosa. Frecce, numeri e oggetti si toccano più volte apposta.
    if (!e.detail || el.closest(".cs .freccia, .cs .palco, .stepper, .tv-ogg, input, select, textarea")) return void (tocchi = [])
    tocchi = [...tocchi.filter((t) => ora - t.ora < 1500 && Math.hypot(t.x - e.clientX, t.y - e.clientY) < 30), { x: e.clientX, y: e.clientY, ora }]
    if (tocchi.length === 3) {
      segna("insiste", nome)
      tocchi = []
    }
  }, true)

  // Tempo sulle sezioni: ogni secondo, quella al centro dello schermo.
  const secondi = new Map<string, number>()
  setInterval(() => {
    if (document.hidden || performance.now() - vivo > PAUSA * 1000) return
    const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2)
    if (!el) return
    const s = sezione(el)
    secondi.set(s, (secondi.get(s) ?? 0) + 1)
  }, 1000)
  const chiudi = () => {
    secondi.forEach((n, s) => segna("tempo", s, n))
    secondi.clear()
    spedisci()
  }
  document.addEventListener("visibilitychange", () => document.hidden && chiudi())
  window.addEventListener("pagehide", chiudi)
  setInterval(spedisci, 5000)
}

async function spedisci() {
  if (!coda.length) return
  const segni = coda
  coda = []
  if (ANTEPRIMA || !import.meta.env.PROD) return
  try {
    const r = await fetch(CALENDAR.url + "/rest/v1/rpc/conta_clic", {
      method: "POST",
      keepalive: true, // parte anche se la pagina si sta chiudendo
      headers: { apikey: CALENDAR.key, "Content-Type": "application/json" },
      body: JSON.stringify({ visita, pagina: pagina(), lingua: document.documentElement.lang, schermo: schermo(), da: da(), segni }),
    })
    if (!r.ok) acceso = false // tabella non ancora creata o limite del giorno: inutile insistere
  } catch {
    /* senza rete si perde il conto, non la visita */
  }
}

/** Le versioni di prova hanno davanti la loro cartella ("prova-b/index.html"): l'app escursioni le divide così e le mette a confronto. */
const pagina = () => {
  const [file, cartella] = location.pathname.split("/").reverse()
  return (import.meta.env.VITE_ANTEPRIMA === "online" ? cartella + "/" : "") + (file || "index.html")
}
const schermo = () => (innerWidth < 760 ? "telefono" : innerWidth < 1100 ? "tablet" : "computer")
/** Da dove arriva: ?utm_source=..., oppure il nome del sito di provenienza (mai l'indirizzo intero). */
function da() {
  const u = new URLSearchParams(location.search).get("utm_source")
  if (u) return u.slice(0, 40)
  if (!document.referrer) return "diretto"
  const h = new URL(document.referrer).hostname
  return h === location.hostname ? "altra pagina del sito" : h.slice(0, 60)
}

/** Da chiamare una volta per pagina. */
export function avviaSegni() {
  const q = new URLSearchParams(location.search).get("conta")
  try {
    if (q === "no") localStorage.setItem("conta", "no")
    if (q === "si") localStorage.removeItem("conta")
    if (localStorage.getItem("conta") === "no") return
  } catch {
    /* localStorage non disponibile */
  }
  // Chi chiede di non essere seguito non viene contato, e nemmeno i programmi automatici.
  const n = navigator as Navigator & { globalPrivacyControl?: boolean }
  if (n.webdriver || n.globalPrivacyControl || n.doNotTrack === "1") return
  // randomUUID manca nei browser vecchi: lì il sito funziona, solo senza conto.
  if (!crypto.randomUUID) return
  visita = crypto.randomUUID()
  acceso = true
  if (ANTEPRIMA) void import("@/anteprima/segni").then((m) => m.mostraSegni())
  segna("visita", pagina())
  ascolta()
}
```


## 9. Dati e testi


**`src/dati/config.ts`**

```ts
// Impostazioni del sito: contatti, link e calendario delle uscite di gruppo.
// Si cambiano qui, senza toccare il resto del codice.

/** Numero WhatsApp delle guide, formato internazionale, solo cifre. */
export const WHATSAPP = "393924302118"
/** Come mostrare il numero sul sito. */
export const WHATSAPP_SHOWN = "+39 392 430 2118"
/** Email per le richieste. TODO: sostituire con l'email professionale quando sarà pronta. */
export const EMAIL = "rheinekenzz@gmail.com"

/**
 * PREZZI NON ANCORA DECISI. Finché PREZZI_DECISI è false, in tutto il sito al posto di ogni cifra compare SEGNAPOSTO
 * ("da XX €") e i messaggi già scritti dicono "da confermare".
 * Le uscite di gruppo fanno eccezione: mostrano il prezzo vero del calendario.
 * Quando i prezzi sono veri: controllarli in src/dati/tour.ts e src/dati/luoghi.ts, poi mettere PREZZI_DECISI = true.
 */
export const PREZZI_DECISI: boolean = false
export const SEGNAPOSTO = "XX"

/**
 * Proposta, Buono regalo e pagine dei tour: finché è false il sito dice che sono in via di sviluppo, quindi Google non deve
 * mostrarle e non stanno in sitemap.xml. Chi ha l'indirizzo le apre lo stesso. Quando sono pronte: true, e in Home.tsx
 * rimettere i collegamenti al posto dell'avviso.
 */
export const PAGINE_PRONTE: boolean = false

/** Indirizzo del sito, con la barra finale: serve per anteprime dei link e Google. Da cambiare con il dominio nuovo. */
export const SITE = "https://bornbotting.github.io/sito-sicilia/"

export const INSTAGRAM = "https://www.instagram.com/annaeandre._/"
/** Canale WhatsApp delle escursioni di gruppo. Vuoto = il pulsante non compare. */
export const WHATSAPP_CHANNEL = "https://whatsapp.com/channel/0029Vb8id3q3gvWTJSlTUn1j"
/** Scheda Google (Maps) con le recensioni. */
export const GOOGLE_REVIEWS = "https://www.google.com/maps?cid=15721031755845147503"
/**
 * Riepilogo delle recensioni Google, da aggiornare a mano guardando la scheda.
 * rating: media delle stelle. fiveStar: percentuale di recensioni a 5 stelle.
 * count: numero di recensioni (null = non mostrarlo).
 */
export const GOOGLE_RATING = { rating: 5, fiveStar: 100, count: null as number | null }

/** Partita IVA da mostrare nel piè di pagina (obbligatoria sul sito di un'attività). TODO: inserirla. */
export const PIVA = ""

/**
 * Calendario dell'app "escursioni" (Supabase): da lì arrivano le uscite che scegliete di caricare sul sito.
 * Indirizzo e chiave "publishable" sono pubblici per natura: con questa chiave si legge solo la tabella site_events,
 * che non contiene il punto d'incontro. Vuoto = il sito usa il Google Sheet qui sotto.
 */
export const CALENDAR = {
  url: "https://eukxyzmfieiprkvhankz.supabase.co",
  key: "sb_publishable_dOGJMCY4RxyAfuUeFeHhGA_msxwhBvT",
}

/**
 * Alternativa al calendario: Google Sheet delle uscite di gruppo, pubblicato come CSV:
 * in Google Sheets, File → Condividi → Pubblica sul web → scegli il foglio → formato "Valori separati da virgola (.csv)".
 * Incolla qui il link che ti dà. Vuoto = online compare "il calendario arriva a breve"; le uscite di esempio si vedono solo con npm run dev.
 */
export const GROUP_SHEET_CSV = ""
```

**`src/dati/tour.ts`**

```ts
// Tour, prezzi ed extra. Per cambiare un prezzo o un testo basta modificarlo qui.
// Le cifre sono finte e non si vedono finché PREZZI_DECISI è false (src/dati/config.ts).
import type { Lang, T } from "@/servizi/lingua"

const FOTO = import.meta.env.BASE_URL + "foto/"

type Sun = "sunrise" | "sunset"

/** Partenza consigliata nel modulo: minuti prima dell'alba o del tramonto. */
export const SUN_START: Record<Sun, number> = { sunrise: 90, sunset: 150 }

export type CoupleTour = {
  id: string
  name: T
  text: T
  /** Prezzo "a partire da", in euro, a coppia. null = su preventivo. */
  price: number | null
  img: string
  /** Posizione della foto nel riquadro (CSS object-position). */
  focus?: string
  /** Autore e licenza, quando la foto non è nostra: compaiono sotto la foto della scheda. */
  credito?: { autore: string; licenza: string; fonte: string; link: string }
  level: T
  includes: T
  /** Etichetta sopra il nome, es. stagione. */
  badge?: T
  /** Attività tra cui scegliere nel modulo. */
  variants?: T[]
  /** Primo giorno prenotabile ogni anno, "MM-DD". */
  fromDay?: string
  /** Il modulo mostra l'ora di alba o tramonto per la data scelta. */
  sun?: Sun
  /** Nome della pagina del tour in ogni lingua, senza ".html". Non cambiarlo dopo la pubblicazione: i link già condivisi smetterebbero di funzionare. */
  slug: T
  /** Il tour raccontato passo per passo, nella sua pagina. */
  steps: { title: T; text: T }[]
  /** Cosa portare. */
  bring?: T[]
  /** Al posto delle domande standard il modulo chiede di descrivere l'idea. */
  custom?: boolean
}

const EASY: T = { it: "Facile", en: "Easy", de: "Leicht" }
const EASY_MED: T = { it: "Facile-media", en: "Easy to moderate", de: "Leicht bis mittel" }

export const COUPLE_TOURS: CoupleTour[] = [
  {
    id: "alba-etna",
    slug: { it: "alba-etna", en: "sunrise-etna", de: "sonnenaufgang-aetna" },
    steps: [
      { title: { it: "Ci troviamo", en: "We meet", de: "Wir treffen uns" }, text: { it: "Il punto d'incontro ve lo mandiamo su WhatsApp quando confermiamo il tour.", en: "We send you the meeting point on WhatsApp when we confirm the tour.", de: "Den Treffpunkt schicken wir euch per WhatsApp, sobald die Tour bestätigt ist." } },
      { title: { it: "Si parte col buio", en: "We set off in the dark", de: "Start im Dunkeln" }, text: { it: "Camminiamo tra crateri e colate mentre il cielo comincia a schiarire.", en: "We walk among craters and lava flows as the sky begins to brighten.", de: "Wir wandern zwischen Kratern und Lavaströmen, während der Himmel langsam heller wird." } },
      { title: { it: "Il vulcano si accende", en: "The volcano lights up", de: "Der Vulkan leuchtet auf" }, text: { it: "Ci fermiamo a guardare la prima luce sull'Etna, con il mare all'orizzonte.", en: "We stop to watch the first light on Etna, with the sea on the horizon.", de: "Wir halten an und sehen das erste Licht auf dem Ätna, mit dem Meer am Horizont." } },
      { title: { it: "Colazione siciliana", en: "Sicilian breakfast", de: "Sizilianisches Frühstück" }, text: { it: "L'abbiamo preparata noi: si mangia all'aperto, senza fretta.", en: "We've made it ourselves: you eat outdoors, in no hurry.", de: "Von uns zubereitet: gegessen wird draußen und ganz in Ruhe." } },
    ],
    bring: [
      { it: "Scarpe da trekking o da ginnastica con una buona suola", en: "Hiking shoes or trainers with a good sole", de: "Wanderschuhe oder Turnschuhe mit guter Sohle" },
      { it: "Vestiti a strati e una giacca: in quota fa più freddo che sulla costa", en: "Layers and a jacket: it's colder up there than on the coast", de: "Kleidung in Schichten und eine Jacke: Oben ist es kälter als an der Küste" },
      { it: "Una torcia frontale, se l'avete", en: "A head torch, if you have one", de: "Eine Stirnlampe, falls vorhanden" },
      { it: "Acqua, almeno un litro a testa", en: "Water, at least a litre each", de: "Wasser, mindestens einen Liter pro Person" },
    ],
    name: { it: "Alba sull'Etna", en: "Sunrise on Etna", de: "Sonnenaufgang am Ätna" },
    text: {
      it: "Partiamo col buio e camminiamo tra crateri e colate mentre il vulcano si accende di luce. Poi colazione siciliana preparata da noi, con il mare all'orizzonte.",
      en: "We set off in the dark and walk among craters and lava flows as the volcano lights up. Then a Sicilian breakfast we make for you, with the sea on the horizon.",
      de: "Wir starten im Dunkeln und wandern zwischen Kratern und Lavaströmen, während der Vulkan zu leuchten beginnt. Danach ein sizilianisches Frühstück von uns, mit dem Meer am Horizont.",
    },
    price: 219,
    img: FOTO + "cratere-coppia.jpg",
    focus: "50% 30%",
    level: EASY_MED,
    sun: "sunrise",
    includes: { it: "Colazione siciliana", en: "Sicilian breakfast", de: "Sizilianisches Frühstück" },
  },
  {
    id: "tramonto-etna",
    slug: { it: "tramonto-etna", en: "sunset-etna", de: "sonnenuntergang-aetna" },
    steps: [
      { title: { it: "Ci troviamo", en: "We meet", de: "Wir treffen uns" }, text: { it: "Il punto d'incontro ve lo mandiamo su WhatsApp quando confermiamo il tour.", en: "We send you the meeting point on WhatsApp when we confirm the tour.", de: "Den Treffpunkt schicken wir euch per WhatsApp, sobald die Tour bestätigt ist." } },
      { title: { it: "Tra i crateri spenti", en: "Among the dormant craters", de: "Zwischen erloschenen Kratern" }, text: { it: "Camminiamo con calma e vi raccontiamo come è nato il paesaggio che avete intorno.", en: "We walk at an easy pace and tell you how the landscape around you was formed.", de: "Wir wandern gemütlich und erzählen euch, wie die Landschaft um euch entstanden ist." } },
      { title: { it: "Il punto panoramico", en: "The viewpoint", de: "Der Aussichtspunkt" }, text: { it: "Un posto tutto per voi, dove aspettare che il sole scenda.", en: "A place all of your own to wait for the sun to go down.", de: "Ein Platz ganz für euch, um auf den Sonnenuntergang zu warten." } },
      { title: { it: "Aperitivo al tramonto", en: "Sunset aperitivo", de: "Aperitivo bei Sonnenuntergang" }, text: { it: "Apriamo i prodotti locali che abbiamo preparato e brindiamo con voi.", en: "We open the local produce we've prepared and raise a glass with you.", de: "Wir packen die vorbereiteten lokalen Produkte aus und stoßen mit euch an." } },
    ],
    bring: [
      { it: "Scarpe da trekking o da ginnastica con una buona suola", en: "Hiking shoes or trainers with a good sole", de: "Wanderschuhe oder Turnschuhe mit guter Sohle" },
      { it: "Vestiti a strati e una giacca: in quota fa più freddo che sulla costa", en: "Layers and a jacket: it's colder up there than on the coast", de: "Kleidung in Schichten und eine Jacke: Oben ist es kälter als an der Küste" },
      { it: "Una torcia frontale, se l'avete", en: "A head torch, if you have one", de: "Eine Stirnlampe, falls vorhanden" },
      { it: "Acqua, almeno un litro a testa", en: "Water, at least a litre each", de: "Wasser, mindestens einen Liter pro Person" },
    ],
    name: { it: "Tramonto sull'Etna", en: "Sunset on Etna", de: "Sonnenuntergang am Ätna" },
    text: {
      it: "Una camminata tra i crateri spenti fino a un punto panoramico tutto per voi. Quando il sole scende, apriamo l'aperitivo con prodotti locali che abbiamo preparato.",
      en: "A walk among dormant craters to a viewpoint all of your own. As the sun goes down, we open an aperitivo of local produce we've prepared.",
      de: "Eine Wanderung zwischen erloschenen Kratern zu einem Aussichtspunkt ganz für euch. Wenn die Sonne sinkt, gibt es einen Aperitivo mit lokalen Produkten, den wir vorbereitet haben.",
    },
    price: 219,
    img: FOTO + "tramonto.jpg",
    focus: "58% 80%",
    level: EASY_MED,
    sun: "sunset",
    includes: { it: "Aperitivo al tramonto", en: "Sunset aperitivo", de: "Aperitivo bei Sonnenuntergang" },
  },
  {
    id: "picnic-boschi",
    slug: { it: "picnic-boschi-etna", en: "picnic-in-the-woods-sicily", de: "picknick-im-wald-sizilien" },
    steps: [
      { title: { it: "Ci troviamo", en: "We meet", de: "Wir treffen uns" }, text: { it: "Il punto d'incontro ve lo mandiamo su WhatsApp quando confermiamo il tour.", en: "We send you the meeting point on WhatsApp when we confirm the tour.", de: "Den Treffpunkt schicken wir euch per WhatsApp, sobald die Tour bestätigt ist." } },
      { title: { it: "Dentro il bosco", en: "Into the woods", de: "In den Wald" }, text: { it: "Lungo il sentiero Anna vi racconta piante e fiori: quelli che si vedono e quelli che sfuggono.", en: "Along the trail Anna tells you about the plants and flowers: the ones you notice and the ones you'd miss.", de: "Unterwegs erzählt euch Anna von Pflanzen und Blumen: von denen, die man sieht, und denen, die man übersieht." } },
      { title: { it: "Si accende il fornellino", en: "We light the stove", de: "Der Kocher geht an" }, text: { it: "A metà strada ci fermiamo e cuciniamo il pranzo davanti a voi.", en: "Halfway along we stop and cook lunch in front of you.", de: "Auf halber Strecke halten wir an und kochen vor euren Augen das Mittagessen." } },
      { title: { it: "Pranzo nel verde", en: "Lunch among the trees", de: "Mittagessen im Grünen" }, text: { it: "Si mangia insieme alla natura, poi si rientra con calma.", en: "You eat surrounded by nature, then we stroll back.", de: "Ihr esst mitten in der Natur, danach geht es gemütlich zurück." } },
    ],
    bring: [
      { it: "Scarpe da trekking o da ginnastica con una buona suola", en: "Hiking shoes or trainers with a good sole", de: "Wanderschuhe oder Turnschuhe mit guter Sohle" },
      { it: "Una felpa o una giacca leggera", en: "A sweatshirt or light jacket", de: "Ein Pullover oder eine leichte Jacke" },
      { it: "Acqua, almeno un litro a testa", en: "Water, at least a litre each", de: "Wasser, mindestens einen Liter pro Person" },
    ],
    name: { it: "Picnic tra i boschi", en: "Picnic in the woods", de: "Picknick im Wald" },
    text: {
      it: "Un sentiero nel bosco, con Anna che vi racconta piante e fiori. A metà strada accendiamo il fornellino e cuciniamo il pranzo per voi.",
      en: "A woodland trail, with Anna telling you about the plants and flowers. Halfway we light the stove and cook lunch for you.",
      de: "Ein Waldweg, Anna erzählt euch von Pflanzen und Blumen. Auf halber Strecke zünden wir den Kocher an und kochen für euch.",
    },
    price: 219,
    img: FOTO + "picnic.jpg",
    focus: "45% 60%",
    level: EASY,
    includes: { it: "Pranzo cucinato al momento", en: "Freshly cooked lunch", de: "Frisch gekochtes Mittagessen" },
  },
  {
    id: "avventura-acqua",
    slug: { it: "avventura-in-acqua-sicilia", en: "water-adventure-sicily", de: "wasserabenteuer-sizilien" },
    steps: [
      { title: { it: "Ci troviamo", en: "We meet", de: "Wir treffen uns" }, text: { it: "Il punto d'incontro ve lo mandiamo su WhatsApp quando confermiamo il tour.", en: "We send you the meeting point on WhatsApp when we confirm the tour.", de: "Den Treffpunkt schicken wir euch per WhatsApp, sobald die Tour bestätigt ist." } },
      { title: { it: "Vi diamo l'attrezzatura", en: "We give you the gear", de: "Ihr bekommt die Ausrüstung" }, text: { it: "È inclusa. Prima di entrare in acqua vi spieghiamo come usarla.", en: "It's included. Before we get in the water we show you how to use it.", de: "Sie ist inklusive. Bevor es ins Wasser geht, zeigen wir euch, wie alles funktioniert." } },
      { title: { it: "In acqua", en: "In the water", de: "Im Wasser" }, text: { it: "Si pagaia davanti ai faraglioni, mentre vi raccontiamo come l'Etna è nato dal mare.", en: "You paddle by the sea stacks while we tell you how Etna rose from the sea.", de: "Ihr paddelt an den Faraglioni vorbei, während wir erzählen, wie der Ätna aus dem Meer entstand." } },
      { title: { it: "Merenda siciliana", en: "Sicilian snack", de: "Sizilianischer Snack" }, text: { it: "Ci si asciuga al sole e si mangia insieme.", en: "You dry off in the sun and we eat together.", de: "Ihr trocknet in der Sonne und wir essen zusammen." } },
    ],
    bring: [
      { it: "Costume e asciugamano", en: "Swimwear and a towel", de: "Badesachen und ein Handtuch" },
      { it: "Un cambio asciutto", en: "Dry clothes to change into", de: "Trockene Wechselkleidung" },
      { it: "Cappello e crema solare", en: "Hat and sunscreen", de: "Hut und Sonnencreme" },
      { it: "Acqua, almeno un litro a testa", en: "Water, at least a litre each", de: "Wasser, mindestens einen Liter pro Person" },
    ],
    name: { it: "SUP ad Aci Trezza", en: "SUP at Aci Trezza", de: "SUP in Aci Trezza" },
    text: {
      it: "In piedi sulla tavola davanti ai faraglioni di Aci Trezza, mentre vi raccontiamo come l'Etna è nato dal mare. Con merenda siciliana alla fine.",
      en: "Stand-up paddle by the sea stacks of Aci Trezza, while we tell you how Etna rose from the sea. With a Sicilian snack at the end.",
      de: "Stand-up-Paddling vor den Faraglioni von Aci Trezza, während wir euch erzählen, wie der Ätna aus dem Meer entstand. Mit sizilianischem Snack zum Schluss.",
    },
    price: 219,
    img: FOTO + "andre.jpg",
    focus: "50% 70%",
    level: EASY_MED,
    includes: { it: "Attrezzatura e merenda", en: "Gear and snack", de: "Ausrüstung und Snack" },
    badge: { it: "Da metà maggio", en: "From mid-May", de: "Ab Mitte Mai" },
    fromDay: "05-15",
  },
  {
    id: "tailor-made",
    slug: { it: "tour-su-misura-sicilia", en: "tailor-made-tour-sicily", de: "tour-nach-mass-sizilien" },
    steps: [
      { title: { it: "Ci raccontate l'idea", en: "You tell us your idea", de: "Ihr erzählt uns eure Idee" }, text: { it: "Un luogo, una sorpresa, un giorno speciale: bastano poche righe nel modulo o su WhatsApp.", en: "A place, a surprise, a special day: a few lines in the form or on WhatsApp are enough.", de: "Ein Ort, eine Überraschung, ein besonderer Tag: Ein paar Zeilen im Formular oder per WhatsApp genügen." } },
      { title: { it: "La costruiamo insieme", en: "We build it together", de: "Wir gestalten sie gemeinsam" }, text: { it: "Vi proponiamo percorso, tempi e cibo, e li sistemiamo finché vi convincono.", en: "We suggest route, timing and food, and adjust them until you're happy.", de: "Wir schlagen Strecke, Zeiten und Essen vor und passen alles an, bis es euch gefällt." } },
      { title: { it: "Vi mandiamo il preventivo", en: "We send you a quote", de: "Ihr bekommt ein Angebot" }, text: { it: "Il prezzo è chiaro prima di confermare.", en: "The price is clear before you confirm.", de: "Der Preis steht fest, bevor ihr zusagt." } },
    ],
    name: { it: "Su misura", en: "Tailor-made", de: "Nach Maß" },
    text: {
      it: "Avete un'idea vostra? Un luogo, una sorpresa, un giorno speciale: lo costruiamo insieme, su misura per voi.",
      en: "Have an idea of your own? A place, a surprise, a special day: we build it together, made to measure.",
      de: "Ihr habt eine eigene Idee? Ein Ort, eine Überraschung, ein besonderer Tag: Wir gestalten ihn gemeinsam, ganz nach Maß.",
    },
    price: null,
    img: FOTO + "vigna.jpg",
    level: { it: "Su misura", en: "Up to you", de: "Nach Wunsch" },
    includes: { it: "Quello che sognate", en: "Whatever you dream of", de: "Was ihr euch wünscht" },
    custom: true,
  },
]

/** Indirizzo della pagina di un tour. */
export const tourHref = (t: CoupleTour, l: Lang) =>
  import.meta.env.BASE_URL + (import.meta.env.DEV ? "tour.html?id=" + t.id + "&lang=" + l : t.slug[l] + ".html")

export type Extra = { id: string; name: T; text: T; price: number }

// TODO: prezzi di vini e kit proposta da confermare con Anna e Andre.
export const EXTRAS: Extra[] = [
  {
    id: "kodak",
    name: { it: "Foto ricordo istantanea", en: "Instant keepsake photos", de: "Sofortbild-Erinnerungsfotos" },
    text: { it: "Due o tre scatti con la nostra Kodak, da portare a casa.", en: "Two or three shots with our Kodak to take home.", de: "Zwei oder drei Bilder mit unserer Kodak zum Mitnehmen." },
    price: 15,
  },
  {
    id: "vini",
    name: { it: "Degustazione di vini dell'Etna", en: "Etna wine tasting", de: "Ätna-Weinverkostung" },
    text: { it: "Vini e prodotti di una cantina del territorio.", en: "Wines and produce from a local winery.", de: "Weine und Produkte eines lokalen Weinguts." },
    price: 30,
  },
  {
    id: "kit-proposta",
    name: { it: "Kit proposta o anniversario", en: "Proposal or anniversary kit", de: "Antrags- oder Jahrestags-Set" },
    text: { it: "Prosecco e dolci siciliani per il momento giusto.", en: "Prosecco and Sicilian sweets for the big moment.", de: "Prosecco und sizilianisches Gebäck für den großen Moment." },
    price: 35,
  },
  {
    id: "menu",
    name: { it: "Menù vegetariano, vegano o senza glutine", en: "Vegetarian, vegan or gluten-free menu", de: "Vegetarisches, veganes oder glutenfreies Menü" },
    text: { it: "Basta dircelo nel modulo.", en: "Just tell us in the form.", de: "Einfach im Formular angeben." },
    price: 0,
  },
]

/**
 * Recensioni da mostrare sul sito, copiate a mano dalla scheda Google (testo vero, non riscritto).
 * Lista vuota = la sezione non compare. Le recensioni restano nella lingua in cui sono state scritte.
 * Esempio: { name: "Giulia R.", stars: 5, text: "Esperienza bellissima...", when: "ottobre 2026" }
 */
type Review = { name: string; stars: number; text: string; when?: string }
export const REVIEWS: Review[] = []
```

**`src/dati/luoghi.ts`**

```ts
// I luoghi della Sicilia fuori dall'Etna, per coppie e per tour privati con una guida.
// Per aggiungerne uno basta una voce in LUOGHI: compare da solo sulla mappa e nel modulo.
// La figura della scheda è public/foto/<id>.jpg (foto di riferimento da Wikimedia Commons: quando ce n'è una
// nostra basta sostituire il file e togliere `foto`, cioè autore e licenza, che vanno mostrati finché la foto non è nostra).
// lon e lat indicano la zona, non il punto d'incontro (che non va mai scritto sul sito).
import { PREZZI_DECISI } from "./config"
import { COUPLE_TOURS, type CoupleTour } from "./tour"
import type { T } from "@/servizi/lingua"

const LICENZE = {
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
}

export type Luogo = {
  id: string
  name: T
  text: T
  /** Autore, licenza e pagina della foto su Wikimedia Commons, e parte da tenere in vista. */
  foto?: { autore: string; licenza: keyof typeof LICENZE; file: string; focus?: string }
  lon: number
  lat: number
  /** Il cartellino giallo sulla scheda, come quello di stagione del SUP. */
  badge?: T
  /** Prezzi in euro: a coppia con entrambe le guide, e a tour con una guida sola. null = su preventivo. */
  coppia: number | null
  privato: number | null
}

/** Finché i prezzi non sono decisi (src/dati/config.ts) conta solo che un prezzo ci sia: sul sito si legge il segnaposto. */
const DA_DECIDERE = 1
const luogo = (x: Omit<Luogo, "coppia" | "privato">, coppia: number | null, privato: number | null): Luogo => ({
  ...x,
  coppia: PREZZI_DECISI ? coppia : DA_DECIDERE,
  privato: PREZZI_DECISI ? privato : DA_DECIDERE,
})

export const LUOGHI: Luogo[] = [
  luogo({
    id: "pantalica", lon: 15.028, lat: 37.141,
    foto: { autore: "DQSMAMA", licenza: "CC BY-SA 4.0", file: "Necropoli_di_Pantalica_landscape.jpg" },
    name: { it: "Pantalica", en: "Pantalica", de: "Pantalica" },
    badge: { it: "La nostra riserva preferita!", en: "Our favourite reserve!", de: "Unser Lieblingsreservat!" },
    text: {
      it: "Una gola scavata da due fiumi e circa 5000 tombe antiche aperte nella roccia. Si cammina dentro tremila anni di storia.",
      en: "A gorge carved by two rivers, with some 5,000 ancient tombs cut into the rock. You walk through three thousand years of history.",
      de: "Eine Schlucht, von zwei Flüssen gegraben, und rund 5000 antike Felsgräber. Ihr wandert durch dreitausend Jahre Geschichte.",
    },
  }, null, null),
  luogo({
    id: "noto-antica", lon: 15.02, lat: 36.945,
    foto: { autore: "Mboesch", licenza: "CC BY-SA 3.0", file: "Noto-antica-stadttor.jpg" },
    name: { it: "Noto Antica", en: "Noto Antica", de: "Noto Antica" },
    text: {
      it: "La città lasciata alla natura dopo il terremoto del 1693: un castello in rovina, torri e silenzio.",
      en: "The town left to nature after the 1693 earthquake: a ruined castle, towers and silence.",
      de: "Die Stadt, die nach dem Erdbeben von 1693 der Natur überlassen wurde: eine Burgruine, Türme und Stille.",
    },
  }, null, null),
  luogo({
    id: "cavagrande", lon: 15.1, lat: 36.98,
    foto: { autore: "Davide Mauro", licenza: "CC BY-SA 4.0", file: "Panorama_di_Cavagrande.jpg", focus: "60% 50%" },
    name: { it: "Cavagrande", en: "Cavagrande", de: "Cavagrande" },
    text: {
      it: "Un canyon profondo fra pareti di roccia chiara. Il sentiero è ripido, e la vista ripaga ogni passo.",
      en: "A deep canyon between pale rock walls. The trail is steep, and the view repays every step.",
      de: "Ein tiefer Canyon zwischen hellen Felswänden. Der Weg ist steil, und die Aussicht lohnt jeden Schritt.",
    },
  }, null, null),
  luogo({
    id: "plemmirio", lon: 15.325, lat: 37.005,
    foto: { autore: "Antonio D'Emanuele", licenza: "CC BY-SA 3.0", file: "Paesaggio_scogliera_Plemmirio.jpg", focus: "22% 50%" },
    name: { it: "Plemmirio", en: "Plemmirio", de: "Plemmirio" },
    text: {
      it: "Il promontorio a sud di Ortigia, dentro un'area marina protetta: scogliera, vento e mare aperto.",
      en: "The headland south of Ortigia, in a marine protected area: cliffs, wind and open sea.",
      de: "Die Landzunge südlich von Ortigia, in einem Meeresschutzgebiet: Klippen, Wind und offenes Meer.",
    },
  }, null, null),
  luogo({
    id: "vendicari", lon: 15.095, lat: 36.8,
    foto: { autore: "Carmelovunque", licenza: "CC0", file: "Vendicari%2C_Torre_sveva.jpg", focus: "62% 50%" },
    name: { it: "Vendicari", en: "Vendicari", de: "Vendicari" },
    text: {
      it: "Stagni, antiche saline, una tonnara e una torre in riva al mare. Una riserva da attraversare piano.",
      en: "Ponds, old salt pans, an old tuna fishery and a tower by the sea. A reserve to cross slowly.",
      de: "Teiche, alte Salinen, eine alte Thunfischfabrik und ein Turm am Meer. Ein Naturreservat für langsame Schritte.",
    },
  }, null, null),
]

/** I posti dei tour di coppia che ci sono già: sulla mappa portano al tour. Aci Trezza non c'è: fa parte della giornata sull'Etna. */
export const GIA_SUL_SITO = [
  { id: "etna", lon: 14.995, lat: 37.751, name: { it: "Etna", en: "Etna", de: "Ätna" } },
] satisfies { id: string; lon: number; lat: number; name: T }[]

const comeScheda = (p: Luogo): CoupleTour => ({
  id: p.id, name: p.name, text: p.text, price: p.coppia, img: import.meta.env.BASE_URL + "foto/" + p.id + ".jpg",
  level: { it: "Provincia di Siracusa", en: "Syracuse area", de: "Provinz Syrakus" },
  includes: { it: "Cibo preparato da noi", en: "Food made by us", de: "Essen von uns" },
  slug: { it: "", en: "", de: "" }, steps: [], custom: true,
  focus: p.foto?.focus,
  badge: p.badge,
  credito: p.foto && { autore: p.foto.autore, licenza: p.foto.licenza, link: LICENZE[p.foto.licenza], fonte: "https://commons.wikimedia.org/wiki/File:" + p.foto.file },
})

const tour = (id: string) => COUPLE_TOURS.find((t) => t.id === id)!

/** Le schede dei tour privati che si aprono dalla mappa: l'Etna dall'alba al tramonto, il resto della Sicilia, il SUP ad Aci Trezza, su misura. Il picnic ha la sua sezione. */
export const SCHEDE: CoupleTour[] = [
  ...["alba-etna", "tramonto-etna"].map(tour),
  ...LUOGHI.map(comeScheda),
  ...["avventura-acqua", "tailor-made"].map(tour),
]
/** Il punto della mappa di una scheda. Il tour su misura non ne ha. */
export const puntoDi = (id: string) => (LUOGHI.some((p) => p.id === id) ? id : id === "tailor-made" ? null : "etna")
/** La prima scheda di un punto della mappa. */
export const schedaDi = (punto: string) => SCHEDE.find((t) => puntoDi(t.id) === punto)!.id
```

**`src/dati/testi.ts`**

```ts
// Testi del sito in italiano, inglese e tedesco.
// Ogni testo ha le tre lingue insieme, così una traduzione mancante si vede subito.

import type { Lang, T } from "@/servizi/lingua"

export const ui = {
  metaTitle: { it: "Anna e Andre · Guide naturalistiche in Sicilia", en: "Anna e Andre · Nature guides in Sicily", de: "Anna e Andre · Naturführer auf Sizilien" },
  metaDesc: {
    it: "Tour privati per coppie sull'Etna, nei boschi e in acqua, con due guide naturalistiche siciliane. Escursioni di gruppo ogni mese.",
    en: "Private tours for couples on Mount Etna, in the woods and on the water, with two Sicilian nature guides. Group hikes every month.",
    de: "Private Touren für Paare am Ätna, im Wald und am Wasser, mit zwei sizilianischen Naturführern. Jeden Monat Gruppenwanderungen.",
  },
  tagline: { it: "Guide naturalistiche in Sicilia", en: "Nature guides in Sicily", de: "Naturführer auf Sizilien" },
  navCouples: { it: "Tour di coppia", en: "Couple tours", de: "Touren für Paare" },
  navPrivate: { it: "Tour privati", en: "Private tours", de: "Private Touren" },
  navAbout: { it: "Chi siamo", en: "About us", de: "Über uns" },
  navGroups: { it: "Uscite di gruppo", en: "Group hikes", de: "Gruppenwanderungen" },
  navCouplesShort: { it: "Coppie", en: "Couples", de: "Paare" },
  navPrivateShort: { it: "Privati", en: "Private", de: "Privat" },
  navAboutShort: { it: "Chi siamo", en: "About", de: "Über uns" },
  navGroupsShort: { it: "Gruppi", en: "Groups", de: "Gruppen" },
  navBook: { it: "Prenota", en: "Book", de: "Buchen" },
  langLabel: { it: "Lingua", en: "Language", de: "Sprache" },

  heroTitle: { it: "La Sicilia con noi, solo per voi due", en: "Sicily with us, just for the two of you", de: "Sizilien mit uns, nur für euch zwei" },
  /** Continua con le frasi che cambiano (PHRASES). */
  heroLine1: { it: "La Sicilia con noi,", en: "Sicily with us,", de: "Sizilien mit uns," },
  heroText: {
    it: "Siamo Anna e Andre: guide professioniste, sempre col sorriso. Vi portiamo sull'Etna, nei boschi o in acqua, e il cibo lo prepariamo noi.",
    en: "We're Anna and Andre: professional guides who never stop smiling. We take you up Etna, into the woods or onto the water, and we cook for you.",
    de: "Wir sind Anna und Andre: professionelle Guides mit einem Lächeln. Wir bringen euch auf den Ätna, in den Wald oder aufs Wasser und kochen für euch.",
  },
  discover: { it: "Scopri", en: "Discover", de: "Entdecken" },
  prev: { it: "Tour precedente", en: "Previous tour", de: "Vorherige Tour" },
  next: { it: "Tour successivo", en: "Next tour", de: "Nächste Tour" },
  photo: { it: "Foto", en: "Photo", de: "Foto" },
  conta: { it: "Contiamo i clic in modo anonimo, senza cookie.", en: "We count clicks anonymously, without cookies.", de: "Wir zählen Klicks anonym und ohne Cookies." },
  close: { it: "Chiudi", en: "Close", de: "Schließen" },
  price: { it: "Prezzo", en: "Price", de: "Preis" },
  guides: { it: "Guide", en: "Guides", de: "Guides" },
  dietIncluded: { it: "Menù vegetariano, vegano o senza glutine inclusi", en: "Vegetarian, vegan or gluten-free menus included", de: "Vegetarische, vegane oder glutenfreie Menüs inklusive" },
  askQuestion: { it: "Fateci una domanda", en: "Ask us a question", de: "Stellt uns eine Frage" },
  photoGroup: { it: "Una delle nostre uscite di gruppo sull'Etna", en: "One of our group outings on Etna", de: "Eine unserer Gruppenwanderungen am Ätna" },
  menu: { it: "Menu", en: "Menu", de: "Menü" },
  heroCta: { it: "Scegliete il vostro tour", en: "Choose your tour", de: "Wählt eure Tour" },
  heroCta2: { it: "Scriveteci su WhatsApp", en: "Message us on WhatsApp", de: "Schreibt uns auf WhatsApp" },

  couplesTitle: { it: "Tour di coppia", en: "Tours for couples", de: "Touren für Paare" },
  from: { it: "da", en: "from", de: "ab" },
  perCouple: { it: "a coppia", en: "per couple", de: "pro Paar" },
  onRequest: { it: "su preventivo", en: "on request", de: "auf Anfrage" },
  customize: { it: "Personalizzatelo con noi", en: "Make it yours", de: "Gestaltet sie mit uns" },
  requestQuote: { it: "Raccontateci la vostra idea", en: "Tell us your idea", de: "Erzählt uns eure Idee" },
  duration: { it: "Durata", en: "Duration", de: "Dauer" },
  level: { it: "Fatica", en: "Effort", de: "Anstrengung" },

  privateTitle: { it: "Tour privato con una guida", en: "Private tour with one guide", de: "Private Tour mit einem Guide" },
  bookThis: { it: "Prenota", en: "Book", de: "Buchen" },

  extrasTitle: { it: "Da aggiungere al vostro tour", en: "Add to your tour", de: "Für eure Tour dazubuchen" },
  extrasText: {
    it: "Si scelgono nel modulo di prenotazione.",
    en: "Pick them in the booking form.",
    de: "Wählbar im Buchungsformular.",
  },
  included: { it: "incluso", en: "included", de: "inklusive" },


  trustFes: { it: "Guide naturalistiche di Federescursionismo Sicilia", en: "Nature guides with Federescursionismo Sicilia", de: "Naturführer bei Federescursionismo Sicilia" },
  trustWeather: { it: "Maltempo? Spostiamo o annulliamo senza costi", en: "Bad weather? We reschedule or cancel at no cost", de: "Schlechtes Wetter? Wir verschieben oder stornieren kostenlos" },
  trustLocal: { it: "Guide locali: la Sicilia è casa nostra", en: "Local guides: Sicily is our home", de: "Lokale Guides: Sizilien ist unser Zuhause" },

  groupsTitle: { it: "Prossime uscite di gruppo", en: "Upcoming group hikes", de: "Nächste Gruppenwanderungen" },
  groupsText: {
    it: "Ci piace condividere la natura e mostrare le sue bellezze a chi vive sul territorio e vuole passare una giornata in natura in compagnia. Per questo organizziamo le escursioni di gruppo.",
    en: "We love sharing nature and showing its beauty to people who live here and want to spend a day outdoors in good company. That's why we organise group hikes.",
    de: "Wir teilen die Natur gern und zeigen ihre Schönheiten denen, die hier leben und einen Tag in der Natur in guter Gesellschaft verbringen möchten. Deshalb organisieren wir Gruppenwanderungen.",
  },
  groupsItalian: { it: "", en: "Group hikes are guided in Italian.", de: "Gruppenwanderungen finden auf Italienisch statt." },
  groupsLoading: { it: "Carico il calendario…", en: "Loading the calendar…", de: "Kalender wird geladen…" },
  groupsEmpty: {
    it: "Il calendario del prossimo mese arriva a breve. Seguiteci su Instagram o entrate nel canale WhatsApp per non perdervelo.",
    en: "Next month's calendar is coming soon. Follow us on Instagram or join the WhatsApp channel so you don't miss it.",
    de: "Der Kalender für den nächsten Monat kommt bald. Folgt uns auf Instagram oder tretet dem WhatsApp-Kanal bei, um nichts zu verpassen.",
  },
  groupsError: {
    it: "Non riusciamo a caricare il calendario. Scriveteci su WhatsApp per le prossime date.",
    en: "We couldn't load the calendar. Message us on WhatsApp for the next dates.",
    de: "Der Kalender konnte nicht geladen werden. Schreibt uns auf WhatsApp für die nächsten Termine.",
  },
  groupsSample: { it: "Uscite di esempio: collegate il Google Sheet per vedere quelle vere.", en: "Sample hikes: connect the Google Sheet to show the real ones.", de: "Beispieltermine: Google Sheet verbinden, um die echten anzuzeigen." },
  specs: { it: "Specifiche del percorso", en: "Route details", de: "Details zur Strecke" },
  difficulty: { it: "Difficoltà", en: "Difficulty", de: "Schwierigkeit" },
  spotsLeft: { it: "posti rimasti", en: "spots left", de: "Plätze frei" },
  soldOut: { it: "Completo", en: "Full", de: "Ausgebucht" },
  perPerson: { it: "a persona", en: "per person", de: "pro Person" },
  joinChannel: { it: "Entra nel canale WhatsApp", en: "Join the WhatsApp channel", de: "Dem WhatsApp-Kanal beitreten" },
  fiveStarShare: { it: "delle recensioni Google sono a 5 stelle", en: "of our Google reviews are 5 stars", de: "unserer Google-Bewertungen haben 5 Sterne" },
  reviewsCount: { it: "recensioni", en: "reviews", de: "Bewertungen" },
  reviewsTitle: { it: "Dicono di noi", en: "What people say", de: "Was andere sagen" },
  reviewsAll: { it: "Tutte le recensioni su Google", en: "All reviews on Google", de: "Alle Bewertungen auf Google" },
  googleShort: { it: "Recensioni Google", en: "Google reviews", de: "Google-Bewertungen" },
  channelShort: { it: "Canale WhatsApp", en: "WhatsApp channel", de: "WhatsApp-Kanal" },
  followIg: { it: "Seguici su Instagram", en: "Follow us on Instagram", de: "Folgt uns auf Instagram" },

  howTitle: { it: "Come si prenota", en: "How booking works", de: "So bucht ihr" },
  how1: { it: "Scegliete il tour e compilate il modulo.", en: "Pick a tour and fill in the form.", de: "Tour wählen und Formular ausfüllen." },
  how2: { it: "Cliccate su WhatsApp: si aprirà con il messaggio già scritto.", en: "Tap WhatsApp: it opens with your message already written.", de: "Tippt auf WhatsApp: Es öffnet sich mit der fertigen Nachricht." },
  how3: {
    it: "Vi risponderemo entro 24 ore: chiariremo ogni dubbio e organizzeremo i dettagli mancanti.",
    en: "We'll reply within 24 hours, answer any questions and sort out the remaining details.",
    de: "Wir antworten innerhalb von 24 Stunden, klären alle Fragen und organisieren die restlichen Details.",
  },
  policyTitle: { it: "Cancellazioni", en: "Cancellations", de: "Stornierung" },
  policyWeather: {
    it: "Maltempo: spostiamo il tour o lo annulliamo, senza nessun costo per voi.",
    en: "Bad weather: we move or cancel the tour at no cost to you.",
    de: "Schlechtes Wetter: Wir verschieben oder stornieren die Tour, ohne Kosten für euch.",
  },
  policy72: {
    it: "Fino a 72 ore prima: disdetta gratuita.",
    en: "Up to 72 hours before: free cancellation.",
    de: "Bis 72 Stunden vorher: kostenlose Stornierung.",
  },
  policyLate: {
    it: "Meno di 72 ore prima: tratteniamo il 50% del prezzo (per le uscite di gruppo, l'acconto).",
    en: "Less than 72 hours before: we keep 50% of the price (for group hikes, the deposit).",
    de: "Weniger als 72 Stunden vorher: Wir behalten 50 % des Preises ein (bei Gruppenwanderungen die Anzahlung).",
  },

  contactTitle: { it: "Scriveteci", en: "Get in touch", de: "Schreibt uns" },
  contactText: {
    it: "Avete un'idea, una data o una domanda? Rispondiamo di persona, in italiano, inglese o tedesco.",
    en: "Got an idea, a date or a question? We answer personally, in Italian, English or German.",
    de: "Ihr habt eine Idee, ein Datum oder eine Frage? Wir antworten persönlich, auf Italienisch, Englisch oder Deutsch.",
  },
  /** Lo chiede la licenza dei dati con cui è fatto il rilievo dell'Etna (EU-DEM): non va tolto finché c'è la scena. */
  rilievo: {
    it: "Rilievo dell'Etna: dati Copernicus EU-DEM, finanziati dall'Unione europea.",
    en: "Etna relief: Copernicus EU-DEM data, funded by the European Union.",
    de: "Ätna-Relief: Copernicus-Daten EU-DEM, finanziert von der Europäischen Union.",
  },
  vat: { it: "P. IVA", en: "VAT no.", de: "USt-IdNr." },
  waHello: { it: "Ciao Anna e Andre! Vorrei qualche informazione sui vostri tour.", en: "Hi Anna and Andre! I'd like some information about your tours.", de: "Hallo Anna und Andre! Ich hätte gern Infos zu euren Touren." },
} satisfies Record<string, T>

/** Frasi che si alternano nel titolo dell'apertura, corte perché stiano su una riga anche sul telefono. */
export const PHRASES: Record<Lang, string[]> = {
  it: ["per voi due.", "sull'Etna.", "nei boschi.", "in acqua."],
  en: ["for you two.", "on Etna.", "in the woods.", "on the water."],
  de: ["für euch zwei.", "am Ätna.", "im Wald.", "am Wasser."],
}

/** Chi siamo (src/sezioni/chi-siamo): i testi delle vignette stanno accanto ai disegni, in scene/. */
export const cs = {
  prima: { it: "Torna indietro", en: "Go back", de: "Zurück" },
  dopo: { it: "Avanti", en: "Next", de: "Weiter" },
  daCapo: { it: "Da capo", en: "Start again", de: "Von vorn" },
  di: { it: "di", en: "of", de: "von" },
  anna: {
    ruolo: { it: "Guida naturalistica e agronomo", en: "Nature guide and agronomist", de: "Naturführerin und Agronomin" },
    testo: { it: "Fiori, animali e sole: sono le tre cose che mi fanno uscire di casa.", en: "Flowers, animals and sun: the three things that get me out of the house.", de: "Blumen, Tiere und Sonne: Diese drei Dinge locken mich aus dem Haus." },
  },
  andre: {
    ruolo: { it: "Guida naturalistica e programmatore", en: "Nature guide and programmer", de: "Naturführer und Programmierer" },
    testo: { it: "Vivo la natura in movimento: a piedi, in acqua o sulla neve.", en: "I live nature on the move: on foot, on the water or on snow.", de: "Ich erlebe die Natur in Bewegung: zu Fuß, auf dem Wasser oder im Schnee." },
  },
}

/** Avviso al posto delle pagine non ancora pronte (InSviluppo.tsx). */
export const wip = {
  title: { it: "Funzione in via di sviluppo", en: "This feature is in development", de: "Diese Funktion ist in Entwicklung" },
  text: { it: "Ci stiamo ancora lavorando. Intanto, se vi incuriosisce, scriveteci: vi raccontiamo tutto noi.", en: "We're still working on it. If you're curious, write to us and we'll tell you all about it.", de: "Wir arbeiten noch daran. Seid ihr neugierig? Schreibt uns, wir erzählen euch alles." },
  ok: { it: "Ho capito", en: "Got it", de: "Verstanden" },
}

/** La tovaglia (src/sezioni/coppie/tovaglia). names = nomi corti sotto gli oggetti. */
export const tv = {
  open: { it: "Aprite il cestino", en: "Open the basket", de: "Öffnet den Korb" },
  close: { it: "Chiudete il cestino", en: "Close the basket", de: "Den Korb schließen" },
  included: { it: "Già inclusi", en: "Already included", de: "Schon dabei" },
  rest: { it: "telo da picnic, cestino, piattini, posate e bicchieri", en: "picnic blanket, basket, plates, cutlery and glasses", de: "Picknickdecke, Korb, Teller, Besteck und Gläser" },
  shut: { it: "Chiudete", en: "Close", de: "Schließen" },
  empty: { it: "Toccate o trascinate", en: "Tap or drag", de: "Antippen oder ziehen" },
  how: { it: "Come si svolge", en: "How it goes", de: "So läuft es ab" },
  menu: { it: "Menù, se volete", en: "Menu, if you like", de: "Menü, wenn ihr mögt" },
  vegano: { it: "Vegano", en: "Vegan", de: "Vegan" },
  vegetariano: { it: "Vegetariano", en: "Vegetarian", de: "Vegetarisch" },
  glutine: { it: "Senza glutine", en: "Gluten-free", de: "Glutenfrei" },
  // A capo dove il nome va su due righe
  names: {
    "kit-proposta": { it: "Brindisi", en: "A toast", de: "Anstoßen" },
    vini: { it: "Vino", en: "Wine", de: "Wein" },
    calici: { it: "Degustazione\ndi vini", en: "Wine\ntasting", de: "Wein-\nverkostung" },
    antipasti: { it: "Degustazione di\nantipasti siciliani", en: "Sicilian\nstarter tasting", de: "Sizilianische\nVorspeisen" },
    kodak: { it: "Foto", en: "Photos", de: "Fotos" },
  } satisfies Record<string, T>,
}

/** La giornata sull'Etna (src/sezioni/privati/giorno). */
/** I nomi corti delle tappe sul sentiero. */
export const TAPPE_CORTE = {
  "alba-etna": { it: "Alba", en: "Sunrise", de: "Morgen" },
  "tramonto-etna": { it: "Tramonto", en: "Sunset", de: "Abend" },
  "tailor-made": { it: "Su misura", en: "Tailor-made", de: "Nach Maß" },
} satisfies Record<string, T>

export const gi = {
  title: { it: "Tour privati", en: "Private tours", de: "Private Touren" },
  text: {
    it: "Organizziamo tour privati di mezza giornata o di una giornata intera: trekking naturalistici nei maggiori siti d'interesse e, su richiesta, anche in luoghi meno battuti.",
    en: "We run private half-day and full-day tours: nature hikes in the best-known sites and, on request, in quieter places too.",
    de: "Wir organisieren private Halbtages- und Tagestouren: Naturwanderungen zu den bekanntesten Orten und auf Wunsch auch zu weniger besuchten.",
  },
  pick: { it: "Scegliete una tappa", en: "Pick a stop", de: "Wählt eine Station" },
  idea: { it: "Scriveteci", en: "Write to us", de: "Schreibt uns" },
  day: { it: "Un giorno sul vulcano", en: "A day on the volcano", de: "Ein Tag am Vulkan" },
  stop: { it: "Fermate il giorno", en: "Pause the day", de: "Den Tag anhalten" },
  play: { it: "Fate ripartire il giorno", en: "Resume the day", de: "Den Tag weiterlaufen lassen" },
  sun: { it: "Ora del giorno", en: "Time of day", de: "Tageszeit" },
  again: { it: "Rivedete il giorno", en: "Replay the day", de: "Den Tag noch einmal ansehen" },
  night: { it: "Tour su misura", en: "Tailor-made tour", de: "Tour nach Maß" },
} satisfies Record<string, T>

/** Il resto della Sicilia (src/sezioni/privati). I luoghi stanno in src/dati/luoghi.ts. */
export const si = {
  map: { it: "Mappa della Sicilia", en: "Map of Sicily", de: "Karte von Sizilien" },
  where: { it: "Dove", en: "Where", de: "Wo" },
  /** L'invito sull'Etna, quando Anna la indica: deve capirsi che toccando parte un'animazione. */
  enter: { it: "Un giorno sull'Etna", en: "A day on Etna", de: "Ein Tag am Ätna" },
  play: { it: "Fate partire l'animazione", en: "Play the animation", de: "Animation starten" },
  whole: { it: "Tutta la Sicilia", en: "All of Sicily", de: "Ganz Sizilien" },
  private: { it: "Con una guida", en: "With one guide", de: "Mit einem Guide" },
  privateSub: { it: "Solo la camminata", en: "Just the hike", de: "Nur die Wanderung" },
  groupCouple: { it: "Resto della Sicilia, in coppia", en: "Rest of Sicily, for couples", de: "Übriges Sizilien, für Paare" },
  groupPrivate: { it: "Resto della Sicilia, con una guida", en: "Rest of Sicily, with one guide", de: "Übriges Sizilien, mit einem Guide" },
} satisfies Record<string, T>

/** Testi della pagina "Proposta sull'Etna" (src/Proposta.tsx). Qui si parla a una persona sola: "tu". */
export const pp = {
  metaTitle: { it: "Proposta di matrimonio sull'Etna · Anna e Andre", en: "Marriage proposal on Mount Etna · Anna e Andre", de: "Heiratsantrag am Ätna · Anna e Andre" },
  metaDesc: {
    it: "Una proposta di matrimonio sull'Etna o nei boschi, organizzata in segreto con due guide naturalistiche siciliane.",
    en: "A marriage proposal on Mount Etna or in the woods, planned in secret with two Sicilian nature guides.",
    de: "Ein Heiratsantrag am Ätna oder im Wald, heimlich geplant mit zwei sizilianischen Naturführern.",
  },
  linkTitle: { it: "Una proposta di matrimonio sull'Etna?", en: "A marriage proposal on Etna?", de: "Ein Heiratsantrag am Ätna?" },
  linkText: { it: "La organizziamo insieme, in segreto.", en: "We'll plan it together, in secret.", de: "Wir planen ihn gemeinsam, ganz geheim." },
  title1: { it: "La tua proposta,", en: "Your proposal,", de: "Dein Antrag" },
  title2: { it: "sull'Etna.", en: "on Etna.", de: "am Ätna." },
  lead: {
    it: "Per chi verrà con te sarà un'escursione al tramonto. Solo noi tre sapremo cosa sta per succedere.",
    en: "Your partner will think it's a sunset hike. Only the three of us will know what's about to happen.",
    de: "Für deinen Lieblingsmenschen ist es eine Wanderung zum Sonnenuntergang. Nur wir drei wissen, was gleich passiert.",
  },
  cta: { it: "Organizziamola in segreto", en: "Plan it in secret", de: "Heimlich planen" },
  ctaWa: { it: "Scrivici su WhatsApp", en: "Message us on WhatsApp", de: "Schreib uns auf WhatsApp" },
  photo: { it: "Tramonto dai sentieri dell'Etna", en: "Sunset from Etna's trails", de: "Sonnenuntergang auf den Wegen des Ätna" },
  howTitle: { it: "Come resta un segreto", en: "How it stays a secret", de: "So bleibt es geheim" },
  how1: { it: "Ci scrivi tu, dal tuo telefono, e ci dici quando possiamo risponderti.", en: "You message us from your phone and tell us when we can reply.", de: "Du schreibst uns von deinem Handy und sagst uns, wann wir antworten können." },
  how2: { it: "Scegliamo insieme il luogo, il momento e un segnale fra noi.", en: "Together we choose the place, the moment and a signal between us.", de: "Gemeinsam wählen wir den Ort, den Moment und ein Zeichen zwischen uns." },
  how3: { it: "Quel giorno siamo le vostre guide. Al segnale, il momento è tutto vostro.", en: "On the day we're simply your guides. At the signal, the moment is all yours.", de: "An dem Tag sind wir einfach eure Guides. Beim Zeichen gehört der Moment ganz euch." },
  kitTitle: { it: "Per quando dirà di sì", en: "For after the yes", de: "Für nach dem Ja" },
  whereTitle: { it: "Dove glielo chiedi?", en: "Where will you ask?", de: "Wo fragst du?" },
  whereText: {
    it: "Sono i nostri tour di coppia: 3-4 ore solo per voi due, con Anna e Andre e il cibo preparato da noi.",
    en: "These are our couple tours: 3-4 hours just for the two of you, with Anna and Andre and food made by us.",
    de: "Das sind unsere Touren für Paare: 3-4 Stunden nur für euch zwei, mit Anna und Andre und Essen von uns.",
  },
  custom: { it: "Hai in mente un altro posto? Raccontacelo.", en: "Got another place in mind? Tell us.", de: "Du denkst an einen anderen Ort? Erzähl uns davon." },
  choose: { it: "Scegli questo", en: "Choose this", de: "Auswählen" },
  endTitle: { it: "Hai già l'anello?", en: "Got the ring yet?", de: "Hast du den Ring schon?" },
  endText: {
    it: "Anche se non sai ancora il giorno, scrivici: ti rispondiamo di persona e solo a te.",
    en: "Even if you don't know the day yet, message us: we reply personally, and only to you.",
    de: "Auch wenn der Tag noch nicht feststeht, schreib uns: Wir antworten persönlich und nur dir.",
  },
  back: { it: "Tutti i nostri tour", en: "All our tours", de: "Alle unsere Touren" },
  waHello: {
    it: "Ciao Anna e Andre! Sto pensando a una proposta di matrimonio in Sicilia. È una sorpresa: per favore scrivete solo a me.",
    en: "Hi Anna and Andre! I'm thinking of a marriage proposal in Sicily. It's a surprise: please message only me.",
    de: "Hallo Anna und Andre! Ich denke an einen Heiratsantrag auf Sizilien. Es ist eine Überraschung: Bitte schreibt nur mir.",
  },
} satisfies Record<string, T>

/** Testi delle pagine dei singoli tour (src/Tour.tsx). */
export const tp = {
  metaFor: { it: "Tour privato per coppie in Sicilia", en: "Private tour for couples in Sicily", de: "Private Tour für Paare auf Sizilien" },
  book: { it: "Prenotate questo tour", en: "Book this tour", de: "Diese Tour buchen" },
  steps: { it: "Come si svolge", en: "How it goes", de: "So läuft es ab" },
  stepsCustom: { it: "Come nasce il vostro tour", en: "How your tour takes shape", de: "So entsteht eure Tour" },
  bring: { it: "Cosa portare", en: "What to bring", de: "Was ihr mitbringt" },
  late: { it: "Meno di 72 ore prima: tratteniamo il 50% del prezzo.", en: "Less than 72 hours before: we keep 50% of the price.", de: "Weniger als 72 Stunden vorher: Wir behalten 50 % des Preises ein." },
  others: { it: "Gli altri tour di coppia", en: "Our other tours for couples", de: "Unsere anderen Touren für Paare" },
  gift: { it: "Regalatelo a qualcuno", en: "Give it as a gift", de: "Als Geschenk" },
  home: { it: "Torna al sito", en: "Back to the site", de: "Zurück zur Website" },
  full: { it: "Il tour passo per passo", en: "The tour step by step", de: "Die Tour Schritt für Schritt" },
} satisfies Record<string, T>

/** Testi della pagina "Buono regalo" (src/Regalo.tsx). Qui si parla a una persona sola: "tu". */
export const gf = {
  metaTitle: { it: "Buono regalo · Anna e Andre", en: "Gift voucher · Anna e Andre", de: "Gutschein · Anna e Andre" },
  metaDesc: { it: "Regala un tour di coppia in Sicilia con Anna e Andre: Etna, boschi o mare, con il cibo preparato da loro.", en: "Give a tour for two in Sicily with Anna and Andre: Etna, woods or sea, with food they make themselves.", de: "Verschenke eine Tour für zwei auf Sizilien mit Anna und Andre: Ätna, Wald oder Meer, mit selbst zubereitetem Essen." },
  linkTitle: { it: "Un regalo per voi due?", en: "A gift for the two of you?", de: "Ein Geschenk für euch zwei?" },
  linkText: { it: "Un'escursione di coppia, solo per voi, con Anna e Andre.", en: "A hike for two, just for you, with Anna and Andre.", de: "Eine Wanderung zu zweit, nur für euch, mit Anna und Andre." },
  title1: { it: "Regala un'avventura", en: "Give an adventure", de: "Verschenke ein Abenteuer" },
  title2: { it: "da ricordare.", en: "to remember.", de: "zum Erinnern." },
  lead: { it: "Scegli il tour e scrivi la dedica: il buono prende forma mentre scrivi. La data la decidono loro, insieme a noi.", en: "Pick the tour and write your message: the voucher takes shape as you type. They choose the date later, with us.", de: "Wähle die Tour und schreib deine Widmung: Der Gutschein entsteht beim Tippen. Den Termin suchen die beiden später mit uns aus." },
  kind: { it: "Buono regalo", en: "Gift voucher", de: "Gutschein" },
  valid: { it: "Valido 1 anno", en: "Valid for 1 year", de: "1 Jahr gültig" },
  forTwo: { it: "Tour privato per due con Anna e Andre", en: "Private tour for two with Anna and Andre", de: "Private Tour für zwei mit Anna und Andre" },
  to: { it: "Per", en: "To", de: "Für" },
  toPh: { it: "Es. Giulia e Marco", en: "E.g. Julia and Mark", de: "Z. B. Julia und Markus" },
  from: { it: "Da", en: "From", de: "Von" },
  note: { it: "Dedica", en: "Message", de: "Widmung" },
  notePh: { it: "Es. Buon anniversario! Godetevi il tramonto.", en: "E.g. Happy anniversary! Enjoy the sunset.", de: "Z. B. Alles Gute zum Jahrestag! Genießt den Sonnenuntergang." },
  err: { it: "Scrivi per chi è il buono e da parte di chi.", en: "Tell us who the voucher is for and who it's from.", de: "Schreib, für wen der Gutschein ist und von wem." },
  preview: { it: "Anteprima del buono", en: "Voucher preview", de: "Vorschau des Gutscheins" },
  send: { it: "Richiedi il buono su WhatsApp", en: "Request the voucher on WhatsApp", de: "Gutschein per WhatsApp anfragen" },
  after: { it: "Nessun pagamento ora. Ti rispondiamo noi con pagamento e consegna del buono.", en: "No payment now. We'll reply with payment details and how you'll get the voucher.", de: "Jetzt keine Zahlung. Wir melden uns mit Zahlung und Zustellung des Gutscheins." },
  home: { it: "Torna al sito", en: "Back to the site", de: "Zurück zur Website" },
  msg: { it: "Ciao Anna e Andre! Vorrei un buono regalo per un vostro tour.", en: "Hi Anna and Andre! I'd like a gift voucher for one of your tours.", de: "Hallo Anna und Andre! Ich hätte gern einen Gutschein für eine eurer Touren." },
} satisfies Record<string, T>

/** Testi del modulo di prenotazione. */
export const bk = {
  priceLater: { it: "da confermare", en: "to be confirmed", de: "wird noch bestätigt" },
  title: { it: "Richiesta di prenotazione", en: "Booking request", de: "Buchungsanfrage" },
  close: { it: "Chiudi", en: "Close", de: "Schließen" },
  sub: { it: "Nessun pagamento ora: vi confermiamo noi su WhatsApp.", en: "No payment now: we confirm on WhatsApp.", de: "Jetzt keine Zahlung: Wir bestätigen per WhatsApp." },
  tour: { it: "Tour", en: "Tour", de: "Tour" },
  variant: { it: "Quale attività?", en: "Which activity?", de: "Welche Aktivität?" },
  date: { it: "Data preferita", en: "Preferred date", de: "Wunschtermin" },
  date2: { it: "Data di riserva", en: "Backup date", de: "Ausweichtermin" },
  optional: { it: "facoltativa", en: "optional", de: "optional" },
  optionalM: { it: "facoltativo", en: "optional", de: "optional" },
  dateErr: { it: "Scegliete una data da domani in poi.", en: "Pick a date from tomorrow on.", de: "Wählt ein Datum ab morgen." },
  waterHint: { it: "Le attività in acqua si prenotano da metà maggio in poi.", en: "Water activities run from mid-May onwards.", de: "Aktivitäten im Wasser gibt es ab Mitte Mai." },
  sunset: { it: "Tramonto", en: "Sunset", de: "Sonnenuntergang" },
  sunrise: { it: "Alba", en: "Sunrise", de: "Sonnenaufgang" },
  start: { it: "Partenza consigliata", en: "Suggested start", de: "Empfohlener Start" },
  sunNote: {
    it: "Orari indicativi, ora italiana: quello di partenza ve lo confermiamo noi.",
    en: "Approximate, in Italian time: we'll confirm the start time with you.",
    de: "Ungefähre Zeiten, italienische Zeit: Die Startzeit bestätigen wir euch.",
  },
  secretTitle: { it: "La vostra proposta, in segreto", en: "Your proposal, in secret", de: "Euer Antrag, ganz geheim" },
  secretSub: { it: "Nessun pagamento ora: ne parliamo prima su WhatsApp.", en: "No payment now: we'll talk it through on WhatsApp first.", de: "Jetzt keine Zahlung: Wir besprechen alles zuerst per WhatsApp." },
  quiet: { it: "Quando possiamo scriverti", en: "When we can message you", de: "Wann wir dir schreiben können" },
  quietPh: { it: "Es. solo la mattina, mai dopo le 19", en: "E.g. mornings only, never after 7 pm", de: "Z. B. nur vormittags, nie nach 19 Uhr" },
  msgSecret: {
    it: "Ciao Anna e Andre! Vorrei organizzare una proposta di matrimonio. È una sorpresa: per favore scrivete solo a me.",
    en: "Hi Anna and Andre! I'd like to plan a marriage proposal. It's a surprise: please message only me.",
    de: "Hallo Anna und Andre! Ich möchte einen Heiratsantrag planen. Es ist eine Überraschung: Bitte schreibt nur mir.",
  },
  language: { it: "Lingua del tour", en: "Tour language", de: "Sprache der Tour" },
  fitness: { it: "Come siete messi a camminare?", en: "How fit are you for walking?", de: "Wie fit seid ihr beim Wandern?" },
  fit: [
    { it: "Camminiamo poco", en: "We rarely walk", de: "Wir laufen selten" },
    { it: "Camminiamo spesso", en: "We walk often", de: "Wir laufen oft" },
    { it: "Siamo allenati", en: "We're well trained", de: "Wir sind gut trainiert" },
  ],
  occasion: { it: "Occasione speciale", en: "Special occasion", de: "Besonderer Anlass" },
  occ: [
    { it: "Nessuna", en: "None", de: "Keiner" },
    { it: "Anniversario", en: "Anniversary", de: "Jahrestag" },
    { it: "Proposta di matrimonio", en: "Marriage proposal", de: "Heiratsantrag" },
    { it: "Luna di miele", en: "Honeymoon", de: "Flitterwochen" },
    { it: "Compleanno", en: "Birthday", de: "Geburtstag" },
  ],
  howMany: { it: "Quante persone siete?", en: "How many people?", de: "Wie viele Personen seid ihr?" },
  forTwo: { it: "Il prezzo indicato è per due. Per un altro numero di persone ve lo confermiamo noi.", en: "The price shown is for two. For any other number we'll confirm it with you.", de: "Der angezeigte Preis gilt für zwei. Für eine andere Personenzahl bestätigen wir ihn euch." },
  people: { it: "Persone", en: "People", de: "Personen" },
  extras: { it: "Extra", en: "Extras", de: "Extras" },
  diet: { it: "Allergie o menù speciale", en: "Allergies or special menu", de: "Allergien oder besonderes Menü" },
  dietPh: { it: "Es. vegetariano, senza glutine, allergia alla frutta secca", en: "E.g. vegetarian, gluten-free, nut allergy", de: "Z. B. vegetarisch, glutenfrei, Nussallergie" },
  name: { it: "Nome", en: "Name", de: "Name" },
  nameErr: { it: "Scrivete il vostro nome.", en: "Please write your name.", de: "Bitte gebt euren Namen an." },
  phone: { it: "Telefono", en: "Phone", de: "Telefon" },
  about: { it: "Raccontateci di voi", en: "Tell us about yourselves", de: "Erzählt uns von euch" },
  aboutPh: {
    it: "Cosa vi piace, dove alloggiate, cosa sognate di vedere…",
    en: "What you love, where you're staying, what you'd love to see…",
    de: "Was ihr mögt, wo ihr übernachtet, was ihr gern sehen würdet…",
  },
  idea: { it: "La vostra idea", en: "Your idea", de: "Eure Idee" },
  ideaPh: {
    it: "Luogo, durata, attività, cibo: tutto quello che avete in mente.",
    en: "Place, length, activities, food: whatever you have in mind.",
    de: "Ort, Dauer, Aktivitäten, Essen: alles, was ihr euch vorstellt.",
  },
  send: { it: "Invia su WhatsApp", en: "Send on WhatsApp", de: "Per WhatsApp senden" },
  sendMail: { it: "Preferisco inviarla per email", en: "I'd rather send it by email", de: "Lieber per E-Mail senden" },
  total: { it: "Totale indicativo", en: "Estimated total", de: "Richtpreis gesamt" },
  done: {
    it: "Abbiamo aperto l'app con il messaggio già scritto: premete invia lì per mandarcelo. Vi risponderemo entro 24 ore.",
    en: "We've opened the app with your message ready: press send there to reach us. We'll reply within 24 hours.",
    de: "Die App ist mit eurer fertigen Nachricht geöffnet: Drückt dort auf Senden. Wir antworten innerhalb von 24 Stunden.",
  },
  edit: { it: "Modifica", en: "Edit", de: "Bearbeiten" },
  ok: { it: "Fatto", en: "Done", de: "Fertig" },
  // Righe del messaggio WhatsApp, nella lingua di chi scrive.
  msgHello: { it: "Ciao Anna e Andre! Vorremmo prenotare un tour.", en: "Hi Anna and Andre! We'd like to book a tour.", de: "Hallo Anna und Andre! Wir möchten eine Tour buchen." },
  msgGroup: { it: "Ciao! Vorrei prenotare un'uscita di gruppo.", en: "Hi! I'd like to book a group hike.", de: "Hallo! Ich möchte eine Gruppenwanderung buchen." },
  msgSubject: { it: "Richiesta di prenotazione", en: "Booking request", de: "Buchungsanfrage" },
} satisfies Record<string, T | T[]>

/** Schede di proposta e regalo: testi di PROVA chiesti da andrea il 27/12, da sostituire con quelli veri prima di andare online. */
export const cp = {
  prova: { it: "Scheda di prova", en: "Sample page", de: "Beispielseite" },
  cesto: { it: "Aprite il cestino e scegliete cosa metterci", en: "Open the basket and choose what goes in", de: "Öffnet den Korb und wählt, was hineinkommt" },
  nelCesto: { it: "Nel cestino", en: "In the basket", de: "Im Korb" },
  menu: { it: "Menù", en: "Menu", de: "Menü" },
  proposta: {
    testo: { it: "Un punto panoramico sull'Etna, il sole che scende e il momento giusto per la domanda. Il resto lo prepariamo noi, senza farci scoprire.", en: "A viewpoint on Etna, the setting sun and the right moment for the question. We prepare the rest without giving it away.", de: "Ein Aussichtspunkt am Ätna, die sinkende Sonne und der richtige Moment für die Frage. Den Rest bereiten wir unbemerkt vor." },
    passi: [
      { it: "Ci scrivete e scegliamo insieme giorno e posto.", en: "Write to us and we pick day and place together.", de: "Schreibt uns, wir wählen gemeinsam Tag und Ort." },
      { it: "Camminiamo fino al punto panoramico.", en: "We walk to the viewpoint.", de: "Wir wandern zum Aussichtspunkt." },
      { it: "Al momento giusto, brindisi e picnic.", en: "At the right moment, a toast and a picnic.", de: "Im richtigen Moment Sekt und Picknick." },
    ],
  },
  regalo: {
    testo: { it: "Un'escursione solo per voi due: camminare insieme, con calma, e fermarsi nel posto giusto per un picnic. Al resto pensiamo noi.", en: "A hike just for the two of you: walk together at your own pace and stop at the right spot for a picnic. We take care of the rest.", de: "Eine Wanderung nur für euch zwei: in Ruhe gemeinsam gehen und am richtigen Ort zum Picknick rasten. Den Rest übernehmen wir." },
    passi: [
      { it: "Ci scrivete e scegliamo insieme giorno e percorso.", en: "Write to us and we pick day and route together.", de: "Schreibt uns, wir wählen gemeinsam Tag und Route." },
      { it: "Camminate con noi, tra natura e racconti.", en: "You walk with us, through nature and stories.", de: "Ihr wandert mit uns, durch Natur und Geschichten." },
      { it: "Vi godete il picnic con quello che avete scelto.", en: "You enjoy a picnic with what you chose.", de: "Ihr genießt das Picknick mit dem, was ihr gewählt habt." },
    ],
  },
}

/** Lo dicono Anna e Andre sotto proposta e regalo. */
export const PICNIC = {
  it: "Con un tour privato potete chiedere anche un picnic! Il cestino lo trovate nel regalo per voi due.",
  en: "You can add a picnic to any private tour! Find the basket in the gift for the two of you.",
  de: "Zur privaten Tour gibt es auch ein Picknick! Den Korb findet ihr beim Geschenk für euch zwei.",
}
```


## 10. Solo per l'anteprima chiusa

Non finisce nel sito pubblicato.


**`src/anteprima/segni.ts`**

```ts
// Solo nell'anteprima: un bottoncino che fa vedere i segni mentre nascono. Qui niente viene spedito.
import type { Segno } from "@/servizi/segna"

const TESTO = { visita: "visita", clic: "clic", vuoto: "tocco a vuoto", insiste: "insiste", trascina: "trascina", contatto: "contatto", modulo: "modulo", tempo: "tempo" }

export function mostraSegni() {
  const box = document.createElement("details")
  box.className = "segni"
  box.innerHTML = "<summary>Clic segnati: <b>0</b></summary><p>Solo in anteprima: ecco cosa verrebbe contato. Qui non si salva niente.</p><ol></ol>"
  const stile = document.createElement("style")
  stile.textContent = `.segni{position:fixed;right:10px;top:118px;z-index:45;max-width:min(320px,calc(100vw - 96px));background:rgba(42,21,32,.94);color:#fff;border-radius:16px;font-size:12px;line-height:1.4}
.segni summary{cursor:pointer;padding:9px 14px;list-style:none}.segni p{margin:0;padding:0 14px 8px;opacity:.75}
.segni ol{margin:0;padding:0 14px 12px;list-style:none;max-height:38vh;overflow:auto;display:grid;gap:5px}.segni em{font-style:normal;color:#ffb48f}
/* sul telefono coprirebbe la pagina */
@media (max-width:899px){.segni{display:none}}`
  document.head.append(stile)
  document.body.append(box)
  // I tocchi sul bottoncino non vanno contati.
  box.addEventListener("click", (e) => e.stopPropagation())
  const lista = box.querySelector("ol")!
  let n = 0
  window.addEventListener("segno", (e) => {
    const s = (e as CustomEvent<Segno>).detail
    box.querySelector("b")!.textContent = String(++n)
    const li = document.createElement("li")
    const tipo = document.createElement("em")
    tipo.textContent = TESTO[s.tipo]
    li.append(tipo, " " + s.nome + (s.valore ? " (" + s.valore + " s)" : ""))
    lista.prepend(li)
    if (lista.children.length > 60) lista.lastChild!.remove()
  })
}
```

**`src/anteprima/uscite.ts`**

```ts
// Copia delle uscite del calendario (22/12/2026), usata solo da VITE_ANTEPRIMA=1: dove si guarda l'anteprima
// le richieste al calendario sono bloccate. Il sito pubblicato legge sempre il calendario vero.
import type { SiteEvent } from "@/sezioni/gruppi/uscite"
import vischio from "./uscita-vischio.webp"

export const USCITE: SiteEvent[] = [
  {
    day: "2026-12-29",
    name: "Alla ricerca del vischio!",
    description: "Andremo alla ricerca del vischio sul suggestivo versante ovest dell'Etna! Raggiungeremo il rifugio Galvarina dove ci gusteremo la cioccolata calda!! Se siamo fortunati troveremo pure un po' di neve.",
    start_time: "09:00", duration: "6 ore", level: "Impegnativa", price: 25, spots: 5, photo: vischio,
  },
]
```

**`src/anteprima/palette.ts`**

```ts
// Solo nell'anteprima e nelle versioni di prova: un tasto per confrontare le palette sullo stesso punto della pagina.
// Per aggiungerne una basta una voce in PALETTE: compare da sola nell'elenco.
import "./palette.css"

type Palette = {
  id: string
  nome: string
  /** Variabili di comuni/base.css da cambiare (senza i due trattini). Vuoto = quelle del sito. */
  tinte: Record<string, string>
}

/** Dai colori principali alle variabili del sito: chi manca si ricava dal ruolo più vicino. */
function tinte(c: {
  vino: string; vino2: string; lava: string; oro: string; rosa: string; viola: string; azzurro: string; mare: string
  panna?: string; panna2?: string; ulivo?: [string, string, string]; ink: string; mute: string; ombra: string
  accento: string; accento2: string; tovaglia?: string; tappaMare: string; tappaTramonto: string
}): Record<string, string> {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(" ")
  const ulivo = c.ulivo ?? [c.azzurro, c.mare, c.vino]
  const tovaglia = c.tovaglia ?? c.rosa
  return {
    vino: c.vino, "vino-2": c.vino2, lava: c.lava, oro: c.oro, rosa: c.rosa, viola: c.viola, azzurro: c.azzurro, mare: c.mare,
    panna: c.panna ?? "#fffaf2", "panna-2": c.panna2 ?? "#f1ece4", ulivo: ulivo[0], "ulivo-2": ulivo[1], "ulivo-3": ulivo[2], ink: c.ink, mute: c.mute,
    "vino-rgb": rgb(c.vino), "ombra-rgb": rgb(c.ombra), "mare-rgb": rgb(c.mare), accento: c.accento, "accento-2": c.accento2,
    tovaglia, "tovaglia-rgb": rgb(tovaglia), "tappa-mare": c.tappaMare, "tappa-tramonto": c.tappaTramonto,
  }
}

const PALETTE: Palette[] = [
  { id: "fiesta", nome: "Fiesta (attuale)", tinte: {} },
  { id: "tramonto", nome: "Purple Sunset", tinte: tinte({
    vino: "#220058", vino2: "#390099", lava: "#ff5400", oro: "#ffbd00", rosa: "#ff0054", viola: "#9e0059", azzurro: "#390099", mare: "#390099",
    ink: "#16003b", mute: "#61507a", ombra: "#16003b", accento: "#9e0059", accento2: "#9e0059", tappaMare: "#390099", tappaTramonto: "#ff0054" }) },
  // Quella del sito dal 19 al 27 dicembre
  { id: "prima", nome: "La prima: vino e lava", tinte: tinte({
    vino: "#3b1e2e", vino2: "#4d2a3c", lava: "#f2673a", oro: "#e9c46a", rosa: "#c4461f", viola: "#5f6a38", azzurro: "#7d8a4e", mare: "#3b1e2e",
    panna: "#fbf3ea", panna2: "#f4e7d8", ulivo: ["#7d8a4e", "#5f6a38", "#434c26"], ink: "#2a1520", mute: "#6e5a63", ombra: "#2a1520",
    accento: "#4d2a3c", accento2: "#a8431f", tovaglia: "#c8453a", tappaMare: "#3b7d86", tappaTramonto: "#c8453a" }) },
  // Le tre proposte di design del 22 dicembre: qui ne tornano solo i colori
  { id: "vulcano", nome: "Proposta: vulcano", tinte: tinte({
    vino: "#1b1440", vino2: "#3a3478", lava: "#ff6a34", oro: "#ffd23f", rosa: "#e0506e", viola: "#5a3f8f", azzurro: "#4fb0f0", mare: "#27408c",
    panna: "#fff9f2", panna2: "#e6e4f3", ink: "#1b1440", mute: "#5d5880", ombra: "#140e34", accento: "#5a3f8f", accento2: "#b23c12",
    tappaMare: "#27408c", tappaTramonto: "#e0506e" }) },
  { id: "tovaglia", nome: "Proposta: tovaglia", tinte: tinte({
    vino: "#1a2466", vino2: "#24308a", lava: "#ffd84a", oro: "#ffd84a", rosa: "#d3202f", viola: "#1746c7", azzurro: "#1746c7", mare: "#b81b28",
    panna: "#ffffff", panna2: "#dfe5f7", ulivo: ["#56702a", "#56702a", "#3f5320"], ink: "#1a2050", mute: "#565d86", ombra: "#10163f",
    accento: "#1746c7", accento2: "#d3202f", tappaMare: "#1746c7", tappaTramonto: "#d3202f" }) },
  { id: "duo", nome: "Proposta: Anna o Andre", tinte: tinte({
    vino: "#08252d", vino2: "#0a3d4a", lava: "#ff7a2f", oro: "#bdf532", rosa: "#e65300", viola: "#1c7c86", azzurro: "#1c7c86", mare: "#0a3d4a",
    panna: "#ffffff", panna2: "#dbe6e8", ulivo: ["#3f6a10", "#3f6a10", "#2c4a0b"], ink: "#08252d", mute: "#4c666d", ombra: "#051a20",
    accento: "#1c7c86", accento2: "#b84200", tappaMare: "#1c7c86", tappaTramonto: "#e65300" }) },
]

export function mostraPalette() {
  if (document.querySelector(".cambia-palette")) return
  const radice = document.documentElement
  const tasto = document.createElement("button")
  const elenco = document.createElement("div")
  tasto.type = "button"
  tasto.className = "cambia-palette"
  tasto.setAttribute("aria-expanded", "false")
  tasto.append(document.createElement("i"), "Palette")
  elenco.className = "elenco-palette"
  elenco.hidden = true

  let messe: string[] = []
  const metti = (p: Palette) => {
    for (const nome of messe) radice.style.removeProperty("--" + nome)
    messe = Object.keys(p.tinte)
    for (const nome of messe) radice.style.setProperty("--" + nome, p.tinte[nome])
    radice.dataset.palette = p.id
    tasto.setAttribute("aria-label", "Palette: " + p.nome + ". Tocca per scegliere")
    for (const b of elenco.children) b.setAttribute("aria-pressed", String((b as HTMLElement).dataset.id === p.id))
    try { localStorage.setItem("palette", p.id) } catch { /* memoria negata: si riparte dalla prima */ }
  }

  for (const p of PALETTE) {
    const voce = document.createElement("button")
    voce.type = "button"
    voce.dataset.id = p.id
    const tondo = document.createElement("i")
    for (const nome of ["oro", "lava", "rosa", "viola", "mare"]) if (p.tinte[nome]) tondo.style.setProperty("--" + nome, p.tinte[nome])
    voce.append(tondo, p.nome)
    voce.addEventListener("click", () => metti(p))
    elenco.append(voce)
  }
  // Il tondo di ogni voce tiene i suoi colori anche quando ne è scelta un'altra.
  const fissi = getComputedStyle(radice)
  for (const nome of ["oro", "lava", "rosa", "viola", "mare"]) (elenco.firstElementChild!.firstElementChild as HTMLElement).style.setProperty("--" + nome, fissi.getPropertyValue("--" + nome))

  const apri = (si: boolean) => { elenco.hidden = !si; tasto.setAttribute("aria-expanded", String(si)) }
  tasto.addEventListener("click", () => apri(elenco.hidden))
  addEventListener("pointerdown", (e) => { if (!elenco.contains(e.target as Node) && !tasto.contains(e.target as Node)) apri(false) })

  let prima: string | null = null
  try { prima = localStorage.getItem("palette") } catch { /* come sopra */ }
  document.body.append(elenco, tasto)
  // Chi non ha ancora scelto: online si parte dalla viola, quella con cui Prova C è andata online; nell'anteprima da quella del codice.
  const partenza = import.meta.env.VITE_ANTEPRIMA === "online" ? "tramonto" : "fiesta"
  metti(PALETTE.find((p) => p.id === prima) ?? PALETTE.find((p) => p.id === partenza)!)
}
```

**`src/anteprima/palette.css`**

```css
/* Il tasto delle palette (solo anteprima): a destra, sopra il tondo di WhatsApp. Le tinte sono in palette.ts */
.cambia-palette, .elenco-palette { position: fixed; z-index: 80; right: 12px; background: #fff; color: #14121c; box-shadow: 0 8px 24px -8px rgba(0, 0, 0, .55); }
.cambia-palette { bottom: 96px; display: flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 14px 0 10px; border: 0; border-radius: 99px; font: 600 13px/1 var(--sans); cursor: pointer; }
.cambia-palette i, .elenco-palette i { flex: none; width: 22px; height: 22px; border-radius: 50%; background: conic-gradient(var(--oro) 20%, var(--lava) 0 40%, var(--rosa) 0 60%, var(--viola) 0 80%, var(--mare) 0); }
.elenco-palette { bottom: 142px; display: grid; gap: 2px; padding: 6px; border-radius: 16px; max-height: calc(100svh - 170px); overflow-y: auto; }
.elenco-palette[hidden] { display: none; }
.elenco-palette button { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 14px 0 10px; border: 0; border-radius: 11px; background: transparent; color: inherit; font: 500 14px/1.2 var(--sans); text-align: left; cursor: pointer; }
.elenco-palette button[aria-pressed="true"] { background: #14121c; color: #fff; }
/* Sul telefono solo il tondo dei colori, in basso: il nome coprirebbe i testi */
@media (max-width: 899px) {
  .cambia-palette { bottom: 14px; width: 40px; padding: 0; justify-content: center; gap: 0; overflow: hidden; font-size: 0; }
  .cambia-palette i { width: 26px; height: 26px; }
  /* Dentro l'Etna e Pantalica in basso c'è la barra del tour: il tondo sale sopra */
  body:has(.pv-riquadro:not([data-vista="sicilia"])) .cambia-palette { bottom: 210px; }
  .elenco-palette { bottom: 60px; max-height: calc(100svh - 90px); }
}
```

- `src/anteprima/uscita-vischio.webp` (102 KB)


## 11. Costruzione e pubblicazione

### Comandi

| Comando | Cosa fa |
|---|---|
| `npm ci` | Installa le librerie nelle versioni esatte |
| `npm run dev` | Prova in locale |
| `npm run build` | Costruisce il sito in `dist/` |
| `npm run typecheck` | Controlla i tipi e segnala codice inutilizzato |
| `npm run vignette` | Rigenera gli sfondi fermi delle vignette |
| `npm run sdd` | Rigenera questo documento |

### Pubblicazione

Un push su `main` pubblica il sito vero e ricostruisce le versioni di prova, ognuna dal commit scritto in `pages.yml`: restano uguali finché non si cambia quel commit. Un push sul ramo di lavoro non pubblica niente.

**Per aggiornare una versione di prova:** in `pages.yml`, su `main`, si mette il nuovo commit accanto alla sua cartella. **Per aggiungerne una:** una riga in più con una cartella nuova, e il suo nome in `VERSIONS` nel file `clic.js` dell'app escursioni.

**Per confrontarle:** si mandano i due link a persone simili negli stessi giorni, poi si apre "Clic", "Confronto". Sotto le 30 visite per versione i numeri non dicono ancora niente.

### Impostazioni e strumenti


**`package.json`**

```json
{
  "name": "anna-e-andre",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "license": "MIT",
  "scripts": {
    "predev": "node scripts/foto.mjs",
    "dev": "vite",
    "prebuild": "node scripts/foto.mjs",
    "build": "vite build",
    "preview": "vite preview",
    "vignette": "node scripts/vignette.mjs",
    "sdd": "node scripts/documento.mjs",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@fontsource-variable/fraunces": "^5.3.2",
    "@fontsource-variable/outfit": "^5.3.1",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "three": "^0.188.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@types/three": "^0.188.0",
    "@vitejs/plugin-react": "^4.3.4",
    "sharp": "^0.35.6",
    "typescript": "^5.7.2",
    "vite": "^6.0.5"
  }
}
```

**`tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noEmit": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "baseUrl": ".",
    "paths": {
      "@/*": [
        "./src/*"
      ]
    },
    "types": [
      "vite/client"
    ]
  },
  "include": [
    "src"
  ]
}
```

**`vite.config.ts`**

```ts
import { fileURLToPath, URL } from "node:url"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import { pagineTour } from "./scripts/pagine"
import { PAGINE_PRONTE } from "./src/dati/config"

// Su Google non devono finire le versioni di prova (VITE_ANTEPRIMA=online, cartelle prova/ e prova-b/ del sito)
// né le pagine non ancora pronte. Vale anche per le pagine dei tour, che nascono da tour.html.
const nascoste: Plugin = {
  name: "nascoste",
  transformIndexHtml: (html, { filename }) =>
    process.env.VITE_ANTEPRIMA === "online" || (!PAGINE_PRONTE && !filename.endsWith("/index.html")) ? html.replace("<head>", '<head>\n    <meta name="robots" content="noindex, nofollow" />') : html,
}

// Apertura senza lampi: gli stili stanno in fondo alla pagina, così il viola di attesa si vede subito invece del bianco,
// e i due caratteri partono con la pagina invece che dopo il programma.
const apertura: Plugin = {
  name: "apertura",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(html, { bundle, filename }) {
      if (!filename.endsWith("/index.html") || !bundle) return html
      const caratteri = Object.keys(bundle).filter((f) => /(fraunces-latin-opsz|outfit-latin-wght)-normal.*\.woff2$/.test(f))
      const stili: string[] = []
      html = html.replace(/\s*<link rel="stylesheet"[^>]*>/g, (x) => (stili.push(x.trim()), ""))
      return html
        .replace("    <style>", caratteri.map((f) => `    <link rel="preload" as="font" type="font/woff2" crossorigin href="./${f}" />\n`).join("") + "    <style>")
        .replace("</body>", stili.map((x) => "  " + x + "\n  ").join("") + "</body>")
    },
  },
}

export default defineConfig({
  // Scritto qui così, senza anteprima, il suo codice e le sue copie restano fuori dal sito pubblicato.
  define: { "import.meta.env.VITE_ANTEPRIMA": JSON.stringify(process.env.VITE_ANTEPRIMA ?? "") },
  base: "./",
  plugins: [react(), pagineTour(), nascoste, apertura],
  // tour.html è il modello delle pagine dei tour, create da scripts/pagine.ts.
  build: { rollupOptions: { input: ["index.html", "proposta.html", "regalo.html", "tour.html"] } },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
})
```

**`.gitignore`**

```text
node_modules
dist
public/foto/web
docs/SDD.html
```

**`.github/workflows/pages.yml`**

```yaml
name: Pubblica su GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      # Le versioni di prova: ognuna ha una cartella (quindi un link) e un commit preciso di questo repository.
      # Un push su main le ricostruisce uguali: per cambiarne una si cambia qui il suo commit.
      # La cartella è anche il nome con cui i clic arrivano nell'app escursioni (clic.js, VERSIONS).
      # Se qualcosa va storto qui, il sito vero si pubblica lo stesso.
      - name: Versioni di prova
        env:
          VITE_ANTEPRIMA: online
          PROVE: |
            prova 677a27b866eb06306ee8c8ed4bc5bfffb79d0501
            prova-b e5500669cd0b35a1c5a07a62d19e32a2efcf2b23
        run: |
          echo "$PROVE" | while read -r cartella commit; do
            [ -n "$cartella" ] || continue
            (
              set -e
              git fetch --depth 1 origin "$commit"
              git worktree add "../$cartella" FETCH_HEAD
              cd "../$cartella"
              npm ci
              npm run build
              mv dist "$GITHUB_WORKSPACE/dist/$cartella"
            ) < /dev/null || echo "::warning::La versione $cartella non è stata costruita"
          done
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

**`scripts/foto.mjs`**

```js
// Prepara versioni leggere (AVIF, e WebP per i telefoni più vecchi, in tre larghezze) di tutte le foto di public/foto in public/foto/web.
// Parte da sola prima di "npm run dev" e "npm run build": per cambiare una foto basta sostituire il JPG.
import { mkdir, readdir, rm, stat } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import path from "node:path"
import sharp from "sharp"

const src = fileURLToPath(new URL("../public/foto/", import.meta.url))
const out = path.join(src, "web")
// Le stesse larghezze di src/comuni/Foto.tsx.
const WIDTHS = [480, 960, 1600]

await mkdir(out, { recursive: true })
const files = (await readdir(src)).filter((f) => /\.jpe?g$/i.test(f))
// Si rifanno solo le foto cambiate; quelle tolte spariscono anche da qui.
const nomi = files.map((f) => path.parse(f).name)
for (const f of await readdir(out)) if (!nomi.includes(f.replace(/-\d+\.\w+$/, ""))) await rm(path.join(out, f))
const eta = async (f) => (await stat(f).catch(() => null))?.mtimeMs ?? 0
const daFare = async (f, w, tipo) => (await eta(path.join(out, path.parse(f).name + "-" + w + "." + tipo))) < (await eta(path.join(src, f)))
await Promise.all(
  files.flatMap((f) =>
    WIDTHS.map(async (w) => {
      const foto = sharp(path.join(src, f)).rotate().resize({ width: w, withoutEnlargement: true })
      const nome = path.join(out, path.parse(f).name + "-" + w)
      if (await daFare(f, w, "avif")) await foto.clone().avif({ quality: 48, effort: 4 }).toFile(nome + ".avif")
      if (await daFare(f, w, "webp")) await foto.clone().webp({ quality: 68 }).toFile(nome + ".webp")
    }),
  ),
)
console.log("Foto leggere pronte: " + files.length)
```

**`scripts/pagine.ts`**

```ts
// Plugin di Vite: dopo il build crea una pagina HTML per ogni tour di coppia in ogni lingua, partendo da tour.html,
// con titolo, anteprima per i link e contenuto già scritti (così Google e WhatsApp li leggono), più sitemap.xml.
import { readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import react from "@vitejs/plugin-react"
import { build, type Plugin } from "vite"
import { PAGINE_PRONTE, SITE } from "../src/dati/config"

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

export function pagineTour(): Plugin {
  let out = "dist"
  let root = ""
  return {
    name: "pagine-tour",
    configResolved(c) {
      root = c.root
      out = path.resolve(c.root, c.build.outDir)
    },
    transformIndexHtml: (html) => html.replaceAll("%SITE%", SITE),
    closeBundle: {
      sequential: true,
      async handler() {
        const tmp = path.join(root, "node_modules/.pagine-tour")
        await build({
          root,
          configFile: false,
          base: "./",
          logLevel: "warn",
          plugins: [react()],
          resolve: { alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) } },
          build: { ssr: "src/pagine/tour/statico.tsx", outDir: tmp, emptyOutDir: true, copyPublicDir: false, rollupOptions: { output: { entryFileNames: "pagine.mjs" } } },
        })
        const { pages } = (await import(pathToFileURL(path.join(tmp, "pagine.mjs")).href + "?" + Date.now())) as typeof import("../src/pagine/tour/statico")
        const template = await readFile(path.join(out, "tour.html"), "utf8")
        for (const p of pages) {
          const head = [
            `<title>${esc(p.title)}</title>`,
            `<meta name="description" content="${esc(p.desc)}" />`,
            `<meta property="og:title" content="${esc(p.title)}" />`,
            `<meta property="og:description" content="${esc(p.desc)}" />`,
            `<meta property="og:image" content="${SITE + p.img}" />`,
            `<link rel="canonical" href="${SITE + p.file}" />`,
            ...p.others.map((o) => `<link rel="alternate" hreflang="${o.lang}" href="${SITE + o.file}" />`),
            `<script type="application/ld+json">${JSON.stringify(p.data).replace(/</g, "\\u003c")}</script>`,
          ].join("\n    ")
          const html = template
            .replace('<html lang="it">', () => `<html lang="${p.lang}">`)
            .replace(/<!-- testa -->[\s\S]*<!-- \/testa -->/, () => head)
            .replace('<div id="root"></div>', () => `<div id="root" data-tour="${p.id}" data-lang="${p.lang}">${p.html}</div>`)
          await writeFile(path.join(out, p.file), html)
        }
        await rm(path.join(out, "tour.html"))
        const urls = ["", ...(PAGINE_PRONTE ? ["proposta.html", "regalo.html", ...pages.map((p) => p.file)] : [])]
        await writeFile(
          path.join(out, "sitemap.xml"),
          '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map((u) => `  <url><loc>${SITE + u}</loc></url>\n`).join("") + "</urlset>\n",
        )
        console.log("Pagine dei tour create: " + pages.length)
      },
    },
  }
}
```

**`scripts/vignette.mjs`**

```js
// Disegna le parti ferme delle vignette di Chi siamo (scripts/vignette/Fermi.tsx) in src/sezioni/chi-siamo/sfondi: un'immagine per vignetta,
// così il telefono la carica e la dipinge una volta sola. Da rifare a mano dopo una modifica: npm run vignette.
import { writeFile } from "node:fs/promises"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { createServer } from "vite"

const server = await createServer({ configFile: false, appType: "custom", server: { middlewareMode: true }, logLevel: "error", optimizeDeps: { noDiscovery: true } })
const fermi = await server.ssrLoadModule("/scripts/vignette/Fermi.tsx")
const nomi = { Tenda: "tenda", Faraglioni: "faraglioni", Prato: "prato", Sentiero: "sentiero", Cratere: "cratere", CratereDavanti: "cratere-davanti", Stanza: "stanza" }
for (const [pezzo, nome] of Object.entries(nomi))
  await writeFile(new URL(`../src/sezioni/chi-siamo/sfondi/${nome}.svg`, import.meta.url), renderToStaticMarkup(createElement(fermi[pezzo])).replace(/(\d\.\d\d)\d+/g, "$1") + "\n")
await server.close()
console.log("Sfondi pronti: " + Object.values(nomi).join(", "))
```

**`scripts/vignette/Fermi.tsx`**

```tsx
// Le parti ferme delle vignette di Chi siamo: ognuna diventa un'immagine sola (src/sezioni/chi-siamo/sfondi/*.svg).
// Dopo una modifica: "npm run vignette". Quello che si muove sta in src/sezioni/chi-siamo/scene. Tutto 320x240, ancorato in basso.
import { type ReactNode } from "react"
import { ORIZZONTE as y, STELLE } from "../../src/sezioni/chi-siamo/misure"

const Quadro = ({ children }: { children: ReactNode }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240">{children}</svg>
)
/** tinte = colori del cielo dall'alto in basso. */
const Fondale = ({ id, tinte, sfuma = 0.8, children }: { id: string; tinte: string[]; sfuma?: number; children: ReactNode }) => (
  <Quadro>
    <defs>
      <linearGradient id={"f-" + id} x1="0" y1="0" x2="0" y2={sfuma}>
        {tinte.map((c, k) => <stop key={c} offset={k / (tinte.length - 1)} stopColor={c} />)}
      </linearGradient>
    </defs>
    <rect width="320" height="240" style={{ fill: `url(#f-${id})` }} />
    {children}
  </Quadro>
)

/** L'Etna in fondo, con un lato in ombra e la neve in cima. */
const Vulcano = ({ luce, ombra, neve = "#fbeee6", buio = "#d9c3d6" }: { luce: string; ombra: string; neve?: string; buio?: string }) => (
  <g>
    <path d="M-30 206C30 196 66 172 96 148q14-12 22-24l12-14 9 6 8-3 6-8 10 7 8-2 14 20q16 20 34 30l13-3 11 9 13-1q38 30 96 41z" fill={luce} />
    <path d="M153 105l10 7 8-2 14 20q16 20 34 30l13-3 11 9 13-1q38 30 96 41H176q14-26 2-46-14-20-10-34-10-8-15-21z" fill={ombra} />
    <path d="M112 132l18-22 9 6 8-3 6-8 10 7 8-2 13 19-11-4-6 9-9-11-7 14-8-13-10 9-5-9z" fill={neve} />
    <path d="M153 105l10 7 8-2 13 19-11-4-6 9-9-11-1 2q-6-10-4-20z" fill={buio} />
  </g>
)

/** Animali: la notte in tenda sotto le stelle. */
export const Tenda = () => (
  <Fondale id="tenda" tinte={["#101a44", "#2c3f8a", "#7a62b0", "#e58d92"]}>
    <defs><radialGradient id="f-caldo"><stop stopColor="#ffd27a" stopOpacity=".75" /><stop offset="1" stopColor="#ffb35c" stopOpacity="0" /></radialGradient></defs>
    {STELLE.filter((s) => !s.brilla).map(({ x, y, r }) => <circle key={x + "," + y} cx={x} cy={y} r={r} fill="#fff6df" />)}
    <path d="M70 18a19 19 0 1 0 17 27a15 15 0 1 1-17-27z" fill="#ffeec2" />
    <Vulcano luce="#6d63ad" ombra="#4d4a90" neve="#e9e6ff" buio="#b3aede" />
    <path d="M0 188l8-22 8 22zM14 190l10-32 11 32zM36 190l8-22 8 22zM300 188l10-30 12 30z" fill="#1c2f4f" />
    <path d="M0 188q80-14 160-2t160-4v58H0z" fill="#2c5558" />
    <path d="M0 212q90-14 170 0t150-4v32H0z" fill="#1f4247" />
    <ellipse cx="262" cy="188" rx="92" ry="58" fill="url(#f-caldo)" />
    <path d="M214 206l44-66 52 60z" fill="#f2873a" /><path d="M258 140l52 60-14 5z" fill="#b94a2c" />
    <path d="M238 206q12-34 20-60q8 34 18 58z" fill="#ffe08a" /><path d="M258 146q8 34 18 58l-8 1q-2-30-10-59z" fill="#7a3324" />
    <path d="M258 140l-2-7M214 206l-8 5M310 200l8 5" stroke="#ffe3b8" strokeWidth="1.600" strokeLinecap="round" />
    {/* la lanterna */}
    <circle cx="36" cy="206" r="30" fill="url(#f-caldo)" />
    <path d="M30 200h12v14H30z" fill="#ffe08a" /><path d="M28 197h16v4H28zM28 213h16v4H28z" fill="#3b1e2e" /><path d="M31 197q5-10 10 0" fill="none" stroke="#3b1e2e" strokeWidth="1.600" />
  </Fondale>
)


/** Palma nana, l'unica palma spontanea in Sicilia, tra gli scogli di lava. */
const PalmaNana = ({ x, y, k = 1, v = 1 }: { x: number; y: number; k?: number; v?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k * v} ${k})`}>
    <path d="M-34 4q4-18 18-20l12 5 14-7q18 4 24 22z" fill="#54324a" /><path d="M10-18q18 4 24 22H8q6-10 2-22z" fill="#3d2338" />
    {[[-3, -16, -62, 0.8], [2, -16, 58, 0.85], [-2, -18, -30, 1], [3, -18, 26, 1.05], [0, -20, -3, 1.15]].map(([px, py, r, g], j) => (
      <g key={j} transform={`translate(${px} ${py}) rotate(${r}) scale(${g})`}>
        <path d="M0 0V-20" stroke="#5f7a3c" strokeWidth="2" />
        {[-80, -60, -40, -20, 0, 20, 40, 60, 80].map((a, n) => <path key={a} d="M-2.200 0Q-1.800-13 0-22Q1.800-13 2.200 0z" fill={(n + j) % 2 ? "#3c9159" : "#2b7348"} transform={`translate(0 -19) rotate(${a})`} />)}
      </g>
    ))}
  </g>
)

/** Sole: Aci Trezza, i faraglioni e la palma nana. */
export const Faraglioni = () => (
  <Fondale id="mare" tinte={["#f0646e", "#ff9a5e", "#ffd27a", "#fff0b8"]}>
    <path d="M0 160h320v80H0z" fill="#2467ad" />
    <path d="M0 172q40-5 80 0t80 0 80 0 80 0v68H0z" fill="#2f86c4" />
    <path d="M12 170l8-38 9-16 8 10 6-4 10 22 7 26z" fill="#6b3f52" /><path d="M29 116l8 10 6-4 10 22 7 26H40q2-30-11-54z" fill="#472a40" />
    <path d="M70 172l6-30 7-10 8 14 6 26z" fill="#6b3f52" /><path d="M83 132l8 14 6 26H86q3-20-3-40z" fill="#472a40" />
    <path d="M100 173l4-14 5-4 6 18z" fill="#54324a" />
    <path d="M0 214q60-16 130-8t190-4v38H0z" fill="#e8a95a" />
    <path d="M0 226q90-12 170-2t150-6v22H0z" fill="#cf8544" />
    <PalmaNana x={26} y={236} k={0.95} /><PalmaNana x={300} y={242} k={0.72} v={-1} />
  </Fondale>
)

/** Roverella: chioma larga e tonda. */
const Roverella = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-3.500 0q2-14 0-26h7q-2 12 1 26z" fill="#6b4634" /><path d="M0-20l-9-9M1-22l9-8" stroke="#6b4634" strokeWidth="2.400" strokeLinecap="round" />
    <g fill="#2f7a45"><circle cx="-14" cy="-32" r="12" /><circle cx="15" cy="-31" r="12" /><circle cx="1" cy="-30" r="13" /></g>
    <g fill="#4b9c50"><circle cx="-9" cy="-42" r="12" /><circle cx="9" cy="-43" r="12" /></g>
    <g fill="#74bb5c"><circle cx="-8" cy="-48" r="6" /><circle cx="5" cy="-51" r="6" /><circle cx="-18" cy="-37" r="4" /></g>
  </g>
)
/** Pino laricio dell'Etna: tronco alto, chioma a palchi. */
const Larice = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-2.500 0l1-50h3l1 50z" fill="#8a5640" />
    <path d="M-17-14Q0-36 17-14Q0-9-17-14zM-14-29Q0-50 14-29Q0-24-14-29zM-10-44Q0-68 10-44Q0-40-10-44z" fill="#235f4c" />
    <path d="M0-26Q9-25 17-14Q8-11 0-11zM0-41Q8-39 14-29Q6-26 0-26zM0-58Q6-54 10-44Q5-42 0-42z" fill="#1a4a40" />
  </g>
)

/** Fiori: un prato di primavera sotto l'Etna, tra roverelle, pini larici e biancospino. */
export const Prato = () => (
  <Fondale id="prato" tinte={["#5fb4e6", "#b7ddf0", "#ffd9dc"]}>
    <g fill="#fff" opacity=".85"><ellipse cx="258" cy="96" rx="22" ry="7" /><ellipse cx="248" cy="91" rx="12" ry="8" /><ellipse cx="40" cy="112" rx="20" ry="6" /><ellipse cx="50" cy="107" rx="11" ry="7" /></g>
    <Vulcano luce="#8f8fd0" ombra="#6c69b3" neve="#fff" buio="#cfd3f2" />
    <path d="M0 170q70-18 150-6t170-10v50H0z" fill="#8fbf4f" />
    <path d="M196 168q50-14 124-13v14q-70-2-124 7z" fill="#f4c52f" />
    <path d="M0 176q40-10 92-7l-4 9q-50-2-88 8z" fill="#e0508f" opacity=".85" />
    {/* il bosco: una fila lontana, poi gli alberi più vicini */}
    {Array.from({ length: 22 }, (_, k) => <circle key={k} cx={k * 15.500 - 2} cy={172 - 6 * Math.sin(k * 0.9) - (k % 3) * 2} r={9 + (k * 5) % 5} fill={["#3f7f4a", "#4f9150", "#37703f"][k % 3]} />)}
    <path d="M0 178q80-9 160-3t160-5v70H0z" fill="#78b04a" />
    <Larice x={84} y={186} k={0.92} /><Larice x={300} y={186} k={1.15} /><Larice x={226} y={182} k={0.8} />
    <Roverella x={54} y={190} k={0.8} /><Roverella x={14} y={196} k={1.15} /><Roverella x={262} y={192} k={1.05} />
    <path d="M0 200q90-12 170 0t150-4v44H0z" fill="#5f9a45" />
    <path d="M0 222q90-10 170 0t150-4v22H0z" fill="#437a3c" />
    {Array.from({ length: 26 }, (_, k) => { const x = (k * 61 + 9) % 320, y = 205 + ((k * 29) % 32); return <g key={k}><circle cx={x} cy={y} r={k % 3 ? 2 : 2.8} fill={["#e8412f", "#fff", "#ffd21f", "#e8412f", "#c86be0"][k % 5]} /></g> })}
    {/* un ramo di biancospino in fiore */}
    <path d="M326 34Q286 40 262 22Q246 12 222 16M290 36q-4 16-18 24M262 22q-4-10-16-16" fill="none" stroke="#5a3a3c" strokeWidth="4.500" strokeLinecap="round" />
    {[[222, 16], [236, 10], [246, 6], [250, 18], [262, 26], [276, 34], [272, 58], [280, 48], [296, 40], [308, 32], [314, 44], [270, 14], [290, 26]].map(([x, y], k) => (
      <g key={k} transform={`translate(${x} ${y}) rotate(${k * 31})`}>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cy="-4.200" rx="3" ry="4.200" fill={k % 3 ? "#fff" : "#ffe3ea"} transform={`rotate(${r})`} />)}<circle r="1.800" fill="#d6336c" /></g>
    ))}
  </Fondale>
)

/** Sempre fuori: il sentiero tra i faggi d'autunno, con l'Etna in luce. */
export const Sentiero = () => (
  <Fondale id="sentiero" tinte={["#1f8fa8", "#7fcac4", "#ffeab8"]}>
    <circle cx="66" cy="74" r="46" fill="#fff6d0" opacity=".3" /><circle cx="66" cy="74" r="22" fill="#fff3bf" />
    <g fill="#fff" opacity=".8"><ellipse cx="262" cy="50" rx="26" ry="8" /><ellipse cx="250" cy="44" rx="14" ry="9" /><ellipse cx="120" cy="34" rx="20" ry="6" /><ellipse cx="129" cy="29" rx="11" ry="7" /></g>
    <g transform="translate(0 -24)"><Vulcano luce="#8d6aa6" ombra="#654a86" neve="#fff4e4" buio="#d8c4e4" /></g>
    <path d={`M-10 ${y + 10}V${y - 18}q40-16 84-4t80 14 80-10 96 2v30z`} fill="#b58a5a" />
    <path d={`M-10 ${y + 10}V${y - 8}q60-12 120 0t110 0 110-2v22z`} fill="#8a9a4a" />
    {/* la faggeta ai due lati */}
    {Array.from({ length: 52 }, (_, k) => {
      const dietro = k < 26, n = k % 13, f = (k % 26) < 13, d = n * 10 + (dietro ? 5 : 0), r = (dietro ? 12 : 9.5) - n * 0.42 + ((k * 7) % 4)
      return <circle key={k} cx={f ? d - 3 : 323 - d} cy={y + 3 - r * (dietro ? 1.5 : 0.7) - ((k * 5) % 6)} r={r} fill={(dietro ? ["#a8432c", "#8f3a34", "#b9652f"] : ["#df6e2f", "#eb9a38", "#c9542f", "#f3b645", "#9aa046"])[(k * 7) % (dietro ? 3 : 5)]} />
    })}
    <path d={`M0 ${y + 4}q80-10 160-4t160 0v80H0z`} fill="#8fa045" />
    <path d={`M0 ${y + 24}q50-14 116-14L40 240H0zM320 ${y + 22}q-50-12-114-12l72 60h42z`} fill="#6f8a3c" />
    {/* il sentiero, con i bordi in ombra e i sassi di lava */}
    <path d={`M151 ${y}h18L276 240H44z`} fill="#8a5c3c" /><path d={`M153 ${y}h14L262 240H58z`} fill="#d9aa70" />
  </Fondale>
)

const Pino = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-3 0v-8h6v8z" fill="#3a2430" />
    <path d="M-20-6L0-34 20-6zM-16-24L0-48 16-24zM-11-40L0-60 11-40z" fill="#1f4a55" />
    <path d="M0-34L20-6 8-10zM0-48l16 24-9-4zM0-60l11 20-7-3z" fill="#163742" />
    <path d="M-11-18L0-34l11 16-5-2-6 4-5-4zM-9-34L0-48l9 14-5-1-4 3-4-3zM-6-49L0-60l6 11-6-2z" fill="#fff" />
  </g>
)
/** Snowboard: l'Etna d'inverno riempie la scena. */
export const Cratere = () => (
  <Fondale id="cratere" tinte={["#2f62b8", "#6fb0e6", "#ffd9c0", "#ffc09a"]}>
    <circle cx="46" cy="96" r="40" fill="#fff3d0" opacity=".3" /><circle cx="46" cy="96" r="20" fill="#fff0c0" />
    {/* il mare e la costa, lontani */}
    <path d="M0 138h320v102H0z" fill="#3f7fc0" /><path d="M20 142h52M30 147h34M24 153h46" stroke="#ffe3b0" strokeWidth="2" strokeLinecap="round" />
    <path d="M0 150q30-9 62-4t50 14v80H0z" fill="#6b86b8" />
    {/* il cono: neve in luce, ombre azzurre, lava scoperta */}
    <path d="M-20 208Q44 184 88 142Q126 106 152 62l8-10 10-6 9 6 10-3 9 5 9 14 8 4 9-8 9 3 8 13Q262 116 288 134q26 18 52 26v86H-20z" fill="#fdfdff" />
    <path d="M198 54l9 14 8 4 9-8 9 3 8 13Q262 116 288 134q26 18 52 26v86H252q-2-40-22-72-22-34-18-66-10-28-14-50z" fill="#b9cdf0" />
    <path d="M157 57l3-5 10-6 9 6 10-3 9 5 5 8-12 4-13 1-14-3z" fill="#5a4058" /><path d="M213 72l11-8 9 3 5 8-10 3-10-1z" fill="#6d5470" /><path d="M168 57q12 5 26 1l-6-4-9 1-8-2z" fill="#f2673a" />
    <path d="M141 80l8-7-1 13-10 11zM116 113l12-9-5 13-14 9zM238 96l12 10 5 15-12-9zM268 126l16 9 10 13-17-7zM84 146l14-9-8 13-15 7z" fill="#8b7391" />
    <path d="M152 78q-14 32-44 58M88 162q-20 18-54 28M176 84q-4 34-22 62M190 112q2 34-10 62M130 158q-12 18-32 30" fill="none" stroke="#d5e1f6" strokeWidth="4" strokeLinecap="round" />
  </Fondale>
)
/** Quello che sta davanti ad Andre: ci sparisce dietro. */
export const CratereDavanti = () => (
  <Quadro>
    {/* davanti: il rifugio con la luce accesa, i pini carichi di neve */}
    <path d="M-10 214q50-14 110 0t110 8 120-10v40H-10z" fill="#e4edfb" />
    <g transform="translate(34 186)"><path d="M-20 0h44v30h-44z" fill="#7a4030" /><path d="M2 0h22v30H2z" fill="#5c2d28" /><path d="M-27 3L2-20 31 3l-4 4L2-13-23 7z" fill="#fff" /><path d="M14-12v-10h6v14z" fill="#5c2d28" /><path d="M-14 8h11v10h-11zM8 8h10v10H8z" fill="#ffd56a" /></g>
    <Pino x={86} y={226} k={0.8} /><Pino x={284} y={232} k={1.25} /><Pino x={312} y={226} k={0.9} /><Pino x={252} y={234} k={0.75} />
    <path d="M-10 230q80-10 170-2t170-4v20H-10z" fill="#fff" />
  </Quadro>
)

/** Programmatore: la stanza di sera, con la finestra. */
export const Stanza = () => (
  <Fondale id="stanza" tinte={["#2a1520", "#4d2a3c"]} sfuma={1}>
    <rect x="24" y="22" width="78" height="66" rx="8" fill="#16202e" stroke="#e9c46a" strokeWidth="3" />
    <path d="M63 22v66M24 55h78" stroke="#e9c46a" strokeWidth="2" />
    <path d="M0 206h320v34H0z" fill="#2a1520" />
  </Fondale>
)
```

**`scripts/documento.mjs`**

````js
// Scrive il documento di progetto: prende il testo di docs/SDD.testo.md e al posto di {{codice: file...}} mette il codice com'è adesso.
// Esce in docs/SDD.md (nel repository) e docs/SDD.html (un file solo, si legge senza rete; non si salva nel repository).
// {{elenco: file o cartelle/}} nomina i file senza riportarli: immagini e file generati.
// Si ferma se un file del progetto non compare da nessuna parte o compare due volte. Con --controlla dice solo se SDD.md è rimasto indietro.
import { execFileSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"

const TESTO = "docs/SDD.testo.md"
const USCITA = "docs/SDD.md"
const tutti = [...new Set(execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" }).split("\0"))].filter((f) => f && f !== USCITA)

const visti = new Map()
const vedi = (f) => visti.set(f, (visti.get(f) ?? 0) + 1)
const voci = (s) => s.trim().split(/\s+/)
const sotto = (v) => tutti.filter((f) => (v.endsWith("/") ? f.startsWith(v) : f === v))
const leggi = (f) => readFileSync(f, "utf8").replace(/\r\n/g, "\n").replace(/\n+$/, "")
const peso = (f) => {
  const b = readFileSync(f).length
  return b < 1024 ? b + " B" : Math.round(b / 1024) + " KB"
}

/** Il testo a pezzi: { testo } oppure { file, codice }. */
const pezzi = []
for (const p of readFileSync(TESTO, "utf8").split(/^(\{\{(?:codice|elenco): .+\}\})$/m)) {
  const [, tipo, resto] = p.match(/^\{\{(codice|elenco): (.+)\}\}$/) ?? []
  if (!tipo) {
    pezzi.push({ testo: p })
    continue
  }
  for (const v of voci(resto)) {
    const file = sotto(v)
    if (!file.length) throw new Error("Nel documento c'è un file che non esiste: " + v)
    file.forEach(vedi)
    if (tipo === "codice") pezzi.push(...file.map((f) => ({ file: f, codice: leggi(f) })))
    else pezzi.push({ testo: file.map((f) => `- \`${f}\` (${f.startsWith("docs/SDD") ? "questo documento" : peso(f)})`).join("\n") + "\n" })
  }
}
const mancano = tutti.filter((f) => !visti.has(f))
const doppi = [...visti].filter(([, n]) => n > 1).map(([f]) => f)
if (mancano.length || doppi.length) {
  console.error([mancano.length && "Mancano nel documento:\n  " + mancano.join("\n  "), doppi.length && "Compaiono due volte:\n  " + doppi.join("\n  ")].filter(Boolean).join("\n"))
  process.exit(1)
}

/* ---------- Markdown ---------- */
const LINGUA = { mjs: "js", yml: "yaml", gitignore: "text" }
const md =
  pezzi
    .map((p) => {
      if (!p.file) return p.testo
      const est = p.file.split(".").pop()
      // Il recinto è più lungo di qualsiasi fila di apici nel codice, così non si chiude prima.
      const recinto = "`".repeat(Math.max(3, ...[...p.codice.matchAll(/`+/g)].map((m) => m[0].length + 1)))
      return `\n**\`${p.file}\`**\n\n${recinto}${LINGUA[est] ?? est}\n${p.codice}\n${recinto}\n`
    })
    .join("")
    .replace(/\n{4,}/g, "\n\n\n")
    .trimEnd() + "\n"

if (process.argv.includes("--controlla")) {
  const uguale = readFileSync(USCITA, "utf8") === md
  console.log(uguale ? "Il documento è aggiornato." : "Il documento è rimasto indietro: npm run sdd")
  process.exit(uguale ? 0 : 1)
}
writeFileSync(USCITA, md)

/* ---------- pagina unica ---------- */
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const riga = (s) =>
  esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
const indice = []

/** Solo il Markdown che usa SDD.testo.md: titoli, elenchi, tabelle, blocchi, paragrafi. */
function html(testo) {
  const r = testo.split("\n")
  let out = ""
  for (let i = 0; i < r.length; i++) {
    const t = r[i].match(/^(#+) (.+)/)
    if (t) {
      const id = "s" + indice.length
      indice.push({ id, livello: t[1].length, nome: t[2] })
      out += `<h${t[1].length} id="${id}">${riga(t[2])}</h${t[1].length}>`
    } else if (r[i].startsWith("```")) {
      const b = []
      while (!r[++i].startsWith("```")) b.push(r[i])
      out += `<pre class="schema">${esc(b.join("\n"))}</pre>`
    } else if (r[i].startsWith("|")) {
      const celle = (s) => s.slice(1, -1).split("|").map((c) => riga(c.trim()))
      const testa = celle(r[i++])
      const nomi = testa.map((c) => c.replace(/<[^>]+>/g, ""))
      out += `<div class="tab"><table><tr>${testa.map((c) => `<th>${c}</th>`).join("")}</tr>`
      while (r[i + 1]?.startsWith("|")) out += `<tr>${celle(r[++i]).map((c, k) => `<td data-c="${nomi[k]}">${c}</td>`).join("")}</tr>`
      out += "</table></div>"
    } else if (/^(- |\d+\. )/.test(r[i])) {
      const o = /^\d/.test(r[i]) ? "ol" : "ul"
      out += `<${o}><li>${riga(r[i].replace(/^(- |\d+\. )/, ""))}</li>`
      while (/^(- |\d+\. )/.test(r[i + 1] ?? "")) out += `<li>${riga(r[++i].replace(/^(- |\d+\. )/, ""))}</li>`
      out += `</${o}>`
    } else if (r[i].trim()) out += `<p>${riga(r[i])}</p>`
  }
  return out
}
// Il titolo sta in cima alla pagina, prima dell'indice.
const corpo = pezzi
  .map((p) =>
    p.file
      ? `<details data-file="${esc(p.file)}"><summary><code>${esc(p.file)}</code><small>${p.codice.split("\n").length} righe</small></summary><button type="button">Copia</button><pre>${esc(p.codice)}</pre></details>`
      : html(p.testo),
  )
  .join("\n")
const oggi = new Date().toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" })
writeFileSync(
  "docs/SDD.html",
  `<!DOCTYPE html>
<html lang="it"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Anna e Andre: documento di progetto</title>
<style>
:root{--vino:#3b1e2e;--panna:#fbf3ea;--lava:#b8431c;--filo:#e2d3c4}
*{box-sizing:border-box}html{scroll-padding-top:4.5rem}
body{margin:0;background:var(--panna);color:var(--vino);font:16px/1.6 system-ui,sans-serif}
main{max-width:58rem;margin:0 auto;padding:1.5rem 1.1rem 6rem}
h1,h2,h3{font-family:Georgia,serif;line-height:1.2;text-wrap:balance}h1{font-size:2.1rem}h2{font-size:1.65rem;margin:3.5rem 0 .8rem;padding-top:1rem;border-top:1px solid var(--filo)}h3{font-size:1.25rem;margin:2.4rem 0 .5rem}h4{margin:1.8rem 0 .4rem;font-size:1.05rem}
p,li{max-width:68ch;overflow-wrap:anywhere}code,pre{font-family:ui-monospace,Consolas,monospace;font-size:.86em}p code,li code,td code{background:#f1e4d6;padding:.1em .3em;border-radius:4px}
.tab{overflow-x:auto;margin:1rem 0}table{border-collapse:collapse;min-width:34rem;width:100%;font-size:.93rem}th,td{text-align:left;vertical-align:top;padding:.55rem .8rem .55rem 0;border-bottom:1px solid var(--filo)}
pre{margin:0;padding:1rem;overflow:auto;background:#2a1520;color:#f7e9dc;line-height:1.5;tab-size:2}pre.schema{border-radius:10px}
details{margin:.5rem 0;border:1px solid var(--filo);border-radius:10px;background:#fffaf4;position:relative;overflow:hidden}summary{cursor:pointer;padding:.7rem .9rem;overflow-wrap:anywhere}summary small{margin-left:.7rem;opacity:.7}details pre{max-height:75vh}
details button{position:absolute;top:.45rem;right:.6rem}button,input{font:inherit;color:inherit;background:var(--panna);border:1px solid #b9a08e;border-radius:8px;padding:.25rem .7rem}button{cursor:pointer}details[open] summary{padding-right:5.5rem}details:not([open]) button{display:none}
header{position:sticky;top:0;z-index:2;background:var(--panna);border-bottom:1px solid var(--filo);padding:.6rem 1.1rem}header div{max-width:58rem;margin:auto;padding:0 .1rem;display:flex;gap:.6rem;align-items:center}header input{flex:1;min-width:0;padding:.4rem .8rem}
nav ul{list-style:none;padding:0;columns:2;column-gap:2rem}nav li{break-inside:avoid;margin:.15rem 0}nav .l3{padding-left:1.1rem;font-size:.93rem}a{color:var(--lava)}:focus-visible{outline:2px solid var(--lava);outline-offset:2px}
@media(max-width:640px){table{min-width:0}table,tbody,tr,td{display:block}tr:first-child{display:none}tr{padding:.7rem 0;border-bottom:1px solid var(--filo)}td{border:0;padding:.1rem 0}td+td::before{content:attr(data-c) ": ";font-weight:600}td:first-child{font-weight:600}nav ul{columns:1}h1{font-size:1.7rem}}[hidden]{display:none!important}
</style></head><body>
<header><div><input id="cerca" type="search" placeholder="Cerca nel codice" aria-label="Cerca nel codice"><span id="esito" role="status"></span><a href="#indice">Indice</a></div></header>
<main>TITOLO<p>Codice al ${oggi}</p>
<nav id="indice"><h3>Indice</h3><ul>INDICE</ul></nav>
CORPO
</main><script>
const d=[...document.querySelectorAll("details")]
document.addEventListener("click",async e=>{const b=e.target.closest("details button");if(!b)return;const p=b.nextElementSibling;try{await navigator.clipboard.writeText(p.textContent);b.textContent="Copiato"}catch{getSelection().selectAllChildren(p);b.textContent="Selezionato"}setTimeout(()=>b.textContent="Copia",1500)})
const c=document.getElementById("cerca");let t
document.querySelector("header a").onclick=()=>{if(c.value){c.value="";for(const x of document.querySelectorAll("main>[hidden]"))x.hidden=false;document.getElementById("esito").textContent=""}}
c.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{const q=c.value.trim().toLowerCase();let n=0;for(const x of d){const si=!q||(x.dataset.file+x.lastElementChild.textContent).toLowerCase().includes(q);x.hidden=!si;n+=si}
document.getElementById("esito").textContent=q?n+" file":"";for(const x of document.querySelectorAll("main>:not(details)"))x.hidden=!!q},200)}
</script></body></html>
`
    .replace("TITOLO", () => corpo.match(/<h1.*?<\/h1>/)[0])
    .replace("CORPO", () => corpo.replace(/<h1.*?<\/h1>/, ""))
    .replace("INDICE", () => indice.filter((v) => v.livello === 2 || v.livello === 3).map((v) => `<li class="l${v.livello}"><a href="#${v.id}">${riga(v.nome)}</a></li>`).join("")),
)
console.log(`Documento scritto: ${[...visti].length} file, ${Math.round(md.length / 1024)} KB`)
````

- `package-lock.json` (92 KB)
- `README.md` (5 KB)
- `LICENSE` (1 KB)
- `docs/SDD.testo.md` (questo documento)
- `docs/uscite-modello.csv` (709 B)
- `public/uscite-esempio.csv` (709 B)


### Immagini

Le foto originali stanno in `public/foto/`. Le versioni leggere le crea `scripts/foto.mjs` prima di ogni build e non si salvano nel repository. Autori e licenze delle foto non nostre sono in `luoghi.ts` e `tour.ts` e vanno mostrati finché la foto resta.

- `public/foto/andre.jpg` (378 KB)
- `public/foto/anna.jpg` (630 KB)
- `public/foto/boschi-coppia.jpg` (439 KB)
- `public/foto/cavagrande.jpg` (287 KB)
- `public/foto/cratere-coppia.jpg` (109 KB)
- `public/foto/etna-coppia.jpg` (196 KB)
- `public/foto/fornellino.jpg` (78 KB)
- `public/foto/gruppo.jpg` (130 KB)
- `public/foto/lava.jpg` (32 KB)
- `public/foto/noto-antica.jpg` (265 KB)
- `public/foto/pantalica.jpg` (303 KB)
- `public/foto/picnic.jpg` (179 KB)
- `public/foto/plemmirio.jpg` (195 KB)
- `public/foto/tramonto.jpg` (25 KB)
- `public/foto/vendicari.jpg` (220 KB)
- `public/foto/vigna.jpg` (199 KB)
- `public/foto/viso-andre.webp` (6 KB)
- `public/foto/viso-anna.webp` (13 KB)
- `public/logo/anna-e-andre-bianco.svg` (42 KB)
- `public/logo/anna-e-andre-nero.svg` (74 KB)
- `public/logo/anna-e-andre-verde.svg` (42 KB)
- `public/logo/federescursionismo-sicilia.png` (40 KB)
- `public/logo/icona-180.png` (21 KB)
- `public/logo/icona-64.png` (5 KB)


## 12. Criticità aperte

Aggiornate al 26 dicembre 2026.

### Da decidere o sistemare prima del lancio

| Criticità | Conseguenza | Rimedio |
|---|---|---|
| Proposta, Buono regalo e pagine dei tour sono ancora "in via di sviluppo" | Google non le mostra e non sono in `sitemap.xml`, ma chi ha il link le apre | Finirle, poi `PAGINE_PRONTE = true` in `config.ts` e i collegamenti al posto dell'avviso |
| Partita IVA vuota | Manca un dato obbligatorio | `PIVA` in `config.ts` |
| Prezzi non decisi | Ovunque "XX €", tranne le uscite di gruppo | Cifre in `tour.ts` e `luoghi.ts`, poi `PREZZI_DECISI = true` |
| Email di contatto non professionale | Meno fiducia, indirizzo personale esposto | `EMAIL` in `config.ts` |
| Testi inglesi e tedeschi non riletti da un madrelingua | Possibili errori nei messaggi | Rilettura di `testi.ts` |

### Rischi tecnici

| Criticità | Conseguenza | Rimedio |
|---|---|---|
| Clic e personaggini dipendono dai nomi delle classi CSS | Rinominare una classe rompe i conteggi senza errori visibili | Cercare il nome in `segna.ts` e in `personaggi/guide/` prima di cambiarlo |
| Nessun controllo automatico | Una regressione si scopre solo guardando | Test sul messaggio di prenotazione e confronto di immagini prima di pubblicare |
| Sfarfallio sul telefono corretto ma non confermato su un telefono vero | Potrebbe non essere risolto del tutto | Conferma sul dispositivo |
| Tutti e due i repository sono pubblici | Chiunque legge il codice, compreso quello dell'app privata delle escursioni. I dati restano protetti dai permessi del database | Decidere se tenerli pubblici; con il piano gratuito GitHub Pages richiede il repository pubblico |
| Voto di Google scritto a mano | Può diventare falso col tempo | Riguardarlo a ogni aggiornamento |

### Minori

- Immagini non usate: `anna.jpg`, `lava.jpg`, `fornellino.jpg`, `anna-e-andre-verde.svg`.
- La lettura delle uscite da un Google Sheet resta come alternativa, spenta finché c'è il calendario.
- Sul telefono il fumetto a volte compare accanto ai personaggini invece che sopra.

## 13. Ripristino senza GitHub

Servono la copia completa del progetto (zip) e Node.js 20 o più recente.

1. Estrarre lo zip in una cartella.
2. Aprire un terminale in quella cartella e scrivere `npm ci`, poi `npm run build`.
3. Caricare il contenuto di `dist/` su un qualsiasi spazio per siti statici (Netlify, Cloudflare Pages, un hosting con FTP).
4. Cambiare `SITE` in `src/dati/config.ts` con il nuovo indirizzo e ricostruire.

La storia completa delle modifiche sta nei file `.bundle`: `git clone sito-sicilia.bundle sito-sicilia` ricrea il repository. Serve anche per rigenerare questo documento, che legge da git l'elenco dei file.

Se invece si parte solo da questo documento, ogni blocco di codice riporta il percorso del suo file. Mancano soltanto le immagini, gli sfondi delle vignette (si rigenerano con `npm run vignette`) e `package-lock.json` (si ricrea con `npm install`).
