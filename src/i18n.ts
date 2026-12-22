// Testi del sito in italiano, inglese e tedesco.
// Ogni testo ha le tre lingue insieme, così una traduzione mancante si vede subito.

export type Lang = "it" | "en" | "de"
export const LANGS: Lang[] = ["it", "en", "de"]
export type T = Record<Lang, string>

export const LOCALE: Record<Lang, string> = { it: "it-IT", en: "en-GB", de: "de-DE" }

export const ui = {
  metaTitle: { it: "Anna e Andre · Guide naturalistiche in Sicilia", en: "Anna e Andre · Nature guides in Sicily", de: "Anna e Andre · Naturführer auf Sizilien" },
  metaDesc: {
    it: "Tour privati per coppie sull'Etna, nei boschi e in acqua, con due guide naturalistiche siciliane. Escursioni di gruppo ogni mese.",
    en: "Private tours for couples on Mount Etna, in the woods and on the water, with two Sicilian nature guides. Group hikes every month.",
    de: "Private Touren für Paare am Ätna, im Wald und am Wasser, mit zwei sizilianischen Naturführern. Jeden Monat Gruppenwanderungen.",
  },
  tagline: { it: "Guide naturalistiche in Sicilia", en: "Nature guides in Sicily", de: "Naturführer auf Sizilien" },
  navCouples: { it: "Tour di coppia", en: "Couple tours", de: "Touren für Paare" },
  navPrivate: { it: "Tour privati", en: "Private tours", de: "Private Touren" },
  navAbout: { it: "Chi siamo", en: "About us", de: "Über uns" },
  navGroups: { it: "Uscite di gruppo", en: "Group hikes", de: "Gruppenwanderungen" },
  navCouplesShort: { it: "Coppie", en: "Couples", de: "Paare" },
  navPrivateShort: { it: "Privati", en: "Private", de: "Privat" },
  navAboutShort: { it: "Chi siamo", en: "About", de: "Über uns" },
  navGroupsShort: { it: "Gruppi", en: "Groups", de: "Gruppen" },
  navBook: { it: "Prenota", en: "Book", de: "Buchen" },
  langLabel: { it: "Lingua", en: "Language", de: "Sprache" },

  heroTitle: {
    it: "La Sicilia con noi, solo per voi due",
    en: "Sicily with us, just for the two of you",
    de: "Sizilien mit uns, nur für euch zwei",
  },
  discover: { it: "Scopri", en: "Discover", de: "Entdecken" },
  prev: { it: "Tour precedente", en: "Previous tour", de: "Vorherige Tour" },
  next: { it: "Tour successivo", en: "Next tour", de: "Nächste Tour" },
  close: { it: "Chiudi", en: "Close", de: "Schließen" },
  price: { it: "Prezzo", en: "Price", de: "Preis" },
  guides: { it: "Guide", en: "Guides", de: "Guides" },
  dietIncluded: { it: "Menù vegetariano, vegano o senza glutine inclusi", en: "Vegetarian, vegan or gluten-free menus included", de: "Vegetarische, vegane oder glutenfreie Menüs inklusive" },
  extrasShort: { it: "Extra", en: "Extras", de: "Extras" },
  askQuestion: { it: "Fateci una domanda", en: "Ask us a question", de: "Stellt uns eine Frage" },
  photoCooked: { it: "Pasta sul fornellino, a metà sentiero", en: "Pasta on the camp stove, halfway up the trail", de: "Pasta auf dem Kocher, mitten auf dem Weg" },
  photoGroup: { it: "Una delle nostre uscite di gruppo sull'Etna", en: "One of our group outings on Etna", de: "Eine unserer Gruppenwanderungen am Ätna" },
  photoLava: { it: "L'Etna in eruzione, visto da vicino", en: "Etna erupting, seen up close", de: "Der Ätna beim Ausbruch, aus der Nähe" },
  photos: { it: "Foto", en: "Photos", de: "Fotos" },
  dragHint: { it: "Trascinate le card o usate le frecce", en: "Drag the cards or use the arrows", de: "Karten ziehen oder Pfeile nutzen" },
  menu: { it: "Menu", en: "Menu", de: "Menü" },
  heroLine1: { it: "La Sicilia con noi,", en: "Sicily with us,", de: "Sizilien mit uns," },
  heroText: {
    it: "Siamo Anna e Andre: guide professioniste, sempre col sorriso. Vi portiamo sull'Etna, nei boschi o in acqua, e il cibo lo prepariamo noi.",
    en: "We're Anna and Andre: professional guides who never stop smiling. We take you up Etna, into the woods or onto the water, and we cook for you.",
    de: "Wir sind Anna und Andre: professionelle Guides mit einem Lächeln. Wir bringen euch auf den Ätna, in den Wald oder aufs Wasser und kochen für euch.",
  },
  heroCta: { it: "Scegliete il vostro tour", en: "Choose your tour", de: "Wählt eure Tour" },
  heroCta2: { it: "Scriveteci su WhatsApp", en: "Message us on WhatsApp", de: "Schreibt uns auf WhatsApp" },
  heroFacts: {
    it: "3-4 ore · con entrambe le guide · cibo preparato da noi",
    en: "3-4 hours · with both guides · food made by us",
    de: "3-4 Stunden · mit beiden Guides · Essen von uns zubereitet",
  },

  couplesTitle: { it: "Tour di coppia", en: "Tours for couples", de: "Touren für Paare" },
  couplesShort: {
    it: "Cinque tour di 3-4 ore, solo per voi due e sempre con Anna e Andre. Il cibo lo prepariamo noi, anche vegetariano, vegano o senza glutine.",
    en: "Five tours of 3-4 hours, just for the two of you and always with both Anna and Andre. We make the food ourselves, vegetarian, vegan or gluten-free too.",
    de: "Fünf Touren von 3-4 Stunden, nur für euch zwei und immer mit Anna und Andre. Das Essen machen wir selbst, auch vegetarisch, vegan oder glutenfrei.",
  },
  couplesText: {
    it: "Ogni tour dura 3-4 ore ed è solo per voi due, con Anna e Andre sempre insieme: la competenza di due guide, l'energia di due amici. Il cibo lo prepariamo noi, con prodotti siciliani; menù vegetariano, vegano o senza glutine inclusi.",
    en: "Each tour lasts 3-4 hours and is just for the two of you, always with both Anna and Andre: the know-how of two guides, the energy of two friends. We prepare the food ourselves with Sicilian produce; vegetarian, vegan or gluten-free menus included.",
    de: "Jede Tour dauert 3-4 Stunden und ist nur für euch zwei, immer mit Anna und Andre zusammen: das Wissen von zwei Guides, die Energie von zwei Freunden. Das Essen bereiten wir selbst aus sizilianischen Produkten zu; vegetarische, vegane oder glutenfreie Menüs inklusive.",
  },
  from: { it: "da", en: "from", de: "ab" },
  perCouple: { it: "a coppia", en: "per couple", de: "pro Paar" },
  onRequest: { it: "su preventivo", en: "on request", de: "auf Anfrage" },
  customize: { it: "Personalizzatelo con noi", en: "Make it yours", de: "Gestaltet sie mit uns" },
  requestQuote: { it: "Raccontateci la vostra idea", en: "Tell us your idea", de: "Erzählt uns eure Idee" },
  duration: { it: "Durata", en: "Duration", de: "Dauer" },
  level: { it: "Fatica", en: "Effort", de: "Anstrengung" },
  includes: { it: "Include", en: "Includes", de: "Inklusive" },

  privateTitle: { it: "Tour privato con una guida", en: "Private tour with one guide", de: "Private Tour mit einem Guide" },
  privateText: {
    it: "Volete solo camminare, senza cibo e senza sorprese? Uno di noi vi accompagna in un tour privato, su misura per il vostro passo.",
    en: "Just want to hike, without the food and surprises? One of us takes you on a private tour, paced to suit you.",
    de: "Ihr wollt einfach nur wandern, ohne Essen und Überraschungen? Einer von uns begleitet euch auf einer privaten Tour in eurem Tempo.",
  },
  privatePrice: { it: "a tour", en: "per tour", de: "pro Tour" },
  bookThis: { it: "Prenota", en: "Book", de: "Buchen" },

  extrasTitle: { it: "Da aggiungere al vostro tour", en: "Add to your tour", de: "Für eure Tour dazubuchen" },
  extrasText: {
    it: "Si scelgono nel modulo di prenotazione.",
    en: "Pick them in the booking form.",
    de: "Wählbar im Buchungsformular.",
  },
  included: { it: "incluso", en: "included", de: "inklusive" },

  aboutTitle: { it: "Chi siamo", en: "About us", de: "Über uns" },
  aboutText: {
    it: "Ci siamo incontrati grazie alla passione per la natura e abbiamo scoperto di condividere lo stesso desiderio: viverla e trasmettere agli altri la bellezza di farlo. Così, quello che per noi era un modo di vivere è diventato il nostro lavoro. Oggi progettiamo escursioni ed esperienze naturalistiche in Sicilia, raccontando ciò che rende speciale ogni territorio. Siamo guide preparate, ma non vi faremo una lezione: con noi si chiacchiera, si ride e si torna a casa sentendosi amici. E ogni volta che si parte per una passeggiata in natura, siamo entusiasti come la prima volta.",
    en: "We met through our love of nature and found we shared the same wish: to live it and to pass on the beauty of doing so. What was a way of life for us became our job. Today we design hikes and nature experiences in Sicily, telling the story of what makes each place special. We know our stuff, but we won't lecture you: with us you chat, you laugh, and you go home feeling like friends. And every time we head out for a walk in nature, we're as excited as the very first time.",
    de: "Kennengelernt haben wir uns über unsere Liebe zur Natur und dabei gemerkt, dass wir denselben Wunsch teilen: sie zu erleben und anderen die Schönheit davon weiterzugeben. So wurde aus unserer Lebensweise unser Beruf. Heute planen wir Wanderungen und Naturerlebnisse auf Sizilien und erzählen, was jeden Ort besonders macht. Wir wissen, wovon wir reden, aber wir halten keine Vorträge: Bei uns wird geplaudert und gelacht, und ihr geht als Freunde nach Hause. Und jedes Mal, wenn es raus in die Natur geht, sind wir so begeistert wie beim ersten Mal.",
  },
  annaText: {
    it: "Diventare guida naturalistica è stato un sogno coltivato a lungo. La passione per la natura e la botanica mi accompagna da sempre, insieme alla curiosità di osservare e scoprire tutto ciò che ci circonda.",
    en: "Becoming a nature guide was a long-held dream. I have always loved nature and botany, and I'm endlessly curious to observe and discover everything around us.",
    de: "Naturführerin zu werden war ein lang gehegter Traum. Natur und Botanik begleiten mich schon immer, genauso wie die Neugier, alles um uns herum zu beobachten und zu entdecken.",
  },
  andreText: {
    it: "Vivo l'amore per la natura attraverso il movimento e l'avventura. Amo gli sport all'aria aperta, in particolare quelli da tavola, e tutto ciò che mi fa stare a contatto con l'ambiente e scoprire nuovi luoghi.",
    en: "I live my love of nature through movement and adventure. I love outdoor sports, especially board sports, and anything that keeps me close to the environment and lets me discover new places.",
    de: "Meine Liebe zur Natur lebe ich durch Bewegung und Abenteuer. Ich liebe Outdoorsport, besonders Boardsport, und alles, was mich mit der Umwelt verbindet und neue Orte entdecken lässt.",
  },
  annaRole: { it: "Botanica e natura", en: "Botany and nature", de: "Botanik und Natur" },
  andreRole: { it: "Avventura e sport all'aria aperta", en: "Adventure and outdoor sports", de: "Abenteuer und Outdoorsport" },

  trustFes: { it: "Guide naturalistiche di Federescursionismo Sicilia", en: "Nature guides with Federescursionismo Sicilia", de: "Naturführer bei Federescursionismo Sicilia" },
  trustWeather: { it: "Maltempo? Spostiamo o annulliamo senza costi", en: "Bad weather? We reschedule or cancel at no cost", de: "Schlechtes Wetter? Wir verschieben oder stornieren kostenlos" },
  trustLocal: { it: "Guide locali: la Sicilia è casa nostra", en: "Local guides: Sicily is our home", de: "Lokale Guides: Sizilien ist unser Zuhause" },
  trustReviews: { it: "Leggete le recensioni su Google", en: "Read our Google reviews", de: "Unsere Google-Bewertungen lesen" },

  groupsTitle: { it: "Prossime uscite di gruppo", en: "Upcoming group hikes", de: "Nächste Gruppenwanderungen" },
  groupsText: {
    it: "Ogni mese organizziamo escursioni di gruppo, da 20 € a persona. Il punto d'incontro ve lo mandiamo su WhatsApp quando prenotate.",
    en: "Every month we run group hikes, from €20 per person. We send you the meeting point on WhatsApp when you book.",
    de: "Jeden Monat organisieren wir Gruppenwanderungen ab 20 € pro Person. Den Treffpunkt schicken wir euch bei der Buchung per WhatsApp.",
  },
  groupsItalian: { it: "", en: "Group hikes are guided in Italian.", de: "Gruppenwanderungen finden auf Italienisch statt." },
  groupsLoading: { it: "Carico il calendario…", en: "Loading the calendar…", de: "Kalender wird geladen…" },
  groupsEmpty: {
    it: "Il calendario del prossimo mese arriva a breve. Seguiteci su Instagram o entrate nel canale WhatsApp per non perdervelo.",
    en: "Next month's calendar is coming soon. Follow us on Instagram or join the WhatsApp channel so you don't miss it.",
    de: "Der Kalender für den nächsten Monat kommt bald. Folgt uns auf Instagram oder tretet dem WhatsApp-Kanal bei, um nichts zu verpassen.",
  },
  groupsError: {
    it: "Non riusciamo a caricare il calendario. Scriveteci su WhatsApp per le prossime date.",
    en: "We couldn't load the calendar. Message us on WhatsApp for the next dates.",
    de: "Der Kalender konnte nicht geladen werden. Schreibt uns auf WhatsApp für die nächsten Termine.",
  },
  groupsSample: { it: "Uscite di esempio: collegate il Google Sheet per vedere quelle vere.", en: "Sample hikes: connect the Google Sheet to show the real ones.", de: "Beispieltermine: Google Sheet verbinden, um die echten anzuzeigen." },
  spotsLeft: { it: "posti rimasti", en: "spots left", de: "Plätze frei" },
  soldOut: { it: "Completo", en: "Full", de: "Ausgebucht" },
  perPerson: { it: "a persona", en: "per person", de: "pro Person" },
  joinChannel: { it: "Entra nel canale WhatsApp", en: "Join the WhatsApp channel", de: "Dem WhatsApp-Kanal beitreten" },
  fiveStarShare: { it: "delle recensioni Google sono a 5 stelle", en: "of our Google reviews are 5 stars", de: "unserer Google-Bewertungen haben 5 Sterne" },
  reviewsCount: { it: "recensioni", en: "reviews", de: "Bewertungen" },
  reviewsTitle: { it: "Dicono di noi", en: "What people say", de: "Was andere sagen" },
  reviewsAll: { it: "Tutte le recensioni su Google", en: "All reviews on Google", de: "Alle Bewertungen auf Google" },
  googleShort: { it: "Recensioni Google", en: "Google reviews", de: "Google-Bewertungen" },
  channelShort: { it: "Canale WhatsApp", en: "WhatsApp channel", de: "WhatsApp-Kanal" },
  followIg: { it: "Seguici su Instagram", en: "Follow us on Instagram", de: "Folgt uns auf Instagram" },

  howTitle: { it: "Come si prenota", en: "How booking works", de: "So bucht ihr" },
  how1: { it: "Scegliete il tour e compilate il modulo: due minuti.", en: "Pick a tour and fill in the form: two minutes.", de: "Tour wählen und Formular ausfüllen: zwei Minuten." },
  how2: { it: "Si apre WhatsApp con il messaggio già scritto: premete invia.", en: "WhatsApp opens with the message ready: just press send.", de: "WhatsApp öffnet sich mit fertiger Nachricht: nur noch senden." },
  how3: {
    it: "Vi rispondiamo con disponibilità, punto d'incontro e pagamento.",
    en: "We reply with availability, meeting point and payment details.",
    de: "Wir antworten mit Verfügbarkeit, Treffpunkt und Zahlungsdetails.",
  },
  policyTitle: { it: "Cancellazioni", en: "Cancellations", de: "Stornierung" },
  policyWeather: {
    it: "Maltempo: spostiamo il tour o lo annulliamo, senza nessun costo per voi.",
    en: "Bad weather: we move or cancel the tour at no cost to you.",
    de: "Schlechtes Wetter: Wir verschieben oder stornieren die Tour, ohne Kosten für euch.",
  },
  policy72: {
    it: "Fino a 72 ore prima: disdetta gratuita.",
    en: "Up to 72 hours before: free cancellation.",
    de: "Bis 72 Stunden vorher: kostenlose Stornierung.",
  },
  policyLate: {
    it: "Meno di 72 ore prima: tratteniamo il 50% del prezzo (per le uscite di gruppo, l'acconto).",
    en: "Less than 72 hours before: we keep 50% of the price (for group hikes, the deposit).",
    de: "Weniger als 72 Stunden vorher: Wir behalten 50 % des Preises ein (bei Gruppenwanderungen die Anzahlung).",
  },

  contactTitle: { it: "Scriveteci", en: "Get in touch", de: "Schreibt uns" },
  contactText: {
    it: "Avete un'idea, una data o una domanda? Rispondiamo di persona, in italiano, inglese o tedesco.",
    en: "Got an idea, a date or a question? We answer personally, in Italian, English or German.",
    de: "Ihr habt eine Idee, ein Datum oder eine Frage? Wir antworten persönlich, auf Italienisch, Englisch oder Deutsch.",
  },
  vat: { it: "P. IVA", en: "VAT no.", de: "USt-IdNr." },
  waHello: { it: "Ciao Anna e Andre! Vorrei qualche informazione sui vostri tour.", en: "Hi Anna and Andre! I'd like some information about your tours.", de: "Hallo Anna und Andre! Ich hätte gern Infos zu euren Touren." },
} satisfies Record<string, T>

