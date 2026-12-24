import { lazy, StrictMode, Suspense } from "react"
import { createRoot } from "react-dom/client"
import App from "./App"
import { avviaLeggero } from "./leggero"
import { avviaSegni } from "./segna"
import "./index.css"
import "./nuove.css"

// Anna e Andre in piccolo: un'idea da provare, per ora solo nell'anteprima.
const Guide = import.meta.env.VITE_ANTEPRIMA === "1" ? lazy(() => import("./anteprima/guide/Guide")) : null

avviaLeggero()
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    {Guide && (
      <Suspense>
        <Guide />
      </Suspense>
    )}
  </StrictMode>,
)
avviaSegni()
