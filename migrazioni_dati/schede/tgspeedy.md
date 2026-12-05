# TGSpeedy — verticale studio dentistico (SIRIO Informatica) — scheda di esportazione (Passo 2)

**Blocco:** B · **Variante:** programma per Windows con dati in una «server farm» del fornitore (client installato + dati ospitati), più il portale web TGSWeb. Un'installazione con dati nello studio non è documentata · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | SIRIO Informatica S.a.s., San Benedetto del Tronto (AP), P.IVA 01565770441; tel. 0735 568375 |
| Prodotto | TGSpeedy, suite multi-settore con verticale «Gestionale studio dentistico» |
| Architettura | «richiede solo la connessione alla rete Internet… potrai installare il software… come se fosse un qualunque programma di Windows. La sola fondamentale differenza sta nel fatto che i dati… sono ospitati presso una server farm e non rimangono in memoria nel computer» [D]. Su Mac serve Windows virtualizzato (Parallels o VirtualBox) [D] |
| Prezzo | «A partire da €99/anno», riferito alla «versione business» con sola fatturazione elettronica [D]; prezzo del verticale dentale [N] |
| Contratto | Contratto di attivazione e offerta economica firmati in originale e spediti per posta; canone annuale [D]. Testo del contratto non pubblico [N] |

**Correzione al censimento:** il censimento indicava «Cloud e installazione Windows». Le fonti descrivono **un solo modello**: un client Windows con i dati sui server del fornitore.

## 2. Prerequisiti
- Credenziali e ruolo con accesso alle maschere; il sistema gestisce ruoli e livelli di sicurezza [D]. I permessi richiesti per gli export non sono documentati [N].
- Le procedure qui sotto vengono dalla «Documentazione tecnica» pubblica (circa 85 schede). Le schede non sono datate né legate a una versione [N].

## 3. Procedura autonoma
Nessuna procedura di **backup o esportazione dell'intero archivio** è documentata. Le uscite documentate sono queste:

| Area | Menu documentato | Uscita |
|---|---|---|
| Fatture elettroniche | `Orologio > Operazioni > Funzioni contabili > Esportazioni contabili` → voce «Esporta fatture elettroniche»; filtri emesse/ricevute/entrambe e intervallo di date; opzione per i file XML dei metadati SdI [D] | Pacchetti XML (contenitore [N]) |
| Altre esportazioni contabili | Elenco delle «esportazioni disponibili» nella stessa maschera [D]; voci [N] | [N] |
| Documenti di incasso e di acquisto | `Orologio > Operazioni > Documenti di incasso > Gestione documenti di incasso` → ricerca (binocolo) → Stampa → «stampa dettagliata» verso PDF: un file PDF per documento, numerati in progressione, in una cartella a scelta [D] | PDF |
| Anagrafiche | `Tabelle > Persone > Elenco Completo Persone`: elenco con nominativo, indirizzo, ruolo, sede e recapiti, usato per e-mail/SMS/etichette [D]; esportazione su file **non documentata** [N] | — |
| Agenda | Sincronizzazione del planning con Google Calendar, per agenda e operatore, dalla data corrente in poi (`Orologio > Appuntamenti > Agende di prenotazione`; `Orologio > Tabelle > Persone > Gestione Persone` → Password → Google) [D] | Eventi Google Calendar (solo futuri) |
| Immagini DICOM | `Sistema > Importazione immagini DICOM`: le immagini DICOM di un DVD possono essere esportate come JPG [D]. Riguarda i DVD esterni, non l'archivio immagini del paziente [I] | JPG |
| Conservazione | `Orologio > Operazioni > Conservazione sostitutiva documenti elettronici`: pacchetti firmati e marcati per fatture, «modelli firmati, cartelle cliniche, file presenti nei fascicoli» [D] | Pacchetto di conservazione (formato e possibilità di estrarlo [N]) |
| Interrogazioni | «configurare le interrogazioni per l'estrazione dei dati» (pagina funzioni) [D]; uscita su file [N] | [N] |

