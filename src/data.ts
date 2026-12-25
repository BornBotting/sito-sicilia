// Tour, prezzi ed extra. Per cambiare un prezzo o un testo basta modificarlo qui.
// Le cifre sono finte e non si vedono finché PREZZI_DECISI è false (src/config.ts).
import type { Lang, T } from "./i18n"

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
  /** Autore e licenza, quando la foto non è nostra: compaiono sotto la foto della scheda. */
  credito?: { autore: string; licenza: string; fonte: string; link: string }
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
  /** Nome della pagina del tour in ogni lingua, senza ".html". Non cambiarlo dopo la pubblicazione: i link già condivisi smetterebbero di funzionare. */
  slug: T
  /** Il tour raccontato passo per passo, nella sua pagina. */
  steps: { title: T; text: T }[]
  /** Cosa portare. */
  bring?: T[]
  /** Al posto delle domande standard il modulo chiede di descrivere l'idea. */
  custom?: boolean
}

const EASY: T = { it: "Facile", en: "Easy", de: "Leicht" }
const EASY_MED: T = { it: "Facile-media", en: "Easy to moderate", de: "Leicht bis mittel" }

export const COUPLE_TOURS: CoupleTour[] = [
  {
    id: "alba-etna",
    slug: { it: "alba-etna", en: "sunrise-etna", de: "sonnenaufgang-aetna" },
    steps: [
      { title: { it: "Ci troviamo", en: "We meet", de: "Wir treffen uns" }, text: { it: "Il punto d'incontro ve lo mandiamo su WhatsApp quando confermiamo il tour.", en: "We send you the meeting point on WhatsApp when we confirm the tour.", de: "Den Treffpunkt schicken wir euch per WhatsApp, sobald die Tour bestätigt ist." } },
      { title: { it: "Si parte col buio", en: "We set off in the dark", de: "Start im Dunkeln" }, text: { it: "Camminiamo tra crateri e colate mentre il cielo comincia a schiarire.", en: "We walk among craters and lava flows as the sky begins to brighten.", de: "Wir wandern zwischen Kratern und Lavaströmen, während der Himmel langsam heller wird." } },
      { title: { it: "Il vulcano si accende", en: "The volcano lights up", de: "Der Vulkan leuchtet auf" }, text: { it: "Ci fermiamo a guardare la prima luce sull'Etna, con il mare all'orizzonte.", en: "We stop to watch the first light on Etna, with the sea on the horizon.", de: "Wir halten an und sehen das erste Licht auf dem Ätna, mit dem Meer am Horizont." } },
      { title: { it: "Colazione siciliana", en: "Sicilian breakfast", de: "Sizilianisches Frühstück" }, text: { it: "L'abbiamo preparata noi: si mangia all'aperto, senza fretta.", en: "We've made it ourselves: you eat outdoors, in no hurry.", de: "Von uns zubereitet: gegessen wird draußen und ganz in Ruhe." } },
    ],
    bring: [
      { it: "Scarpe da trekking o da ginnastica con una buona suola", en: "Hiking shoes or trainers with a good sole", de: "Wanderschuhe oder Turnschuhe mit guter Sohle" },
      { it: "Vestiti a strati e una giacca: in quota fa più freddo che sulla costa", en: "Layers and a jacket: it's colder up there than on the coast", de: "Kleidung in Schichten und eine Jacke: Oben ist es kälter als an der Küste" },
      { it: "Una torcia frontale, se l'avete", en: "A head torch, if you have one", de: "Eine Stirnlampe, falls vorhanden" },
      { it: "Acqua, almeno un litro a testa", en: "Water, at least a litre each", de: "Wasser, mindestens einen Liter pro Person" },
    ],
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
    slug: { it: "tramonto-etna", en: "sunset-etna", de: "sonnenuntergang-aetna" },
    steps: [
      { title: { it: "Ci troviamo", en: "We meet", de: "Wir treffen uns" }, text: { it: "Il punto d'incontro ve lo mandiamo su WhatsApp quando confermiamo il tour.", en: "We send you the meeting point on WhatsApp when we confirm the tour.", de: "Den Treffpunkt schicken wir euch per WhatsApp, sobald die Tour bestätigt ist." } },
      { title: { it: "Tra i crateri spenti", en: "Among the dormant craters", de: "Zwischen erloschenen Kratern" }, text: { it: "Camminiamo con calma e vi raccontiamo come è nato il paesaggio che avete intorno.", en: "We walk at an easy pace and tell you how the landscape around you was formed.", de: "Wir wandern gemütlich und erzählen euch, wie die Landschaft um euch entstanden ist." } },
      { title: { it: "Il punto panoramico", en: "The viewpoint", de: "Der Aussichtspunkt" }, text: { it: "Un posto tutto per voi, dove aspettare che il sole scenda.", en: "A place all of your own to wait for the sun to go down.", de: "Ein Platz ganz für euch, um auf den Sonnenuntergang zu warten." } },
      { title: { it: "Aperitivo al tramonto", en: "Sunset aperitivo", de: "Aperitivo bei Sonnenuntergang" }, text: { it: "Apriamo i prodotti locali che abbiamo preparato e brindiamo con voi.", en: "We open the local produce we've prepared and raise a glass with you.", de: "Wir packen die vorbereiteten lokalen Produkte aus und stoßen mit euch an." } },
    ],
    bring: [
      { it: "Scarpe da trekking o da ginnastica con una buona suola", en: "Hiking shoes or trainers with a good sole", de: "Wanderschuhe oder Turnschuhe mit guter Sohle" },
      { it: "Vestiti a strati e una giacca: in quota fa più freddo che sulla costa", en: "Layers and a jacket: it's colder up there than on the coast", de: "Kleidung in Schichten und eine Jacke: Oben ist es kälter als an der Küste" },
      { it: "Una torcia frontale, se l'avete", en: "A head torch, if you have one", de: "Eine Stirnlampe, falls vorhanden" },
      { it: "Acqua, almeno un litro a testa", en: "Water, at least a litre each", de: "Wasser, mindestens einen Liter pro Person" },
    ],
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
    slug: { it: "picnic-boschi-etna", en: "picnic-in-the-woods-sicily", de: "picknick-im-wald-sizilien" },
    steps: [
      { title: { it: "Ci troviamo", en: "We meet", de: "Wir treffen uns" }, text: { it: "Il punto d'incontro ve lo mandiamo su WhatsApp quando confermiamo il tour.", en: "We send you the meeting point on WhatsApp when we confirm the tour.", de: "Den Treffpunkt schicken wir euch per WhatsApp, sobald die Tour bestätigt ist." } },
      { title: { it: "Dentro il bosco", en: "Into the woods", de: "In den Wald" }, text: { it: "Lungo il sentiero Anna vi racconta piante e fiori: quelli che si vedono e quelli che sfuggono.", en: "Along the trail Anna tells you about the plants and flowers: the ones you notice and the ones you'd miss.", de: "Unterwegs erzählt euch Anna von Pflanzen und Blumen: von denen, die man sieht, und denen, die man übersieht." } },
      { title: { it: "Si accende il fornellino", en: "We light the stove", de: "Der Kocher geht an" }, text: { it: "A metà strada ci fermiamo e cuciniamo il pranzo davanti a voi.", en: "Halfway along we stop and cook lunch in front of you.", de: "Auf halber Strecke halten wir an und kochen vor euren Augen das Mittagessen." } },
      { title: { it: "Pranzo nel verde", en: "Lunch among the trees", de: "Mittagessen im Grünen" }, text: { it: "Si mangia insieme alla natura, poi si rientra con calma.", en: "You eat surrounded by nature, then we stroll back.", de: "Ihr esst mitten in der Natur, danach geht es gemütlich zurück." } },
    ],
    bring: [
      { it: "Scarpe da trekking o da ginnastica con una buona suola", en: "Hiking shoes or trainers with a good sole", de: "Wanderschuhe oder Turnschuhe mit guter Sohle" },
      { it: "Una felpa o una giacca leggera", en: "A sweatshirt or light jacket", de: "Ein Pullover oder eine leichte Jacke" },
      { it: "Acqua, almeno un litro a testa", en: "Water, at least a litre each", de: "Wasser, mindestens einen Liter pro Person" },
    ],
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
    slug: { it: "avventura-in-acqua-sicilia", en: "water-adventure-sicily", de: "wasserabenteuer-sizilien" },
    steps: [
      { title: { it: "Ci troviamo", en: "We meet", de: "Wir treffen uns" }, text: { it: "Il punto d'incontro ve lo mandiamo su WhatsApp quando confermiamo il tour.", en: "We send you the meeting point on WhatsApp when we confirm the tour.", de: "Den Treffpunkt schicken wir euch per WhatsApp, sobald die Tour bestätigt ist." } },
      { title: { it: "Vi diamo l'attrezzatura", en: "We give you the gear", de: "Ihr bekommt die Ausrüstung" }, text: { it: "È inclusa. Prima di entrare in acqua vi spieghiamo come usarla.", en: "It's included. Before we get in the water we show you how to use it.", de: "Sie ist inklusive. Bevor es ins Wasser geht, zeigen wir euch, wie alles funktioniert." } },
      { title: { it: "In acqua", en: "In the water", de: "Im Wasser" }, text: { it: "Si pagaia davanti ai faraglioni, mentre vi raccontiamo come l'Etna è nato dal mare.", en: "You paddle by the sea stacks while we tell you how Etna rose from the sea.", de: "Ihr paddelt an den Faraglioni vorbei, während wir erzählen, wie der Ätna aus dem Meer entstand." } },
      { title: { it: "Merenda siciliana", en: "Sicilian snack", de: "Sizilianischer Snack" }, text: { it: "Ci si asciuga al sole e si mangia insieme.", en: "You dry off in the sun and we eat together.", de: "Ihr trocknet in der Sonne und wir essen zusammen." } },
    ],
    bring: [
      { it: "Costume e asciugamano", en: "Swimwear and a towel", de: "Badesachen und ein Handtuch" },
      { it: "Un cambio asciutto", en: "Dry clothes to change into", de: "Trockene Wechselkleidung" },
      { it: "Cappello e crema solare", en: "Hat and sunscreen", de: "Hut und Sonnencreme" },
      { it: "Acqua, almeno un litro a testa", en: "Water, at least a litre each", de: "Wasser, mindestens einen Liter pro Person" },
    ],
    name: { it: "SUP ad Aci Trezza", en: "SUP at Aci Trezza", de: "SUP in Aci Trezza" },
    text: {
      it: "In piedi sulla tavola davanti ai faraglioni di Aci Trezza, mentre vi raccontiamo come l'Etna è nato dal mare. Con merenda siciliana alla fine.",
      en: "Stand-up paddle by the sea stacks of Aci Trezza, while we tell you how Etna rose from the sea. With a Sicilian snack at the end.",
      de: "Stand-up-Paddling vor den Faraglioni von Aci Trezza, während wir euch erzählen, wie der Ätna aus dem Meer entstand. Mit sizilianischem Snack zum Schluss.",
    },
    price: 219,
    img: FOTO + "andre.jpg",
    focus: "50% 70%",
    level: EASY_MED,
    includes: { it: "Attrezzatura e merenda", en: "Gear and snack", de: "Ausrüstung und Snack" },
    badge: { it: "Da metà maggio", en: "From mid-May", de: "Ab Mitte Mai" },
    fromDay: "05-15",
  },
  {
    id: "tailor-made",
    slug: { it: "tour-su-misura-sicilia", en: "tailor-made-tour-sicily", de: "tour-nach-mass-sizilien" },
    steps: [
      { title: { it: "Ci raccontate l'idea", en: "You tell us your idea", de: "Ihr erzählt uns eure Idee" }, text: { it: "Un luogo, una sorpresa, un giorno speciale: bastano poche righe nel modulo o su WhatsApp.", en: "A place, a surprise, a special day: a few lines in the form or on WhatsApp are enough.", de: "Ein Ort, eine Überraschung, ein besonderer Tag: Ein paar Zeilen im Formular oder per WhatsApp genügen." } },
      { title: { it: "La costruiamo insieme", en: "We build it together", de: "Wir gestalten sie gemeinsam" }, text: { it: "Vi proponiamo percorso, tempi e cibo, e li sistemiamo finché vi convincono.", en: "We suggest route, timing and food, and adjust them until you're happy.", de: "Wir schlagen Strecke, Zeiten und Essen vor und passen alles an, bis es euch gefällt." } },
      { title: { it: "Vi mandiamo il preventivo", en: "We send you a quote", de: "Ihr bekommt ein Angebot" }, text: { it: "Il prezzo è chiaro prima di confermare.", en: "The price is clear before you confirm.", de: "Der Preis steht fest, bevor ihr zusagt." } },
    ],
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

/** Indirizzo della pagina di un tour. */
export const tourHref = (t: CoupleTour, l: Lang) =>
  import.meta.env.BASE_URL + (import.meta.env.DEV ? "tour.html?id=" + t.id + "&lang=" + l : t.slug[l] + ".html")

export type PrivateTour = { id: string; name: T; text: T; sun?: Sun; fromDay?: string }

/** Tour con una sola guida, senza cibo. Tolti dal sito per ora (andrea, 22/12/2026): nessuna pagina li mostra. */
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
