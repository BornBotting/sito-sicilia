# Anna e Andre: documento di progetto

Questo documento descrive com'è fatto il sito e contiene, sezione per sezione, il codice attuale di ogni parte. Basta da solo a capire il progetto, a modificarlo e a rimetterlo in piedi, anche senza GitHub.

Si legge in due modi: `docs/SDD.md` nel repository e `SDD.html`, un file unico che si apre senza rete. Il testo si scrive in `docs/SDD.testo.md`; `npm run sdd` ci mette dentro il codice com'è in quel momento e si ferma se un file manca o compare due volte. `npm run sdd -- --controlla` dice se il documento è rimasto indietro.

## 1. Il sito in breve

- **Scopo.** Far prenotare a coppie e piccoli gruppi le esperienze guidate di Anna e Andre in Sicilia, con l'Etna al centro.
- **Come si prenota.** Il sito non prende pagamenti e non salva richieste: compone un messaggio e apre WhatsApp, oppure l'email.
- **Lingue.** Italiano, inglese, tedesco. Ogni testo ha le tre lingue insieme, nello stesso punto del codice.
- **Dove gira.** File statici su GitHub Pages. Non c'è un server nostro.
- **Da fuori arrivano solo** le uscite di gruppo (dal calendario dell'app escursioni) e, verso fuori, i clic anonimi. Tutti e due passano da Supabase. Se Supabase non risponde, il resto del sito funziona.

### Le pagine

| Pagina | Indirizzo | Stato |
|---|---|---|
| Home | `index.html` | Completa, prezzi da decidere |
| Proposta sull'Etna | `proposta.html` | Costruita, la home la dice "in via di sviluppo" |
| Buono regalo | `regalo.html` | Costruita, la home la dice "in via di sviluppo" |
| Pagine dei tour | un indirizzo per tour e per lingua (15) | Create nel build da `tour.html`, la home le dice "in via di sviluppo" |

### Le versioni

| Versione | Come nasce | Personaggini | Clic |
|---|---|---|---|
| Sito vero | ramo `main` | spenti | salvati |
| Prova A, `/prova/` | un commit preciso, `VITE_ANTEPRIMA=online` | accesi, pagina nascosta a Google | salvati, con pagina "prova/..." |
| Prova B, `/prova-b/` | un altro commit preciso, `VITE_ANTEPRIMA=online` | accesi, pagina nascosta a Google | salvati, con pagina "prova-b/..." |
| Anteprima chiusa | ramo di lavoro, `VITE_ANTEPRIMA=1` | accesi | solo mostrati, mai spediti |

## 2. Architettura

### Tecnologie

React 18 con TypeScript, costruito da Vite 6. three.js serve alle due scene 3D e si scarica solo quando stanno per comparire. sharp prepara le foto leggere. I caratteri sono Fraunces e Outfit, dentro il sito. Nessuna libreria di componenti, di animazione o di stato.

### I livelli

```
pagine        mettono in fila le sezioni e tengono il conto di quale finestra è aperta
  |
  +-- sezioni       i pezzi della home, uno per cartella
  +-- finestre      ciò che si apre sopra la pagina (scheda, prenotazione, avviso)
  +-- personaggi    Anna e Andre disegnati, e i personaggini che camminano
        |
      comuni        pezzi e stili usati da più parti
        |
      servizi       funzioni senza grafica (lingua, prezzi, date, clic, sole)
        |
       dati         testi, tour, luoghi, impostazioni
```

Le importazioni vanno solo verso il basso. Due eccezioni volute: `dati` prende da `servizi/lingua.ts` i tipi delle traduzioni, e `servizi/leggero.ts` porta con sé il suo piccolo stile `comuni/leggero.css`.

### Regole che tengono insieme il progetto

1. **Un componente, un compito, il suo stile accanto.** Il file CSS sta nella stessa cartella e lo importa il componente.
2. **Gli stili di base vengono per primi.** Ogni `main.tsx` importa `comuni/stili.ts` prima di tutto. Spostarlo cambia chi vince tra due regole CSS uguali per peso.
3. **I nomi delle classi CSS sono un contratto.** Li leggono anche `servizi/segna.ts` (per dare un nome ai clic) e `personaggi/guide/` (per sapere dove appoggiarsi). Rinominare una classe vuol dire cercarla anche lì.
4. **I dati non stanno nei componenti.** Testi, prezzi e luoghi si cambiano in `src/dati/`. Fanno eccezione i testi delle vignette, scritti accanto al loro disegno, e le frasi dei personaggini in `frasi.ts`.
5. **I personaggini guardano la pagina da fuori.** Nessuna sezione sa che esistono: si possono spegnere senza toccare altro.
6. **Solo piante originarie della Sicilia** nei disegni, e stagioni coerenti.
7. **Sul telefono si anima solo `transform` e `opacity`.** Niente `filter` animati e mai `content-visibility` sulle vignette.

### Il giro dei dati

```
calendario escursioni --> tabella site_events --> gruppi/uscite.ts --> sezione Uscite di gruppo --> WhatsApp
src/dati (tour, luoghi) --> mappa, giornata sull'Etna, scene dei luoghi, tovaglia --> scheda --> prenotazione --> WhatsApp o email
tocchi sulla pagina --> servizi/segna.ts --> funzione conta_clic --> tabella site_clicks --> voce "Clic" dell'app escursioni
```

### Il contratto con Supabase

Le tabelle e i permessi sono definiti nel repository `escursioni`, cartella `sql/`. Il sito usa la chiave "publishable", pubblica per natura: la protezione sta nei permessi del database, non nella chiave.

| Cosa | Uso | Campi |
|---|---|---|
| `site_events` | il sito legge | `day`, `name`, `description`, `start_time`, `duration`, `level`, `price`, `spots`, `photo`. Il punto d'incontro non c'è e non va mai aggiunto |
| `conta_clic` | il sito scrive | numero casuale della visita, pagina, lingua, schermo, provenienza, elenco dei segni. Massimo 100 segni per chiamata e 50.000 al giorno |
| `site-photos` | il sito legge | foto delle uscite |

Le versioni di prova si distinguono dalla cartella davanti al nome della pagina. Nell'app escursioni, voce "Clic", si guardano una alla volta o a confronto.

I clic non contengono nomi, contatti né quello che si scrive nei campi, e si cancellano dopo un anno. `?conta=no` esclude il proprio dispositivo, `?utm_source=nome` distingue la provenienza.

## 3. Pagine

### Home

**Compito:** ordine delle sezioni, lingua, finestra aperta. Non contiene grafica propria. `main.tsx` accende stili, clic e personaggini.

**Attenzione:** l'ordine delle sezioni qui è quello che si vede. `home.css` contiene solo ciò che riguarda il rapporto tra sezioni.

{{codice: index.html src/pagine/home/main.tsx src/pagine/home/Home.tsx src/pagine/home/home.css}}

### Cornice delle altre pagine

**Compito:** testata e chiusura uguali per Proposta, Buono regalo e tour.

{{codice: src/pagine/Pagina.tsx src/pagine/pagina.css}}

### Proposta sull'Etna

**Compito:** raccontare la proposta di matrimonio organizzata in segreto e aprire la prenotazione già impostata.

{{codice: proposta.html src/pagine/proposta/main.tsx src/pagine/proposta/Proposta.tsx}}

### Buono regalo

**Compito:** scegliere il tour, scrivere la dedica, vedere il buono e mandare la richiesta.

{{codice: regalo.html src/pagine/regalo/main.tsx src/pagine/regalo/Regalo.tsx src/pagine/regalo/regalo.css}}

### Pagine dei tour

**Compito:** una pagina per tour e per lingua, leggibile da Google e dalle anteprime di WhatsApp. `statico.tsx` lavora solo durante il build, chiamato da `scripts/pagine.ts`; nel browser `main.tsx` riprende la pagina e la rende viva.

**Attenzione:** `tour.html` è un modello e non viene pubblicato. Cambiare uno `slug` in `tour.ts` cambia l'indirizzo della pagina.

{{codice: tour.html src/pagine/tour/main.tsx src/pagine/tour/statico.tsx src/pagine/tour/Tour.tsx src/pagine/tour/tour.css}}

## 4. Sezioni della home

### Barra

**Compito:** menu, lingua, WhatsApp sul telefono. `useSezione.ts` sa in quale sezione si è, `voci.ts` elenca le voci.

**Attenzione:** sul telefono la barra non cambia mai misura mentre si scorre: si accendono solo fogli già pronti. Prima veniva ridipinta a ogni passaggio e sfarfallava.

{{codice: src/sezioni/barra/Barra.tsx src/sezioni/barra/useSezione.ts src/sezioni/barra/voci.ts src/sezioni/barra/barra.css}}

### Apertura

**Compito:** la foto di Anna e Andre insieme, ferma (`FotoApertura.tsx`), il titolo con la frase che cambia (`FraseViva.tsx`) e due righe su chi sono. `useUnaRiga.ts` tiene ogni riga del titolo su una riga sola. L'apertura con le due foto affiancate (27 e 28/12) resta nella storia, commit `d7eff79`.

{{codice: src/sezioni/apertura/Apertura.tsx src/sezioni/apertura/FotoApertura.tsx src/sezioni/apertura/FraseViva.tsx src/sezioni/apertura/useUnaRiga.ts src/sezioni/apertura/useParallasse.ts src/sezioni/apertura/apertura.css src/sezioni/apertura/frase-viva.css}}

### Chi siamo

**Compito:** sta dopo le uscite di gruppo. Anna e Andre separati, uno sotto l'altro, ognuno col suo viso, due righe e tre vignette: su computer il testo è accanto alle vignette, che Anna ha a destra e Andre a sinistra. `ChiSiamo.tsx` mette in fila le scene, `Vignette.tsx` le fa sfogliare, `Fondo.tsx` tiene separato ciò che sta fermo da ciò che si muove, `scena.ts` dice com'è fatta una vignetta.

**Per aggiungere una vignetta:** un file in `scene/` con la forma di `scena.ts`, la parte ferma in `scripts/vignette/Fermi.tsx`, poi `npm run vignette` e una riga in `ChiSiamo.tsx`.

**Attenzione:** `Fondo.tsx` importa `vignette.css` perché gli stili delle singole scene devono venire dopo.

{{codice: src/sezioni/chi-siamo/ChiSiamo.tsx src/sezioni/chi-siamo/Vignette.tsx src/sezioni/chi-siamo/Fondo.tsx src/sezioni/chi-siamo/scena.ts src/sezioni/chi-siamo/misure.ts src/sezioni/chi-siamo/useFotogrammi.ts src/sezioni/chi-siamo/chi-siamo.css src/sezioni/chi-siamo/vignette.css}}

#### Vignette di Anna

{{codice: src/sezioni/chi-siamo/scene/Animali.tsx src/sezioni/chi-siamo/scene/animali.css src/sezioni/chi-siamo/scene/Sole.tsx src/sezioni/chi-siamo/scene/sole.css src/sezioni/chi-siamo/scene/Fiori.tsx src/sezioni/chi-siamo/scene/fiori.css}}

#### Vignette di Andre

La vignetta della programmazione è il modello di stile: non va cambiata.

{{codice: src/sezioni/chi-siamo/scene/Sentiero.tsx src/sezioni/chi-siamo/scene/sentiero.css src/sezioni/chi-siamo/scene/Snowboard.tsx src/sezioni/chi-siamo/scene/snowboard.css src/sezioni/chi-siamo/scene/Codice.tsx src/sezioni/chi-siamo/scene/codice.css}}

#### Sfondi fermi

Generati da `scripts/vignette/Fermi.tsx`: non si modificano a mano.

{{elenco: src/sezioni/chi-siamo/sfondi/}}

### Tour privati

**Compito:** `Privati.tsx` tiene insieme mappa, giornata sull'Etna e scene dei luoghi, e sa dove ci si trova. La mappa è sempre aperta. Un pallino porta dentro la scena del posto; chi non ce l'ha (Plemmirio, "Su misura") apre subito la scheda. I pezzi parlano solo con lui, non tra loro.

{{codice: src/sezioni/privati/Privati.tsx src/sezioni/privati/privati.css}}

#### Mappa della Sicilia

**Compito:** `Mappa.tsx` gestisce nomi, tocchi e volo verso l'Etna; `isola.ts` disegna.

**Attenzione:** l'inquadratura di partenza è quella approvata, per ora non va cambiata.

{{codice: src/sezioni/privati/mappa/Mappa.tsx src/sezioni/privati/mappa/isola.ts src/sezioni/privati/mappa/mappa.css}}
{{elenco: src/sezioni/privati/mappa/sicilia.webp public/scene/}}

#### Un giorno sull'Etna

**Compito:** `Giorno.tsx` gestisce ora, tappe, pausa e sole da trascinare; `etna.ts` disegna il vulcano a quell'ora.

{{codice: src/sezioni/privati/giorno/Giorno.tsx src/sezioni/privati/giorno/etna.ts src/sezioni/privati/giorno/giorno.css}}
{{elenco: src/sezioni/privati/giorno/etna-quote.webp}}

#### Le scene dei luoghi

**Compito:** `Luogo.tsx` mostra la scena di un posto con la sua scheda in basso (Prenota, "Come si svolge") e il ritorno alla mappa. Ogni posto ha un file che lo disegna: `anapo.ts` (Pantalica), `noto-antica.ts`, `cavagrande.ts`, `vendicari.ts`. Le parti comuni stanno in `paesaggio.ts` (cielo, terreno, alberi, entrata), `gola.ts` (le due valli col fiume), `fiori.ts` e `libellule.ts`.

**Attenzione:** pochi elementi in movimento per scena. La scena esiste solo mentre la si guarda, così il telefono tiene in memoria al massimo tre disegni 3D. Per aggiungere un posto: un file con la classe `Scena`, una riga in `Luogo.tsx` e il suo colore in `luogo.css`.

{{codice: src/sezioni/privati/luoghi/Luogo.tsx src/sezioni/privati/luoghi/luogo.css src/sezioni/privati/luoghi/paesaggio.ts src/sezioni/privati/luoghi/gola.ts src/sezioni/privati/luoghi/anapo.ts src/sezioni/privati/luoghi/fiori.ts src/sezioni/privati/luoghi/noto-antica.ts src/sezioni/privati/luoghi/cavagrande.ts src/sezioni/privati/luoghi/libellule.ts src/sezioni/privati/luoghi/vendicari.ts}}

#### In comune tra le scene 3D

**Compito:** `scena.tsx` decide quando scaricare e quando disegnare una scena, `stile.ts` contiene rumore, luce, colori e gabbiani usati da tutte, `TornaAllaSicilia.tsx` è il pulsante che riporta alla mappa.

{{codice: src/sezioni/privati/scena3d/scena.tsx src/sezioni/privati/scena3d/stile.ts src/sezioni/privati/scena3d/TornaAllaSicilia.tsx}}

### Coppie e tovaglia

**Compito:** `Coppie.tsx` mostra i due pulsanti (Proposta e Regalo per due) e sotto lascia il posto ad Anna e Andre in piccolo, che raccontano del picnic (personaggi/guide). I pulsanti aprono `SchedaCoppia.tsx` (testi e prezzi di prova), con dentro il cestino (parte vuoto; le scelte, col menù, finiscono nel messaggio WhatsApp): `Tovaglia.tsx` lo gestisce, `oggetti.tsx` sono i disegni.

{{codice: src/sezioni/coppie/Coppie.tsx src/sezioni/coppie/coppie.css src/sezioni/coppie/tovaglia/Tovaglia.tsx src/sezioni/coppie/tovaglia/oggetti.tsx src/sezioni/coppie/tovaglia/tovaglia.css src/finestre/coppia/SchedaCoppia.tsx src/finestre/coppia/coppia.css}}
{{elenco: src/sezioni/coppie/tovaglia/ombra-foglie.webp}}

### Uscite di gruppo

**Compito:** `uscite.ts` legge il calendario e lo traduce in un elenco di uscite, `Gruppi.tsx` lo mostra. È l'unica sezione con i prezzi veri.

**Attenzione:** il messaggio di prenotazione dei gruppi è sempre in italiano, per scelta.

**Dati tecnici:** percorso, dislivello e simili non sono nel calendario: stanno in `src/dati/dati-tecnici.ts`, una voce per uscita. Dove ci sono, orario, zona e difficoltà prendono il posto di quelli del calendario.

{{codice: src/dati/dati-tecnici.ts}}

{{codice: src/sezioni/gruppi/Gruppi.tsx src/sezioni/gruppi/Specifiche.tsx src/sezioni/gruppi/uscite.ts src/sezioni/gruppi/gruppi.css}}

### Come si prenota

{{codice: src/sezioni/come-si-prenota/ComeSiPrenota.tsx src/sezioni/come-si-prenota/come-si-prenota.css}}

### Recensioni

**Compito:** motivi per fidarsi e riepilogo di Google. Le recensioni scelte compaiono quando `REVIEWS` in `tour.ts` non è vuoto.

{{codice: src/sezioni/recensioni/Recensioni.tsx src/sezioni/recensioni/recensioni.css}}

### Contatti

{{codice: src/sezioni/contatti/Contatti.tsx src/sezioni/contatti/contatti.css}}

## 5. Finestre

### Comportamento comune

**Compito:** ogni finestra si chiude con Esc e con il tasto "indietro" del telefono, tiene ferma la pagina sotto e, chiudendosi, riporta il fuoco dov'era.

{{codice: src/finestre/useFinestra.ts src/finestre/useIndietro.ts src/finestre/finestre.css}}

### Scheda del tour

**Compito:** i dettagli di un'esperienza. Nasce dalla foto o dal posto che si è toccato.

{{codice: src/finestre/scheda/Scheda.tsx src/finestre/scheda/scheda.css}}

### Prenotazione

**Compito:** `Prenotazione.tsx` è il modulo, `voci.ts` cosa si può prenotare, `messaggio.ts` come si scrive il messaggio, `usePassi.ts` cosa si conta (mai cosa si scrive).

**Attenzione:** ogni modifica a `messaggio.ts` cambia ciò che arriva su WhatsApp, in tre lingue.

{{codice: src/finestre/prenotazione/Prenotazione.tsx src/finestre/prenotazione/voci.ts src/finestre/prenotazione/messaggio.ts src/finestre/prenotazione/usePassi.ts src/finestre/prenotazione/prenotazione.css}}

### Avviso "in via di sviluppo"

**Compito:** si apre al posto delle pagine non ancora curate. Quando una pagina è pronta si rimette il collegamento al suo posto.

{{codice: src/finestre/avviso/InSviluppo.tsx src/finestre/avviso/avviso.css}}

## 6. Personaggi

### Le figure

**Compito:** il disegno di Anna e Andre, usato sia nelle vignette sia dai personaggini. Una modifica qui si vede ovunque.

**Attenzione:** ogni copia ha colori sfumati con un nome suo. Con nomi uguali le lenti sparivano quando la prima copia era nascosta.

{{codice: src/personaggi/Figure.tsx src/personaggi/figure.css}}

### I personaggini

| File | Compito |
|---|---|
| `Piccoli.tsx` | Decide quando farli entrare e scaricarne il codice |
| `Guide.tsx` | Cosa mostrare e quando |
| `frasi.ts` | Cosa dicono, scena per scena, e la gag |
| `sguardo.ts` | Che cosa sta guardando la persona |
| `palchi.ts` | Il posto fisso di ogni sezione, sul telefono |
| `posto.ts` | Dove c'è spazio libero, sul computer |
| `righe.ts` | Le righe su cui poggiano i piedi |
| `movimento.ts` | Salti e fuga; la camminata solo quando la pagina è ferma da 4 secondi. Un solo ciclo, che si spegne se non si muove niente |
| `camminata.ts` | La geometria dei passi |
| `laser.ts` | Il raggio, solo verso l'Etna e nella gag |

{{codice: src/personaggi/guide/Piccoli.tsx src/personaggi/guide/Guide.tsx src/personaggi/guide/frasi.ts src/personaggi/guide/sguardo.ts src/personaggi/guide/palchi.ts src/personaggi/guide/posto.ts src/personaggi/guide/righe.ts src/personaggi/guide/movimento.ts src/personaggi/guide/camminata.ts src/personaggi/guide/laser.ts src/personaggi/guide/guide.css src/personaggi/guide/pose.css src/personaggi/guide/spazi.css}}

## 7. Pezzi comuni

### Stili di base

**Compito:** colori, caratteri, pulsanti, campi, riquadri. I colori del marchio stanno in cima a `base.css`.

{{codice: src/comuni/stili.ts src/comuni/base.css src/comuni/pulsanti.css src/comuni/moduli.css src/comuni/riquadri.css src/comuni/marchio.css src/comuni/leggero.css}}

### Componenti piccoli

{{codice: src/comuni/Foto.tsx src/comuni/Icona.tsx src/comuni/Lingue.tsx src/comuni/ListaExtra.tsx src/comuni/Marchio.tsx src/comuni/Regole.tsx src/comuni/RigaLegale.tsx src/comuni/useComparsa.ts}}

## 8. Servizi

| File | Compito |
|---|---|
| `lingua.ts` | Tipi, traduzione di un testo, lingua scelta |
| `prezzi.ts` | L'unico posto in cui si scrive un prezzo, segnaposto compreso |
| `date.ts` | Date nel formato dei campi |
| `contatti.ts` | Collegamenti a WhatsApp ed email |
| `sole.ts` | Alba e tramonto sull'Etna, senza servizi esterni |
| `moto.ts` | Molla e preferenze di movimento |
| `leggero.ts` | Quanto può chiedere il sito a questo dispositivo |
| `segna.ts` | I clic anonimi |

{{codice: src/servizi/lingua.ts src/servizi/prezzi.ts src/servizi/date.ts src/servizi/contatti.ts src/servizi/sole.ts src/servizi/moto.ts src/servizi/leggero.ts src/servizi/segna.ts}}

## 9. Dati e testi

{{codice: src/dati/config.ts src/dati/tour.ts src/dati/luoghi.ts src/dati/testi.ts}}

## 10. Solo per l'anteprima chiusa

Non finisce nel sito pubblicato.

{{codice: src/anteprima/segni.ts src/anteprima/uscite.ts src/anteprima/palette.ts src/anteprima/palette.css}}
{{elenco: src/anteprima/uscita-vischio.webp}}

## 11. Costruzione e pubblicazione

### Comandi

| Comando | Cosa fa |
|---|---|
| `npm ci` | Installa le librerie nelle versioni esatte |
| `npm run dev` | Prova in locale |
| `npm run build` | Costruisce il sito in `dist/` |
| `npm run typecheck` | Controlla i tipi e segnala codice inutilizzato |
| `npm run vignette` | Rigenera gli sfondi fermi delle vignette |
| `npm run sdd` | Rigenera questo documento |

### Pubblicazione

Un push su `main` pubblica il sito vero e ricostruisce le versioni di prova, ognuna dal commit scritto in `pages.yml`: restano uguali finché non si cambia quel commit. Un push sul ramo di lavoro non pubblica niente.

**Per aggiornare una versione di prova:** in `pages.yml`, su `main`, si mette il nuovo commit accanto alla sua cartella. **Per aggiungerne una:** una riga in più con una cartella nuova, e il suo nome in `VERSIONS` nel file `clic.js` dell'app escursioni.

**Per confrontarle:** si mandano i due link a persone simili negli stessi giorni, poi si apre "Clic", "Confronto". Sotto le 30 visite per versione i numeri non dicono ancora niente.

### Impostazioni e strumenti

{{codice: package.json tsconfig.json vite.config.ts .gitignore .github/workflows/pages.yml scripts/foto.mjs scripts/pagine.ts scripts/vignette.mjs scripts/vignette/Fermi.tsx scripts/documento.mjs}}
{{elenco: package-lock.json README.md LICENSE docs/ public/uscite-esempio.csv}}

### Immagini

Le foto originali stanno in `public/foto/`. Le versioni leggere le crea `scripts/foto.mjs` prima di ogni build e non si salvano nel repository. Autori e licenze delle foto non nostre sono in `luoghi.ts` e `tour.ts` e vanno mostrati finché la foto resta.

{{elenco: public/foto/ public/logo/}}

## 12. Criticità aperte

Aggiornate al 26 dicembre 2026.

### Da decidere o sistemare prima del lancio

| Criticità | Conseguenza | Rimedio |
|---|---|---|
| Proposta, Buono regalo e pagine dei tour sono ancora "in via di sviluppo" | Google non le mostra e non sono in `sitemap.xml`, ma chi ha il link le apre | Finirle, poi `PAGINE_PRONTE = true` in `config.ts` e i collegamenti al posto dell'avviso |
| Partita IVA vuota | Manca un dato obbligatorio | `PIVA` in `config.ts` |
| Prezzi non decisi | Ovunque "XX €", tranne le uscite di gruppo | Cifre in `tour.ts` e `luoghi.ts`, poi `PREZZI_DECISI = true` |
| Email di contatto non professionale | Meno fiducia, indirizzo personale esposto | `EMAIL` in `config.ts` |
| Testi inglesi e tedeschi non riletti da un madrelingua | Possibili errori nei messaggi | Rilettura di `testi.ts` |

### Rischi tecnici

| Criticità | Conseguenza | Rimedio |
|---|---|---|
| Clic e personaggini dipendono dai nomi delle classi CSS | Rinominare una classe rompe i conteggi senza errori visibili | Cercare il nome in `segna.ts` e in `personaggi/guide/` prima di cambiarlo |
| Nessun controllo automatico | Una regressione si scopre solo guardando | Test sul messaggio di prenotazione e confronto di immagini prima di pubblicare |
| Sfarfallio sul telefono corretto ma non confermato su un telefono vero | Potrebbe non essere risolto del tutto | Conferma sul dispositivo |
| Tutti e due i repository sono pubblici | Chiunque legge il codice, compreso quello dell'app privata delle escursioni. I dati restano protetti dai permessi del database | Decidere se tenerli pubblici; con il piano gratuito GitHub Pages richiede il repository pubblico |
| Voto di Google scritto a mano | Può diventare falso col tempo | Riguardarlo a ogni aggiornamento |

### Minori

- Immagini non usate: `anna.jpg`, `lava.jpg`, `fornellino.jpg`, `anna-e-andre-verde.svg`.
- La lettura delle uscite da un Google Sheet resta come alternativa, spenta finché c'è il calendario.
- Sul telefono il fumetto a volte compare accanto ai personaggini invece che sopra.

## 13. Ripristino senza GitHub

Servono la copia completa del progetto (zip) e Node.js 20 o più recente.

1. Estrarre lo zip in una cartella.
2. Aprire un terminale in quella cartella e scrivere `npm ci`, poi `npm run build`.
3. Caricare il contenuto di `dist/` su un qualsiasi spazio per siti statici (Netlify, Cloudflare Pages, un hosting con FTP).
4. Cambiare `SITE` in `src/dati/config.ts` con il nuovo indirizzo e ricostruire.

La storia completa delle modifiche sta nei file `.bundle`: `git clone sito-sicilia.bundle sito-sicilia` ricrea il repository. Serve anche per rigenerare questo documento, che legge da git l'elenco dei file.

Se invece si parte solo da questo documento, ogni blocco di codice riporta il percorso del suo file. Mancano soltanto le immagini, gli sfondi delle vignette (si rigenerano con `npm run vignette`) e `package-lock.json` (si ricrea con `npm install`).
