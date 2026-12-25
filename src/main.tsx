import { lazy, StrictMode, Suspense } from "react"
import { createRoot } from "react-dom/client"
import App from "./App"
import { avviaLeggero } from "./leggero"
import { avviaSegni } from "./segna"
import "./index.css"
import "./nuove.css"

// Anna e Andre in piccolo: per ora solo nell'anteprima ("1") e nella pagina di prova online ("online").
const Guide = import.meta.env.VITE_ANTEPRIMA ? lazy(() => import("./anteprima/guide/Guide")) : null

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
