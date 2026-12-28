// Solo nell'anteprima e nelle versioni di prova: un tasto per confrontare le palette sullo stesso punto della pagina.
// Per aggiungerne una basta una voce in PALETTE: compare da sola nell'elenco.
import "./palette.css"

type Palette = {
  id: string
  nome: string
  /** Variabili di comuni/base.css da cambiare (senza i due trattini). Vuoto = quelle del sito. */
  tinte: Record<string, string>
}

/** Dai colori principali alle variabili del sito: chi manca si ricava dal ruolo più vicino. */
function tinte(c: {
  vino: string; vino2: string; lava: string; oro: string; rosa: string; viola: string; azzurro: string; mare: string
  panna?: string; panna2?: string; ulivo?: [string, string, string]; ink: string; mute: string; ombra: string
  accento: string; accento2: string; tovaglia?: string; tappaMare: string; tappaTramonto: string
  anna?: string; andre?: string
}): Record<string, string> {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(" ")
  const ulivo = c.ulivo ?? [c.azzurro, c.mare, c.vino]
  const tovaglia = c.tovaglia ?? c.rosa
  return {
    vino: c.vino, "vino-2": c.vino2, lava: c.lava, oro: c.oro, rosa: c.rosa, viola: c.viola, azzurro: c.azzurro, mare: c.mare,
    panna: c.panna ?? "#fffaf2", "panna-2": c.panna2 ?? "#f1ece4", ulivo: ulivo[0], "ulivo-2": ulivo[1], "ulivo-3": ulivo[2], ink: c.ink, mute: c.mute,
    "vino-rgb": rgb(c.vino), "ombra-rgb": rgb(c.ombra), "mare-rgb": rgb(c.mare), accento: c.accento, "accento-2": c.accento2,
    tovaglia, "tovaglia-rgb": rgb(tovaglia), "tappa-mare": c.tappaMare, "tappa-tramonto": c.tappaTramonto,
    ...(c.anna && { anna: c.anna }), ...(c.andre && { andre: c.andre }),
  }
}

const PALETTE: Palette[] = [
  { id: "fiesta", nome: "Fiesta (attuale)", tinte: {} },
  { id: "tramonto", nome: "Purple Sunset", tinte: tinte({
    vino: "#220058", vino2: "#390099", lava: "#ff5400", oro: "#ffbd00", rosa: "#ff0054", viola: "#9e0059", azzurro: "#390099", mare: "#390099",
    ink: "#16003b", mute: "#61507a", ombra: "#16003b", accento: "#9e0059", accento2: "#9e0059", tappaMare: "#390099", tappaTramonto: "#ff0054" }) },
  // Quella del sito dal 19 al 27 dicembre
  { id: "prima", nome: "La prima: vino e lava", tinte: tinte({
    vino: "#3b1e2e", vino2: "#4d2a3c", lava: "#f2673a", oro: "#e9c46a", rosa: "#c4461f", viola: "#5f6a38", azzurro: "#7d8a4e", mare: "#3b1e2e",
    panna: "#fbf3ea", panna2: "#f4e7d8", ulivo: ["#7d8a4e", "#5f6a38", "#434c26"], ink: "#2a1520", mute: "#6e5a63", ombra: "#2a1520",
    accento: "#4d2a3c", accento2: "#a8431f", tovaglia: "#c8453a", tappaMare: "#3b7d86", tappaTramonto: "#c8453a", andre: "#343a1f" }) },
  // Le tre proposte di design del 22 dicembre: qui ne tornano solo i colori
  { id: "vulcano", nome: "Proposta: vulcano", tinte: tinte({
    vino: "#1b1440", vino2: "#3a3478", lava: "#ff6a34", oro: "#ffd23f", rosa: "#e0506e", viola: "#5a3f8f", azzurro: "#4fb0f0", mare: "#27408c",
    panna: "#fff9f2", panna2: "#e6e4f3", ink: "#1b1440", mute: "#5d5880", ombra: "#140e34", accento: "#5a3f8f", accento2: "#b23c12",
    tappaMare: "#27408c", tappaTramonto: "#e0506e" }) },
  { id: "tovaglia", nome: "Proposta: tovaglia", tinte: tinte({
    vino: "#1a2466", vino2: "#24308a", lava: "#ffd84a", oro: "#ffd84a", rosa: "#d3202f", viola: "#1746c7", azzurro: "#1746c7", mare: "#b81b28",
    panna: "#ffffff", panna2: "#dfe5f7", ulivo: ["#56702a", "#56702a", "#3f5320"], ink: "#1a2050", mute: "#565d86", ombra: "#10163f",
    accento: "#1746c7", accento2: "#d3202f", tappaMare: "#1746c7", tappaTramonto: "#d3202f", andre: "#1746c7" }) },
  { id: "duo", nome: "Proposta: Anna o Andre", tinte: tinte({
    vino: "#08252d", vino2: "#0a3d4a", lava: "#ff7a2f", oro: "#bdf532", rosa: "#e65300", viola: "#1c7c86", azzurro: "#1c7c86", mare: "#0a3d4a",
    panna: "#ffffff", panna2: "#dbe6e8", ulivo: ["#3f6a10", "#3f6a10", "#2c4a0b"], ink: "#08252d", mute: "#4c666d", ombra: "#051a20",
    accento: "#1c7c86", accento2: "#b84200", tappaMare: "#1c7c86", tappaTramonto: "#e65300", anna: "#ff7a2f" }) },
]

