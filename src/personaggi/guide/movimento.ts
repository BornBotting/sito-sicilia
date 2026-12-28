// Il movimento di Anna e Andre: un solo ciclo che li tiene sulla loro riga mentre la pagina scorre, li fa saltare, scappare
// e accende il laser. Mentre si scorre cambiano posto solo con un salto; camminano soltanto quando chi guarda sta fermo un po'. Non ridisegna il componente: legge cosa fare da `vai` e muove le figure direttamente.
import { useEffect, type Dispatch, type MutableRefObject, type RefObject, type SetStateAction } from "react"
import { DEBOLE } from "@/servizi/leggero"
import { apertura, cammina as faiPasso, corri, falcata, fermo } from "./camminata"
import type { Gag } from "./frasi"
import { LASER_ETNA, LASER_PRENOTA, mira, percorsoLaser } from "./laser"
import { palcoOra, sottoBarra, telefono } from "./palchi"
import { ancoraLibero, angoloBolla, copreLaser, FUMETTO, trovaBolla, trovaPosto, trovaX, type Bolla, type Riga } from "./posto"
import { altezza, FISSE, obbligata, uguali } from "./righe"

/** La fuga di Andre: quanto è veloce, quanto resta nascosto e a che passo torna (px e ms). */
const FUGA = { corsa: 330, nascosto: 1300, ritorno: 105 }
const SALTO = 720
/** Sul telefono si scorre in fretta. */
const SALTO_TELEFONO = 620
/** La prima volta che si vedono cadono da più in alto (px), ma non così tanto da passare sul testo sopra la mappa. Quando ricompaiono, da CADUTA. */
const PRIMA_CADUTA = 180
const CADUTA = 90
/** La passeggiata: dopo quanto che la pagina è ferma si svegliano, e ogni quanto ripartono se resta ferma (ms). */
const RISVEGLIO = 4000
const RIPASSO = 6500
/** Sul computer, per quanto Anna indica l'Etna (ms). */
export const INDICA = 5000
/** La prima volta, arrivati alla mappa, salutano; dopo poco Anna indica l'Etna (ms). */
const SALUTO = 2600
/** Se hanno già salutato, alla mappa il laser aspetta comunque: un attimo per guardarla pulita. */
const SGUARDO = 500

/** Dove devono andare e cosa indicare. laser = il bersaglio, vuoto se non c'è. */
export type Vai = { scena: string; x: number; fuori: boolean; laser: string; gag: Gag | null; parla: boolean; salutato?: boolean }
type Ref<X> = MutableRefObject<X>
/** Tutto quello che il ciclo condivide con il componente (Guide.tsx). */
type Legami = {
  box: RefObject<HTMLDivElement>
  raggio: RefObject<SVGSVGElement>
  vai: Ref<Vai>
  /** Il loro posto sul telefono. */
  palco: Ref<{ nome: string; visto: boolean }>
  /** Quando si sono fermati al posto di adesso. */
  arrivo: Ref<number>
  /** Anna ha già indicato l'Etna, letto senza aspettare il ridisegno. */
  indicataOra: Ref<boolean>
  /** Riguarda subito la pagina; accende il ciclo; fa partire, interrompe e chiude la gag. */
  guarda: Ref<() => void>
  sveglia: Ref<() => void>
  avvia: Ref<() => void>
  interrompi: Ref<() => void>
  tornato: Ref<() => void>
  setBolla: Dispatch<SetStateAction<Bolla | "zitti" | null>>
  setIndicata: Dispatch<SetStateAction<boolean>>
  setMoto: Dispatch<SetStateAction<string>>
}

