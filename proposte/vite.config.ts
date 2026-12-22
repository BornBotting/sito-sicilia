// Costruisce una proposta di design alla volta: PROPOSTA=etna npm run proposte
// Restano fuori dal sito pubblicato: "npm run build" non le tocca.
import { fileURLToPath } from "node:url"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const nome = process.env.PROPOSTA ?? "etna"
const qui = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  root: qui("./" + nome),
  base: "./",
  publicDir: false,
  plugins: [react()],
  server: { fs: { allow: [qui("..")] } },
  build: { outDir: qui("../dist-proposte/" + nome), emptyOutDir: true, assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
})
