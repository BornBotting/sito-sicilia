// Lingua del sito: dal link (?lang=en), poi dall'ultima scelta, poi dal browser.
import { useEffect, useState } from "react"
import { LANGS, tr, type Lang, type T } from "./i18n"

function startLang(): Lang {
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
export function useLang(title: T, desc: T) {
  const [l, setL] = useState<Lang>(startLang)
  useEffect(() => {
    document.documentElement.lang = l
    document.title = tr(title, l)
    document.querySelector('meta[name="description"]')?.setAttribute("content", tr(desc, l))
    try {
      localStorage.setItem("lang", l)
    } catch {
      /* ignora */
    }
  }, [l, title, desc])
  return [l, setL] as const
}
