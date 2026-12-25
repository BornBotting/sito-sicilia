import { fileURLToPath, URL } from "node:url"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { pagineTour } from "./scripts/pagine"

// La pagina di prova online (VITE_ANTEPRIMA=online, cartella prova/ del sito) non deve finire su Google.
const prova = {
  name: "prova",
  transformIndexHtml: (html: string) => (process.env.VITE_ANTEPRIMA === "online" ? html.replace("<head>", '<head>\n    <meta name="robots" content="noindex, nofollow" />') : html),
}

export default defineConfig({
  // Scritto qui così, senza anteprima, il suo codice e le sue copie restano fuori dal sito pubblicato.
  define: { "import.meta.env.VITE_ANTEPRIMA": JSON.stringify(process.env.VITE_ANTEPRIMA ?? "") },
  base: "./",
  plugins: [react(), pagineTour(), prova],
  // tour.html è il modello delle pagine dei tour, create da scripts/pagine.ts.
  build: { rollupOptions: { input: ["index.html", "proposta.html", "regalo.html", "tour.html"] } },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
})
