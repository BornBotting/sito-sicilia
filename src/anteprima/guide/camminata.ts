// La camminata, mossa dalla strada fatta e non dal tempo: il piede che appoggia resta fermo sulla riga, senza scivolare.
// Misure in unità del disegno (viewBox 70 × 128): anca a 80, ginocchio a 99, caviglia a 117.
const COSCIA = 19, STINCO = 18, GAMBA = 44
const RAD = Math.PI / 180

type Pezzi = { gambe: { anca: SVGGElement; stinco: SVGGElement; piede: SVGGElement; braccio: SVGGElement; s: number }[]; su: SVGGElement[]; volto: SVGGElement[] }
const visti = new WeakMap<Element, Pezzi>()
function pezzi(pg: Element): Pezzi {
  let p = visti.get(pg)
  if (!p) {
    const uno = (q: string) => pg.querySelector<SVGGElement>(q)!
    p = {
      gambe: [".pg-sx", ".pg-dx"].map((l, i) => ({ anca: uno(".pg-gamba" + l), stinco: uno(".pg-gamba" + l + " .pg-stinco"), piede: uno(".pg-gamba" + l + " .pg-piede"), braccio: uno(".pg-br" + l), s: i ? 1 : -1 })),
      su: [...pg.querySelectorAll<SVGGElement>(".pg-su")],
      volto: [...pg.querySelectorAll<SVGGElement>(".pg-volto")],
    }
    visti.set(pg, p)
  }
  return p
}

/** Apertura del passo in gradi per una velocità in unità al secondo: piano passi corti, di fretta passi lunghi. */
export const apertura = (v: number) => Math.min(33, 9 + v * 0.115)
/** Quanta strada fa un ciclo (due passi), in unità del disegno. */
export const falcata = (a: number) => 4 * GAMBA * Math.sin(a * RAD)

/** Mette il personaggio al punto fase (0..1) del ciclo. verso = 1 va a destra, -1 a sinistra; a = apertura in gradi. */
export function cammina(pg: Element, fase: number, verso: number, a: number) {
  const { gambe, su, volto } = pezzi(pg)
  const passi = gambe.map(({ s }) => {
    const f = (((fase + (s > 0 ? 0.5 : 0)) % 1) + 1) % 1
    // Da 0 a mezzo ciclo il piede è a terra e va indietro; poi si piega il ginocchio e la gamba torna avanti.
    const anca = -a * Math.cos(f * 2 * Math.PI) * verso
    const volo = f > 0.5 ? (f - 0.5) * 2 : 0
    const piega = (f <= 0.5 ? 7 * Math.sin(f * 2 * Math.PI) : 62 * Math.sin(Math.pow(volo, 0.8) * Math.PI) ** 1.3) * Math.min(1, a / 22)
    const stinco = anca + piega * verso
    return { anca, piega: piega * verso, stinco, volo, giu: COSCIA * Math.cos(anca * RAD) + STINCO * Math.cos(stinco * RAD) }
  })
  // Il corpo sale e scende quanto serve perché la gamba più bassa tocchi la riga.
  const alto = COSCIA + STINCO - Math.max(passi[0].giu, passi[1].giu)
  gambe.forEach((g, i) => {
    const p = passi[i]
    g.anca.style.transform = `translate(${-g.s * 3.6}px, ${alto.toFixed(2)}px) rotate(${p.anca.toFixed(1)}deg)`
    g.stinco.style.transform = `rotate(${p.piega.toFixed(1)}deg)`
    // La pianta resta quasi piatta a terra; in volo la punta pende un poco.
    g.piede.style.transform = `rotate(${(-p.stinco * (p.volo ? 0.55 : 0.85)).toFixed(1)}deg)`
    // Ogni braccio va al contrario della sua gamba.
    g.braccio.style.transform = `translate(${-g.s * 3}px, 0) rotate(${(-p.anca * 1.05).toFixed(1)}deg)`
  })
  const onda = Math.sin(fase * 2 * Math.PI)
  for (const e of su) e.style.transform = `translate(0, ${alto.toFixed(2)}px) rotate(${(verso * a * 0.16 + onda * 1.6).toFixed(1)}deg)`
  for (const e of volto) e.style.transform = `translate(${verso * 3}px, 0)`
}

/** Corre alla Naruto: busto buttato in avanti, braccia tese all'indietro, pugni chiusi. */
export function corri(pg: Element, fase: number, verso: number) {
  cammina(pg, fase, verso, 33)
  const { gambe, su } = pezzi(pg)
  const trema = Math.sin(fase * 4 * Math.PI) * 4
  for (const e of su) e.style.transform += ` rotate(${verso * 24}deg)`
  for (const g of gambe) g.braccio.style.transform = `translate(${-g.s * 5}px, 0) rotate(${verso * (68 + (g.s > 0 ? 9 : -4)) + trema}deg)`
}

/** Torna fermo: da qui le pose le dà guide.css. */
export function fermo(pg: Element) {
  const { gambe, su, volto } = pezzi(pg)
  for (const e of [...gambe.flatMap((g) => [g.anca, g.stinco, g.piede, g.braccio]), ...su, ...volto]) e.style.transform = ""
}
