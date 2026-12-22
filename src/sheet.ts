// Legge le uscite di gruppo dal calendario dell'app escursioni (CALENDAR in config.ts)
// oppure, se il calendario non è impostato, da un Google Sheet pubblicato come CSV.
// Colonne (la prima riga del foglio, maiuscole e accenti non contano):
//   nome · descrizione · data · ora · durata · difficolta · prezzo · posti · foto · visibile
// data: 29/12/2026 oppure 2026-12-29 · prezzo: 25 · posti: numero rimasto, vuoto = non mostrato
// visibile: "no" nasconde la riga, qualsiasi altro valore (anche vuoto) la mostra.
import { CALENDAR, GROUP_SHEET_CSV } from "./config"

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
export function parseCsv(src: string): string[][] {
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

export function toOutings(rows: string[][], today = new Date()): Outing[] {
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
export function fromCalendar(events: SiteEvent[], today = new Date()): Outing[] {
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

export async function loadOutings(): Promise<{ outings: Outing[]; sample: boolean }> {
  if (import.meta.env.VITE_ANTEPRIMA === "1") {
    const { USCITE } = await import("./anteprima/uscite")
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