/** Frasi che si alternano nel titolo, corte perché stiano su una riga anche sul telefono. */
export const PHRASES: Record<Lang, string[]> = {
  it: ["per voi due.", "sull'Etna.", "nei boschi.", "in acqua."],
  en: ["for you two.", "on Etna.", "in the woods.", "on the water."],
  de: ["für euch zwei.", "am Ätna.", "im Wald.", "am Wasser."],
}

/** La tovaglia (src/components/tovaglia). names = nomi corti sotto gli oggetti. */
export const tv = {
  open: { it: "Aprite il cestino", en: "Open the basket", de: "Öffnet den Korb" },
  close: { it: "Chiudete il cestino", en: "Close the basket", de: "Den Korb schließen" },
  included: { it: "Già inclusi", en: "Already included", de: "Schon dabei" },
  food: { it: "cibo fatto da noi", en: "food made by us", de: "Essen von uns" },
  rest: { it: "due guide, menù veg o senza glutine", en: "two guides, veggie or gluten-free menu", de: "zwei Guides, Menü nach Wunsch" },
  restCustom: { it: "due guide, tutto su misura", en: "two guides, all made to measure", de: "zwei Guides, alles nach Maß" },
  shut: { it: "Chiudete", en: "Close", de: "Schließen" },
  empty: { it: "Toccate o trascinate", en: "Tap or drag", de: "Antippen oder ziehen" },
  needTour: { it: "Buona idea. Ora scegliete il tour", en: "Lovely. Now choose your tour", de: "Schöne Idee. Jetzt fehlt noch die Tour" },
  how: { it: "Come si svolge", en: "How it goes", de: "So läuft es ab" },
  write: { it: "Raccontateci", en: "Tell us", de: "Erzählt uns" },
  names: {
    "alba-etna": { it: "Alba", en: "Sunrise", de: "Morgen" },
    "tramonto-etna": { it: "Tramonto", en: "Sunset", de: "Abend" },
    "picnic-boschi": { it: "Picnic", en: "Picnic", de: "Picknick" },
    "avventura-acqua": { it: "SUP", en: "SUP", de: "SUP" },
    "tailor-made": { it: "Su misura", en: "Your idea", de: "Eure Idee" },
    kodak: { it: "Foto", en: "Photos", de: "Fotos" },
    vini: { it: "Vini", en: "Wines", de: "Weine" },
    "kit-proposta": { it: "Brindisi", en: "A toast", de: "Anstoßen" },
  } satisfies Record<string, T>,
}

