// Le lingue del sito: i tipi, la traduzione di un testo e la lingua scelta da chi guarda.
import { useEffect, useState } from "react"

export type Lang = "it" | "en" | "de"
export const LANGS: Lang[] = ["it", "en", "de"]
/** Un testo nelle tre lingue insieme, così una traduzione mancante si vede subito. */
export type T = Record<Lang, string>

/** Come si scrivono date e numeri in ogni lingua. */
export const LOCALE: Record<Lang, string> = { it: "it-IT", en: "en-GB", de: "de-DE" }

/** Il testo nella lingua l. */
export const tr = (t: T, l: Lang) => t[l] || t.it

/** La lingua con cui si comincia: dal link (?lang=en), poi dall'ultima scelta, poi dal browser. */
function linguaIniziale(): Lang {
  const asked = new URLSearchParams(location.search).get("lang") as Lang | null
  if (asked && LANGS.includes(asked)) return asked
  try {
    const saved = localStorage.getItem("lang") as Lang | null
    if (saved && LANGS.includes(saved)) return saved
  } catch {
    /* localStorage non disponibile */
  }
  const nav = (navigator.language || "it").slice(0, 2) as Lang
  return LANGS.includes(nav) ? nav : "it"
}

/** Lingua corrente; tiene allineati titolo e descrizione della pagina. */
export function useLingua(title: T, desc: T) {
  const [l, setL] = useState<Lang>(linguaIniziale)
  useEffect(() => {
    document.documentElement.lang = l
    document.title = tr(title, l)
    document.querySelector('meta[name="description"]')?.setAttribute("content", tr(desc, l))
    ricordaLingua(l)
  }, [l, title, desc])
  return [l, setL] as const
}

/** La prossima pagina si aprirà in questa lingua. */
export function ricordaLingua(l: Lang) {
  try {
    localStorage.setItem("lang", l)
  } catch {
    /* localStorage non disponibile */
  }
}
