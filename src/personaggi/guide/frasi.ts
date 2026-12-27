// Cosa dicono e come si mettono Anna e Andre in ogni scena, e la gag del laser. Qui si cambiano le frasi, senza toccare i movimenti.
import type { T } from "@/servizi/lingua"
import type { Cosa } from "@/personaggi/Figure"
import { telefono } from "./palchi"

type Posa = "ferma" | "saluta" | "indica" | "guarda" | "festa"
type Scena = { posa: Posa; andre?: Cosa; anna?: Cosa; dove: number; testo: T }

const s = (posa: Posa, dove: number, it: string, en: string, de: string, andre: Cosa = null, anna: Cosa = null): Scena => ({ posa, dove, andre, anna, testo: { it, en, de } })

/** Sul telefono: una riga sola, così sta tra le teste e il laser. Il resto lo dice già il cartello dell'Etna. */
export const ETNA_CORTO = { it: "Toccate l'Etna!", en: "Tap Etna!", de: "Ätna antippen!" }
export const CIAO = { it: "Ciao!", en: "Hi!", de: "Hallo!" }
/** Dopo il saluto accanto al carosello, o toccandoli, finché la mappa non è stata aperta. */
export const PROVA_MAPPA = { it: "Avete provato la mappa interattiva?!", en: "Have you tried the interactive map?!", de: "Habt ihr die interaktive Karte schon probiert?!" }
export const ATTESA_MAPPA = 5000
/** dove: posizione sullo schermo, da 0 (sinistra) a 1 (il più a destra possibile senza coprire WhatsApp). */
export const SCENE: Record<string, Scena> = {
  mappa: s("indica", 0, "Toccate l'Etna: parte l'animazione!", "Tap Etna to play the animation!", "Tippt auf den Ätna: Die Animation startet!", null, "mappa"),
  alba: s("guarda", 0, "Sveglia presto, ne vale la pena.", "Early start, worth it.", "Früh raus, es lohnt sich.", "frontale", "frontale"),
  mare: s("guarda", 0.6, "Esploreremo la genesi dell'Etna, dal punto in cui è nata!", "We'll explore how Etna began, right where it was born!", "Wir erkunden, wie der Ätna entstand: dort, wo er geboren wurde!", "pagaia", "pagaia"),
  tramonto: s("guarda", 1, "Il nostro momento preferito.", "Our favourite moment.", "Unser Lieblingsmoment."),
  sera: s("festa", 0.5, "L'Etna si fa sentire!", "Etna says hello!", "Der Ätna meldet sich!"),
  carosello: s("saluta", 1, "Ciao!", "Hi!", "Hallo!"),
  scheda: s("ferma", 0, "Ci portiamo noi da mangiare.", "We bring the food.", "Das Essen bringen wir mit.", null, "cesto"),
  cestino: s("ferma", 1, "Aprite il cestino.", "Open the basket.", "Öffnet den Korb.", null, "cesto"),
  cestinoAperto: s("festa", 1, "Tutto fatto da noi!", "All home-made!", "Alles selbst gemacht!"),
  gruppi: s("saluta", 0, "Venite con il gruppo?", "Joining a group?", "Kommt ihr mit der Gruppe?"),
  foto: s("festa", 1, "Ecco la banda!", "Here's the gang!", "Das ist unsere Truppe!"),
  regole: s("ferma", 1, "Se piove, si sposta.", "Rain? We move it.", "Regen? Wir verschieben."),
  stelle: s("festa", 1, "Cinque stelle!", "Five stars!", "Fünf Sterne!"),
  uscite: s("saluta", 1, "Venite con il gruppo?", "Joining a group?", "Kommt ihr mit der Gruppe?"),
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
