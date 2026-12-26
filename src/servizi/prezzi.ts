// Come si scrive un prezzo, ovunque nel sito. Le cifre stanno in src/dati; finché non sono decise si vede il segnaposto.
import { PREZZI_DECISI, SEGNAPOSTO } from "@/dati/config"
import { ui } from "@/dati/testi"
import { LOCALE, tr, type Lang } from "./lingua"

/** La cifra, o il segnaposto finché i prezzi non sono decisi (PREZZI_DECISI in src/dati/config.ts). */
export const euro = (n: number, l: Lang) => (PREZZI_DECISI ? n.toLocaleString(LOCALE[l]) : SEGNAPOSTO) + " €"

/** "da 219 €", oppure "su preventivo" quando il tour non ha un prezzo. */
export const daEuro = (n: number | null, l: Lang) => (n ? tr(ui.from, l) + " " + euro(n, l) : tr(ui.onRequest, l))
