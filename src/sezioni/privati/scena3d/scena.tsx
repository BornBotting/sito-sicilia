// Quando accendere una scena 3D: si scarica poco prima di comparire e si disegna solo mentre si vede.
import { useEffect, useState, type RefObject } from "react"
import { DEBOLE } from "@/servizi/leggero"

/** vicina = è ora di scaricare la scena; visibile = è ora di disegnarla. */
export function useVicinanza(el: RefObject<HTMLElement>) {
  const [vicina, setVicina] = useState(false)
  const [visibile, setVisibile] = useState(false)
  useEffect(() => {
    let vivo = true
    const a = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return
      a.disconnect()
      // Prima l'apertura del sito: la scena si scarica quando la pagina è a posto e il telefono ha respiro.
      const via = () => ("requestIdleCallback" in window ? requestIdleCallback(() => vivo && setVicina(true), { timeout: 2500 }) : setTimeout(() => vivo && setVicina(true), 300))
      if (document.readyState === "complete") via()
      else window.addEventListener("load", via, { once: true })
    }, { rootMargin: "700px 0px" })
    const b = new IntersectionObserver((e) => setVisibile(e[e.length - 1].isIntersecting))
    a.observe(el.current!)
    b.observe(el.current!)
    return () => {
      vivo = false
      a.disconnect()
      b.disconnect()
    }
  }, [el])
  return { vicina, visibile }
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
