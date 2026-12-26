// Plugin di Vite: dopo il build crea una pagina HTML per ogni tour di coppia in ogni lingua, partendo da tour.html,
// con titolo, anteprima per i link e contenuto già scritti (così Google e WhatsApp li leggono), più sitemap.xml.
import { readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import react from "@vitejs/plugin-react"
import { build, type Plugin } from "vite"
import { PAGINE_PRONTE, SITE } from "../src/dati/config"

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

export function pagineTour(): Plugin {
  let out = "dist"
  let root = ""
  return {
    name: "pagine-tour",
    configResolved(c) {
      root = c.root
      out = path.resolve(c.root, c.build.outDir)
    },
    transformIndexHtml: (html) => html.replaceAll("%SITE%", SITE),
    closeBundle: {
      sequential: true,
      async handler() {
        const tmp = path.join(root, "node_modules/.pagine-tour")
        await build({
          root,
          configFile: false,
          base: "./",
          logLevel: "warn",
          plugins: [react()],
          resolve: { alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) } },
          build: { ssr: "src/pagine/tour/statico.tsx", outDir: tmp, emptyOutDir: true, copyPublicDir: false, rollupOptions: { output: { entryFileNames: "pagine.mjs" } } },
        })
        const { pages } = (await import(pathToFileURL(path.join(tmp, "pagine.mjs")).href + "?" + Date.now())) as typeof import("../src/pagine/tour/statico")
        const template = await readFile(path.join(out, "tour.html"), "utf8")
        for (const p of pages) {
          const head = [
            `<title>${esc(p.title)}</title>`,
            `<meta name="description" content="${esc(p.desc)}" />`,
            `<meta property="og:title" content="${esc(p.title)}" />`,
            `<meta property="og:description" content="${esc(p.desc)}" />`,
            `<meta property="og:image" content="${SITE + p.img}" />`,
            `<link rel="canonical" href="${SITE + p.file}" />`,
            ...p.others.map((o) => `<link rel="alternate" hreflang="${o.lang}" href="${SITE + o.file}" />`),
            `<script type="application/ld+json">${JSON.stringify(p.data).replace(/</g, "\\u003c")}</script>`,
          ].join("\n    ")
          const html = template
            .replace('<html lang="it">', () => `<html lang="${p.lang}">`)
            .replace(/<!-- testa -->[\s\S]*<!-- \/testa -->/, () => head)
            .replace('<div id="root"></div>', () => `<div id="root" data-tour="${p.id}" data-lang="${p.lang}">${p.html}</div>`)
          await writeFile(path.join(out, p.file), html)
        }
        await rm(path.join(out, "tour.html"))
        const urls = ["", ...(PAGINE_PRONTE ? ["proposta.html", "regalo.html", ...pages.map((p) => p.file)] : [])]
        await writeFile(
          path.join(out, "sitemap.xml"),
          '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map((u) => `  <url><loc>${SITE + u}</loc></url>\n`).join("") + "</urlset>\n",
        )
        console.log("Pagine dei tour create: " + pages.length)
      },
    },
  }
}
