// Prepara versioni leggere (WebP, tre larghezze) di tutte le foto di public/foto in public/foto/web.
// Parte da sola prima di "npm run dev" e "npm run build": per cambiare una foto basta sostituire il JPG.
import { mkdir, readdir, rm } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import path from "node:path"
import sharp from "sharp"

const src = fileURLToPath(new URL("../public/foto/", import.meta.url))
const out = path.join(src, "web")
// Le stesse larghezze di src/components/Foto.tsx.
const WIDTHS = [480, 960, 1600]

await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })
const files = (await readdir(src)).filter((f) => /\.jpe?g$/i.test(f))
await Promise.all(
  files.flatMap((f) =>
    WIDTHS.map((w) =>
      sharp(path.join(src, f))
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 68 })
        .toFile(path.join(out, path.parse(f).name + "-" + w + ".webp")),
    ),
  ),
)
console.log("Foto leggere pronte: " + files.length)