/** La giornata sull'Etna (src/components/Giorno.tsx). */
export const gi = {
  title: { it: "Tour privati", en: "Private tours", de: "Private Touren" },
  text: { it: "Un giorno sul vulcano, dall'alba al tramonto. Toccate una tappa per fermarvi lì.", en: "A day on the volcano, from sunrise to sunset. Tap a stop to pause there.", de: "Ein Tag am Vulkan, von Sonnenaufgang bis Sonnenuntergang. Tippt auf eine Station, um dort zu bleiben." },
  pick: { it: "Scegliete una tappa", en: "Pick a stop", de: "Wählt eine Station" },
  idea: { it: "Scriveteci", en: "Write to us", de: "Schreibt uns" },
  back: { it: "Torna al sentiero", en: "Back to the trail", de: "Zurück zum Weg" },
  sun: { it: "Ora del giorno", en: "Time of day", de: "Tageszeit" },
  night: { it: "La notte la inventate voi", en: "The night is yours to invent", de: "Die Nacht erfindet ihr" },
  note: { it: "L'Etna disegnata sul suo rilievo vero (Terrain Tiles). Distanze accorciate; sentiero e colata sono un'illustrazione, non una mappa.", en: "Etna drawn on its real relief (Terrain Tiles). Distances shortened; trail and lava flow are an illustration, not a map.", de: "Der Ätna, gezeichnet auf seinem echten Relief (Terrain Tiles). Entfernungen verkürzt; Weg und Lavastrom sind eine Illustration, keine Karte." },
} satisfies Record<string, T>