**Fascicoli:** archivio di file di ogni tipo (foto, filmati, PDF, Excel, Word) collegati alle anagrafiche, con riconoscimento del testo [D]. Un'estrazione in blocco non è documentata [N].

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Anagrafiche | Elenco a video [D]; file [N] |
| Agenda | Google Calendar, appuntamenti futuri [D] |
| Cartella clinica, odontogramma, piani di cura, preventivi | [N] (cartelle cliniche solo nella conservazione sostitutiva [D]) |
| Fatture | XML elettroniche emesse e ricevute [D]; PDF dei documenti [D] |
| Pagamenti | PDF dei documenti di incasso [D] |
| Immagini, documenti, consensi firmati | Fascicoli e conservazione [D]; estrazione [N] |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** telefono 0735 568375, area clienti `web.tgspeedy.it`, pagina supporto tecnico [D].
- **(b) Estrazione in uscita:** nessun servizio documentato. L'unico servizio descritto è il **recupero in ingresso**: lo staff «dopo aver studiato il database di origine» completa il recupero «entro 5 giorni lavorativi dalla data di attivazione», di norma «dietro l'approvazione di una esplicita offerta economica» [D]. Riguarda l'importazione in TGSpeedy.
- **(c) Necessità:** **non accertata**. I dati stanno sui server del fornitore [D]. Non è documentato né un export completo self-service né un servizio di estrazione, e il contratto non è pubblico [N].

## 6. Costi e tempi
Non noti per l'estrazione.

## 7. Condizioni pratiche
- Canone annuale da contratto [D]; durata, disdetta e sorte dei dati a fine contratto [N].
- Le FAQ e le pagine «Prezzi» e «Attivazione» non dicono nulla sulla restituzione dei dati [D].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Indice della documentazione tecnica — https://www.tgspeedy.it/documentazione-tecnica/
- Esportazione fatture elettroniche — https://www.tgspeedy.it/documentazione-tecnica/esportazione-fatture-elettroniche/
- Stampare un documento dalle maschere di elenco (PDF) — https://www.tgspeedy.it/documentazione-tecnica/stampare-un-documento-dalle-maschere-di-elenco/
- Ottenere un elenco completo persone — https://www.tgspeedy.it/documentazione-tecnica/ottenere-un-elenco-completo-persone/
- Sincronizzare il planning con Google Calendar — https://www.tgspeedy.it/documentazione-tecnica/sincronizzare-il-planning-di-tgspeedy-con-google-calendar/
- Importare immagini DICOM — https://www.tgspeedy.it/documentazione-tecnica/importare-immagini-dicom/
- Conservazione sostitutiva — https://www.tgspeedy.it/documentazione-tecnica/conservazione-sostitutiva/
- Gestire i fascicoli — https://www.tgspeedy.it/documentazione-tecnica/gestire-i-fascicoli/
- Gestionale studio dentistico (architettura) — https://www.tgspeedy.it/gestionale-studio-dentistico/
- Attivazione (contratto, recupero dati) — https://www.tgspeedy.it/attivazione-software-gestionale/
- Prezzi — https://www.tgspeedy.it/prezzi-software-gestionale/
- Funzioni — https://www.tgspeedy.it/funzioni/
- FAQ — https://www.tgspeedy.it/faq/
- Ricerca web «TGSpeedy SIRIO Informatica contratto cessazione dati»: nessun risultato pertinente.

