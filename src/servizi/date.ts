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
