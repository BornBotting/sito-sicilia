// Solo nell'anteprima: un bottoncino che fa vedere i segni mentre nascono. Qui niente viene spedito.
import type { Segno } from "@/servizi/segna"

const TESTO = { visita: "visita", clic: "clic", vuoto: "tocco a vuoto", insiste: "insiste", trascina: "trascina", contatto: "contatto", modulo: "modulo", tempo: "tempo" }

export function mostraSegni() {
  const box = document.createElement("details")
  box.className = "segni"
  box.innerHTML = "<summary>Clic segnati: <b>0</b></summary><p>Solo in anteprima: ecco cosa verrebbe contato. Qui non si salva niente.</p><ol></ol>"
  const stile = document.createElement("style")
  stile.textContent = `.segni{position:fixed;right:10px;top:118px;z-index:45;max-width:min(320px,calc(100vw - 96px));background:rgba(42,21,32,.94);color:#fff;border-radius:16px;font-size:12px;line-height:1.4}
.segni summary{cursor:pointer;padding:9px 14px;list-style:none}.segni p{margin:0;padding:0 14px 8px;opacity:.75}
.segni ol{margin:0;padding:0 14px 12px;list-style:none;max-height:38vh;overflow:auto;display:grid;gap:5px}.segni em{font-style:normal;color:#ffb48f}
/* sul telefono coprirebbe la pagina */
@media (max-width:899px){.segni{display:none}}`
  document.head.append(stile)
  document.body.append(box)
  // I tocchi sul bottoncino non vanno contati.
  box.addEventListener("click", (e) => e.stopPropagation())
  const lista = box.querySelector("ol")!
  let n = 0
  window.addEventListener("segno", (e) => {
    const s = (e as CustomEvent<Segno>).detail
    box.querySelector("b")!.textContent = String(++n)
    const li = document.createElement("li")
    const tipo = document.createElement("em")
    tipo.textContent = TESTO[s.tipo]
    li.append(tipo, " " + s.nome + (s.valore ? " (" + s.valore + " s)" : ""))
    lista.prepend(li)
    if (lista.children.length > 60) lista.lastChild!.remove()
  })
}
