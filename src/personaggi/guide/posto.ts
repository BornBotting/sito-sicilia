// Dove possono stare in piedi Anna e Andre: su una riga della pagina con spazio libero sopra, mai davanti a testi, pulsanti e foto.

/** La riga su cui poggiano: il bordo di un pezzo della pagina (su = quanto più in basso del bordo alto), la x di dove stanno, fin dove
 * possono passeggiare (da) e da che parte il fumetto non copre niente (null = stanno zitti). */
export type Riga = { el: Element; lato: "top" | "bottom"; giu: number; x: number; da: number; bolla: Bolla | null }
/** Dove sta il fumetto: sopra di loro, allineato a sinistra o a destra, di fianco, un po' più in alto per scavalcare un nome, oppure sotto i piedi. */
export type Bolla = "sx" | "dx" | "lato-sx" | "lato-dx" | "basso-dx" | "su-sx" | "alto-sx" | "alto-dx" | "sotto"

const TESTI = "h1, h2, h3, p, li, blockquote, figcaption, .cf-chips, .legal"
const PIENI = "button, .cf-dots, a, img, input, .btn, .o-date, .rating, .tag, .tv-cesto, .tv-invito, .cf-card, .si-punto span, .si-misura, .gi-tappe [data-su] span, .gi-pannello, .si-entra, .fab, .nv, .trust li"
/** Riquadri vuoti dentro: ci si può stare sopra, davanti si vedrebbe male solo il loro testo. */
const RIPIANI = ".policy, .outing, .pp-link, .trust li, .rating, .band, .foot, .tv, .pv-riquadro, #gruppi figure"

/** Quanto è largo il fumetto, più o meno. */
export const FUMETTO = 176

type Rett = { l: number; t: number; r: number; b: number }
const tocca = (a: Rett, l: number, t: number, r: number, b: number) => a.l < r && a.r > l && a.t < b && a.b > t

/** Tutto quello che non va coperto, riga di testo per riga di testo. */
function ostacoli(tutti = false): { r: Rett; el: Element; testo: boolean }[] {
  const fuori: { r: Rett; el: Element; testo: boolean }[] = []
  const conta = (el: Element) => !el.closest(".guide, .segni, .pv-sfondo, .tv-foglie, [inert]") && (tutti || !el.closest(".hero"))
  const metti = (b: DOMRect, el: Element, testo: boolean) => {
    if (b.width > 2 && b.height > 2 && b.bottom > 0 && b.top < innerHeight) fuori.push({ r: { l: b.left, t: b.top, r: b.right, b: b.bottom }, el, testo })
  }
  const vicino = (el: Element) => {
    const b = el.getBoundingClientRect()
    return b.bottom > 0 && b.top < innerHeight
  }
  const giro = document.createRange()
  for (const el of document.querySelectorAll(TESTI))
    if (vicino(el) && conta(el)) {
      giro.selectNodeContents(el)
      for (const b of giro.getClientRects()) metti(b, el, true)
    }
  for (const el of document.querySelectorAll(PIENI)) if (vicino(el) && conta(el)) metti(el.getBoundingClientRect(), el, false)
  return fuori
}

/** Il posto libero più comodo; null se in questa schermata non ce n'è. w, h = misure della coppia, x = dove sono, voglio = x preferita,
 * solo = il pezzo della pagina su cui devono stare, se ce n'è uno. */
