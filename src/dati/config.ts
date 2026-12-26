// Impostazioni del sito: contatti, link e calendario delle uscite di gruppo.
// Si cambiano qui, senza toccare il resto del codice.

/** Numero WhatsApp delle guide, formato internazionale, solo cifre. */
export const WHATSAPP = "393924302118"
/** Come mostrare il numero sul sito. */
export const WHATSAPP_SHOWN = "+39 392 430 2118"
/** Email per le richieste. TODO: sostituire con l'email professionale quando sarà pronta. */
export const EMAIL = "rheinekenzz@gmail.com"

/**
 * PREZZI NON ANCORA DECISI. Finché PREZZI_DECISI è false, in tutto il sito al posto di ogni cifra compare SEGNAPOSTO
 * ("da XX €") e i messaggi già scritti dicono "da confermare".
 * Le uscite di gruppo fanno eccezione: mostrano il prezzo vero del calendario.
 * Quando i prezzi sono veri: controllarli in src/dati/tour.ts e src/dati/luoghi.ts, poi mettere PREZZI_DECISI = true.
 */
export const PREZZI_DECISI: boolean = false
export const SEGNAPOSTO = "XX"

/**
 * Proposta, Buono regalo e pagine dei tour: finché è false il sito dice che sono in via di sviluppo, quindi Google non deve
 * mostrarle e non stanno in sitemap.xml. Chi ha l'indirizzo le apre lo stesso. Quando sono pronte: true, e in Home.tsx
 * rimettere i collegamenti al posto dell'avviso.
 */
export const PAGINE_PRONTE: boolean = false

/** Indirizzo del sito, con la barra finale: serve per anteprime dei link e Google. Da cambiare con il dominio nuovo. */
export const SITE = "https://bornbotting.github.io/sito-sicilia/"

export const INSTAGRAM = "https://www.instagram.com/annaeandre._/"
/** Canale WhatsApp delle escursioni di gruppo. Vuoto = il pulsante non compare. */
export const WHATSAPP_CHANNEL = "https://whatsapp.com/channel/0029Vb8id3q3gvWTJSlTUn1j"
/** Scheda Google (Maps) con le recensioni. */
export const GOOGLE_REVIEWS = "https://www.google.com/maps?cid=15721031755845147503"
/**
 * Riepilogo delle recensioni Google, da aggiornare a mano guardando la scheda.
 * rating: media delle stelle. fiveStar: percentuale di recensioni a 5 stelle.
 * count: numero di recensioni (null = non mostrarlo).
 */
export const GOOGLE_RATING = { rating: 5, fiveStar: 100, count: null as number | null }

/** Partita IVA da mostrare nel piè di pagina (obbligatoria sul sito di un'attività). TODO: inserirla. */
export const PIVA = ""

/**
 * Calendario dell'app "escursioni" (Supabase): da lì arrivano le uscite che scegliete di caricare sul sito.
 * Indirizzo e chiave "publishable" sono pubblici per natura: con questa chiave si legge solo la tabella site_events,
 * che non contiene il punto d'incontro. Vuoto = il sito usa il Google Sheet qui sotto.
 */
export const CALENDAR = {
  url: "https://eukxyzmfieiprkvhankz.supabase.co",
  key: "sb_publishable_dOGJMCY4RxyAfuUeFeHhGA_msxwhBvT",
}

/**
 * Alternativa al calendario: Google Sheet delle uscite di gruppo, pubblicato come CSV:
 * in Google Sheets, File → Condividi → Pubblica sul web → scegli il foglio → formato "Valori separati da virgola (.csv)".
 * Incolla qui il link che ti dà. Vuoto = online compare "il calendario arriva a breve"; le uscite di esempio si vedono solo con npm run dev.
 */
export const GROUP_SHEET_CSV = ""
