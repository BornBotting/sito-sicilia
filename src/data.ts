// Tour, prezzi ed extra. Per cambiare un prezzo o un testo basta modificarlo qui.
import type { T } from "./i18n"

const FOTO = import.meta.env.BASE_URL + "foto/"

export type Sun = "sunrise" | "sunset"

/** Partenza consigliata nel modulo: minuti prima dell'alba o del tramonto. */
export const SUN_START: Record<Sun, number> = { sunrise: 90, sunset: 150 }

export type CoupleTour = {
  id: string
  name: T
  text: T
  /** Prezzo "a partire da", in euro, a coppia. null = su preventivo. */
  price: number | null
  img: string
  /** Posizione della foto nel riquadro (CSS object-position). */
  focus?: string
  level: T
  includes: T
  /** Etichetta sopra il nome, es. stagione. */
  badge?: T
  /** Attività tra cui scegliere nel modulo. */
  variants?: T[]
  /** Primo giorno prenotabile ogni anno, "MM-DD". */
  fromDay?: string
  /** Il modulo mostra l'ora di alba o tramonto per la data scelta. */
  sun?: Sun
  /** Al posto delle domande standard il modulo chiede di descrivere l'idea. */
  custom?: boolean
}

const EASY: T = { it: "Facile", en: "Easy", de: "Leicht" }
const EASY_MED: T = { it: "Facile-media", en: "Easy to moderate", de: "Leicht bis mittel" }

export const COUPLE_TOURS: CoupleTour[] = [
  {
    id: "alba-etna",
    name: { it: "Alba sull'Etna", en: "Sunrise on Etna", de: "Sonnenaufgang am Ätna" },
    text: {
      it: "Partiamo col buio e camminiamo tra crateri e colate mentre il vulcano si accende di luce. Poi colazione siciliana preparata da noi, con il mare all'orizzonte.",
      en: "We set off in the dark and walk among craters and lava flows as the volcano lights up. Then a Sicilian breakfast we make for you, with the sea on the horizon.",
      de: "Wir starten im Dunkeln und wandern zwischen Kratern und Lavaströmen, während der Vulkan zu leuchten beginnt. Danach ein sizilianisches Frühstück von uns, mit dem Meer am Horizont.",
    },
    price: 219,
    img: FOTO + "cratere-coppia.jpg",
    focus: "50% 30%",
    level: EASY_MED,
    sun: "sunrise",
    includes: { it: "Colazione siciliana", en: "Sicilian breakfast", de: "Sizilianisches Frühstück" },
  },
  {
    id: "tramonto-etna",
    name: { it: "Tramonto sull'Etna", en: "Sunset on Etna", de: "Sonnenuntergang am Ätna" },
    text: {
      it: "Una camminata tra i crateri spenti fino a un punto panoramico tutto per voi. Quando il sole scende, apriamo l'aperitivo con prodotti locali che abbiamo preparato.",
      en: "A walk among dormant craters to a viewpoint all of your own. As the sun goes down, we open an aperitivo of local produce we've prepared.",
      de: "Eine Wanderung zwischen erloschenen Kratern zu einem Aussichtspunkt ganz für euch. Wenn die Sonne sinkt, gibt es einen Aperitivo mit lokalen Produkten, den wir vorbereitet haben.",
    },
    price: 219,
    img: FOTO + "tramonto.jpg",
    focus: "58% 80%",
    level: EASY_MED,
    sun: "sunset",
    includes: { it: "Aperitivo al tramonto", en: "Sunset aperitivo", de: "Aperitivo bei Sonnenuntergang" },
  },
  {
    id: "picnic-boschi",
    name: { it: "Picnic tra i boschi", en: "Picnic in the woods", de: "Picknick im Wald" },
    text: {
      it: "Un sentiero nel bosco, con Anna che vi racconta piante e fiori. A metà strada accendiamo il fornellino e cuciniamo il pranzo per voi.",
      en: "A woodland trail, with Anna telling you about the plants and flowers. Halfway we light the stove and cook lunch for you.",
      de: "Ein Waldweg, Anna erzählt euch von Pflanzen und Blumen. Auf halber Strecke zünden wir den Kocher an und kochen für euch.",
    },
    price: 219,
    img: FOTO + "picnic.jpg",
    focus: "45% 60%",
    level: EASY,
    includes: { it: "Pranzo cucinato al momento", en: "Freshly cooked lunch", de: "Frisch gekochtes Mittagessen" },
  },
  {
    id: "avventura-acqua",
    name: { it: "Avventura in acqua", en: "Water adventure", de: "Wasserabenteuer" },
    text: {
      it: "Acquatrekking risalendo un fiume tra pareti di roccia, oppure SUP ad Aci Trezza, dove vi raccontiamo come l'Etna è nato dal mare. Con merenda siciliana alla fine.",
      en: "River trekking upstream between rock walls, or stand-up paddle at Aci Trezza, where we tell you how Etna rose from the sea. With a Sicilian snack at the end.",
      de: "Flusswandern zwischen Felswänden oder Stand-up-Paddling in Aci Trezza, wo wir euch erzählen, wie der Ätna aus dem Meer entstand. Mit sizilianischem Snack zum Schluss.",
    },
    price: 219,
    img: FOTO + "andre.jpg",
    focus: "50% 70%",
    level: EASY_MED,
    includes: { it: "Attrezzatura e merenda", en: "Gear and snack", de: "Ausrüstung und Snack" },
    badge: { it: "Da metà maggio", en: "From mid-May", de: "Ab Mitte Mai" },
    variants: [
      { it: "Acquatrekking", en: "River trekking", de: "Flusswandern" },
      { it: "SUP ad Aci Trezza", en: "SUP at Aci Trezza", de: "SUP in Aci Trezza" },
    ],
    fromDay: "05-15",
  },
  {
    id: "tailor-made",
    name: { it: "Tailor made", en: "Tailor made", de: "Tailor made" },
    text: {
      it: "Avete un'idea vostra? Un luogo, una sorpresa, un giorno speciale: lo costruiamo insieme, su misura per voi.",
      en: "Have an idea of your own? A place, a surprise, a special day: we build it together, made to measure.",
      de: "Ihr habt eine eigene Idee? Ein Ort, eine Überraschung, ein besonderer Tag: Wir gestalten ihn gemeinsam, ganz nach Maß.",
    },
    price: null,
    img: FOTO + "vigna.jpg",
    level: { it: "Su misura", en: "Up to you", de: "Nach Wunsch" },
    includes: { it: "Quello che sognate", en: "Whatever you dream of", de: "Was ihr euch wünscht" },
    custom: true,
  },
]