**Verifiche necessarie:**
1. Domanda a SIRIO Informatica: «Lo studio può esportare l'intero archivio del verticale dentale (anagrafiche, agenda, cartella, odontogramma, piani, preventivi, fatture, incassi, fascicoli e immagini, firme)? Con quali menu e formati? Le "interrogazioni" esportano in CSV/Excel? Alla cessazione consegnate il database, in che formato, con quali costi e tempi?».
2. Copia del contratto di attivazione (clausole su cessazione e restituzione).
3. Demo con dati fittizi per verificare le voci della maschera «Esportazioni contabili» e l'eventuale export delle griglie.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** TGSpeedy, verticale studio dentistico: client Windows con dati sui server del fornitore, Italia · **Nessuna prova svolta.** Fonti: schede della «Documentazione tecnica», senza data né versione. Le immagini nelle pagine sono caricate fra il 2019 e il 2020.
> **Codici (legenda rivista il 2026-12-05, vedi [`03_formati.md` §2](../03_formati.md#2-metodo)):** ogni codice vale **per il percorso di estrazione** della riga o della colonna, non per l'applicazione.
> - **S-p**: campi documentati dal prodotto per quel percorso.
> - **S-std**: file dichiarato conforme a uno standard pubblico (FatturaPA, Sistema TS). Lo standard dice quali campi sono obbligatori o facoltativi, non quali il prodotto valorizza né se lo studio possa scaricare il file.
> - **C**: campione pubblico (fonte e versione indicate).
> - **D**: categoria dichiarata inclusa in quel percorso.
> - **Dg**: percorso dichiarato «completo» o «con tutti i dati» senza elenco; l'inclusione della categoria non è verificata.
> - **N·app**: dato presente nell'applicazione o nel database interno, contenuto dell'export non accertato.
> - **A**: assente da una specifica pubblicata.
> - **E**: esplicitamente esclusa.
> - **N**: non accertata.

### P3.1 Pacchetto e formato effettivo

Non esiste un pacchetto complessivo documentato: niente backup scaricabile, dump o API. I dati risiedono nella «server farm» del fornitore. Le uscite documentate sono:

| Percorso | Natura | Formato | Evidenza |
|---|---|---|---|
| `Orologio > Operazioni > Funzioni contabili > Esportazioni contabili` | Maschera unica di esportazioni **fiscali e contabili** | Lo screenshot della pagina (caricato 12/2019) elenca: «Generazione file Ri. Ba.», «Generazione file IntraStat», «Generazione File Modello IVA», «Modello 770 (NO PAGHE)», «Generazione File Certificazione Unica», «Comunicazioni IVA trimestrali», «Comunicazioni fatture emesse e ricevute», «Fattura Elettronica (Test…)», «Esporta fatture elettroniche». Una scheda successiva aggiunge «Trasmissione Dati Portale Tessera Sanitaria». Pulsanti: «Invia il file tramite e-mail», «Firma File (conversione in "p7m")», «Salva il file» | Schede «Esportazione fatture elettroniche» e «Trasmissione dati portale TS»; screenshot **C** |
| «Esporta fatture elettroniche» | Documenti fiscali | **XML FatturaPA** emessi e/o ricevuti, per data di emissione o di ricezione. Opzione per includere i file XML dei metadati e delle notifiche SdI. Contenitore del salvataggio (cartella o ZIP) non indicato. Vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md) | Scheda omonima |
| «Trasmissione Dati Portale Tessera Sanitaria» | Invio telematico, non file per lo studio | Invio diretto con credenziali TS; ricevuta in **PDF** salvata nei fascicoli | Scheda omonima |
| Stampa da maschere di elenco (documenti di incasso, prima nota) | Documenti | **PDF**, uno per documento o movimento, in una cartella a scelta; oppure stampa dell'elenco a video | Schede «Stampare un documento…» e «Stampa di massa movimenti di prima nota» |
| `Sistema > Importazione immagini DICOM` | Utilità su DVD esterni | Immagini DICOM da DVD verso **JPG** su disco, oppure acquisizione nell'archivio immagini del paziente o dell'intervento | Scheda omonima |
| Conservazione sostitutiva | **Archivio legale**, non export | Pacchetto firmato con smart card e marcato temporalmente, che contiene fatture, file, firme, «modelli firmati, cartelle cliniche, file presenti nei fascicoli». Conservato «per un periodo minimo di 20 anni», consultabile «attraverso semplici strumenti di ricerca». Non è documentato se il pacchetto si possa scaricare, né il suo formato | Scheda omonima |
| Google Calendar | Sincronizzazione | Eventi futuri per agenda e operatore | Passo 2 |

**Fascicoli:** i file restano archiviati nel sistema. All'apertura TGSpeedy crea **copie locali temporanee**, intercetta le modifiche e poi elimina le copie. Con le cartelle «Atomiche» scarica in locale l'intero contenuto della cartella (scheda «Gestire i fascicoli»). È un meccanismo di modifica, non di estrazione: un export in blocco dei fascicoli non è documentato [N].

**Tracciati in ingresso, da non confondere con un export:** le schede «Importazione persone» e «Importazione modelli» documentano due CSV **di importazione** in TGSpeedy (`Orologio > Sistema > Importazione dati`):
- `USERS.CSV`: separatore `|`, nessun delimitatore di testo, decimali con il punto. Colonne obbligatorie `ID`, `RUOLO`, `SEDE`, `NOMINATIVO`; facoltative `COGNOME`, `NOME`, `SESSO`, `DATA DI NASCITA` (gg/MM/aaaa), `LOCALITA DI NASCITA (CATASTALE)`, `CODICE FISCALE`, `PIVA`, `INDIRIZZO`, `EMAIL`, `RECAPITI`, `RIF. FISCALE`, `PREFISSO` e colonne aggiuntive libere. Abbinamento per codice fiscale, poi per `ID`.
- `TEMPLATES.CSV`: colonne con prefissi `NOMINATIVO_`, `OPERATORE_`, `MODELLO_`, più `MODELLO_DESCRIZIONE`. Un solo tipo di modello per file; i ritorni a capo vanno sostituiti con il codice `)*%./`.

Questi tracciati descrivono che cosa TGSpeedy **accetta**. Non provano che lo stesso formato si possa ottenere in uscita.

### P3.2 Struttura interna documentata

- **S-std** solo per i file fiscali (FatturaPA), il cui export è documentato dalla scheda «Esporta fatture elettroniche» e dallo screenshot della maschera. **S-p** solo per i tracciati di importazione qui sopra, che però valgono **in ingresso**.
- Nessuno schema del database e nessun export delle griglie: le schede sulle griglie descrivono segnalibri e totali di colonna, non un export.
- Dalle schede emerge il modello dei dati, utile per un campione futuro:
  - una sola entità «persone» per pazienti, clienti e fornitori, distinti dal `RUOLO`, con `SEDE` e «riferimento fiscale» (il pagatore);
  - prestazioni come «oggetti» gerarchici (radice, nodi);
  - la «maschera interventi» fa da cartella clinica, con «piano di terapia, localizzazione delle prestazioni mediche, anamnesi, archiviazione di lastre radiografiche, filmati video, memo vocali»;
  - prescrizioni odontotecniche collegate alla cartella, con stati (in compilazione, preventivato, accettato, rifiutato, consegnato, respinto) e preventivi;
  - firme «ad inchiostro elettronico» sui modelli.

### P3.3 Contenuto per categoria

| Categoria | Codice | Evidenza |
|---|---|---|
| Anagrafiche | **N** | «Elenco completo persone» solo a video, per e-mail, SMS ed etichette. Il CSV `USERS.CSV` documentato è solo **in ingresso** |
| Agenda | **D** parziale | Google Calendar, solo appuntamenti futuri; stampa del planning |
| Anamnesi, diario, odontogramma | **N** | La maschera interventi gestisce anamnesi e piano di terapia: **N·app**. Cartelle cliniche citate nella conservazione sostitutiva, di cui non è documentato il download |
| Prestazioni, listini, piani, preventivi | **N** | Nessun export citato |
| Fatture, pagamenti, scadenze | **S-std** (FatturaPA) + **D** (PDF, file fiscali) | XML emessi e ricevuti con metadati SdI, salvabili dallo studio; PDF dei documenti di incasso e della prima nota; file fiscali (IVA, CU, 770, Ri.Ba.) con tracciati ministeriali non letti in questo passo. L'invio TS è diretto, con ricevuta in PDF: un XML TS per lo studio non è documentato [N] |
| Immagini | **N** | Archivio immagini del paziente e dell'intervento: **N·app**. JPG solo dai DVD DICOM (utilità in ingresso) |
| Consensi e allegati | **N** | Fascicoli e modelli firmati nella conservazione sostitutiva (estraibilità N) |

### P3.4 Collegamenti fra dati

Gli identificativi negli export non sono documentati. Il modello interno collega persone (`ID`, codice fiscale, ruolo, riferimento fiscale) → interventi/cartella → prescrizioni → preventivi → fatture, e fascicoli → anagrafiche. Nei file FatturaPA il collegamento al paziente passa solo da codice fiscale e nominativo. Codifica dei denti [N].

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Domanda a SIRIO Informatica: è possibile un'estrazione del database del verticale dentale, e in quale formato? Il pacchetto di conservazione sostitutiva si può scaricare, e in quale struttura? Esiste un export delle griglie (Excel o CSV) dal menu «ruota dentata»?
2. Demo con dati fittizi (passo 4): voci attuali della maschera «Esportazioni contabili» e menu delle griglie.

**Per dimostrare un limite effettivo:** nessuna categoria clinica è dichiarata esclusa. Le esportazioni documentate sono però tutte fiscali o contabili, e i dati stanno sui server del fornitore. Il dato clinico resta quindi non accertato finché il punto 1 non ha risposta.

**Fonti del passo 3 (lette integralmente il 2026-12-05, prefisso `https://www.tgspeedy.it/documentazione-tecnica/`):** `esportazione-fatture-elettroniche/` (con lo screenshot `wp-content/uploads/2019/12/image-80.png`), `trasmissione-dati-portale-tessera-sanitaria/`, `conservazione-sostitutiva/`, `gestire-i-fascicoli/`, `importare-immagini-dicom/`, `firmare-un-documento-con-inchiostro-elettronico/`, `generare-un-preventivo-da-un-intervento/`, `procedura-di-gestione-della-prescrizione-odontotecnica/`, `gestione-oggetti/`, `importazione-persone/`, `importazione-modelli/`, `ottenere-un-elenco-completo-persone/`, `stampa-di-massa-movimenti-di-prima-nota/`, `impostare-un-segnalibro-nelle-griglie/`, `visualizzare-i-totali-di-colonna/`, `gestione-maschere-configurate/`.

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R16). Le evidenze dei passi 2 e 3 restano valide.