/** Il resto della Sicilia (src/components/Sicilia.tsx). I luoghi stanno in src/luoghi.ts. */
export const si = {
  title: { it: "E poi c'è tutta la Sicilia", en: "And then there's all of Sicily", de: "Und dann ist da noch ganz Sizilien" },
  text: { it: "Canyon, città perdute, riserve sul mare. Scegliete un posto e ci andiamo insieme.", en: "Canyons, lost towns, reserves by the sea. Pick a place and we'll go there together.", de: "Schluchten, verlassene Städte, Naturreservate am Meer. Wählt einen Ort, und wir gehen zusammen hin." },
  pick: { it: "Toccate un punto dorato o un nome", en: "Tap a golden dot or a name", de: "Tippt auf einen goldenen Punkt oder einen Namen" },
  whole: { it: "Tutta l'isola", en: "The whole island", de: "Die ganze Insel" },
  other: { it: "Un altro posto", en: "Somewhere else", de: "Ein anderer Ort" },
  couple: { it: "In coppia, con Anna e Andre", en: "For two, with Anna and Andre", de: "Zu zweit, mit Anna und Andre" },
  coupleSub: { it: "Il cibo lo prepariamo noi", en: "We make the food", de: "Das Essen machen wir" },
  private: { it: "Con una guida", en: "With one guide", de: "Mit einem Guide" },
  privateSub: { it: "Solo la camminata", en: "Just the hike", de: "Nur die Wanderung" },
  trial: { it: "prezzo di prova", en: "trial price", de: "Testpreis" },
  toDay: { it: "Rivivete la giornata sull'Etna", en: "Back to the day on Etna", de: "Zurück zum Tag am Ätna" },
  etnaText: { it: "Crateri, boschi e lava. Qui l'alba, il picnic e il tramonto li abbiamo già preparati per voi.", en: "Craters, woods and lava. Sunrise, picnic and sunset are all ready for you here.", de: "Krater, Wälder und Lava. Sonnenaufgang, Picknick und Sonnenuntergang haben wir hier schon vorbereitet." },
  aciText: { it: "I faraglioni neri nati dallo stesso fuoco dell'Etna. Li guardiamo dall'acqua, sul SUP.", en: "Black sea stacks born of the same fire as Etna. We see them from the water, on a paddleboard.", de: "Schwarze Felsnadeln, aus demselben Feuer wie der Ätna. Wir sehen sie vom Wasser aus, auf dem SUP." },
  groupCouple: { it: "Resto della Sicilia, in coppia", en: "Rest of Sicily, for couples", de: "Übriges Sizilien, für Paare" },
  groupPrivate: { it: "Resto della Sicilia, con una guida", en: "Rest of Sicily, with one guide", de: "Übriges Sizilien, mit einem Guide" },
  credit: { it: "Rilievo: Terrain Tiles (SRTM, GMTED2010, ETOPO1). Altezze esagerate.", en: "Relief: Terrain Tiles (SRTM, GMTED2010, ETOPO1). Heights exaggerated.", de: "Relief: Terrain Tiles (SRTM, GMTED2010, ETOPO1). Höhen überzeichnet." },
} satisfies Record<string, T>

