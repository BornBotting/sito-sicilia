// Prepara versioni leggere (AVIF, e WebP per i telefoni più vecchi, in tre larghezze) di tutte le foto di public/foto in public/foto/web.
// Parte da sola prima di "npm run dev" e "npm run build": per cambiare una foto basta sostituire il JPG.
import { mkdir, readdir, rm, stat } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import path from "node:path"
import sharp from "sharp"

const src = fileURLToPath(new URL("../public/foto/", import.meta.url))
const out = path.join(src, "web")
// Le stesse larghezze di src/components/Foto.tsx.
const WIDTHS = [480, 960, 1600]

await mkdir(out, { recursive: true })
const files = (await readdir(src)).filter((f) => /\.jpe?g$/i.test(f))
// Si rifanno solo le foto cambiate; quelle tolte spariscono anche da qui.
const nomi = files.map((f) => path.parse(f).name)
for (const f of await readdir(out)) if (!nomi.includes(f.replace(/-\d+\.\w+$/, ""))) await rm(path.join(out, f))
const eta = async (f) => (await stat(f).catch(() => null))?.mtimeMs ?? 0
const daFare = async (f, w, tipo) => (await eta(path.join(out, path.parse(f).name + "-" + w + "." + tipo))) < (await eta(path.join(src, f)))
await Promise.all(
  files.flatMap((f) =>
    WIDTHS.map(async (w) => {
      const foto = sharp(path.join(src, f)).rotate().resize({ width: w, withoutEnlargement: true })
      const nome = path.join(out, path.parse(f).name + "-" + w)
      if (await daFare(f, w, "avif")) await foto.clone().avif({ quality: 48, effort: 4 }).toFile(nome + ".avif")
      if (await daFare(f, w, "webp")) await foto.clone().webp({ quality: 68 }).toFile(nome + ".webp")
    }),
  ),
)
console.log("Foto leggere pronte: " + files.length)
