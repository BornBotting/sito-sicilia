# Proposte di design

Tre idee per il sito, molto diverse tra loro. Usano i tour, i prezzi, i testi, il modulo e le uscite veri (`../src`); cambiano la forma.

| Cartella | Idea |
| --- | --- |
| `etna/` | **Un giorno sul vulcano**: l'Etna in 3D (three.js) illuminato dall'ora che si sta guardando. Scorrendo passa una giornata, ogni ora ha il suo tour. |
| `tovaglia/` | **La tovaglia**: tour ed extra sono oggetti da mettere nel cesto; il modulo si apre già compilato. |
| `voi/` | **Più Anna o più Andre?**: lo schermo diviso tra le due guide; si sposta la linea e cambia il tour consigliato. |

- `comune/`: parti condivise (scheda del tour, tour privati, uscite di gruppo, contatti). `foto/`: foto leggere e figure ritagliate.
- Costruirne una: `PROPOSTA=etna npm run proposte` (oppure `tovaglia`, `voi`). Il risultato va in `dist-proposte/`.
- `npm run build` non le include: il sito pubblicato non cambia.
- Il calendario delle uscite è quello vero; dove non è raggiungibile (nelle anteprime) si vede una copia dell'uscita del 29/12/2026.

Il 22/12/2026 andrea ha scelto la tovaglia e il giorno sul vulcano: la versione nel look del sito sta in `../src`
(`components/tovaglia/`, `components/Giorno.tsx`, `components/Sicilia.tsx`, `components/tre/`, `luoghi.ts`). Qui restano i prototipi.
L'anteprima con i prezzi di prova si costruisce con `VITE_ANTEPRIMA=1 npm run build`.
