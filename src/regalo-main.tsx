import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import Regalo from "./Regalo"
import { avviaSegni } from "./segna"
import "./index.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Regalo />
  </StrictMode>,
)
avviaSegni()
