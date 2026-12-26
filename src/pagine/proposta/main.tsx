import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@/comuni/stili"
import Proposta from "./Proposta"
import { avviaSegni } from "@/servizi/segna"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Proposta />
  </StrictMode>,
)
avviaSegni()
