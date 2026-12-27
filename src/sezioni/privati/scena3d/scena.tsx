// Le scene 3D: si preparano appena la pagina è caricata e si disegnano solo mentre si vedono.
import { useEffect, useState, type RefObject } from "react"
import { DEBOLE } from "@/servizi/leggero"

/** Vero solo mentre l'elemento si vede: una scena 3D si disegna solo allora. */
export function useVicinanza(el: RefObject<HTMLElement>) {
  const [visibile, setVisibile] = useState(false)
  useEffect(() => {
    const occhio = new IntersectionObserver((e) => setVisibile(e[e.length - 1].isIntersecting))
    occhio.observe(el.current!)
    return () => occhio.disconnect()
  }, [el])
  return { visibile }
}

/** Una pausa breve, perché la pagina resti pronta al tocco mentre si costruisce una scena. */
export const respiro = () => new Promise<void>((ok) => setTimeout(ok))
/** I dispositivi deboli disegnano un fotogramma su due. Vero = questo si salta. */
export const daSaltare = (adesso: number, ultimo: number) => DEBOLE && adesso - ultimo < 30

/** Se per un po' i fotogrammi sono lenti, abbassa la nitidezza della scena. */
export function regolatore(scena: { qualita: number }, rimisura: () => void) {
  let ultimo = 0, lenti = 0
  return (adesso: number) => {
    lenti = ultimo && adesso - ultimo > (DEBOLE ? 48 : 30) ? lenti + 1 : Math.max(0, lenti - 1)
    ultimo = adesso
    if (lenti < 24 || scena.qualita <= 0.5) return
    scena.qualita *= 0.8
    lenti = 0
    rimisura()
  }
}

/** La figura ferma sotto una scena 3D: si vede subito, mentre la scena si scarica. Le figure stanno in public/scene. */
export function Sfondo({ nome }: { nome: "sicilia" | "etna" }) {
  const base = import.meta.env.BASE_URL + "scene/" + nome
  return (
    <picture className="pv-sfondo">
      <source media="(min-width: 700px)" srcSet={base + "-pc.webp"} />
      <img src={base + "-tel.webp"} alt="" decoding="async" />
    </picture>
  )
}
