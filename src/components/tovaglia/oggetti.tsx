// Gli oggetti sulla tovaglia, disegnati in SVG (200 × 200) con i colori del sito. Luce da in alto a sinistra.
import type { ReactNode } from "react"

const D: Record<string, ReactNode> = {
  // Moka: la colazione dell'alba
  "alba-etna": (
    <>
      <path d="M128 62h26c10 0 14 6 13 14l-7 44c-1 7-8 9-13 6s-5-8-4-13l4-28c0-3-1-5-4-5h-17z" fill="#2a1520" />
      <path d="M58 58 40 52l8 26 12 12z" fill="#b3a29f" />
      <path d="M56 50h76l-10 60H66z" fill="#d9cfca" />
      <path d="M56 50h26l2 60H66z" fill="#fbf6f1" />
      <path d="M112 50h20l-10 60h-14z" fill="#a3928f" />
      <path d="M52 50 66 36h56l14 14z" fill="#c4b5b0" />
      <circle cx="94" cy="30" r="8" fill="#2a1520" />
      <path d="M64 108h60v14H64z" fill="#8d7a79" />
      <path d="M64 122h60l16 56H48z" fill="#d9cfca" />
      <path d="M64 122h20l-4 56H48z" fill="#fbf6f1" />
      <path d="M108 122h16l16 56h-24z" fill="#a3928f" />
      <circle cx="96" cy="146" r="6" fill="#e9c46a" />
    </>
  ),
  // Spritz con arancia e olive: l'aperitivo del tramonto
  "tramonto-etna": (
    <>
      <path d="M94 118h12v50H94z" fill="#e9ddd6" />
      <ellipse cx="100" cy="174" rx="38" ry="9" fill="#e9ddd6" />
      <path d="M50 30h100c4 54-16 92-50 92S46 84 50 30z" fill="#f5ece6" />
      <path d="M52 54h96c0 40-18 62-48 62S52 94 52 54z" fill="#e8622f" />
      <path d="M52 54h30c-4 26 2 48 14 62-28-2-44-24-44-62z" fill="#f59a55" />
      <path d="m76 66 22-8 8 20-22 8zM110 74l20-4 4 20-20 4z" fill="#ffd9a8" opacity=".85" />
      <circle cx="146" cy="36" r="27" fill="#f0903a" />
      <circle cx="146" cy="36" r="21" fill="#f6cf86" />
      <path d="M146 36 146 16M146 36l18-10M146 36l18 10M146 36v20M146 36l-18 10M146 36l-18-10" stroke="#f0903a" strokeWidth="4" fill="none" />
      <path d="M66 12 92 78" stroke="#8a5a30" strokeWidth="4" fill="none" />
      <circle cx="70" cy="24" r="9" fill="#5f6a38" />
      <circle cx="78" cy="43" r="9" fill="#7d8a4e" />
    </>
  ),
  // Pentolino sul fornello: il pranzo nel bosco
  "picnic-boschi": (
    <>
      <path d="M52 166h96l-8 16H60z" fill="#2a1520" />
      <path d="M66 138h68l12 28H54z" fill="#4d2a3c" />
      <path d="M66 138h22l-8 28H54z" fill="#7a4a60" />
      <path d="M76 124h48v14H76z" fill="#7a6768" />
      <path d="M78 124c2-12 8-8 10-18 6 8 8 4 12-4 4 8 8 12 12 4 2 10 8 6 10 18z" fill="#f0903a" />
      <path d="M148 74h40c6 0 8 10 0 12h-40z" fill="#2a1520" />
      <path d="M38 58h112v42c0 10-6 14-14 14H52c-8 0-14-4-14-14z" fill="#cfc2bc" />
      <path d="M38 58h30v56H52c-8 0-14-4-14-14z" fill="#f6efe9" />
      <path d="M128 58h22v42c0 10-6 14-14 14h-14z" fill="#a08d8a" />
      <ellipse cx="94" cy="58" rx="58" ry="13" fill="#a08d8a" />
      <g fill="#e9c46a" stroke="#b98a34" strokeWidth="2">
        <path d="m48 48 30-16 6 11-30 16z" /><path d="m78 30 34-4 2 13-34 4z" /><path d="m104 34 30 14-6 11-30-14z" /><path d="m66 48 34-2 1 13-34 2z" />
        <path d="m88 14 28-10 5 12-28 10z" />
      </g>
    </>
  ),
  // Tavola da SUP e pagaia
  "avventura-acqua": (
    <>
      <path d="M82 6c30 22 40 60 40 96s-12 70-40 92c-28-22-40-56-40-92S52 28 82 6z" fill="#fbf3ea" />
      <path d="M82 6c-30 22-40 60-40 96s12 70 40 92z" fill="#fffaf3" />
      <path d="M46 72c24 12 48 12 73 0l3 20c-26 12-54 12-80 0z" fill="#f2673a" />
      <path d="M50 134c22 8 42 8 64 0l-6 18c-18 6-34 6-52 0z" fill="#e9c46a" />
      <path d="M62 98h40v26H62z" fill="#6e5a63" opacity=".5" />
      <path d="M156 24v110" stroke="#8a5a30" strokeWidth="8" fill="none" />
      <path d="M142 18h28v11h-28z" fill="#2a1520" />
      <path d="M156 122c18 6 20 34 14 52-3 12-25 12-28 0-6-18-4-46 14-52z" fill="#c94a26" />
      <path d="M156 122c-18 6-20 34-14 52 1 6 8 9 14 9z" fill="#f2673a" />
    </>
  ),
  // Taccuino e matita: su misura
  "tailor-made": (
    <>
      <path d="M36 28h108a8 8 0 0 1 8 8v132a8 8 0 0 1-8 8H36z" fill="#4d2a3c" />
      <path d="M36 28h16v148H36z" fill="#2a1520" />
      <path d="M62 42h78v120H62z" fill="#fff" />
      <path d="M74 140c4-30 16-10 22-34s16-6 22-32" stroke="#c94a26" strokeWidth="5" strokeDasharray="7 7" fill="none" strokeLinecap="round" />
      <path d="m110 60 14 14M124 60l-14 14" stroke="#c94a26" strokeWidth="6" strokeLinecap="round" />
      <path d="m176 58 14 10-56 82-18 10 4-20z" fill="#e9c46a" />
      <path d="m176 58 14 10 5-8c3-4-9-14-13-10z" fill="#f2673a" />
      <path d="m120 140-4 20 18-10z" fill="#f1cfa2" />
      <path d="m118 151-2 9 8-4z" fill="#2a1520" />
    </>
  ),
  // Macchina fotografica istantanea
  kodak: (
    <>
      <path d="M52 118h96v66H52z" fill="#fff" stroke="#d8d8e0" strokeWidth="2" />
      <path d="M60 118h80v48H60z" fill="#f2673a" />
      <path d="M60 166 88 136l16 14 12-10 24 26z" fill="#3b1e2e" />
      <circle cx="122" cy="132" r="7" fill="#ffe08a" />
      <path d="M36 44c0-8 6-14 14-14h100c8 0 14 6 14 14v68c0 8-6 14-14 14H50c-8 0-14-6-14-14z" fill="#e9c46a" />
      <path d="M36 92h128v20c0 8-6 14-14 14H50c-8 0-14-6-14-14z" fill="#c94a26" />
      <circle cx="100" cy="76" r="33" fill="#2a1520" />
      <circle cx="100" cy="76" r="22" fill="#5a3a4c" />
      <circle cx="91" cy="67" r="7" fill="#f4e7d8" />
      <path d="M134 38h22v14h-22z" fill="#f6efe9" />
      <circle cx="50" cy="46" r="7" fill="#c94a26" />
    </>
  ),
  // Bottiglia dell'Etna
  vini: (
    <>
      <path d="M84 12h32v46c0 14 20 20 20 44v76c0 8-4 12-12 12H76c-8 0-12-4-12-12v-76c0-24 20-30 20-44z" fill="#3f4726" />
      <path d="M84 12h12v46c0 14-18 20-18 44v88h-2c-8 0-12-4-12-12v-76c0-24 20-30 20-44z" fill="#6b763f" />
      <path d="M82 8h36v30H82z" fill="#c94a26" />
      <path d="M64 108h72v54H64z" fill="#fff" />
      <path d="m72 154 22-32 8 8 6-6 20 30z" fill="#2a1520" />
      <path d="m88 131 6-9 8 8-4 5z" fill="#c94a26" />
    </>
  ),
  // Cannoli per il brindisi
  "kit-proposta": (
    <>
      <ellipse cx="100" cy="134" rx="90" ry="44" fill="#4d2a3c" />
      <ellipse cx="100" cy="129" rx="84" ry="39" fill="#fff" />
      <ellipse cx="100" cy="129" rx="62" ry="27" fill="#f4e7d8" />
      {[[0, 0], [22, 30]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(-14 90 100)`}>
          <path d="M34 78h104c8 8 8 30 0 38H34c-8-8-8-30 0-38z" fill="#c9772e" />
          <path d="M34 78h104c4 4 6 10 6 16H28c0-6 2-12 6-16z" fill="#e39a4c" />
          <path d="M60 78c14 10 20 26 14 38M100 78c14 10 20 26 14 38" stroke="#8f4d18" strokeWidth="4" fill="none" />
          <circle cx="34" cy="97" r="19" fill="#fffaf0" /><circle cx="138" cy="97" r="19" fill="#fffaf0" />
          <circle cx="30" cy="92" r="5" fill="#7d8a4e" /><circle cx="39" cy="103" r="4" fill="#7d8a4e" /><circle cx="142" cy="97" r="7" fill="#c94a26" />
        </g>
      ))}
    </>
  ),
}

/** L'oggetto con la sua ombra morbida sulla tovaglia. */
export function Oggetto({ id }: { id: string }) {
  return (
    <svg viewBox="-12 -12 228 228" aria-hidden="true">
      <g className="tv-ombra" transform="translate(9 15)">{D[id]}</g>
      <g filter="url(#tv-luce)">{D[id]}</g>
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
export const CestoDavanti = () => (
  <svg viewBox="0 0 420 220" aria-hidden="true">
    <defs>{TRAMA}</defs>
    <path d="M14 96c0 52 392 52 392 0l-26 104c-4 14-336 14-340 0z" fill="url(#tv-vimini)" />
    <path d="M14 96c0 52 392 52 392 0l-5 18c-20 46-362 46-382 0z" fill="#8a5320" opacity=".45" />
    <path d="M14 96c0 52 392 52 392 0" stroke="#8a5320" strokeWidth="22" fill="none" strokeLinecap="round" />
    <path d="M14 96c0 52 392 52 392 0" stroke="#ebb86e" strokeWidth="13" strokeDasharray="17 7" fill="none" />
  </svg>
)

/** Una volta sola nella pagina: la luce che dà volume agli oggetti. */
export const Luce = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <filter id="tv-luce" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="gonfio" />
      <feDiffuseLighting in="gonfio" surfaceScale="7" diffuseConstant="1.12" lightingColor="#fff6ea" result="luce">
        <feDistantLight azimuth="232" elevation="58" />
      </feDiffuseLighting>
      <feComposite in="SourceGraphic" in2="luce" operator="arithmetic" k1="1.05" k2="0.05" k3="0" k4="0" result="ombreggiato" />
      <feComposite in="ombreggiato" in2="SourceAlpha" operator="in" />
    </filter>
  </svg>
)
