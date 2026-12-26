// Usato solo durante il build da scripts/pagine.ts: il contenuto di ogni pagina tour, già scritto nell'HTML.
import { StrictMode } from "react"
import { renderToString } from "react-dom/server"
import { PREZZI_DECISI, SITE } from "@/dati/config"
import { COUPLE_TOURS } from "@/dati/tour"
import { tp } from "@/dati/testi"
import { LANGS, tr } from "@/servizi/lingua"
import Tour from "./Tour"

export { SITE }

export const pages = COUPLE_TOURS.flatMap((t) =>
  LANGS.map((l) => ({
    id: t.id,
    lang: l,
    file: t.slug[l] + ".html",
    others: LANGS.map((x) => ({ lang: x, file: t.slug[x] + ".html" })),
    title: tr(t.name, l) + " · " + tr(tp.metaFor, l) + " · Anna e Andre",
    desc: tr(t.text, l),
    img: t.img.replace(/^\.?\//, ""),
    data: {
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      name: tr(t.name, l),
      description: tr(t.text, l),
      provider: { "@type": "LocalBusiness", name: "Anna e Andre", url: SITE },
      ...(PREZZI_DECISI && t.price ? { offers: { "@type": "Offer", price: t.price, priceCurrency: "EUR" } } : {}),
    },
    html: renderToString(
      <StrictMode>
        <Tour tour={t} lang={l} />
      </StrictMode>,
    ),
  })),
)
