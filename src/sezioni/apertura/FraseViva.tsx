// Parte del titolo che cambia da sola: la larghezza scivola, le lettere vecchie sfumano via e le nuove si posano.
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import "./frase-viva.css"

export function FraseViva({ phrases, reduced }: { phrases: string[]; reduced: boolean }) {
  const [i, setI] = useState(0)
  const [prev, setPrev] = useState(-1)
  const [widths, setWidths] = useState<number[]>([])
  const wrap = useRef<HTMLSpanElement>(null)
  const measure = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const m = measure.current
    if (!m) return
    const read = () => setWidths(Array.from(m.children).map((c) => (c as HTMLElement).getBoundingClientRect().width))
    // Cambia con lo schermo, con i caratteri scaricati e con la misura decisa da useUnaRiga
    const ro = new ResizeObserver(read)
    ro.observe(m)
    return () => ro.disconnect()
  }, [phrases])

  useEffect(() => {
    if (reduced || phrases.length < 2) return
    let visible = true
    const io = new IntersectionObserver((es) => (visible = es[0]?.isIntersecting ?? true))
    if (wrap.current) io.observe(wrap.current)
    const t = window.setInterval(() => {
      if (!visible || document.hidden) return
      setI((c) => {
        setPrev(c)
        return (c + 1) % phrases.length
      })
    }, 3200)
    return () => {
      window.clearInterval(t)
      io.disconnect()
    }
  }, [reduced, phrases.length])

  const letters = (s: string, out: boolean) =>
    s.split("").map((ch, k) => (
      <span key={k} className="mp-ch" style={{ animationDelay: (out ? k * 12 : 400 + k * 30) + "ms" }}>
        {ch}
      </span>
    ))

  return (
    <span className="mp" ref={wrap} style={widths[i] ? { width: widths[i] } : undefined}>
      <span className="mp-measure" ref={measure} aria-hidden="true">
        {phrases.map((p) => (
          <span key={p}>{p}</span>
        ))}
      </span>
      {prev >= 0 && prev !== i && (
        <span key={"o" + prev + "-" + i} data-out="" aria-hidden="true">
          {letters(phrases[prev], true)}
        </span>
      )}
      <span key={"i" + i} data-in={prev >= 0 ? "" : undefined}>
        {prev >= 0 ? letters(phrases[i], false) : phrases[i]}
      </span>
    </span>
  )
}