/** Testi della pagina "Proposta sull'Etna" (src/Proposta.tsx). Qui si parla a una persona sola: "tu". */
export const pp = {
  metaTitle: { it: "Proposta di matrimonio sull'Etna · Anna e Andre", en: "Marriage proposal on Mount Etna · Anna e Andre", de: "Heiratsantrag am Ätna · Anna e Andre" },
  metaDesc: {
    it: "Una proposta di matrimonio sull'Etna o nei boschi, organizzata in segreto con due guide naturalistiche siciliane.",
    en: "A marriage proposal on Mount Etna or in the woods, planned in secret with two Sicilian nature guides.",
    de: "Ein Heiratsantrag am Ätna oder im Wald, heimlich geplant mit zwei sizilianischen Naturführern.",
  },
  linkTitle: { it: "Una proposta di matrimonio sull'Etna?", en: "A marriage proposal on Etna?", de: "Ein Heiratsantrag am Ätna?" },
  linkText: { it: "La organizziamo insieme, in segreto.", en: "We'll plan it together, in secret.", de: "Wir planen ihn gemeinsam, ganz geheim." },
  title1: { it: "La tua proposta,", en: "Your proposal,", de: "Dein Antrag" },
  title2: { it: "sull'Etna.", en: "on Etna.", de: "am Ätna." },
  lead: {
    it: "Per chi verrà con te sarà un'escursione al tramonto. Solo noi tre sapremo cosa sta per succedere.",
    en: "Your partner will think it's a sunset hike. Only the three of us will know what's about to happen.",
    de: "Für deinen Lieblingsmenschen ist es eine Wanderung zum Sonnenuntergang. Nur wir drei wissen, was gleich passiert.",
  },
  cta: { it: "Organizziamola in segreto", en: "Plan it in secret", de: "Heimlich planen" },
  ctaWa: { it: "Scrivici su WhatsApp", en: "Message us on WhatsApp", de: "Schreib uns auf WhatsApp" },
  photo: { it: "Tramonto dai sentieri dell'Etna", en: "Sunset from Etna's trails", de: "Sonnenuntergang auf den Wegen des Ätna" },
  howTitle: { it: "Come resta un segreto", en: "How it stays a secret", de: "So bleibt es geheim" },
  how1: { it: "Ci scrivi tu, dal tuo telefono, e ci dici quando possiamo risponderti.", en: "You message us from your phone and tell us when we can reply.", de: "Du schreibst uns von deinem Handy und sagst uns, wann wir antworten können." },
  how2: { it: "Scegliamo insieme il luogo, il momento e un segnale fra noi.", en: "Together we choose the place, the moment and a signal between us.", de: "Gemeinsam wählen wir den Ort, den Moment und ein Zeichen zwischen uns." },
  how3: { it: "Quel giorno siamo le vostre guide. Al segnale, il momento è tutto vostro.", en: "On the day we're simply your guides. At the signal, the moment is all yours.", de: "An dem Tag sind wir einfach eure Guides. Beim Zeichen gehört der Moment ganz euch." },
  kitTitle: { it: "Per quando dirà di sì", en: "For after the yes", de: "Für nach dem Ja" },
  whereTitle: { it: "Dove glielo chiedi?", en: "Where will you ask?", de: "Wo fragst du?" },
  whereText: {
    it: "Sono i nostri tour di coppia: 3-4 ore solo per voi due, con Anna e Andre e il cibo preparato da noi.",
    en: "These are our couple tours: 3-4 hours just for the two of you, with Anna and Andre and food made by us.",
    de: "Das sind unsere Touren für Paare: 3-4 Stunden nur für euch zwei, mit Anna und Andre und Essen von uns.",
  },
  custom: { it: "Hai in mente un altro posto? Raccontacelo.", en: "Got another place in mind? Tell us.", de: "Du denkst an einen anderen Ort? Erzähl uns davon." },
  choose: { it: "Scegli questo", en: "Choose this", de: "Auswählen" },
  endTitle: { it: "Hai già l'anello?", en: "Got the ring yet?", de: "Hast du den Ring schon?" },
  endText: {
    it: "Anche se non sai ancora il giorno, scrivici: ti rispondiamo di persona e solo a te.",
    en: "Even if you don't know the day yet, message us: we reply personally, and only to you.",
    de: "Auch wenn der Tag noch nicht feststeht, schreib uns: Wir antworten persönlich und nur dir.",
  },
  back: { it: "Tutti i nostri tour", en: "All our tours", de: "Alle unsere Touren" },
  waHello: {
    it: "Ciao Anna e Andre! Sto pensando a una proposta di matrimonio in Sicilia. È una sorpresa: per favore scrivete solo a me.",
    en: "Hi Anna and Andre! I'm thinking of a marriage proposal in Sicily. It's a surprise: please message only me.",
    de: "Hallo Anna und Andre! Ich denke an einen Heiratsantrag auf Sizilien. Es ist eine Überraschung: Bitte schreibt nur mir.",
  },
} satisfies Record<string, T>

