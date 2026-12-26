import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@/comuni/stili"
import Regalo from "./Regalo"
import { avviaSegni } from "@/servizi/segna"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Regalo />
  </StrictMode>,
)
avviaSegni()