/** Riferimenti e funzioni di stato non cambiano mai: il ciclo si monta una volta sola. */
export function useMovimento({ box, raggio, vai, palco, arrivo, indicataOra, guarda, sveglia, avvia, interrompi, tornato, setBolla, setIndicata, setMoto }: Legami) {
  // Il movimento: incollati alla riga mentre la pagina scorre, un salto goffo quando cambiano posto, passi veri solo da fermi.
  // Il ciclo gira solo quando serve: se non si muove niente si spegne, e lo riaccendono lo scorrimento o il controllo qui sopra.
  useEffect(() => {
    let raf = 0
    let riga: Riga | null = null
    let x = -130, y = innerHeight - 4
    /** Da x0 a x. su = quanto sopra (o sotto) il posto nuovo comincia il salto: lo usa il telefono, dove la pagina intanto scorre. */
    let salto: { t0: number; y: number; giu: boolean; x0: number; x: number; su?: number } | null = null
    /** Quando si sono fermati loro, e quando ha smesso di scorrere la pagina. */
    let arrivati = 0, paginaFerma = 0
    /** La passeggiata: dove li ha portati lungo la riga (null = al loro posto), se è in corso, e quante da quando la pagina è ferma. */
    let sta: number | null = null, passeggiano = false, giri = 0
    let prima = 0, finoA = 0
    let stato = ""
    let puntoDa = 0, giaIndicata = false
    let posto = "", mosso: HTMLElement | null = null
    let cercato = 0, nascosti = false, via = true
    /** Non si sono ancora mai visti. attesa = sul telefono, il loro posto non è ancora entrato nello schermo. */
    let mai = true, attesa = false
    let fase = 0, corsa = 0, vel = 0, braccia = false
    let scrollPrima = scrollY
    /** La fuga: spostamento di Andre dal suo posto, e a che punto è. */
    let fuga: { dx: number; verso: number; via: number; fase: number; passo: number } | null = null
    let parlato = 0
    /** Sul computer: dove si è spostato il fumetto per non coprire il laser. Finché il laser è acceso resta lì, non saltella. */
    let spostata: Bolla | "zitti" | null = null
    /** Sul pannello dell'Etna: la x che non copre i nomi delle tappe. */
    let largoX: { x: number; t: number } | null = null
    const calmi = matchMedia("(prefers-reduced-motion: reduce)").matches
    const libera = (voglio: number, y: number, t: number) => {
      const el = box.current!, scena = vai.current.scena
      if (!["alba", "mare", "tramonto", "sera"].includes(scena)) return voglio
      const w = el.offsetWidth, h = el.offsetHeight
      // Passando da un'ora all'altra restano dove sono: si spostano (il meno possibile) solo se lì finisce il nome di una tappa.
      if (!largoX || (t - largoX.t > 500 && !ancoraLibero(w, h, largoX.x, y))) largoX = { x: trovaX(w, h, y, largoX?.x ?? voglio), t }
      else if (t - largoX.t > 500) largoX.t = t
      return largoX.x
    }
    const passo = (t: number) => {
      raf = 0
      const el = box.current
      if (!el) return
      if (DEBOLE && t - prima < 30) return void (raf = requestAnimationFrame(passo))
      const dt = prima && t - prima < 1000 ? Math.min(120, t - prima) : 16
      prima = t
      const v = vai.current
      const tel = telefono()
      const scorsi = scrollY - scrollPrima
      scrollPrima = scrollY
      if (scorsi) {
        // Chi riprende a scorrere li ferma dove sono
        paginaFerma = t
        giri = 0
        if (passeggiano) sta = x
        passeggiano = false
      }
      const rigaPrima = riga
      // Dietro una scheda aperta non cercano posti nuovi e non passeggiano: si ritrovano dov'erano.
      const coperti = !!document.querySelector(".sh, .cp")
      // Dove poggiano i piedi, sul telefono: serve anche fuori dallo schermo, così sono già al loro posto quando ci si arriva.
      let piedi: number | null = null
      if (tel) {
        const finestra = obbligata(v.scena === "inviato" ? v.scena : "")
        const p = finestra ? null : palcoOra(palco.current.nome, !!v.gag || !!salto, el.offsetWidth, el.offsetHeight)
        if (finestra) {
          riga = finestra
          salto = null
          piedi = finestra.el.getBoundingClientRect()[finestra.lato]
        } else if (p) {
          riga = p.riga
          piedi = p.y
          if (p.nome !== palco.current.nome) {
            arrivo.current = arrivati = t
            corsa = 0
            sta = null
            passeggiano = false
            // Al palco della gag sono già pronti: si passa in fretta e l'arrivo la farebbe perdere.
            if (calmi || (p.nome === "gruppi" && !mai)) x = p.riga.x
            // La prima volta aspettano che il loro posto si veda bene, poi cadono lì
            else if (mai) {
              x = p.riga.x
              attesa = true
            }
            else {
              // Scendono (o salgono) con la pagina: dal posto di prima se si vede ancora, se no dal bordo dello schermo.
              const h = el.offsetHeight, alto = sottoBarra(), ultimo = y - scorsi
              const visti = !!palco.current.nome && !mai && ultimo > alto + h * 0.4 && ultimo - h < innerHeight
              // Se il posto di prima non si vede più basta un saltello lì vicino: dal bordo la caduta sarebbe lunga
              const da = visti ? ultimo : p.y - Math.sign(p.y - ultimo) * 120
              if (!visti) x = p.riga.x
              salto = { t0: t, y: da, giu: p.y > da, x0: x, x: p.riga.x, su: da - p.y }
            }
            setBolla(null)
            parlato = 0
          }
          if (attesa && !v.fuori && p.visto && p.y < innerHeight - 6) {
            attesa = false
            salto = { t0: t, y: p.y - PRIMA_CADUTA, giu: true, x0: x, x, su: -PRIMA_CADUTA }
          }
          if (v.gag && (!p.visto || p.nome !== "gruppi")) interrompi.current()
          const cambiato = p.nome !== palco.current.nome
          palco.current = { nome: p.nome, visto: p.visto }
          // La scena nuova parte con il salto, senza aspettare il controllo a intervalli
          if (cambiato) guarda.current()
          if (p.nome === "gruppi" && !v.gag && !salto && !attesa) avvia.current()
        }
        nascosti = piedi === null || attesa
      } else if (!salto && !coperti) {
        let nuova = riga
        const fissa = obbligata(v.scena), qui = altezza(riga)
        const w = el.offsetWidth, h = el.offsetHeight
        if (v.gag && qui === null) interrompi.current()
        if (v.fuori) nuova = null
        // Durante la gag non si cambia posto.
        else if (riga && qui !== null && v.gag) nuova = riga
        else if (FISSE[v.scena]) {
          nuova = fissa && altezza(fissa) !== null ? fissa : null
          nascosti = false
        } else if (t - cercato > 340 || !riga || qui === null || riga.x < 0) {
          // Restano sulla loro riga finché si vede bene ed è libera; poi scendono (o salgono) su un'altra.
          const comoda = riga && riga.x >= 0 && qui !== null && qui > innerHeight * 0.36 && ancoraLibero(w, h, sta ?? riga.x, qui)
          if (!comoda && t - cercato > 120) nuova = trovaPosto(w, h, x, v.x, v.scena === "mappa" && !giaIndicata ? ".pv-riquadro" : "")
          if (t - cercato > 120) {
            cercato = t
            nascosti = !nuova
          }
        }
        const ny = altezza(nuova) ?? innerHeight - 4
        if (nuova && !uguali(nuova, riga) && !calmi) {
          const qui = nuova.x < 0 ? v.x : nuova.x
          // Se erano nascosti piovono dall'alto, dritti al loro posto: così non attraversano i testi.
          if (via) {
            x = qui
            y = ny - (mai ? PRIMA_CADUTA : CADUTA)
          }
          if (Math.abs(ny - y) > 14) salto = { t0: t, y, giu: ny > y, x0: x, x: qui }
        }
        riga = nuova
        if (riga !== rigaPrima) {
          sta = null
          passeggiano = false
        }
      }
      // Senza un posto libero spariscono, e tornano appena ce n'è uno.
      via = v.fuori || nascosti
      if (!via) mai = false
      const meta = via ? y : piedi ?? altezza(riga) ?? innerHeight - 4
      const etna = tel && !!riga?.el.matches(".gi-pannello")
      const due = el.querySelectorAll<SVGSVGElement>(".pg")
      if (v.gag) {
        // La gag comincia da fermi, e sul telefono al loro posto
        sta = tel ? null : passeggiano ? x : sta
        passeggiano = false
      }
      // Pagina ferma da un po', e loro senza niente da dire o da indicare: si svegliano e passeggiano fino in fondo alla riga, poi tornano.
      // Sul telefono, davanti alla mappa, al posto della passeggiata c'è il laser.
      if (riga && riga.x >= 0 && !etna && !via && !salto && !stato && !v.gag && !v.parla && !puntoDa && !calmi
        && !(tel && (!palco.current.visto || palco.current.nome === "mappa"))
        && t - Math.max(paginaFerma, arrivati) > (giri ? RIPASSO : RISVEGLIO) && !coperti) {
        const { x: a, da: b } = riga, lontano = Math.abs(a - x) > Math.abs(b - x) ? a : b
        if (Math.abs(lontano - x) > 40) {
          sta = lontano
          passeggiano = true
          giri++
        }
      }
      const metaX = via ? x : riga && riga.x >= 0 && !etna ? sta ?? riga.x : libera(v.x, meta, t)
      // Il posto cambia ma la riga no (le tappe sull'Etna, il ritorno per la gag): un salto anche qui, mai una camminata.
      if (!salto && !passeggiano && !via && !calmi && v.gag !== "scappa" && !fuga && Math.abs(metaX - x) > 14) salto = { t0: t, y: meta, giu: false, x0: x, x: metaX, su: 0 }
      let nuovo = ""
      if (Math.abs(meta - y) > 0.5) finoA = t + 300
      y = meta
      if (salto) {
        const k = (t - salto.t0) / (tel ? SALTO_TELEFONO : SALTO), alza = salto.su ?? salto.y - meta
        // Uno parte dopo l'altro: il volo con le braccia in aria, l'atterraggio schiacciato e il barcollo.
        const quanto = (i: number) => Math.max(0, Math.min(1, (k - i * 0.22) / 0.8)), strada = salto.x - salto.x0
        const primo = Math.min(1, quanto(0) / 0.75)
        due.forEach((pg, i) => {
          if (stato === "cammina") fermo(pg)
          const q = quanto(i)
          const volo = Math.min(1, q / 0.75)
          const dy = (1 - volo * volo) * alza - Math.sin(volo * Math.PI) * (salto!.giu ? 38 : 70)
          const storto = Math.sin(volo * Math.PI) * (i ? -22 : 26)
          const botta = q > 0.75 ? Math.sin(((q - 0.75) / 0.25) * Math.PI) : 0
          // Di lato si spostano solo in volo, ognuno nel suo: chi è ancora a terra non scivola
          pg.style.transform = `translate(${((volo - primo) * strada).toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${(storto + botta * (i ? 7 : -9)).toFixed(1)}deg) scale(${1 + botta * 0.22}, ${1 - botta * 0.24})`
        })
        x = salto.x0 + strada * primo
        nuovo = "salta"
        corsa = 0
        if (k >= 1.02) {
          salto = null
          due.forEach((pg) => (pg.style.transform = ""))
        }
      } else {
        const dx = metaX - x, resta = Math.abs(dx)
        if (v.gag === "scappa" && due.length > 1) {
          if (calmi) tornato.current()
          else {
            const u = due[0].clientWidth / 70 || 1
            // Scappa dalla parte dove c'è più strada, finché esce dallo schermo; poi torna piano piano.
            fuga ??= { dx: 0, verso: x > innerWidth * 0.3 ? -1 : 1, via: 0, fase: 0, passo: 0 }
            const qui = x + fuga.dx, sparito = qui < -90 || qui > innerWidth + 30
            if (!fuga.via && !sparito) {
              const strada = (Math.max(FUGA.corsa * u * 1.5, innerWidth / 2) * dt) / 1000
              fuga.dx += fuga.verso * strada
              fuga.fase = (fuga.fase + strada / u / 130) % 1
              corri(due[0], fuga.fase, fuga.verso)
              el.dataset.verso = fuga.verso > 0 ? "dx" : "sx"
              nuovo = "scappa"
            } else {
              fuga.via ||= t
              nuovo = "scappa"
              if (t - fuga.via > FUGA.nascosto * (tel ? 0.5 : 1)) {
                fuga.passo ||= Math.max(FUGA.ritorno * u, Math.abs(fuga.dx) / 2.4)
                const strada = Math.min(Math.abs(fuga.dx), (fuga.passo * dt) / 1000), a = apertura(fuga.passo / u)
                fuga.dx += -Math.sign(fuga.dx) * strada
                fuga.fase = (fuga.fase + strada / u / falcata(a)) % 1
                faiPasso(due[0], fuga.fase, -fuga.verso, a)
                el.dataset.verso = fuga.verso > 0 ? "sx" : "dx"
                nuovo = "torna"
              }
            }
            due[0].style.transform = `translateX(${fuga.dx.toFixed(1)}px)`
            if (nuovo === "torna" && Math.abs(fuga.dx) < 0.5) {
              fuga = null
              nuovo = ""
              due[0].style.transform = ""
              fermo(due[0])
              tornato.current()
            }
          }
        } else if (fuga) {
          // Interrotta: la pagina è scorsa via
          fuga = null
          due[0].style.transform = ""
          fermo(due[0])
        } else
        if (passeggiano && resta > 1 && due.length > 1) {
          const u = due[0].clientWidth / 70 || 1, verso = Math.sign(dx)
          // Se la strada è lunga allungano il passo; partono e si fermano dolcemente.
          if (!corsa) {
            corsa = Math.max(82, Math.min(190, resta / u / 3.4))
            vel = 20
          }
          vel = Math.min(corsa, vel + dt * 0.28, 16 + (resta / u) * 3.2)
          const strada = Math.min(resta, (vel * u * dt) / 1000), a = apertura(vel)
          x += verso * strada
          fase = (fase + strada / u / falcata(a)) % 1
          due.forEach((pg, i) => faiPasso(pg, fase + i * 0.36, verso, a))
          el.dataset.verso = verso > 0 ? "dx" : "sx"
          nuovo = "cammina"
        } else {
          x = metaX
          corsa = 0
          if (stato === "cammina") {
            due.forEach(fermo)
            // Sul computer il fumetto è legato al posto: dopo la passeggiata se ne cerca uno nuovo
            if (!tel && riga) riga = { ...riga, bolla: trovaBolla(el.offsetWidth, el.offsetHeight, x, y, FUMETTO, 44) }
          }
          passeggiano = false
        }
      }
      // Sul telefono sono appoggiati alla pagina e scorrono con lei, senza rincorrerla.
      const qui = tel ? `translate(${x.toFixed(1)}px, ${(y + scrollY - el.offsetHeight).toFixed(1)}px)` : `translate(${x.toFixed(1)}px, ${(y - innerHeight + 4).toFixed(1)}px)`
      if (qui !== posto || el !== mosso) {
        el.style.transform = posto = qui
        mosso = el
      }
      if (!tel) {
        if (!v.laser || !v.parla || nuovo) spostata = null
        const solita = riga?.bolla ?? (riga && riga.x >= 0 ? null : metaX > innerWidth / 2 ? "dx" : "sx")
        const f = v.laser && el.querySelector<HTMLElement>(".guide-dice"), linee = f ? percorsoLaser(due, v.laser) : []
        const w = el.offsetWidth, h = el.offsetHeight
        // Se il posto solito sta sul laser se ne cerca un altro; se non c'è, stanno zitti: l'invito è già scritto sulla mappa.
        const ora = spostata ?? solita ?? "sx"
        if (f && ora !== "zitti" && copreLaser(linee, ...angoloBolla(ora, w, h, metaX, y, f.offsetWidth, f.offsetHeight), f.offsetWidth, f.offsetHeight, spostata ? -6 : 5))
          setBolla(spostata = trovaBolla(w, h, metaX, y, f.offsetWidth, f.offsetHeight, linee) ?? "zitti")
        else if (!spostata) setBolla(solita)
      }
      else if (nuovo !== "salta" && v.parla && t - parlato > 300) {
        // Il fumetto si misura e si mette dove non copre niente; se non c'è posto, stanno zitti.
        parlato = t
        const f = el.querySelector<HTMLElement>(".guide-dice")
        if (f) setBolla(trovaBolla(el.offsetWidth, el.offsetHeight, metaX, y, f.offsetWidth, f.offsetHeight, percorsoLaser(due, v.laser)))
      }
      el.toggleAttribute("data-via", via)
      if (via && v.gag) interrompi.current()
      const laser = raggio.current
      let acceso = false
      if (laser && due.length > 1) {
        // Sul telefono il laser torna a intervalli finché si guarda la mappa, non solo appena arrivati.
        // Sul computer una volta sola, contata da quando arrivano e non da quando si vede la mappa.
        const da = t - arrivati - (giaIndicata ? 0 : v.salutato ? SGUARDO : SALUTO)
        const mostra = v.laser !== LASER_ETNA || (da >= 0 && (tel ? palco.current.nome === "mappa" && da % 9000 < 6500 : da < INDICA))
        const punta = mostra ? v.laser : ""
        const q = nuovo || via ? "" : punta
        if (q && !puntoDa) puntoDa = t + (tel ? 60 : 250)
        acceso = !!q && t >= puntoDa && mira(due, laser, q, calmi ? 1 : (t - puntoDa) / 350, q === LASER_PRENOTA)
        if (!q) puntoDa = 0
        if (acceso && q === LASER_ETNA && !giaIndicata) {
          // Da qui il cartello dell'Etna diventa l'invito (Mappa.tsx)
          giaIndicata = true
          arrivati = t
          // La frase nuova cerca il suo posto prima di farsi vedere
          if (tel) setBolla(null)
          parlato = 0
          indicataOra.current = true
          setIndicata(true)
          window.dispatchEvent(new Event("indica-etna"))
        }
        // Sul telefono anche il raggio è appoggiato alla pagina: resta attaccato mentre si scorre
        if (acceso) laser.style.transform = tel ? `translateY(${scrollY}px)` : ""
        laser.style.display = acceso ? "" : "none"
        if (acceso) braccia = true
        else if (braccia && !nuovo) {
          braccia = false
          el.querySelectorAll<SVGGElement>(".pg-br").forEach((b) => (b.style.transform = ""))
        }
      }
      // Sul telefono sono già al loro posto prima che si vedano: il saluto parte quando li si vede
      if (nuovo || via || (tel && !!riga && palco.current.nome === "mappa" && !obbligata(v.scena) && y - el.offsetHeight * 0.4 > innerHeight)) arrivo.current = arrivati = t
      if (nuovo !== stato) {
        el.dataset.moto = nuovo
        stato = nuovo
        setMoto(nuovo)
      }
      if (nuovo || puntoDa || t < finoA) raf = requestAnimationFrame(passo)
    }
    const su = () => {
      if (!raf) raf = requestAnimationFrame(passo)
    }
    const scorre = () => {
      finoA = performance.now() + 200
      su()
    }
    sveglia.current = su
    su()
    window.addEventListener("scroll", scorre, { passive: true })
    window.addEventListener("resize", scorre)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", scorre)
      window.removeEventListener("resize", scorre)
    }
  }, [])
}
