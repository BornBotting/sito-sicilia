// Quello che il modulo sa prenotare: i tour di coppia e i luoghi del resto della Sicilia, in coppia o con una guida sola.
import { LUOGHI } from "@/dati/luoghi"
import { COUPLE_TOURS, type CoupleTour } from "@/dati/tour"

export type Voce = Pick<CoupleTour, "id" | "name" | "price" | "custom" | "variants" | "fromDay" | "sun">
export const IN_COPPIA: Voce[] = [...COUPLE_TOURS, ...LUOGHI.map((p) => ({ id: p.id, name: p.name, price: p.coppia }))]
export const CON_UNA_GUIDA: Voce[] = LUOGHI.map((p) => ({ id: p.id, name: p.name, price: p.privato }))
