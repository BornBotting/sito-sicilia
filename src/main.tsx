import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "./App"
import { avviaSegni } from "./segna"
import "./index.css"
import "./nuove.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
avviaSegni()
