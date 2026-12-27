// Gli oggetti sulla tovaglia, disegnati a mano in SVG (200 × 200). Luce da in alto a sinistra.
import type { ReactNode } from "react"

const D: Record<string, ReactNode> = {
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
  // Due calici, bianco e rosso: la degustazione di vini
  calici: (
    <>
      <g transform="rotate(-9 64 100)">
        <path d="M60 108h8v66h-8z" fill="#a9c9d8" /><path d="M38 172h52v11H38z" fill="#a9c9d8" />
        <path d="M34 22h60c6 52-6 90-30 90S28 74 34 22z" fill="#e6f3f8" />
        <path d="M33 58h62c0 34-9 50-31 50S33 92 33 58z" fill="#8f1f3c" /><path d="M33 58h18c0 26 4 40 13 50-22 0-31-16-31-50z" fill="#b93a58" />
      </g>
      <g transform="rotate(9 138 100)">
        <path d="M134 108h8v66h-8z" fill="#a9c9d8" /><path d="M112 172h52v11h-52z" fill="#a9c9d8" />
        <path d="M108 22h60c6 52-6 90-30 90s-36-38-30-90z" fill="#e6f3f8" />
        <path d="M107 58h62c0 34-9 50-31 50s-31-16-31-50z" fill="#f2c94c" /><path d="M107 58h18c0 26 4 40 13 50-22 0-31-16-31-50z" fill="#ffe594" />
      </g>
    </>
  ),
  // Il tagliere con olive, formaggio, pomodorini e salame: gli antipasti siciliani
  antipasti: (
    <>
      <path d="M22 62h132c22 0 40 17 40 38s-18 38-40 38H22c-9 0-16-7-16-16V78c0-9 7-16 16-16z" fill="#b9813f" />
      <path d="M22 62h132c18 0 33 11 38 26H8V76c1-8 7-14 14-14z" fill="#d9a55c" />
      <circle cx="177" cy="100" r="7" fill="#7a4a1e" />
      <path d="m28 122 18-56 42 36z" fill="#ffd45c" /><path d="m28 122 60-20v14z" fill="#e0a82e" />
      <circle cx="52" cy="92" r="5" fill="#e0a82e" /><circle cx="63" cy="102" r="3.500" fill="#e0a82e" />
      <circle cx="108" cy="78" r="21" fill="#a8323f" /><circle cx="132" cy="90" r="21" fill="#c04250" />
      <path d="M100 70h4M116 82h4M126 84h4M138 98h4M104 86h4" stroke="#f7d5cd" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="90" cy="134" rx="13" ry="10" fill="#5d7a24" /><ellipse cx="112" cy="124" rx="13" ry="10" fill="#7d9a2e" /><ellipse cx="116" cy="146" rx="13" ry="10" fill="#3f5418" />
      <circle cx="145" cy="128" r="14" fill="#d3202f" /><circle cx="162" cy="142" r="13" fill="#e0303c" />
      <path d="M139 122c2-4 5-5 8-6M157 136c2-3 4-4 7-5" stroke="#ff8d8d" strokeWidth="5" strokeLinecap="round" fill="none" />
    </>
  ),
  // I tre menù, adesivi come il resto: foglie per il vegano, una carota per il vegetariano, la spiga barrata per il senza glutine
  vegano: (
    <>
      <path d="M96 176C40 168 18 116 28 52c60 2 92 42 72 112z" fill="#3f9b4b" />
      <path d="M100 176c-8-76 24-134 78-148 14 74-16 134-74 144z" fill="#7cc35a" />
      <path d="M46 72c24 26 40 54 52 104M164 50c-32 34-52 74-62 126" fill="none" stroke="#d8f0b0" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  vegetariano: (
    <>
      <path d="M126 62c-6-28 4-46 20-52 8 18 4 34-6 46 18-18 36-20 50-10-10 20-28 26-48 22z" fill="#4c9a3f" />
      <path d="M112 50c22-8 48 16 40 40-18 42-66 72-124 98-6 2-11-3-9-9 24-56 52-108 93-129z" fill="#ff8a2a" />
      <path d="M112 50c-41 21-69 73-93 129-2 6 3 11 9 9 14-62 50-112 96-134z" fill="#ffab52" />
      <path d="m84 96 20 12M62 128l18 10M112 70l18 14" stroke="#c95f12" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  glutine: (
    <>
      <path d="M62 180 132 60" stroke="#c98a22" strokeWidth="10" strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${96 + i * 20} ${122 - i * 34}) rotate(30)`}>
          <path d="M0 0c-30 0-42-22-36-44 26 2 40 20 36 44z" fill="#ffd45c" />
          <path d="M0 0c30 0 42-22 36-44C10-42-4-24 0 0z" fill="#e9ab30" />
        </g>
      ))}
      <path d="M146 44c-6-20 0-32 10-38 10 8 14 22 4 38z" fill="#ffd45c" />
      <path d="m30 40 140 130" stroke="#d3202f" strokeWidth="18" strokeLinecap="round" />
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
