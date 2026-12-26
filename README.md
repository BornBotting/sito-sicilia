# Anna e Andre · Guide naturalistiche in Sicilia

Sito di una pagina per prenotare i tour di Anna e Andre: tour privati (Etna, Sicilia), tour di coppia, extra, chi siamo, uscite di gruppo lette dal calendario dell'app escursioni, regole di cancellazione e contatti. In italiano, inglese e tedesco. Le prenotazioni aprono WhatsApp (o l'email) con un messaggio già scritto: il sito non salva nessun dato delle persone, conta solo i clic in modo anonimo (vedi sotto).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # sito pronto in dist/
```

React + Vite. Font Fraunces e Outfit inclusi nel sito (niente Google Fonts esterni).

Il progetto spiegato per intero, con il codice di ogni parte, sta in [docs/SDD.md](docs/SDD.md): si rifà con `npm run sdd`.

## Com'è diviso

| Cartella | Compito |
|---|---|
| `src/pagine/` | Le pagine: home, proposta, buono regalo, tour. Mettono in fila le sezioni e dicono quale finestra è aperta |
| `src/sezioni/` | I pezzi della home, uno per cartella, ognuno col suo stile accanto |
| `src/finestre/` | Quello che si apre sopra la pagina: scheda del tour, modulo di prenotazione, avviso "in via di sviluppo" |
| `src/personaggi/` | Anna e Andre disegnati (`Figure.tsx`) e i personaggini che camminano sulla pagina (`guide/`) |
| `src/comuni/` | Pezzi e stili usati da più parti: pulsanti, foto, icone, marchio, regole |
| `src/servizi/` | Funzioni senza grafica: lingua, prezzi, date, contatti, sole, clic, prestazioni |
| `src/dati/` | Testi, tour, luoghi, impostazioni: qui si cambia il contenuto |
| `src/anteprima/` | Solo per l'anteprima chiusa: non finisce nel sito pubblicato |

Le dipendenze vanno in un verso solo: pagine → sezioni e finestre → comuni → servizi → dati. I nomi delle classi CSS non si cambiano alla leggera: li leggono anche `servizi/segna.ts` e `personaggi/guide/`.

## Dove si cambia cosa

| Cosa | File |
|---|---|
| Numero WhatsApp, email, Instagram, canale WhatsApp, recensioni Google, Partita IVA, calendario delle uscite | `src/dati/config.ts` |
| Mostrare i prezzi veri al posto di "XX €" | `PREZZI_DECISI` in `src/dati/config.ts` |
| Tour di coppia, prezzi, extra, recensioni scelte | `src/dati/tour.ts` |
| Luoghi nel resto della Sicilia | `src/dati/luoghi.ts` |
| Tutti gli altri testi, nelle tre lingue | `src/dati/testi.ts` |
| Vignette di Chi siamo (disegno e testo) | `src/sezioni/chi-siamo/scene/`; le parti ferme in `scripts/vignette/Fermi.tsx`, poi `npm run vignette` |
| Frasi dei personaggini | `src/personaggi/guide/frasi.ts` |
| Colori e caratteri | `src/comuni/base.css` |
| Foto (basta sostituire il JPG: le versioni leggere si creano da sole) | `public/foto/` |
| Pagine dei singoli tour: tappe, cosa portare, indirizzo (`slug`) | `src/dati/tour.ts`; le pagine le crea `scripts/pagine.ts` durante il build |
| Indirizzo del sito, da cambiare con il dominio nuovo | `SITE` in `src/dati/config.ts` |

## Clic e percorsi

`src/servizi/segna.ts` conta in modo anonimo e senza cookie i clic, i tocchi a vuoto, il tempo sulle sezioni e i passi del modulo (mai cosa ci si scrive). I dati vanno nella tabella `site_clicks` di Supabase, creata da `sql/clic-sito.sql` nel repository escursioni, e si leggono in quell'app alla voce "Clic". Per non contare le proprie visite aprire una volta il sito con `?conta=no`. L'anteprima non spedisce niente: mostra i segni in un bottoncino in basso.

## Uscite di gruppo dal calendario

Si caricano dall'app [escursioni](https://github.com/BornBotting/escursioni): quando aggiungi un'uscita in calendario spunta "Carica anche sul sito" e completa i dati pubblici. Il sito legge solo la tabella `site_events` di Supabase (creata da `sql/uscite-sito.sql` in quel repository), che non contiene il punto d'incontro. Togliendo l'uscita dal calendario sparisce anche da qui; quelle passate spariscono da sole.

L'indirizzo è in `CALENDAR`, dentro `src/dati/config.ts`.

### In alternativa: Google Sheet

Vale solo se `CALENDAR.url` è vuoto.

1. Crea un Google Sheet con questa prima riga: `nome, descrizione, data, ora, durata, difficolta, prezzo, posti, foto, visibile`. Puoi importare `docs/uscite-modello.csv` come punto di partenza.
2. Una riga per uscita. `data` come 29/12/2026; `prezzo` solo il numero; `posti` i posti rimasti (vuoto = non mostrato, 0 = completo); `foto` un link a un'immagine (facoltativo); `visibile` = "no" per nascondere una riga.
3. Non scrivere il punto d'incontro: lo mandate in privato a chi prenota.
4. File → Condividi → Pubblica sul web → scegli il foglio → "Valori separati da virgola (.csv)" → Pubblica. Copia il link in `GROUP_SHEET_CSV` dentro `src/dati/config.ts`.

Le uscite già passate spariscono da sole. Se anche questo link è vuoto, online compare "il calendario arriva a breve"; le uscite di esempio di `public/uscite-esempio.csv` si vedono solo con `npm run dev`.

## Da completare

- Partita IVA nel piè di pagina.
- Prezzi definitivi di tour, luoghi ed extra.
- Email professionale e dominio.
- Le pagine Proposta, Buono regalo e dei tour, per ora dietro l'avviso "in via di sviluppo".

## Pubblicazione

Ogni push su `main` pubblica il sito su GitHub Pages (`.github/workflows/pages.yml`).

Insieme al sito vengono pubblicate le versioni di prova, nascoste a Google e con i personaggini accesi: `/prova/` e `/prova-b/`. Ognuna è costruita dal commit scritto in `.github/workflows/pages.yml`, quindi cambia solo quando si cambia quel commit. I loro clic arrivano nell'app escursioni divisi per cartella.

`VITE_ANTEPRIMA=1` costruisce invece l'anteprima chiusa, che non salva i clic e li mostra soltanto.