/** Testi delle pagine dei singoli tour (src/Tour.tsx). */
export const tp = {
  metaFor: { it: "Tour privato per coppie in Sicilia", en: "Private tour for couples in Sicily", de: "Private Tour für Paare auf Sizilien" },
  book: { it: "Prenotate questo tour", en: "Book this tour", de: "Diese Tour buchen" },
  steps: { it: "Come si svolge", en: "How it goes", de: "So läuft es ab" },
  stepsCustom: { it: "Come nasce il vostro tour", en: "How your tour takes shape", de: "So entsteht eure Tour" },
  bring: { it: "Cosa portare", en: "What to bring", de: "Was ihr mitbringt" },
  late: { it: "Meno di 72 ore prima: tratteniamo il 50% del prezzo.", en: "Less than 72 hours before: we keep 50% of the price.", de: "Weniger als 72 Stunden vorher: Wir behalten 50 % des Preises ein." },
  others: { it: "Gli altri tour di coppia", en: "Our other tours for couples", de: "Unsere anderen Touren für Paare" },
  gift: { it: "Regalatelo a qualcuno", en: "Give it as a gift", de: "Als Geschenk" },
  home: { it: "Torna al sito", en: "Back to the site", de: "Zurück zur Website" },
  full: { it: "Il tour passo per passo", en: "The tour step by step", de: "Die Tour Schritt für Schritt" },
} satisfies Record<string, T>

