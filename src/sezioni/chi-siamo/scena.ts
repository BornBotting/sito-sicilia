// Com'è fatta una vignetta di Chi siamo: chi ne aggiunge una scrive un file in scene/ con questa forma e la mette in fila in ChiSiamo.tsx.
import type { ReactNode } from "react"
import type { Lang, T } from "@/servizi/lingua"

/** dura = quanto resta in vista prima di passare da sola alla prossima (ms). */
export type Scena = { id: string; /** di chi è la vignetta: si legge accanto al titolo */ chi: "Anna" | "Andre" | "Anna e Andre"; titolo: T; testo: T; disegno: (l: Lang) => ReactNode; dura?: number }
