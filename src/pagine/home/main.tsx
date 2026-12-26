import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@/comuni/stili"
import "./home.css"
import { Piccoli, PICCOLI, tieniSpazio } from "@/personaggi/guide/Piccoli"
import { avviaLeggero } from "@/servizi/leggero"
import { avviaSegni } from "@/servizi/segna"
import Home from "./Home"

if (PICCOLI) tieniSpazio()
avviaLeggero()
// La pagina compare con i suoi caratteri già pronti: se arrivano dopo, le scritte cambiano forma davanti agli occhi.
// Con una rete lenta non si aspetta più di tanto.
const caratteri = document.fonts ? Promise.all(['600 30px "Fraunces Variable"', '400 17px "Outfit Variable"'].map((c) => document.fonts.load(c))) : Promise.resolve()
const mostra = () => createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Home />
    {PICCOLI && <Piccoli />}
  </StrictMode>,
)
void Promise.race([caratteri.catch(() => {}), new Promise((ok) => setTimeout(ok, 1200))]).then(mostra)
avviaSegni()
