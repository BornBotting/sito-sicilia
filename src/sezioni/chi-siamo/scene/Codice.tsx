// Andre programma mentre fuori piove: il codice si scrive accanto, un foglio alla volta.
import { useRef } from "react"
import { Andre } from "@/personaggi/Figure"
import type { Lang } from "@/servizi/lingua"
import { Fermo, Mosso } from "../Fondo"
import type { Scena } from "../scena"
import { useFotogrammi } from "../useFotogrammi"
import stanza from "../sfondi/stanza.svg"
import "./codice.css"

/** La stanza, con la pioggia fuori dalla finestra. */
const Stanza = () => (
  <>
    <Fermo src={stanza} />
    <Mosso>
      {Array.from({ length: 12 }, (_, k) => <path key={k} className="pioggia" d={`M${32 + ((k * 23) % 66)} ${28 + ((k * 31) % 46)}l-3 9`} stroke="#9fc4ee" strokeWidth="1.600" style={{ animationDelay: `${-k * 0.13}s` }} />)}
    </Mosso>
  </>
)

/** Quello che scrive: un foglio alla volta, lettera per lettera. */
const FOGLI: Record<Lang, string[][]> = {
  it: [
    ["<ChiSiamo>", "  <Anna sole />", "  <Andre neve />", "</ChiSiamo>"],
    ["if (nevica) {", "  return tavola", "}", "// scusa, Anna"],
    ["const zaino = [", "  \"acqua\",", "  \"cannoli\",", "] // essenziali"],
    ["// bug aperto:", "// una volpe ha", "// preso la merenda"],
    ["while (anna.fiori)", "  andre.aspetta()", "// da 3 ore"],
    ["git commit -m", "  \"più Sicilia\"", "git push  // Etna"],
  ],
  en: [
    ["<AboutUs>", "  <Anna sun />", "  <Andre snow />", "</AboutUs>"],
    ["if (snowing) {", "  return board", "}", "// sorry, Anna"],
    ["const backpack = [", "  \"water\",", "  \"cannoli\",", "] // essentials"],
    ["// open bug:", "// a fox stole", "// our snack"],
    ["while (anna.flowers)", "  andre.wait()", "// 3 hours now"],
    ["git commit -m", "  \"more Sicily\"", "git push  // Etna"],
  ],
  de: [
    ["<UeberUns>", "  <Anna sonne />", "  <Andre schnee />", "</UeberUns>"],
    ["if (schnee) {", "  return board", "}", "// sorry, Anna"],
    ["const rucksack = [", "  \"wasser\",", "  \"cannoli\",", "] // das Nötigste"],
    ["// offener Bug:", "// Fuchs hat den", "// Snack geklaut"],
    ["while (anna.blumen)", "  andre.warte()", "// seit 3 Stunden"],
    ["git commit -m", "  \"mehr Sizilien\"", "git push  // Etna"],
  ],
}
const COLORI = ["#e9c46a", "#8ecbff", "#ffb48f", "#cdf06a"]

function Editor({ lang }: { lang: Lang }) {
  const box = useRef<HTMLSpanElement>(null)
  useFotogrammi(box, (t, el) => {
    const fogli = FOGLI[lang]
    const foglio = fogli[Math.floor(t / 3200) % fogli.length]
    let lettere = Math.floor((t % 3200) / 38)
    ;[...el.children].forEach((riga, k) => {
      const testo = foglio[k] ?? ""
      const visto = testo.slice(0, Math.max(0, lettere))
      if (riga.textContent !== visto) riga.textContent = visto
      riga.toggleAttribute("data-penna", lettere >= 0 && lettere <= testo.length && testo !== "")
      lettere -= testo.length + 1
    })
  })
  return (
    <span className="editor" ref={box} aria-hidden="true">
      {COLORI.map((c) => <i key={c} style={{ color: c }} />)}
    </span>
  )
}

export const codice: Scena = {
  id: "codice",
  chi: "Andre",
  titolo: { it: "Programmatore", en: "Programmer", de: "Programmierer" },
  testo: { it: "E quando piove programmo: questo sito l'ho fatto io.", en: "And when it rains I code: I built this website.", de: "Und wenn es regnet, programmiere ich: Diese Website ist von mir." },
  dura: 13000,
  disegno: (l) => (
    <>
      <Stanza />
      <span className="sedia" aria-hidden="true" />
      <div className="chi scrive"><Andre /></div>
      <span className="scrivania" aria-hidden="true" />
      <span className="portatile" aria-hidden="true"><b>{"</>"}</b></span>
      <span className="tazza" aria-hidden="true"><i /><i /><i /></span>
      <Editor key={l} lang={l} />
    </>
  ),
}
