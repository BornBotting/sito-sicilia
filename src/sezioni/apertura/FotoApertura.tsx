// La foto di copertina, ferma. Su computer, dove è più stretta dello schermo, i lati li riempie la stessa foto sfocata.
import { forwardRef, useState } from "react"
import { Foto } from "@/comuni/Foto"

export const FotoApertura = forwardRef<HTMLDivElement, { src: string; alt: string; focus: string }>(function FotoApertura({ src, alt, focus }, ref) {
  /** La foto è arrivata: da qui sfuma dal colore di fondo invece di comparire di colpo. */
  const [arrivata, setArrivata] = useState(false)
  const pronta = () => setArrivata(true)
  return (
    <div className="hero-media">
      <div className="hero-pan" ref={ref} data-arrivata={arrivata ? "" : undefined}>
        <Foto className="hero-fill" src={src} sizes="200px" alt="" loading="lazy" decoding="async" />
        <Foto className="hero-img" src={src} sizes="(max-width: 899px) 110vw, 60vw" alt={alt} style={{ objectPosition: focus }} onLoad={pronta} onError={pronta} fetchPriority="high" decoding="async" />
      </div>
      <div className="hero-shade" />
    </div>
  )
})
