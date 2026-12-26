import { useEffect } from "react"

/** I pezzi con data-rv compaiono quando entrano nello schermo (lo stile è in base.css). Da chiamare una volta per pagina. */
export function useComparsa() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll("[data-rv]"))
    if (!("IntersectionObserver" in window)) return items.forEach((x) => x.setAttribute("data-in", ""))
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es)
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "")
            io.unobserve(e.target)
          }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    )
    items.forEach((x) => io.observe(x))
    return () => io.disconnect()
  }, [])
}
