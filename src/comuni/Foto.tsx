// Foto servita nella dimensione giusta per lo schermo. Le versioni leggere le crea scripts/foto.mjs.
import type { ImgHTMLAttributes } from "react"

const WIDTHS = [480, 960, 1600]

/** src = percorso del JPG in public/foto. sizes = larghezza a cui viene mostrata (attributo sizes di <img>). */
export function Foto({ src, sizes, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { src: string; sizes: string }) {
  const base = src.replace(/([^/]+)\.jpe?g$/i, "web/$1")
  const misure = (tipo: string) => WIDTHS.map((w) => base + "-" + w + "." + tipo + " " + w + "w").join(", ")
  return (
    <picture style={{ display: "contents" }}>
      <source type="image/avif" srcSet={misure("avif")} sizes={sizes} />
      <img srcSet={misure("webp")} sizes={sizes} src={src} {...rest} />
    </picture>
  )
}
