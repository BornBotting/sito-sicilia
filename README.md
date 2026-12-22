# Anna e Andre · Guide naturalistiche in Sicilia

Sito di una pagina per prenotare i tour di Anna e Andre: tour privati (Etna, Sicilia), tour di coppia, extra, chi siamo, uscite di gruppo lette dal calendario dell'app escursioni, regole di cancellazione e contatti. In italiano, inglese e tedesco. Le prenotazioni aprono WhatsApp (o l'email) con un messaggio già scritto: il sito non salva nessun dato delle persone, conta solo i clic in modo anonimo (vedi sotto).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # sito pronto in dist/
```

React + Vite. Font Fraunces e Outfit inclusi nel sito (niente Google Fonts esterni).

## Dove si cambia cosa

| Cosa | File |
|---|---|
| Numero WhatsApp, email, Instagram, canale WhatsApp, recensioni Google, Partita IVA, calendario delle uscite | `src/config.ts` |
| Tour di coppia, tour con una guida, prezzi, extra | `src/data.ts` |
| Tutti gli altri testi, nelle tre lingue | `src/i18n.ts` |
| Colori e stile (palette "Tramonto sull'Etna") | `src/index.css` |
| Foto (basta sostituire il JPG: le versioni leggere si creano da sole) | `public/foto/` |
| Pagina "Proposta sull'Etna" | `src/Proposta.tsx`, testi in `src/i18n.ts` (`pp`) |
| Pagine dei singoli tour: tappe, cosa portare, indirizzo (`slug`) | `src/data.ts`; le pagine le crea `scripts/pagine.ts` durante il build |
| Pagina "Buono regalo" | `src/Regalo.tsx`, testi in `src/i18n.ts` (`gf`) |
| Indirizzo del sito, da cambiare con il dominio nuovo | `SITE` in `src/config.ts` |
| Partenza consigliata per alba e tramonto | `SUN_START` in `src/data.ts` |

## Clic e percorsi

`src/segna.ts` conta in modo anonimo e senza cookie i clic, i tocchi a vuoto, il tempo sulle sezioni e i passi del modulo (mai cosa ci si scrive). I dati vanno nella tabella `site_clicks` di Supabase, creata da `sql/clic-sito.sql` nel repository escursioni, e si leggono in quell'app alla voce "Clic". Per non contare le proprie visite aprire una volta il sito con `?conta=no`. L'anteprima non spedisce niente: mostra i segni in un bottoncino in basso.

## Uscite di gruppo dal calendario

Si caricano dall'app [escursioni](https://github.com/BornBotting/escursioni): quando aggiungi un'uscita in calendario spunta "Carica anche sul sito" e completa i dati pubblici. Il sito legge solo la tabella `site_events` di Supabase (creata da `sql/uscite-sito.sql` in quel repository), che non contiene il punto d'incontro. Togliendo l'uscita dal calendario sparisce anche da qui; quelle passate spariscono da sole.

L'indirizzo è in `CALENDAR`, dentro `src/config.ts`.

### In alternativa: Google Sheet

Vale solo se `CALENDAR.url` è vuoto.

1. Crea un Google Sheet con questa prima riga: `nome, descrizione, data, ora, durata, difficolta, prezzo, posti, foto, visibile`. Puoi importare `docs/uscite-modello.csv` come punto di partenza.
2. Una riga per uscita. `data` come 29/12/2026; `prezzo` solo il numero; `posti` i posti rimasti (vuoto = non mostrato, 0 = completo); `foto` un link a un'immagine (facoltativo); `visibile` = "no" per nascondere una riga.
3. Non scrivere il punto d'incontro: lo mandate in privato a chi prenota.
4. File → Condividi → Pubblica sul web → scegli il foglio → "Valori separati da virgola (.csv)" → Pubblica. Copia il link in `GROUP_SHEET_CSV` dentro `src/config.ts`.

Le uscite già passate spariscono da sole. Se anche questo link è vuoto, online compare "il calendario arriva a breve"; le uscite di esempio di `public/uscite-esempio.csv` si vedono solo con `npm run dev`.

## Da completare

- Foto di Instagram in alta qualità (pasta sul fornellino, SUP, Etna innevato, gruppo nel bosco).
- Logo Federescursionismo Sicilia e logo Anna e Andre.
- Link al canale WhatsApp e alla scheda Google delle recensioni.
- Partita IVA nel piè di pagina.
- Prezzi degli extra vini e kit proposta da confermare.
- Email professionale e dominio.

## Pubblicazione

Ogni push su `main` pubblica il sito su GitHub Pages (`.github/workflows/pages.yml`).
