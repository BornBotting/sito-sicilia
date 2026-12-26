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
