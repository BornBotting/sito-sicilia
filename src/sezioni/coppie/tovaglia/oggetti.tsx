// Gli oggetti sulla tovaglia, disegnati a mano in SVG (200 × 200). Luce da in alto a sinistra.
import type { ReactNode } from "react"

const D: Record<string, ReactNode> = {
  // Il sole che spunta dal mare
  "alba-etna": (
    <>
      <path d="M100 6l9 34H91zM54 20l25 26-16 9zM146 20l-25 26 16 9zM18 58l35 12-9 15zM182 58l-35 12 9 15z" fill="#ffc83d" />
      <path d="M42 122a58 58 0 0 1 116 0z" fill="#ff9a2e" />
      <path d="M42 122a58 58 0 0 1 64-57.700c-26 8-40 30-42 57.700z" fill="#ffc83d" />
      <path d="M8 118h184c0 40-36 72-92 72S8 158 8 118z" fill="#1f7fa6" />
      <path d="M8 118h184l-2 14H10z" fill="#5cc0d6" />
      <path d="M66 140h68l-8 10H74zM76 158h48l-8 9H84zM88 174h24l-6 8H94z" fill="#ffd982" />
      <path d="M24 146h24M150 150h24M44 166h18M140 168h16" stroke="#5cc0d6" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  // Il sole che scende dietro l'Etna, col pennacchio
  "tramonto-etna": (
    <>
      <path d="M100 10a90 90 0 1 0 0 180a90 90 0 1 0 0-180z" fill="#ff8a3c" />
      <path d="M100 10a90 90 0 0 0-83 55h166a90 90 0 0 0-83-55z" fill="#6b3a78" />
      <path d="M17 65a90 90 0 0 0-6 24h178a90 90 0 0 0-6-24z" fill="#c4486a" />
      <path d="M62 58a40 40 0 1 0 0 80a40 40 0 1 0 0-80z" fill="#ffd45c" />
      <path d="M124 74c-14-10-8-24 4-26 0-14 18-20 28-10 12-6 22 8 12 16-6 8-16 4-22 8s-6 10-10 14z" fill="#d9a7bd" />
      <path d="M11.8 118 50 122 108 76h36l44.2 42A90 90 0 0 1 11.8 118z" fill="#3b1e2e" />
      <path d="M50 122 108 76h12l-14 34-22 30-40 24a90 90 0 0 1-32-46z" fill="#7a3040" />
      <path d="M108 76h36l-6 10h-24z" fill="#f2673a" />
      <path d="M130 100l14 18 8-6 14 20M112 130l12 14 10-8 14 18" stroke="#6b3a5c" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),
  // Il plaid nel bosco: il picnic
  "picnic-boschi": (
    <>
      <path d="M48 96h14v50H48z" fill="#7a4a24" />
      <path d="M55 6 22 58h14L10 104h90L74 58h14z" fill="#2f5c3b" />
      <path d="M55 6 22 58h14L10 104h30c4-34 8-66 15-98z" fill="#4c8050" />
      <path d="M134 92h16v54h-16z" fill="#7a4a24" />
      <path d="M142 22c20-4 34 10 34 26 18 6 18 34 0 42-8 14-28 16-36 8-14 6-32-2-34-16-14-10-8-32 6-34 2-16 14-26 30-26z" fill="#7d9a2e" />
      <path d="M142 22c-10 10-18 16-20 30-12 8-12 26-2 40-8-2-13-6-14-14-14-10-8-32 6-34 2-14 14-24 30-22z" fill="#a3bd4c" />
      <path d="M40 130h120l34 52H6z" fill="#fff" />
      <path d="M40 130h24l-16 52H6zM88 130h24l4 52H84zM136 130h24l34 52h-42z" fill="#1746c7" />
      <path d="M33 141h134l11 17H22z" fill="#1746c7" opacity=".45" />
      <path d="M70 146c0-14 60-14 60 0l-5 24H75z" fill="#c9772e" />
      <path d="M70 146c0-14 60-14 60 0l-1 6H71z" fill="#ffd84a" />
      <path d="M78 148c0-32 44-32 44 0" stroke="#8a5320" strokeWidth="6" fill="none" />
    </>
  ),
  // Un cartello con tre direzioni: il giro lo decidono loro
  "tailor-made": (
    <>
      <path d="M92 8h18v178H92z" fill="#8a5a30" />
      <path d="M92 8h8v178h-8z" fill="#b98148" />
      <path d="M40 22h110l30 23-30 23H40z" fill="#f2673a" />
      <path d="M40 22h110l12 9H40z" fill="#ff9468" />
      <path d="M160 78H54L22 101l32 23h106z" fill="#1f7fa6" />
      <path d="M160 78H54L42 87h118z" fill="#5cc0d6" />
      <path d="M50 132h92l28 21-28 21H50z" fill="#d3202f" />
      <path d="M50 132h92l11 8H50z" fill="#f4525f" />
      <path d="m64 60 20-28 10 12 6-7 18 23z" fill="#fff" />
      <path d="M66 102c8-9 14-9 21 0s14 9 21 0 14-9 21 0 8 6 14 4" stroke="#fff" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M98 170c-24-15-20-31-9-31 5 0 8 3 9 7 1-4 4-7 9-7 11 0 15 16-9 31z" fill="#fff" />
      <path d="M66 190c4-14 12-14 16-6 6-14 14-12 18-2 6-12 14-10 18 2 6-8 14-6 16 6z" fill="#7d9a2e" />
    </>
  ),
  // Macchina fotografica istantanea
  kodak: (
    <>
      <path d="M52 118h96v66H52z" fill="#fff" stroke="#d8d8e0" strokeWidth="2" />
      <path d="M60 118h80v48H60z" fill="#ff8a45" />
      <path d="M60 166 88 136l16 14 12-10 24 26z" fill="#4a2a5c" />
      <circle cx="122" cy="132" r="7" fill="#ffe08a" />
      <path d="M36 44c0-8 6-14 14-14h100c8 0 14 6 14 14v68c0 8-6 14-14 14H50c-8 0-14-6-14-14z" fill="#ffd84a" />
      <path d="M36 92h128v20c0 8-6 14-14 14H50c-8 0-14-6-14-14z" fill="#d3202f" />
      <circle cx="100" cy="76" r="33" fill="#22222c" />
      <circle cx="100" cy="76" r="22" fill="#3c4a78" />
      <circle cx="91" cy="67" r="7" fill="#b9c8f5" />
      <path d="M134 38h22v14h-22z" fill="#eef2f7" />
      <circle cx="50" cy="46" r="7" fill="#d3202f" />
    </>
  ),
  // Bottiglia dell'Etna
  vini: (
    <>
      <path d="M84 12h32v46c0 14 20 20 20 44v76c0 8-4 12-12 12H76c-8 0-12-4-12-12v-76c0-24 20-30 20-44z" fill="#1f4a33" />
      <path d="M84 12h12v46c0 14-18 20-18 44v88h-2c-8 0-12-4-12-12v-76c0-24 20-30 20-44z" fill="#3b7a55" />
      <path d="M82 8h36v30H82z" fill="#d3202f" />
      <path d="M64 108h72v54H64z" fill="#fff" />
      <path d="m72 154 22-32 8 8 6-6 20 30z" fill="#22222c" />
      <path d="m88 131 6-9 8 8-4 5z" fill="#d3202f" />
    </>
  ),
  // Prosecco e due calici: il brindisi
  "kit-proposta": (
    <>
      <path d="M36 30h26v40c0 14 16 20 16 42v66c0 8-4 12-10 12H30c-6 0-10-4-10-12v-66c0-22 16-28 16-42z" fill="#2f5c3b" />
      <path d="M36 62h8c0 24-14 28-14 52v76c-6 0-10-4-10-12v-66c0-22 16-28 16-50z" fill="#5d8f5a" />
      <path d="M33 24h32l4 50c-12 8-28 8-40 0z" fill="#e2b33c" />
      <path d="M33 24h12l-4 54c-4 0-8-2-12-4z" fill="#ffe08a" />
      <path d="M36 8h26v18H36z" fill="#c9772e" />
      <path d="M20 118h58v42H20z" fill="#fbf3ea" />
      <path d="M49 152c-17-11-14-22-6-22 3 0 5 2 6 5 1-3 3-5 6-5 8 0 11 11-6 22z" fill="#d3202f" />
      <g transform="rotate(12 112 110)">
        <path d="M109 120h7v56h-7z" fill="#a9c9d8" /><path d="M94 174h37v9H94z" fill="#a9c9d8" />
        <path d="M96 46h33c2 40-2 78-16.5 78S94 86 96 46z" fill="#e6f3f8" />
        <path d="M95.5 66h34c0 34-4 54-17 54s-17-20-17-54z" fill="#ffcf4a" /><path d="M95.5 66h13c-2 24 0 42 4 54-13 0-17-20-17-54z" fill="#ffe594" />
        <circle cx="117" cy="80" r="3.5" fill="#fff" /><circle cx="110" cy="96" r="3" fill="#fff" />
      </g>
      <g transform="rotate(-12 166 110)">
        <path d="M163 120h7v56h-7z" fill="#a9c9d8" /><path d="M148 174h37v9h-37z" fill="#a9c9d8" />
        <path d="M150 46h33c2 40-2 78-16.5 78S148 86 150 46z" fill="#e6f3f8" />
        <path d="M149.5 66h34c0 34-4 54-17 54s-17-20-17-54z" fill="#ffcf4a" /><path d="M149.5 66h13c-2 24 0 42 4 54-13 0-17-20-17-54z" fill="#ffe594" />
        <circle cx="171" cy="84" r="3.5" fill="#fff" /><circle cx="164" cy="100" r="3" fill="#fff" />
      </g>
      <path d="M140 34V12M122 36l-8-16M158 36l8-16" stroke="#e2b33c" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  // Le cose già incluse, che spuntano dal cesto: un cartoccio di arancini, il fornellino, i pomodorini
  "incluso-cibo": (
    <>
      <path d="M72 4c12 18 30 30 30 54 0 16-14 24-28 24S46 74 46 58C46 34 62 24 72 4z" fill="#d9802a" />
      <path d="M136 12c8 18 24 28 22 50-2 16-14 22-28 20s-26-10-24-26c4-20 22-26 30-44z" fill="#c9691e" />
      <path d="M104 24c10 18 28 28 28 50 0 18-14 26-28 26s-28-8-28-26c0-22 18-32 28-50z" fill="#ee9a3a" />
      <path d="M88 70c2-8 6-14 11-19M56 54c2-8 6-13 10-18" stroke="#ffc878" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M32 74c40 20 96 20 136 0l-50 112c-6 8-30 8-36 0z" fill="#fbf3ea" />
      <path d="M32 74c14 7 30 11 46 13l16 104c-6 0-10-2-12-5z" fill="#fff" />
      <path d="M58 118c28 9 58 9 84 0l-7 17c-22 7-48 7-70 0z" fill="#d3202f" />
    </>
  ),
  "incluso-fornello": (
    <>
      <path d="M52 166h96l-8 16H60z" fill="#22222c" />
      <path d="M66 138h68l12 28H54z" fill="#1746c7" />
      <path d="M66 138h22l-8 28H54z" fill="#3f6ff0" />
      <path d="M76 124h48v14H76z" fill="#6b7383" />
      <path d="M78 124c2-12 8-8 10-18 6 8 8 4 12-4 4 8 8 12 12 4 2 10 8 6 10 18z" fill="#ff9a1f" />
      <path d="M148 74h40c6 0 8 10 0 12h-40z" fill="#22222c" />
      <path d="M38 58h112v42c0 10-6 14-14 14H52c-8 0-14-4-14-14z" fill="#c9d0db" />
      <path d="M38 58h30v56H52c-8 0-14-4-14-14z" fill="#eef2f7" />
      <path d="M128 58h22v42c0 10-6 14-14 14h-14z" fill="#97a2b3" />
      <ellipse cx="94" cy="58" rx="58" ry="13" fill="#97a2b3" />
      <g fill="#ffd84a" stroke="#d99a1e" strokeWidth="2">
        <path d="m48 48 30-16 6 11-30 16z" /><path d="m78 30 34-4 2 13-34 4z" /><path d="m104 34 30 14-6 11-30-14z" /><path d="m66 48 34-2 1 13-34 2z" />
        <path d="m88 14 28-10 5 12-28 10z" />
      </g>
    </>
  ),
  "incluso-menu": (
    <>
      <path d="M98 8c10 36-6 70 4 120" stroke="#56702a" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M99 56 64 66M100 60l36 6M99 98l-34 10M101 100l36 8" stroke="#56702a" strokeWidth="7" strokeLinecap="round" />
      <circle cx="58" cy="78" r="28" fill="#d3202f" /><circle cx="142" cy="80" r="28" fill="#c01a28" />
      <circle cx="62" cy="126" r="29" fill="#e0303c" /><circle cx="140" cy="128" r="29" fill="#d3202f" />
      <circle cx="101" cy="160" r="29" fill="#e0303c" />
      <path d="M44 70c3-6 7-8 12-9M128 72c3-6 7-8 12-9M47 118c3-6 7-8 12-9M125 120c3-6 7-8 12-9M86 152c3-6 7-8 12-9" stroke="#ff8d8d" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M58 50l5 12 12-3-8 11 4 9-13-5-12 5 4-10-8-9 12 1zM142 52l5 12 12-3-8 11 4 9-13-5-12 5 4-10-8-9 12 1zM101 131l5 12 12-3-8 11 4 9-13-5-12 5 4-10-8-9 12 1z" fill="#7d9a2e" />
    </>
  ),
}

/** L'oggetto con l'ombra sulla tovaglia e il bordo bianco da adesivo. */
export function Oggetto({ id }: { id: string }) {
  return (
    <svg viewBox="-12 -12 228 228" aria-hidden="true">
      <g className="tv-ombra" transform="translate(7 11)">{D[id]}</g>
      <g className="tv-bordo">{D[id]}</g>
      <g>{D[id]}</g>
    </svg>
  )
}

const TRAMA = (
  <pattern id="tv-vimini" width="40" height="24" patternUnits="userSpaceOnUse">
    <path d="M0 0h40v24H0z" fill="#b97a35" />
    <rect x="1" y="1" width="18" height="10" rx="5" fill="#e0a75a" /><rect x="21" y="13" width="18" height="10" rx="5" fill="#e0a75a" />
    <rect x="21" y="1" width="18" height="10" rx="5" fill="#cc8f45" /><rect x="1" y="13" width="18" height="10" rx="5" fill="#cc8f45" />
  </pattern>
)
export const CestoDietro = () => (
  <svg viewBox="0 0 420 220" aria-hidden="true">
    <path d="M60 90C60-20 360-20 360 90" stroke="#8a5320" strokeWidth="20" fill="none" />
    <path d="M60 90C60-20 360-20 360 90" stroke="#e0a75a" strokeWidth="11" strokeDasharray="14 7" fill="none" />
    <ellipse cx="210" cy="96" rx="196" ry="40" fill="#5e3512" />
  </svg>
)
/** Il tovagliolo che copre il cesto quando è chiuso. */
export const Tovagliolo = () => (
  <svg viewBox="0 0 420 220" aria-hidden="true">
    <defs>
      <pattern id="tv-telo" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
        <path d="M0 0h28v28H0z" fill="#fff" /><path d="M0 0h14v28H0z" fill="#1746c7" opacity=".3" /><path d="M0 0h28v14H0z" fill="#1746c7" opacity=".3" />
      </pattern>
    </defs>
    <path d="M18 100C40 40 120 34 170 44c50-22 130-16 172 12 34 10 56 28 60 46l-52 24-34 44-46-38-62 40-58-42-50 30-32-42z" fill="url(#tv-telo)" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
    <path d="M170 44c-24 22-40 48-46 74M342 56c-34 14-56 40-66 70M100 60c-8 18-12 30-12 48" stroke="#0f2f8d" strokeWidth="5" opacity=".22" fill="none" strokeLinecap="round" />
  </svg>
)
export const CestoDavanti = () => (
  <svg viewBox="0 0 420 220" aria-hidden="true">
    <defs>{TRAMA}</defs>
    <path d="M14 96c0 52 392 52 392 0l-26 104c-4 14-336 14-340 0z" fill="url(#tv-vimini)" />
    <path d="M14 96c0 52 392 52 392 0l-5 18c-20 46-362 46-382 0z" fill="#8a5320" opacity=".45" />
    <path d="M14 96c0 52 392 52 392 0" stroke="#8a5320" strokeWidth="22" fill="none" strokeLinecap="round" />
    <path d="M14 96c0 52 392 52 392 0" stroke="#ebb86e" strokeWidth="13" strokeDasharray="17 7" fill="none" />
  </svg>
)
export const Formica = () => (
  <svg viewBox="0 0 40 24" width="26" aria-hidden="true">
    <path d="M12 12 6 4M12 12 6 20M19 12l0-9M19 12l0 9M25 12l6-8M25 12l6 8M34 11l5-5M34 13l5 5" stroke="#22111a" strokeWidth="1.6" fill="none" />
    <ellipse cx="9" cy="12" rx="7" ry="5" fill="#22111a" /><ellipse cx="20" cy="12" rx="5" ry="3.4" fill="#22111a" /><circle cx="31" cy="12" r="4.4" fill="#22111a" />
  </svg>
)