export function mostraPalette() {
  if (document.querySelector(".cambia-palette")) return
  const radice = document.documentElement
  const tasto = document.createElement("button")
  const elenco = document.createElement("div")
  tasto.type = "button"
  tasto.className = "cambia-palette"
  tasto.setAttribute("aria-expanded", "false")
  tasto.append(document.createElement("i"), "Palette")
  elenco.className = "elenco-palette"
  elenco.hidden = true

  let messe: string[] = []
  const metti = (p: Palette) => {
    for (const nome of messe) radice.style.removeProperty("--" + nome)
    messe = Object.keys(p.tinte)
    for (const nome of messe) radice.style.setProperty("--" + nome, p.tinte[nome])
    radice.dataset.palette = p.id
    tasto.setAttribute("aria-label", "Palette: " + p.nome + ". Tocca per scegliere")
    for (const b of elenco.children) b.setAttribute("aria-pressed", String((b as HTMLElement).dataset.id === p.id))
    try { localStorage.setItem("palette", p.id) } catch { /* memoria negata: si riparte dalla prima */ }
  }

  for (const p of PALETTE) {
    const voce = document.createElement("button")
    voce.type = "button"
    voce.dataset.id = p.id
    const tondo = document.createElement("i")
    for (const nome of ["oro", "lava", "rosa", "viola", "mare"]) if (p.tinte[nome]) tondo.style.setProperty("--" + nome, p.tinte[nome])
    voce.append(tondo, p.nome)
    voce.addEventListener("click", () => metti(p))
    elenco.append(voce)
  }
  // Il tondo di ogni voce tiene i suoi colori anche quando ne è scelta un'altra.
  const fissi = getComputedStyle(radice)
  for (const nome of ["oro", "lava", "rosa", "viola", "mare"]) (elenco.firstElementChild!.firstElementChild as HTMLElement).style.setProperty("--" + nome, fissi.getPropertyValue("--" + nome))

  const apri = (si: boolean) => { elenco.hidden = !si; tasto.setAttribute("aria-expanded", String(si)) }
  tasto.addEventListener("click", () => apri(elenco.hidden))
  addEventListener("pointerdown", (e) => { if (!elenco.contains(e.target as Node) && !tasto.contains(e.target as Node)) apri(false) })

  let prima: string | null = null
  try { prima = localStorage.getItem("palette") } catch { /* come sopra */ }
  document.body.append(elenco, tasto)
  // Chi non ha ancora scelto: online si parte dalla viola, quella con cui Prova C è andata online; nell'anteprima da quella del codice.
  const partenza = import.meta.env.VITE_ANTEPRIMA === "online" ? "tramonto" : "fiesta"
  metti(PALETTE.find((p) => p.id === prima) ?? PALETTE.find((p) => p.id === partenza)!)
}