/** Testi della pagina "Buono regalo" (src/Regalo.tsx). Qui si parla a una persona sola: "tu". */
export const gf = {
  metaTitle: { it: "Buono regalo · Anna e Andre", en: "Gift voucher · Anna e Andre", de: "Gutschein · Anna e Andre" },
  metaDesc: { it: "Regala un tour di coppia in Sicilia con Anna e Andre: Etna, boschi o mare, con il cibo preparato da loro.", en: "Give a tour for two in Sicily with Anna and Andre: Etna, woods or sea, with food they make themselves.", de: "Verschenke eine Tour für zwei auf Sizilien mit Anna und Andre: Ätna, Wald oder Meer, mit selbst zubereitetem Essen." },
  linkTitle: { it: "Un regalo per due?", en: "A gift for two?", de: "Ein Geschenk für zwei?" },
  linkText: { it: "Regala uno dei nostri tour, con la tua dedica.", en: "Give one of our tours, with your own message.", de: "Verschenke eine unserer Touren, mit deiner Widmung." },
  title1: { it: "Regala un'avventura", en: "Give an adventure", de: "Verschenke ein Abenteuer" },
  title2: { it: "da ricordare.", en: "to remember.", de: "zum Erinnern." },
  lead: { it: "Scegli il tour e scrivi la dedica: il buono prende forma mentre scrivi. La data la decidono loro, insieme a noi.", en: "Pick the tour and write your message: the voucher takes shape as you type. They choose the date later, with us.", de: "Wähle die Tour und schreib deine Widmung: Der Gutschein entsteht beim Tippen. Den Termin suchen die beiden später mit uns aus." },
  kind: { it: "Buono regalo", en: "Gift voucher", de: "Gutschein" },
  valid: { it: "Valido 1 anno", en: "Valid for 1 year", de: "1 Jahr gültig" },
  forTwo: { it: "Tour privato per due con Anna e Andre", en: "Private tour for two with Anna and Andre", de: "Private Tour für zwei mit Anna und Andre" },
  to: { it: "Per", en: "To", de: "Für" },
  toPh: { it: "Es. Giulia e Marco", en: "E.g. Julia and Mark", de: "Z. B. Julia und Markus" },
  from: { it: "Da", en: "From", de: "Von" },
  note: { it: "Dedica", en: "Message", de: "Widmung" },
  notePh: { it: "Es. Buon anniversario! Godetevi il tramonto.", en: "E.g. Happy anniversary! Enjoy the sunset.", de: "Z. B. Alles Gute zum Jahrestag! Genießt den Sonnenuntergang." },
  err: { it: "Scrivi per chi è il buono e da parte di chi.", en: "Tell us who the voucher is for and who it's from.", de: "Schreib, für wen der Gutschein ist und von wem." },
  preview: { it: "Anteprima del buono", en: "Voucher preview", de: "Vorschau des Gutscheins" },
  send: { it: "Richiedi il buono su WhatsApp", en: "Request the voucher on WhatsApp", de: "Gutschein per WhatsApp anfragen" },
  after: { it: "Nessun pagamento ora. Ti rispondiamo noi con pagamento e consegna del buono.", en: "No payment now. We'll reply with payment details and how you'll get the voucher.", de: "Jetzt keine Zahlung. Wir melden uns mit Zahlung und Zustellung des Gutscheins." },
  home: { it: "Torna al sito", en: "Back to the site", de: "Zurück zur Website" },
  msg: { it: "Ciao Anna e Andre! Vorrei un buono regalo per un vostro tour.", en: "Hi Anna and Andre! I'd like a gift voucher for one of your tours.", de: "Hallo Anna und Andre! Ich hätte gern einen Gutschein für eine eurer Touren." },
} satisfies Record<string, T>

