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
