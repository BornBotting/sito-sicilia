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
