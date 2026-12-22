import { fileURLToPath, URL } from "node:url"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { pagineTour } from "./scripts/pagine"

export default defineConfig({
  // Scritto qui così, senza anteprima, il suo codice e le sue copie restano fuori dal sito pubblicato.
  define: { "import.meta.env.VITE_ANTEPRIMA": JSON.stringify(process.env.VITE_ANTEPRIMA ?? "") },
  base: "./",
  plugins: [react(), pagineTour()],
  // tour.html è il modello delle pagine dei tour, create da scripts/pagine.ts.
  build: { rollupOptions: { input: ["index.html", "proposta.html", "regalo.html", "tour.html"] } },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
})
