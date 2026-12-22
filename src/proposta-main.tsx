import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import Proposta from "./Proposta"
import "./index.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Proposta />
  </StrictMode>,
)
