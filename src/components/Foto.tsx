// Foto servita nella dimensione giusta per lo schermo. Le versioni leggere le crea scripts/foto.mjs.
import type { ImgHTMLAttributes } from "react"

const WIDTHS = [480, 960, 1600]

/** src = percorso del JPG in public/foto. sizes = larghezza a cui viene mostrata (attributo sizes di <img>). */
export function Foto({ src, sizes, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { src: string; sizes: string }) {
  const base = src.replace(/([^/]+)\.jpe?g$/i, "web/$1")
  return <img srcSet={WIDTHS.map((w) => base + "-" + w + ".webp " + w + "w").join(", ")} sizes={sizes} src={src} {...rest} />
}
