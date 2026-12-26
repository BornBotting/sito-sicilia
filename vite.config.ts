import { fileURLToPath, URL } from "node:url"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import { pagineTour } from "./scripts/pagine"
import { PAGINE_PRONTE } from "./src/dati/config"

// Su Google non devono finire le versioni di prova (VITE_ANTEPRIMA=online, cartelle prova/ e prova-b/ del sito)
// né le pagine non ancora pronte. Vale anche per le pagine dei tour, che nascono da tour.html.
const nascoste: Plugin = {
  name: "nascoste",
  transformIndexHtml: (html, { filename }) =>
    process.env.VITE_ANTEPRIMA === "online" || (!PAGINE_PRONTE && !filename.endsWith("/index.html")) ? html.replace("<head>", '<head>\n    <meta name="robots" content="noindex, nofollow" />') : html,
}

// Apertura senza lampi: gli stili stanno in fondo alla pagina, così il viola di attesa si vede subito invece del bianco,
// e i due caratteri partono con la pagina invece che dopo il programma.
const apertura: Plugin = {
  name: "apertura",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(html, { bundle, filename }) {
      if (!filename.endsWith("/index.html") || !bundle) return html
      const caratteri = Object.keys(bundle).filter((f) => /(fraunces-latin-opsz|outfit-latin-wght)-normal.*\.woff2$/.test(f))
      const stili: string[] = []
      html = html.replace(/\s*<link rel="stylesheet"[^>]*>/g, (x) => (stili.push(x.trim()), ""))
      return html
        .replace("    <style>", caratteri.map((f) => `    <link rel="preload" as="font" type="font/woff2" crossorigin href="./${f}" />\n`).join("") + "    <style>")
        .replace("</body>", stili.map((x) => "  " + x + "\n  ").join("") + "</body>")
    },
  },
}

export default defineConfig({
  // Scritto qui così, senza anteprima, il suo codice e le sue copie restano fuori dal sito pubblicato.
  define: { "import.meta.env.VITE_ANTEPRIMA": JSON.stringify(process.env.VITE_ANTEPRIMA ?? "") },
  base: "./",
  plugins: [react(), pagineTour(), nascoste, apertura],
  // tour.html è il modello delle pagine dei tour, create da scripts/pagine.ts.
  build: { rollupOptions: { input: ["index.html", "proposta.html", "regalo.html", "tour.html"] } },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
})
