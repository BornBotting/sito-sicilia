// Solo nell'anteprima: un tasto per confrontare le due palette sullo stesso punto della pagina.
import "./palette.css"

const NOMI = { fiesta: "Palette: Fiesta", tramonto: "Palette: Sunset" }

export function mostraPalette() {
  if (document.querySelector(".cambia-palette")) return
  const b = document.createElement("button")
  b.type = "button"
  b.className = "cambia-palette"
  const metti = (quale: keyof typeof NOMI) => {
    document.documentElement.dataset.palette = quale
    b.replaceChildren(document.createElement("i"), NOMI[quale])
    b.setAttribute("aria-label", NOMI[quale] + ". Tocca per cambiare")
    try { localStorage.setItem("palette", quale) } catch { /* memoria negata: si riparte dalla prima */ }
  }
  let prima: string | null = null
  try { prima = localStorage.getItem("palette") } catch { /* come sopra */ }
  metti(prima === "tramonto" ? "tramonto" : "fiesta")
  b.addEventListener("click", () => metti(document.documentElement.dataset.palette === "fiesta" ? "tramonto" : "fiesta"))
  document.body.append(b)
}
