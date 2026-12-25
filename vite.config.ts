import { fileURLToPath, URL } from "node:url"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import { pagineTour } from "./scripts/pagine"

// La pagina di prova online (VITE_ANTEPRIMA=online, cartella prova/ del sito) non deve finire su Google.
const prova = {
  name: "prova",
  transformIndexHtml: (html: string) => (process.env.VITE_ANTEPRIMA === "online" ? html.replace("<head>", '<head>\n    <meta name="robots" content="noindex, nofollow" />') : html),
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
  plugins: [react(), pagineTour(), prova, apertura],
  // tour.html è il modello delle pagine dei tour, create da scripts/pagine.ts.
  build: { rollupOptions: { input: ["index.html", "proposta.html", "regalo.html", "tour.html"] } },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
})
