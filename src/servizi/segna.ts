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
  [".hero, .pp-hero", "Apertura"], ["#etna", "Etna"], [".pv-riquadro", "Mappa della Sicilia"], [".pv-carosello", "Carosello"],
  ["#privati", "Tour privati"], [".tv", "Cestino"], ["#coppie", "Coppie e picnic"], ["#gruppi", "Gruppi"],
  [".how", "Come si prenota"], [".cs-anna", "Chi siamo Anna"], [".cs-andre", "Chi siamo Andre"], ["#chi-siamo", "Chi siamo"], ["#recensioni", "Recensioni"], [".foot", "Contatti"],
]
const sezione = (el: Element) => SEZIONI.find(([s]) => el.closest(s))?.[1] ?? "Resto della pagina"

/** Nome dei comandi, dal più preciso. Senza una voce qui vale il collegamento, l'id o la classe. */
const COMANDI: [string, string | ((el: Element) => string)][] = [
  [".guide-due", "tocca i personaggi"],
  [".bk-veil, .sh-veil", "chiude toccando fuori"], [".bk-x, .sh-x", "chiudi"],
  [".cf-explore", (el) => "Scopri " + id(el)], [".cf-card", (el) => "scheda " + id(el)], [".cf-arrow", "freccia"],
  [".cs .freccia", (el) => (el.closest(".prima") ? "freccia indietro" : el.closest("[data-fine]") ? "da capo" : "freccia avanti")], [".cs .palco", (el) => "tocca la scena " + el.closest("[data-scena]")?.getAttribute("data-scena")],
  [".si-punto", (el) => "nome " + id(el)], [".si-entra", "nome etna"], [".si-misura", "nome su misura"], [".pv-apri button", (el) => (el.getAttribute("aria-expanded") === "true" ? "nascondi mappa" : "mostra mappa")],
  [".gi-sicilia", "torna alla Sicilia"], [".gi-tappe button", (el) => "tappa " + id(el)], [".gi-pausa", "pausa o riparti"], ["#gi-sole", "sole"],
  [".gi-mini, .gi-scheda .btn-ghost", (el) => "com'è " + id(el)], [".gi-scheda .btn-lava", (el) => "prenota " + id(el)],
  [".tv-ogg", (el) => "oggetto " + id(el)], [".tv-apri", "cestino"], [".tv-invito", "apri il cestino"], [".tv-chiudi", "chiudi il cestino"],
  [".tv-menu button", (el) => "menù " + (el.textContent ?? "")], [".cp-chiedi a", "domanda su proposta o regalo"],
  [".hero-dots button", "pallini delle foto"], [".langs button", (el) => "lingua " + el.getAttribute("lang")], [".nv-menu", "menu"], [".brand", "logo"],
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
    const dove = giu.dove.closest(".cf, .pv-riquadro, #gi-sole")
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
    if (!e.detail || el.closest(".cf-arrow, .cs .freccia, .cs .palco, .stepper, .hero-dots, .tv-ogg, input, select, textarea")) return void (tocchi = [])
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
