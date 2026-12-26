// Scrive il documento di progetto: prende il testo di docs/SDD.testo.md e al posto di {{codice: file...}} mette il codice com'è adesso.
// Esce in docs/SDD.md (nel repository) e docs/SDD.html (un file solo, si legge senza rete; non si salva nel repository).
// {{elenco: file o cartelle/}} nomina i file senza riportarli: immagini e file generati.
// Si ferma se un file del progetto non compare da nessuna parte o compare due volte. Con --controlla dice solo se SDD.md è rimasto indietro.
import { execFileSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"

const TESTO = "docs/SDD.testo.md"
const USCITA = "docs/SDD.md"
const tutti = [...new Set(execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" }).split("\0"))].filter((f) => f && f !== USCITA)

const visti = new Map()
const vedi = (f) => visti.set(f, (visti.get(f) ?? 0) + 1)
const voci = (s) => s.trim().split(/\s+/)
const sotto = (v) => tutti.filter((f) => (v.endsWith("/") ? f.startsWith(v) : f === v))
const leggi = (f) => readFileSync(f, "utf8").replace(/\r\n/g, "\n").replace(/\n+$/, "")
const peso = (f) => {
  const b = readFileSync(f).length
  return b < 1024 ? b + " B" : Math.round(b / 1024) + " KB"
}

/** Il testo a pezzi: { testo } oppure { file, codice }. */
const pezzi = []
for (const p of readFileSync(TESTO, "utf8").split(/^(\{\{(?:codice|elenco): .+\}\})$/m)) {
  const [, tipo, resto] = p.match(/^\{\{(codice|elenco): (.+)\}\}$/) ?? []
  if (!tipo) {
    pezzi.push({ testo: p })
    continue
  }
  for (const v of voci(resto)) {
    const file = sotto(v)
    if (!file.length) throw new Error("Nel documento c'è un file che non esiste: " + v)
    file.forEach(vedi)
    if (tipo === "codice") pezzi.push(...file.map((f) => ({ file: f, codice: leggi(f) })))
    else pezzi.push({ testo: file.map((f) => `- \`${f}\` (${f.startsWith("docs/SDD") ? "questo documento" : peso(f)})`).join("\n") + "\n" })
  }
}
const mancano = tutti.filter((f) => !visti.has(f))
const doppi = [...visti].filter(([, n]) => n > 1).map(([f]) => f)
if (mancano.length || doppi.length) {
  console.error([mancano.length && "Mancano nel documento:\n  " + mancano.join("\n  "), doppi.length && "Compaiono due volte:\n  " + doppi.join("\n  ")].filter(Boolean).join("\n"))
  process.exit(1)
}

/* ---------- Markdown ---------- */
const LINGUA = { mjs: "js", yml: "yaml", gitignore: "text" }
const md =
  pezzi
    .map((p) => {
      if (!p.file) return p.testo
      const est = p.file.split(".").pop()
      // Il recinto è più lungo di qualsiasi fila di apici nel codice, così non si chiude prima.
      const recinto = "`".repeat(Math.max(3, ...[...p.codice.matchAll(/`+/g)].map((m) => m[0].length + 1)))
      return `\n**\`${p.file}\`**\n\n${recinto}${LINGUA[est] ?? est}\n${p.codice}\n${recinto}\n`
    })
    .join("")
    .replace(/\n{4,}/g, "\n\n\n")
    .trimEnd() + "\n"

if (process.argv.includes("--controlla")) {
  const uguale = readFileSync(USCITA, "utf8") === md
  console.log(uguale ? "Il documento è aggiornato." : "Il documento è rimasto indietro: npm run sdd")
  process.exit(uguale ? 0 : 1)
}
writeFileSync(USCITA, md)

/* ---------- pagina unica ---------- */
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const riga = (s) =>
  esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
const indice = []

/** Solo il Markdown che usa SDD.testo.md: titoli, elenchi, tabelle, blocchi, paragrafi. */
function html(testo) {
  const r = testo.split("\n")
  let out = ""
  for (let i = 0; i < r.length; i++) {
    const t = r[i].match(/^(#+) (.+)/)
    if (t) {
      const id = "s" + indice.length
      indice.push({ id, livello: t[1].length, nome: t[2] })
      out += `<h${t[1].length} id="${id}">${riga(t[2])}</h${t[1].length}>`
    } else if (r[i].startsWith("```")) {
      const b = []
      while (!r[++i].startsWith("```")) b.push(r[i])
      out += `<pre class="schema">${esc(b.join("\n"))}</pre>`
    } else if (r[i].startsWith("|")) {
      const celle = (s) => s.slice(1, -1).split("|").map((c) => riga(c.trim()))
      const testa = celle(r[i++])
      const nomi = testa.map((c) => c.replace(/<[^>]+>/g, ""))
      out += `<div class="tab"><table><tr>${testa.map((c) => `<th>${c}</th>`).join("")}</tr>`
      while (r[i + 1]?.startsWith("|")) out += `<tr>${celle(r[++i]).map((c, k) => `<td data-c="${nomi[k]}">${c}</td>`).join("")}</tr>`
      out += "</table></div>"
    } else if (/^(- |\d+\. )/.test(r[i])) {
      const o = /^\d/.test(r[i]) ? "ol" : "ul"
      out += `<${o}><li>${riga(r[i].replace(/^(- |\d+\. )/, ""))}</li>`
      while (/^(- |\d+\. )/.test(r[i + 1] ?? "")) out += `<li>${riga(r[++i].replace(/^(- |\d+\. )/, ""))}</li>`
      out += `</${o}>`
    } else if (r[i].trim()) out += `<p>${riga(r[i])}</p>`
  }
  return out
}
// Il titolo sta in cima alla pagina, prima dell'indice.
const corpo = pezzi
  .map((p) =>
    p.file
      ? `<details data-file="${esc(p.file)}"><summary><code>${esc(p.file)}</code><small>${p.codice.split("\n").length} righe</small></summary><button type="button">Copia</button><pre>${esc(p.codice)}</pre></details>`
      : html(p.testo),
  )
  .join("\n")
const oggi = new Date().toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" })
writeFileSync(
  "docs/SDD.html",
  `<!DOCTYPE html>
<html lang="it"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Anna e Andre: documento di progetto</title>
<style>
:root{--vino:#3b1e2e;--panna:#fbf3ea;--lava:#b8431c;--filo:#e2d3c4}
*{box-sizing:border-box}html{scroll-padding-top:4.5rem}
body{margin:0;background:var(--panna);color:var(--vino);font:16px/1.6 system-ui,sans-serif}
main{max-width:58rem;margin:0 auto;padding:1.5rem 1.1rem 6rem}
h1,h2,h3{font-family:Georgia,serif;line-height:1.2;text-wrap:balance}h1{font-size:2.1rem}h2{font-size:1.65rem;margin:3.5rem 0 .8rem;padding-top:1rem;border-top:1px solid var(--filo)}h3{font-size:1.25rem;margin:2.4rem 0 .5rem}h4{margin:1.8rem 0 .4rem;font-size:1.05rem}
p,li{max-width:68ch;overflow-wrap:anywhere}code,pre{font-family:ui-monospace,Consolas,monospace;font-size:.86em}p code,li code,td code{background:#f1e4d6;padding:.1em .3em;border-radius:4px}
.tab{overflow-x:auto;margin:1rem 0}table{border-collapse:collapse;min-width:34rem;width:100%;font-size:.93rem}th,td{text-align:left;vertical-align:top;padding:.55rem .8rem .55rem 0;border-bottom:1px solid var(--filo)}
pre{margin:0;padding:1rem;overflow:auto;background:#2a1520;color:#f7e9dc;line-height:1.5;tab-size:2}pre.schema{border-radius:10px}
details{margin:.5rem 0;border:1px solid var(--filo);border-radius:10px;background:#fffaf4;position:relative;overflow:hidden}summary{cursor:pointer;padding:.7rem .9rem;overflow-wrap:anywhere}summary small{margin-left:.7rem;opacity:.7}details pre{max-height:75vh}
details button{position:absolute;top:.45rem;right:.6rem}button,input{font:inherit;color:inherit;background:var(--panna);border:1px solid #b9a08e;border-radius:8px;padding:.25rem .7rem}button{cursor:pointer}details[open] summary{padding-right:5.5rem}details:not([open]) button{display:none}
header{position:sticky;top:0;z-index:2;background:var(--panna);border-bottom:1px solid var(--filo);padding:.6rem 1.1rem}header div{max-width:58rem;margin:auto;padding:0 .1rem;display:flex;gap:.6rem;align-items:center}header input{flex:1;min-width:0;padding:.4rem .8rem}
nav ul{list-style:none;padding:0;columns:2;column-gap:2rem}nav li{break-inside:avoid;margin:.15rem 0}nav .l3{padding-left:1.1rem;font-size:.93rem}a{color:var(--lava)}:focus-visible{outline:2px solid var(--lava);outline-offset:2px}
@media(max-width:640px){table{min-width:0}table,tbody,tr,td{display:block}tr:first-child{display:none}tr{padding:.7rem 0;border-bottom:1px solid var(--filo)}td{border:0;padding:.1rem 0}td+td::before{content:attr(data-c) ": ";font-weight:600}td:first-child{font-weight:600}nav ul{columns:1}h1{font-size:1.7rem}}[hidden]{display:none!important}
</style></head><body>
<header><div><input id="cerca" type="search" placeholder="Cerca nel codice" aria-label="Cerca nel codice"><span id="esito" role="status"></span><a href="#indice">Indice</a></div></header>
<main>TITOLO<p>Codice al ${oggi}</p>
<nav id="indice"><h3>Indice</h3><ul>INDICE</ul></nav>
CORPO
</main><script>
const d=[...document.querySelectorAll("details")]
document.addEventListener("click",async e=>{const b=e.target.closest("details button");if(!b)return;const p=b.nextElementSibling;try{await navigator.clipboard.writeText(p.textContent);b.textContent="Copiato"}catch{getSelection().selectAllChildren(p);b.textContent="Selezionato"}setTimeout(()=>b.textContent="Copia",1500)})
const c=document.getElementById("cerca");let t
document.querySelector("header a").onclick=()=>{if(c.value){c.value="";for(const x of document.querySelectorAll("main>[hidden]"))x.hidden=false;document.getElementById("esito").textContent=""}}
c.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{const q=c.value.trim().toLowerCase();let n=0;for(const x of d){const si=!q||(x.dataset.file+x.lastElementChild.textContent).toLowerCase().includes(q);x.hidden=!si;n+=si}
document.getElementById("esito").textContent=q?n+" file":"";for(const x of document.querySelectorAll("main>:not(details)"))x.hidden=!!q},200)}
</script></body></html>
`
    .replace("TITOLO", () => corpo.match(/<h1.*?<\/h1>/)[0])
    .replace("CORPO", () => corpo.replace(/<h1.*?<\/h1>/, ""))
    .replace("INDICE", () => indice.filter((v) => v.livello === 2 || v.livello === 3).map((v) => `<li class="l${v.livello}"><a href="#${v.id}">${riga(v.nome)}</a></li>`).join("")),
)
console.log(`Documento scritto: ${[...visti].length} file, ${Math.round(md.length / 1024)} KB`)