export function trovaPosto(w: number, h: number, x: number, voglio: number, solo = ""): Riga | null {
  const pieni = ostacoli()
  const alto = innerHeight * 0.36, basso = innerHeight - 6
  const righe: { el: Element; lato: "top" | "bottom"; y: number; giu: number; l: number; r: number }[] = []
  for (const { r, el, testo } of pieni) {
    if (el.matches(".fab, .nv, .cf-card, .si-punto span") || el.closest(".cf-card, .pv-riquadro")) continue
    // Sul testo i piedi toccano le lettere, non l'aria sopra la riga
    const giu = testo ? (r.b - r.t) * 0.16 : 0
    righe.push({ el, lato: "top", y: r.t + giu, giu: r.t + giu - el.getBoundingClientRect().top, l: r.l, r: r.r })
  }
  for (const el of document.querySelectorAll(RIPIANI)) {
    if (el.closest(".hero")) continue
    const b = el.getBoundingClientRect()
    if (!b.width) continue
    if (!el.matches(".pv-riquadro, .tv")) righe.push({ el, lato: "top", y: b.top, giu: 0, l: b.left, r: b.right })
    righe.push({ el, lato: "bottom", y: b.bottom, giu: 0, l: b.left, r: b.right })
  }
  // La mappa è alta quasi quanto lo schermo e il suo bordo si vede tardi: possono stare anche sul mare a sinistra della Sicilia
  const mappa = document.querySelector('.pv-riquadro[data-vista="sicilia"]:not([data-chiusa])')
  if (mappa) {
    const b = mappa.getBoundingClientRect(), giu = b.height * 0.62
    righe.push({ el: mappa, lato: "top", y: b.top + giu, giu, l: b.left, r: b.left + b.width * 0.14 })
  }
  const libero = (px: number, y: number) => !pieni.some((o) => tocca(o.r, px - 3, y - h - 2, px + w + 3, y - 3))
  const muto = (l: number, y: number) => l < 4 || l + FUMETTO > innerWidth - 4 || pieni.some((o) => tocca(o.r, l, y - h - 44, l + FUMETTO, y - h - 2))
  let meglio: Riga | null = null, costo = Infinity
  for (const q of righe) {
    if (q.y < alto || q.y > basso || (solo && !q.el.matches(solo))) continue
    const da = Math.max(8, q.l - 6), a = Math.min(innerWidth - w - 8, q.r - w * 0.55)
    for (let px = da; px <= a; px += 14) {
      const c0 = Math.abs(q.y - innerHeight * 0.78) * 0.5 + Math.abs(px - voglio) * 0.3 + Math.abs(px - x) * 0.12
      if (c0 >= costo) continue
      if (!libero(px, q.y)) continue
      const bolla = !muto(px, q.y) ? "sx" : !muto(px + w - FUMETTO, q.y) ? "dx" : null
      const c = c0 + (bolla ? 0 : 70)
      if (c < costo) {
        costo = c
        meglio = { el: q.el, lato: q.lato, giu: q.giu, x: px, da: px, bolla }
      }
    }
  }
  if (!meglio) return null
  // Se sulla riga c'è posto, da fermi ci passeggiano.
  const m = meglio, y = m.el.getBoundingClientRect()[m.lato] + m.giu
  const b = m.el.getBoundingClientRect(), da = Math.max(8, b.left - 6), a = Math.min(innerWidth - w - 8, b.right - w * 0.55)
  for (const verso of x < m.x ? [-1, 1] : [1, -1]) {
    let px = m.x
    while (px + verso * 10 >= da && px + verso * 10 <= a && Math.abs(px - m.x) < innerWidth * 0.45 && libero(px + verso * 10, y)) px += verso * 10
    if (Math.abs(px - m.x) > 40) return { ...m, da: px }
  }
  return m
}

/** Dove il fumetto, largo l e alto a, non copre niente; null se non c'è posto. Con y = piedi della coppia. */
export function trovaBolla(w: number, h: number, x: number, y: number, l: number, a: number, laser: Linea[] = []): Bolla | null {
  const pieni = ostacoli(true)
  return POSTI_BOLLA.find((b) => {
    const [sx, su] = angoloBolla(b, w, h, x, y, l, a)
    return sx > 5 && sx + l < innerWidth - 5 && su > 84 && su + a < innerHeight - 6 && !copreLaser(laser, sx, su, l, a) && !pieni.some((o) => tocca(o.r, sx - 2, su - 2, sx + l + 2, su + a + 2))
  }) ?? null
}

const POSTI_BOLLA: Bolla[] = ["sx", "dx", "lato-sx", "lato-dx", "su-sx", "basso-dx", "alto-sx", "alto-dx", "sotto"]
/** Angolo in alto a sinistra del fumetto in ogni posto (le stesse misure sono in guide.css). l, a = larghezza e altezza del fumetto. */
export function angoloBolla(b: Bolla, w: number, h: number, x: number, y: number, l: number, a: number): [number, number] {
  if (b === "lato-sx") return [x - l - 8, y - h * 0.5 - a / 2]
  if (b === "lato-dx") return [x + w + 8, y - h * 0.5 - a / 2]
  if (b === "su-sx") return [x, y - h - 20 - a]
  if (b === "sotto") return [x + 8, y + 8]
  if (b === "basso-dx") return [x + w + 8, y + 14 - a]
  return [b.endsWith("sx") ? x + 8 : x + w - l, y - h - (b.startsWith("alto") ? 38 : 4) - a]
}

/** Il percorso del laser sullo schermo: da x1,y1 a x2,y2. */
export type Linea = [number, number, number, number]
/** Vero se il fumetto starebbe sopra il laser (con qualche pixel di margine). */
export function copreLaser(linee: Linea[], sx: number, su: number, l: number, a: number, margine = 5): boolean {
  return linee.some(([x1, y1, x2, y2]) => {
    let da = 0, fino = 1
    for (const [p, d, min, max] of [[x1, x2 - x1, sx - margine, sx + l + margine], [y1, y2 - y1, su - margine, su + a + margine]]) {
      if (Math.abs(d) < 0.01) {
        if (p < min || p > max) return false
        continue
      }
      const u = (min - p) / d, v = (max - p) / d
      da = Math.max(da, Math.min(u, v))
      fino = Math.min(fino, Math.max(u, v))
    }
    return da <= fino
  })
}

/** Lungo una riga obbligata, la x libera più vicina a quella voluta; se non ce n'è, quella voluta. */
export function trovaX(w: number, h: number, y: number, voglio: number) {
  const pieni = ostacoli()
  for (let d = 0; d < innerWidth; d += 8)
    for (const x of [voglio + d, voglio - d]) if (x >= 8 && x + w <= innerWidth - 14 && !pieni.some((o) => tocca(o.r, x - 2, y - h, x + w + 2, y - 8))) return x
  return voglio
}

/** Vero se il posto dove stanno è ancora libero. */
export function ancoraLibero(w: number, h: number, x: number, y: number) {
  return !ostacoli().some((o) => tocca(o.r, x + 4, y - h + 6, x + w - 4, y - 8))
}
