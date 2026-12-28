// Disegna le parti ferme delle vignette di Chi siamo (scripts/vignette/Fermi.tsx) in src/sezioni/chi-siamo/sfondi: un'immagine per vignetta,
// così il telefono la carica e la dipinge una volta sola. Da rifare a mano dopo una modifica: npm run vignette.
import { writeFile } from "node:fs/promises"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { createServer } from "vite"

const server = await createServer({ configFile: false, appType: "custom", server: { middlewareMode: true }, logLevel: "error", optimizeDeps: { noDiscovery: true } })
const fermi = await server.ssrLoadModule("/scripts/vignette/Fermi.tsx")
const nomi = { Tenda: "tenda", Faraglioni: "faraglioni", Prato: "prato", Sentiero: "sentiero", Cratere: "cratere", CratereDavanti: "cratere-davanti", Stanza: "stanza" }
for (const [pezzo, nome] of Object.entries(nomi))
  await writeFile(new URL(`../src/sezioni/chi-siamo/sfondi/${nome}.svg`, import.meta.url), renderToStaticMarkup(createElement(fermi[pezzo])).replace(/(\d\.\d\d)\d+/g, "$1") + "\n")
await server.close()
console.log("Sfondi pronti: " + Object.values(nomi).join(", "))
