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