- Servizio nella server farm del fornitore, senza demo pubblica.
- **Serve:** una risposta scritta di SIRIO Informatica (estrazione del database del verticale dentale e suo formato; download e struttura del pacchetto di conservazione sostitutiva; export delle griglie) e una demo con dati fittizi, per vedere le voci della maschera «Esportazioni contabili». **Sospeso:** tutte le categorie. La conservazione sostitutiva resta un archivio legale, non un export.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (documentazione tecnica pubblica letta integralmente, con screenshot 2019–2020; contratto di attivazione non pubblico; nessuna demo pubblica né prova eseguita, R16). Modello architetturale unico: **client Windows con dati ospitati nella server farm del fornitore** (+ portale web TGSWeb).

### A. Ottenimento dei dati

- **Archivio completo:** nessun backup scaricabile, dump o API pubblica è documentato. I dati risiedono **esclusivamente sui server del fornitore** (anche i Fascicoli creano solo copie locali temporanee eliminate alla chiusura) [D]; il contratto di attivazione e le clausole di cessazione non sono pubblici [N].
- **Uscite parziali documentate (menu dalla documentazione tecnica):**
  - `Orologio > Operazioni > Funzioni contabili > Esportazioni contabili`: **XML FatturaPA** emessi e ricevuti (con opzione metadati/notifiche SdI), più file fiscali ministeriali (IVA, CU, 770, Ri.Ba., IntraStat) e invio diretto al Sistema TS (ricevuta PDF nei fascicoli, nessun file XML TS per lo studio);
  - **PDF massivi** di documenti di incasso e movimenti di prima nota;
  - sincronizzazione del planning con **Google Calendar** (solo appuntamenti **futuri**);
  - utilità DICOM → JPG solo su DVD esterni in ingresso (non esporta l'archivio immagini del paziente).
- **Avvertenze:** i tracciati CSV documentati (`USERS.CSV`, `TEMPLATES.CSV`) riguardano esclusivamente l'**importazione in ingresso** in TGSpeedy, non un'uscita; la *Conservazione sostitutiva* produce pacchetti legali (che includono cartelle cliniche, modelli firmati e fascicoli), ma la possibilità di scaricarli e il loro formato non sono documentati [N].
- **Condizioni sconosciute:** permessi utente, eventuale export CSV/Excel delle griglie o delle «interrogazioni», scaricabilità dei pacchetti di conservazione sostitutiva, consegna del database alla cessazione (tempi e costi).

### B. Possibilità di trasferimento

- **Archivio completo:** **non valutabile** per anagrafiche, cartella clinica («maschera interventi»), odontogramma, piani di terapia, preventivi, prescrizioni odontotecniche, immagini/video/audio e fascicoli/consensi firmati (tutto **N** / **N·app**).
- **Uscite parziali documentate:** trasferibili come dati strutturati solo **XML FatturaPA** (emesse e ricevute, con dati fiscali del cessionario e righe, non la clinica) ed eventi **futuri** di Google Calendar; come **documenti storici consultabili** solo PDF di documenti di incasso e prima nota. Nessun dato clinico né anagrafica completa esce dai percorsi documentati.
- **Esclusioni vs non verificati:** nessuna categoria clinica risulta esplicitamente esclusa; tutte restano **non verificate** [N].
- **Condizioni perché funzioni:** accertare tramite SIRIO Informatica (R16) se esista un export completo delle griglie/interrogazioni o una consegna del database del verticale dentale, e chiarire l'estraibilità di Fascicoli e Conservazione sostitutiva.

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Valutazione complessiva:** **non valutabile** (lavoro iniziale, manutenzione e lavoro ricorrente) prima di R16.
- **Ostacoli concreti già emersi:** dati ospitati solo presso la server farm del fornitore (nessun accesso locale ai file); assenza di API e tracciati in uscita; modello interno articolato di suite multi-settore (entità unica «persone» con `RUOLO`/`SEDE`/`RIF. FISCALE`, prestazioni come «oggetti» gerarchici, «maschera interventi» con lastre/filmati/memo vocali, firme «ad inchiostro elettronico», fascicoli e conservazione sostitutiva).

### D. Autonomia del dentista

- **Autonomia documentata:** solo per export fiscali/contabili (XML FatturaPA, PDF prima nota e incassi) e sincronizzazione Google Calendar degli appuntamenti futuri.
- **Autonomia verificata operativamente:** **nessuna** (R16).
- **Percorso plausibile:** **percorso ancora non valutabile** per l'archivio completo (data l'architettura su server farm del fornitore senza backup scaricabile documentato, un'estrazione completa dipenderà verosimilmente da SIRIO Informatica, salvo funzioni non documentate da verificare in R16).

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento dati clinici e fascicoli | I dati stanno nella server farm del fornitore e nessun export clinico/fascicoli è documentato | Vecchio fornitore (SIRIO Informatica) | **Non accertata** (mancanza di documentazione ≠ obbligo, ma l'architettura ospitata rende verosimile la dipendenza dal fornitore se non esistono export completi da UI) |
| Interpretazione e caricamento | Dipende integralmente dai formati verificati in R16 | Assistenza del nuovo sistema | **Non valutabile** |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** una volta noto il formato, quadratura completa sul caso fittizio 6.1 verificando la copertura distinta di persone (filtrando solo pazienti per `RUOLO`), interventi/cartella clinica, prescrizioni, preventivi, fascicoli allegati e modelli firmati.
- **Prova decisiva che può cambiare la valutazione (R16):** risposta scritta di SIRIO Informatica (possibilità e formato di estrazione del database del verticale dentale, download e struttura del pacchetto di conservazione sostitutiva, eventuale export CSV/Excel delle griglie/interrogazioni, copia del contratto di attivazione) e demo popolata con il caso fittizio 6.1.
