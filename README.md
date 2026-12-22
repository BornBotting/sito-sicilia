# Anna e Andre · Guide naturalistiche in Sicilia

Sito di una pagina per prenotare i tour di Anna e Andre: tour di coppia in primo piano, tour privati con una guida, extra, chi siamo, uscite di gruppo lette da un Google Sheet, regole di cancellazione e contatti. In italiano, inglese e tedesco. Le prenotazioni aprono WhatsApp (o l'email) con un messaggio già scritto: il sito non salva nessun dato.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # sito pronto in dist/
```

React + Vite. Font Fraunces e Outfit inclusi nel sito (niente Google Fonts esterni).

## Dove si cambia cosa

| Cosa | File |
|---|---|
| Numero WhatsApp, email, Instagram, canale WhatsApp, recensioni Google, Partita IVA, link del Google Sheet | `src/config.ts` |
| Tour di coppia, tour con una guida, prezzi, extra | `src/data.ts` |
| Tutti gli altri testi, nelle tre lingue | `src/i18n.ts` |
| Colori e stile (palette "Tramonto sull'Etna") | `src/index.css` |
| Foto (basta sostituire il JPG: le versioni leggere si creano da sole) | `public/foto/` |
| Pagina "Proposta sull'Etna" | `src/Proposta.tsx`, testi in `src/i18n.ts` (`pp`) |
| Pagine dei singoli tour: tappe, cosa portare, indirizzo (`slug`) | `src/data.ts`; le pagine le crea `scripts/pagine.ts` durante il build |
| Pagina "Buono regalo" | `src/Regalo.tsx`, testi in `src/i18n.ts` (`gf`) |
| Indirizzo del sito, da cambiare con il dominio nuovo | `SITE` in `src/config.ts` |
| Partenza consigliata per alba e tramonto | `SUN_START` in `src/data.ts` |

## Uscite di gruppo dal Google Sheet

1. Crea un Google Sheet con questa prima riga: `nome, descrizione, data, ora, durata, difficolta, prezzo, posti, foto, visibile`. Puoi importare `docs/uscite-modello.csv` come punto di partenza.
2. Una riga per uscita. `data` come 29/12/2026; `prezzo` solo il numero; `posti` i posti rimasti (vuoto = non mostrato, 0 = completo); `foto` un link a un'immagine (facoltativo); `visibile` = "no" per nascondere una riga.
3. Non scrivere il punto d'incontro: lo mandate in privato a chi prenota.
4. File → Condividi → Pubblica sul web → scegli il foglio → "Valori separati da virgola (.csv)" → Pubblica. Copia il link in `GROUP_SHEET_CSV` dentro `src/config.ts`.

Le uscite già passate spariscono da sole. Finché il link è vuoto, online compare "il calendario arriva a breve"; le uscite di esempio di `public/uscite-esempio.csv` si vedono solo con `npm run dev`.

## Da completare

- Foto di Instagram in alta qualità (pasta sul fornellino, SUP, Etna innevato, gruppo nel bosco).
- Logo Federescursionismo Sicilia e logo Anna e Andre.
- Link al canale WhatsApp e alla scheda Google delle recensioni.
- Partita IVA nel piè di pagina.
- Prezzi degli extra vini e kit proposta da confermare.
- Email professionale e dominio.

## Pubblicazione

Ogni push su `main` pubblica il sito su GitHub Pages (`.github/workflows/pages.yml`).
