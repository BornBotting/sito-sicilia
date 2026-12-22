// I luoghi della Sicilia fuori dall'Etna, per coppie e per tour privati con una guida.
// Per aggiungerne uno basta una voce in LUOGHI: compare da solo sul rilievo, fra i nomi e nel modulo.
// lon e lat indicano la zona, non il punto d'incontro (che non va mai scritto sul sito).
import type { T } from "./i18n"

/**
 * PREZZI NON ANCORA DECISI (22/12/2026).
 * Finché PREZZI_DECISI è false il sito pubblicato scrive "su preventivo". Solo l'anteprima
 * (VITE_ANTEPRIMA=1 npm run build) mostra le cifre di prova qui sotto, segnalate come tali.
 * Quando i prezzi sono veri: scriverli in LUOGHI e mettere PREZZI_DECISI = true.
 */
const PREZZI_DECISI = false
const DI_PROVA = { coppia: 222, privato: 111 }

export const ANTEPRIMA = import.meta.env.VITE_ANTEPRIMA === "1"
export const PREZZI_DI_PROVA = ANTEPRIMA && !PREZZI_DECISI

export type Luogo = {
  id: string
  name: T
  text: T
  lon: number
  lat: number
  /** Prezzi in euro: a coppia con entrambe le guide, e a tour con una guida sola. null = su preventivo. */
  coppia: number | null
  privato: number | null
}

const luogo = (x: Omit<Luogo, "coppia" | "privato">, coppia: number | null, privato: number | null): Luogo => ({
  ...x,
  coppia: PREZZI_DECISI ? coppia : ANTEPRIMA ? DI_PROVA.coppia : null,
  privato: PREZZI_DECISI ? privato : ANTEPRIMA ? DI_PROVA.privato : null,
})

export const LUOGHI: Luogo[] = [
  luogo({
    id: "pantalica", lon: 15.028, lat: 37.141,
    name: { it: "Pantalica", en: "Pantalica", de: "Pantalica" },
    text: {
      it: "Una gola scavata da due fiumi e circa 5000 tombe antiche aperte nella roccia. Si cammina dentro tremila anni di storia.",
      en: "A gorge carved by two rivers, with some 5,000 ancient tombs cut into the rock. You walk through three thousand years of history.",
      de: "Eine Schlucht, von zwei Flüssen gegraben, und rund 5000 antike Felsgräber. Ihr wandert durch dreitausend Jahre Geschichte.",
    },
  }, null, null),
  luogo({
    id: "noto-antica", lon: 15.02, lat: 36.945,
    name: { it: "Noto Antica", en: "Noto Antica", de: "Noto Antica" },
    text: {
      it: "La città lasciata alla natura dopo il terremoto del 1693: un castello in rovina, torri e silenzio.",
      en: "The town left to nature after the 1693 earthquake: a ruined castle, towers and silence.",
      de: "Die Stadt, die nach dem Erdbeben von 1693 der Natur überlassen wurde: eine Burgruine, Türme und Stille.",
    },
  }, null, null),
  luogo({
    id: "cavagrande", lon: 15.1, lat: 36.98,
    name: { it: "Cavagrande", en: "Cavagrande", de: "Cavagrande" },
    text: {
      it: "Un canyon profondo con una catena di laghetti sul fondo. Il sentiero è ripido, e la vista ripaga ogni passo.",
      en: "A deep canyon with a chain of small lakes at the bottom. The trail is steep, and the view repays every step.",
      de: "Ein tiefer Canyon mit einer Kette kleiner Seen am Grund. Der Weg ist steil, und die Aussicht lohnt jeden Schritt.",
    },
  }, null, null),
  luogo({
    id: "plemmirio", lon: 15.325, lat: 37.005,
    name: { it: "Plemmirio", en: "Plemmirio", de: "Plemmirio" },
    text: {
      it: "Il promontorio a sud di Ortigia, dentro un'area marina protetta: scogliera, vento e mare aperto.",
      en: "The headland south of Ortigia, in a marine protected area: cliffs, wind and open sea.",
      de: "Die Landzunge südlich von Ortigia, in einem Meeresschutzgebiet: Klippen, Wind und offenes Meer.",
    },
  }, null, null),
  luogo({
    id: "vendicari", lon: 15.095, lat: 36.8,
    name: { it: "Vendicari", en: "Vendicari", de: "Vendicari" },
    text: {
      it: "Stagni, antiche saline, una tonnara e una torre in riva al mare. Una riserva da attraversare piano.",
      en: "Ponds, old salt pans, an old tuna fishery and a tower by the sea. A reserve to cross slowly.",
      de: "Teiche, alte Salinen, eine alte Thunfischfabrik und ein Turm am Meer. Ein Naturreservat für langsame Schritte.",
    },
  }, null, null),
]

/** I posti dei tour di coppia che ci sono già: sul rilievo portano al tour. */
export const GIA_SUL_SITO = [
  { id: "etna", lon: 14.995, lat: 37.751, name: { it: "Etna", en: "Etna", de: "Ätna" } },
  { id: "aci-trezza", lon: 15.163, lat: 37.562, name: { it: "Aci Trezza", en: "Aci Trezza", de: "Aci Trezza" } },
] satisfies { id: string; lon: number; lat: number; name: T }[]
