// Gli stili di base, da importare per primi in ogni pagina: quelli dei componenti vengono dopo e possono cambiarli.
import "./base.css"
import "./pulsanti.css"
import "./moduli.css"
import "./riquadri.css"

// Anteprima privata e versioni di prova (mai il sito vero): il tasto delle palette, in ogni pagina, così passando dalla home a un tour i colori restano quelli scelti.
if (import.meta.env.VITE_ANTEPRIMA) void import("@/anteprima/palette").then((m) => m.mostraPalette())
