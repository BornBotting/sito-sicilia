import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import "@/comuni/stili"
import { COUPLE_TOURS } from "@/dati/tour"
import { LANGS, ricordaLingua, type Lang } from "@/servizi/lingua"
import Tour from "./Tour"
import { avviaSegni } from "@/servizi/segna"

// Online tour e lingua sono scritti nella pagina; con "npm run dev" si scelgono dal link: tour.html?id=alba-etna&lang=en
const root = document.getElementById("root")!
const q = new URLSearchParams(location.search)
const lang = (root.dataset.lang || LANGS.find((x) => x === q.get("lang")) || "it") as Lang
const tour = COUPLE_TOURS.find((t) => t.id === (root.dataset.tour || q.get("id"))) || COUPLE_TOURS[0]
ricordaLingua(lang)

const page = (
  <StrictMode>
    <Tour tour={tour} lang={lang} />
  </StrictMode>
)
if (root.dataset.tour) hydrateRoot(root, page)
else createRoot(root).render(page)
avviaSegni()