export type PrivateTour = { id: string; name: T; text: T; sun?: Sun; fromDay?: string }

/** Tour privati con una sola guida, senza cibo. Prezzo unico in PRIVATE_PRICE. */
export const PRIVATE_PRICE = 149
export const PRIVATE_TOURS: PrivateTour[] = [
  {
    id: "sunset",
    sun: "sunset",
    name: { it: "Sunset", en: "Sunset", de: "Sunset" },
    text: { it: "Il tramonto dai crateri dell'Etna.", en: "Sunset from Etna's craters.", de: "Sonnenuntergang an den Kratern des Ätna." },
  },
  {
    id: "alba",
    sun: "sunrise",
    name: { it: "Alba", en: "Sunrise", de: "Sonnenaufgang" },
    text: { it: "L'Etna che si accende alle prime luci.", en: "Etna lighting up at first light.", de: "Der Ätna im ersten Licht." },
  },
  {
    id: "trekking",
    name: { it: "Trekking", en: "Trekking", de: "Trekking" },
    text: { it: "Un sentiero scelto sul vostro passo.", en: "A trail chosen to match your pace.", de: "Ein Weg passend zu eurem Tempo." },
  },
  {
    id: "acquatrekking",
    fromDay: "05-15",
    name: { it: "Acquatrekking", en: "River trekking", de: "Flusswandern" },
    text: { it: "Risalire un fiume tra rocce e pozze, d'estate.", en: "Wading up a river between rocks and pools, in summer.", de: "Im Sommer einen Fluss zwischen Felsen und Becken hinauf." },
  },
]

export type Extra = { id: string; name: T; text: T; price: number }

// TODO: prezzi di vini e kit proposta da confermare con Anna e Andre.
export const EXTRAS: Extra[] = [
  {
    id: "kodak",
    name: { it: "Foto ricordo istantanea", en: "Instant keepsake photos", de: "Sofortbild-Erinnerungsfotos" },
    text: { it: "Due o tre scatti con la nostra Kodak, da portare a casa.", en: "Two or three shots with our Kodak to take home.", de: "Zwei oder drei Bilder mit unserer Kodak zum Mitnehmen." },
    price: 15,
  },
  {
    id: "vini",
    name: { it: "Degustazione di vini dell'Etna", en: "Etna wine tasting", de: "Ätna-Weinverkostung" },
    text: { it: "Vini e prodotti di una cantina del territorio.", en: "Wines and produce from a local winery.", de: "Weine und Produkte eines lokalen Weinguts." },
    price: 30,
  },
  {
    id: "kit-proposta",
    name: { it: "Kit proposta o anniversario", en: "Proposal or anniversary kit", de: "Antrags- oder Jahrestags-Set" },
    text: { it: "Prosecco e dolci siciliani per il momento giusto.", en: "Prosecco and Sicilian sweets for the big moment.", de: "Prosecco und sizilianisches Gebäck für den großen Moment." },
    price: 35,
  },
  {
    id: "menu",
    name: { it: "Menù vegetariano, vegano o senza glutine", en: "Vegetarian, vegan or gluten-free menu", de: "Vegetarisches, veganes oder glutenfreies Menü" },
    text: { it: "Basta dircelo nel modulo.", en: "Just tell us in the form.", de: "Einfach im Formular angeben." },
    price: 0,
  },
]

/**
 * Recensioni da mostrare sul sito, copiate a mano dalla scheda Google (testo vero, non riscritto).
 * Lista vuota = la sezione non compare. Le recensioni restano nella lingua in cui sono state scritte.
 * Esempio: { name: "Giulia R.", stars: 5, text: "Esperienza bellissima...", when: "ottobre 2026" }
 */
export type Review = { name: string; stars: number; text: string; when?: string }
export const REVIEWS: Review[] = []
