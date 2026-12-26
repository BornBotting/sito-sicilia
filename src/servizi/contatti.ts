// I collegamenti che aprono WhatsApp e l'email con un messaggio già scritto. Numero e indirizzo stanno in src/dati/config.ts.
import { EMAIL, WHATSAPP } from "@/dati/config"

export const linkWhatsApp = (messaggio: string) => "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(messaggio)
export const linkEmail = (oggetto: string, messaggio: string) => "mailto:" + EMAIL + "?subject=" + encodeURIComponent(oggetto) + "&body=" + encodeURIComponent(messaggio)