/** Testi del modulo di prenotazione. */
export const bk = {
  title: { it: "Richiesta di prenotazione", en: "Booking request", de: "Buchungsanfrage" },
  close: { it: "Chiudi", en: "Close", de: "Schließen" },
  sub: { it: "Nessun pagamento ora: vi confermiamo noi su WhatsApp.", en: "No payment now: we confirm on WhatsApp.", de: "Jetzt keine Zahlung: Wir bestätigen per WhatsApp." },
  tour: { it: "Tour", en: "Tour", de: "Tour" },
  variant: { it: "Quale attività?", en: "Which activity?", de: "Welche Aktivität?" },
  date: { it: "Data preferita", en: "Preferred date", de: "Wunschtermin" },
  date2: { it: "Data di riserva", en: "Backup date", de: "Ausweichtermin" },
  optional: { it: "facoltativa", en: "optional", de: "optional" },
  optionalM: { it: "facoltativo", en: "optional", de: "optional" },
  dateErr: { it: "Scegliete una data da domani in poi.", en: "Pick a date from tomorrow on.", de: "Wählt ein Datum ab morgen." },
  waterHint: { it: "Le attività in acqua si prenotano da metà maggio in poi.", en: "Water activities run from mid-May onwards.", de: "Aktivitäten im Wasser gibt es ab Mitte Mai." },
  sunset: { it: "Tramonto", en: "Sunset", de: "Sonnenuntergang" },
  sunrise: { it: "Alba", en: "Sunrise", de: "Sonnenaufgang" },
  start: { it: "Partenza consigliata", en: "Suggested start", de: "Empfohlener Start" },
  sunNote: {
    it: "Orari indicativi, ora italiana: quello di partenza ve lo confermiamo noi.",
    en: "Approximate, in Italian time: we'll confirm the start time with you.",
    de: "Ungefähre Zeiten, italienische Zeit: Die Startzeit bestätigen wir euch.",
  },
  secretTitle: { it: "La vostra proposta, in segreto", en: "Your proposal, in secret", de: "Euer Antrag, ganz geheim" },
  secretSub: { it: "Nessun pagamento ora: ne parliamo prima su WhatsApp.", en: "No payment now: we'll talk it through on WhatsApp first.", de: "Jetzt keine Zahlung: Wir besprechen alles zuerst per WhatsApp." },
  quiet: { it: "Quando possiamo scriverti", en: "When we can message you", de: "Wann wir dir schreiben können" },
  quietPh: { it: "Es. solo la mattina, mai dopo le 19", en: "E.g. mornings only, never after 7 pm", de: "Z. B. nur vormittags, nie nach 19 Uhr" },
  msgSecret: {
    it: "Ciao Anna e Andre! Vorrei organizzare una proposta di matrimonio. È una sorpresa: per favore scrivete solo a me.",
    en: "Hi Anna and Andre! I'd like to plan a marriage proposal. It's a surprise: please message only me.",
    de: "Hallo Anna und Andre! Ich möchte einen Heiratsantrag planen. Es ist eine Überraschung: Bitte schreibt nur mir.",
  },
  language: { it: "Lingua del tour", en: "Tour language", de: "Sprache der Tour" },
  fitness: { it: "Come siete messi a camminare?", en: "How fit are you for walking?", de: "Wie fit seid ihr beim Wandern?" },
  fit: [
    { it: "Camminiamo poco", en: "We rarely walk", de: "Wir laufen selten" },
    { it: "Camminiamo spesso", en: "We walk often", de: "Wir laufen oft" },
    { it: "Siamo allenati", en: "We're well trained", de: "Wir sind gut trainiert" },
  ],
  occasion: { it: "Occasione speciale", en: "Special occasion", de: "Besonderer Anlass" },
  occ: [
    { it: "Nessuna", en: "None", de: "Keiner" },
    { it: "Anniversario", en: "Anniversary", de: "Jahrestag" },
    { it: "Proposta di matrimonio", en: "Marriage proposal", de: "Heiratsantrag" },
    { it: "Luna di miele", en: "Honeymoon", de: "Flitterwochen" },
    { it: "Compleanno", en: "Birthday", de: "Geburtstag" },
  ],
  howMany: { it: "Quante persone siete?", en: "How many people?", de: "Wie viele Personen seid ihr?" },
  forTwo: { it: "Il prezzo indicato è per due. Per un altro numero di persone ve lo confermiamo noi.", en: "The price shown is for two. For any other number we'll confirm it with you.", de: "Der angezeigte Preis gilt für zwei. Für eine andere Personenzahl bestätigen wir ihn euch." },
  people: { it: "Persone", en: "People", de: "Personen" },
  extras: { it: "Extra", en: "Extras", de: "Extras" },
  diet: { it: "Allergie o menù speciale", en: "Allergies or special menu", de: "Allergien oder besonderes Menü" },
  dietPh: { it: "Es. vegetariano, senza glutine, allergia alla frutta secca", en: "E.g. vegetarian, gluten-free, nut allergy", de: "Z. B. vegetarisch, glutenfrei, Nussallergie" },
  name: { it: "Nome", en: "Name", de: "Name" },
  nameErr: { it: "Scrivete il vostro nome.", en: "Please write your name.", de: "Bitte gebt euren Namen an." },
  phone: { it: "Telefono", en: "Phone", de: "Telefon" },
  about: { it: "Raccontateci di voi", en: "Tell us about yourselves", de: "Erzählt uns von euch" },
  aboutPh: {
    it: "Cosa vi piace, dove alloggiate, cosa sognate di vedere…",
    en: "What you love, where you're staying, what you'd love to see…",
    de: "Was ihr mögt, wo ihr übernachtet, was ihr gern sehen würdet…",
  },
  idea: { it: "La vostra idea", en: "Your idea", de: "Eure Idee" },
  ideaPh: {
    it: "Luogo, durata, attività, cibo: tutto quello che avete in mente.",
    en: "Place, length, activities, food: whatever you have in mind.",
    de: "Ort, Dauer, Aktivitäten, Essen: alles, was ihr euch vorstellt.",
  },
  send: { it: "Invia su WhatsApp", en: "Send on WhatsApp", de: "Per WhatsApp senden" },
  sendMail: { it: "Preferisco inviarla per email", en: "I'd rather send it by email", de: "Lieber per E-Mail senden" },
  total: { it: "Totale indicativo", en: "Estimated total", de: "Richtpreis gesamt" },
  done: {
    it: "Abbiamo aperto l'app con il messaggio già scritto: premete invia lì per mandarcelo. Vi rispondiamo appena possibile.",
    en: "We've opened the app with your message ready: press send there to reach us. We'll reply as soon as we can.",
    de: "Die App ist mit eurer fertigen Nachricht geöffnet: Drückt dort auf Senden. Wir antworten so schnell wie möglich.",
  },
  edit: { it: "Modifica", en: "Edit", de: "Bearbeiten" },
  ok: { it: "Fatto", en: "Done", de: "Fertig" },
  // Righe del messaggio WhatsApp, nella lingua di chi scrive.
  msgHello: { it: "Ciao Anna e Andre! Vorremmo prenotare un tour.", en: "Hi Anna and Andre! We'd like to book a tour.", de: "Hallo Anna und Andre! Wir möchten eine Tour buchen." },
  msgGroup: { it: "Ciao! Vorrei prenotare un'uscita di gruppo.", en: "Hi! I'd like to book a group hike.", de: "Hallo! Ich möchte eine Gruppenwanderung buchen." },
  msgSubject: { it: "Richiesta di prenotazione", en: "Booking request", de: "Buchungsanfrage" },
} satisfies Record<string, T | T[]>

export const tr = (t: T, l: Lang) => t[l] || t.it
