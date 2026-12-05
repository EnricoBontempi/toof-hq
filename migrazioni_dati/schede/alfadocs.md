# AlfaDocs — scheda di esportazione (Passo 2)

**Blocco:** A · **Variante unica:** Cloud SaaS (browser) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato da fonte del fornitore, non provato; **[P]** provato direttamente (nessuna prova pratica svolta in questo passo); **[I]** inferenza motivata; **[N]** non noto.

## 1. Identificazione

| Voce | Valore |
|---|---|
| Fornitore | AlfaDocs GmbH (Monaco di Baviera, soggetto contrattuale); Alfadocs Italia S.r.l. contitolare privacy |
| Prodotto | AlfaDocs, verticale Dentisti; piani *Light*, *Smart*, *Elite* |
| Ambiente | 100% cloud, browser. Hosting dichiarato: Wavecon GmbH / Noris network (DE) e parte su AWS UE (Condizioni §2.2) |
| Versione | SaaS a rilascio continuo; le guide non riportano numeri di versione |

## 2. Prerequisiti

- **Backup completo:** account **amministratore dello studio** [D] (guida backup: «Dall'account amministratore…»), password di accesso dell'utente e una nuova password scelta per proteggere lo ZIP [D].
- **Account attivo:** le Condizioni §14.3 prevedono che, con la ricezione della dichiarazione di disdetta, i dati di accesso vengano bloccati (frase collocata nel paragrafo sulla disdetta da parte del Fornitore; la portata esatta per la disdetta dell'utente non è chiara — §14.1 dice che durante il preavviso di 90 giorni le funzionalità restano «a piena disposizione»). **Il backup va quindi scaricato prima della fine dell'abbonamento** [D/I].
- **API:** chiavi API e credenziali OAuth disponibili **solo con piano Elite** [D] (developers.alfadocs.cloud). Prezzi dei piani non pubblicati sulla pagina prezzi [N].
- Nessun software locale richiesto per il backup; per aprire lo ZIP cifrato serve un archiviatore che supporti ZIP con password (la guida cita WinRAR, WinZip, 7-Zip) [D].

## 3. Procedura autonoma
> **Completezza:** procedura documentata da una guida del fornitore (non provata). Le Condizioni §2.2 parlano di backup dei «dati principali» e l'odontogramma non compare tra le sezioni di `data.xml`: la completezza non è accertata.


### 3.1 Backup completo (percorso principale per la migrazione) [D]
1. Accedere con l'account amministratore.
2. `Impostazioni > Studio`, scorrere a fine pagina, cliccare **«scarica backup»**.
3. Cliccare **«Crea Backup»**.
4. Nella prima riga inserire la propria password di accesso ad AlfaDocs; nella seconda una password per proteggere il backup; cliccare **«crea backup»**.
5. Si apre una pagina con l'**ID del backup**; cliccare **«scarica backup»** per scaricare il file.
6. Estrarre lo ZIP con WinRAR/WinZip/7-Zip inserendo la password scelta.

Il fornitore raccomanda di eseguirlo **la sera, a studio chiuso**: «La procedura di backup potrebbe fallire se si continua a lavorare nel software» [D]. La guida dice che il backup «deve essere eseguito solamente al termine del rapporto… per portare i dati su un nuovo software» (raccomandazione, non divieto).

Ambito dichiarato dalla guida: tutto l'archivio dello studio, senza selezione di categorie o periodi [D]. Le Condizioni §2.2 parlano invece di «dati principali» (vedi §5): completezza non accertata.

### 3.2 Export parziali da interfaccia [D]
| Export | Percorso | Contenuto dichiarato |
|---|---|---|
| Fatture CSV | `Contabilità > Fatture >` icona download in alto a destra → **Scarica CSV** | Colonne: Data, Data consegna SdI, Numero, Tipo, Controparte, Piano, Codice fiscale, Indirizzo, CAP, Città, Provincia, Direzione, Importo netto, IVA, Ritenuta d'acconto, Tipo di contributo integrativo, Contributo integrativo, Bollo, Lordo paziente, Lordo ente, Nome ente, Lordo, Da pagare |
| Fatture CSV con prestazioni | stesso percorso → **Scarica CSV con prestazioni** | Come sopra + colonna **Descrizione** con le voci di fattura e il bollo |
| Fatture PDF / XML SdI | stesso menu (guida dedicata `scaricare-fattura-elettronica-xml`) | PDF e XML FatturaPA |
| Elaborazione | asincrona: notifica e-mail con link, oppure `⋯ (tre puntini) > Download` | — |
| Export TeamSystem | `Contabilità > Export Avanzato > TeamSystem`, intervallo date + sezionali, «Continua» | File per TeamSystem Studio (formato non descritto) |
| Documenti singoli | icone *Condividi / Scarica / Stampa* nelle pagine (piani di cura, documenti, fatture, compensi, prima nota) | File singolo per pagina; stampa diretta richiede «Cloud connector» |

### 3.3 API REST (percorso tecnico alternativo, parziale) [D]
- Chiave: `Impostazioni → Studio → Chiavi`, pulsante **+** nella sezione «Chiavi API» (non usare la chiave sul lato destro, «riservata ai nostri tecnici… per le eventuali importazioni»); compaiono **Practice ID** e **Archive ID**.
- Specifica OpenAPI pubblica «AlfaDocs API 1.1.1» su `https://app.alfadocs.com/api.html` (letta integralmente il 2026-12-05). Endpoint di lettura per: pazienti (anagrafica, telefoni, dati identificativi, timeline/stream), appuntamenti, piani di cura e relative voci, documenti del paziente con **download del contenuto** (`.../documents/{id}/content`) e stato firma dei piani, fatture (*bills*) e scadenze (*liabilities*), transazioni, operatori, poltrone, tipi di pagamento, specialità, motivi di prenotazione.
- **Assenti dalla specifica** (al 2026-12-05): anamnesi, odontogramma/stato dentale, stato parodontale, listini, magazzino, prescrizioni, note. L'API non copre quindi l'intero archivio [D].
- Serve un tecnico (script); non è un percorso per il dentista.

## 4. Risultato ottenuto

**Backup** [D]: file **ZIP crittografato** (password scelta dall'utente) contenente:
- `data.xml` con 23 sezioni dichiarate: Anamnesi, Appuntamenti, Attività, Banche e casse, Categorie prestazioni, Colori, Documenti, Fatture, Fonte pazienti, Imprese, Listini prezzi, Magazzino, Note, Operatori, Pagamenti, Pazienti, Piani di trattamento, Poltrone, Prescrizioni, Prestazioni, Scadenze, Stato parodontale, Tipi di pagamento.
- File allegati `file_document_0`, `file_document_1`, … e documenti firmati `file_signed_document_N` (nomi senza estensione negli esempi della guida).

| Categoria | Backup | Note |
|---|---|---|
| Anagrafiche | Sì (Pazienti) [D] | |
| Agenda | Sì (Appuntamenti) [D] | |
| Cartella clinica / anamnesi | Anamnesi, Note, Prestazioni [D]; diario clinico come voce distinta non citato [N] | |
| Odontogramma | **Non elencato** come sezione; «Stato parodontale» sì [D]. Se lo stato dentale sia dentro Piani/Prestazioni è [N] | Da verificare su campione |
| Piani di cura / preventivi | Piani di trattamento [D] | |
| Fatture / pagamenti | Fatture, Pagamenti, Scadenze, Tipi di pagamento [D] | |
| Immagini | [N]: i file sono «documenti presenti nelle cartelle dei pazienti»; le radiografie importate dal software radiografico finiscono nella sezione «Doc.» del paziente (guida radiografico) → **[I]** plausibilmente incluse come `file_document_*`. Le immagini rimaste nel software radiografico locale non sono in AlfaDocs | |
| Consensi / documenti firmati | `file_signed_document_*` [D] | |

**Limite contrattuale da segnalare:** Condizioni §2.2: «L'Utente ha la possibilità di effettuare un proprio backup contenente i **dati principali**, backup che tuttavia **non sarà riproducibile**» — cioè non ripristinabile in AlfaDocs e non dichiarato integrale [D]. La guida invece afferma «Il backup contiene tutti i dati inseriti in AlfaDocs». Contraddizione da chiarire.

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** live-chat (citata nella guida), `supporto@alfadocs.com`; credenziali OAuth: `apps@alfadocs.com` (solo Elite) [D].
- **(b) Estrazione in uscita:** nessun servizio documentato. La «Migrazione Dati» delle Condizioni (§1, §3.2, §13.3) riguarda solo l'importazione **in ingresso** in AlfaDocs [D].
- **(c) Necessità:** per **scaricare il backup** la guida descrive una procedura eseguibile dall'account amministratore, senza intervento del fornitore [D, non provata]. Se quel backup basti per un'estrazione **completa** non è accertato: le Condizioni §2.2 lo descrivono come backup dei «dati principali» e l'odontogramma non compare tra le 23 sezioni di `data.xml` [D/N].

## 6. Costi e tempi
- Backup: nessun costo documentato [D]; **durata di generazione [N]**; lavoro umano stimabile in pochi passaggi (vedi §3.1) ma non misurato.
- Export fatture: asincrono, tempo [N].
- API: richiede piano Elite (prezzo [N]).

## 7. Condizioni pratiche
- ZIP cifrato con password scelta dall'utente; contenuto XML leggibile con strumenti generici (il tracciato di `data.xml` non è pubblicato — Passo 3).
- Eseguire a studio chiuso [D].
- Spazio incluso: 5 GB per studio (Condizioni §2.2) — dà un ordine di grandezza dello ZIP, non una misura.
- Disdetta: preavviso 90 giorni via PEC `alfadocs@postacertificata.com` (§14.1); blocco degli accessi alla cessazione (§14.3); cancellazione dei dati alla conclusione salvo obblighi di legge (§13.4). Nessun periodo di accesso post-cessazione documentato [N].
- DPA art. 28 (§13.5) accessibile solo in fase di registrazione: clausole di restituzione [N].

## 8. Evidenze e lacune

**Fonti (tutte consultate integralmente il 2026-12-05, via browser Playwright):**
- Guida backup — https://tutorial.alfadocs.com/scaricare-un-backup-da-alfadocs
- Fatture CSV — https://tutorial.alfadocs.com/scaricare-fatture-formato-csv
- Export TeamSystem — https://tutorial.alfadocs.com/export-dati-per-teamsystem
- Condividere/scaricare/stampare — https://tutorial.alfadocs.com/condividere-scaricare-stampare-documentazione
- Software radiografico — https://tutorial.alfadocs.com/aprire-software-radiografico
- Chiavi API — https://tutorial.alfadocs.com/gestione-delle-chiavi-api
- Developer Portal (SPA, ora letto via browser) — https://developers.alfadocs.cloud/
- Specifica OpenAPI 1.1.1 — https://app.alfadocs.com/api.html
- Condizioni di utilizzo — https://www.alfadocs.com/condizioni-di-utilizzo (§2.2, §7.3, §13.3–13.5, §14)
- Pagina prezzi — https://www.alfadocs.com/prezzi («API per integrazioni personalizzate» nel piano Elite; prezzi non leggibili)

**Confermato:** percorso del backup, password, contenuto dichiarato del pacchetto, export CSV fatture con colonne, limitazioni dell'API.
**Sconosciuto e verifica che lo chiarirebbe:**
1. Tracciato di `data.xml` e presenza dello stato dentale/odontogramma → backup su archivio di prova (account demo con dati fittizi).
2. Inclusione delle radiografie e tipo reale dei file `file_document_*` → stesso campione.
3. Significato di «dati principali» nelle Condizioni → domanda scritta al fornitore: «Il backup da Impostazioni > Studio include tutte le sezioni e tutti i file della cartella paziente, comprese immagini e odontogramma? Cosa resta escluso?».
4. Accesso al backup durante/ dopo il preavviso di disdetta → domanda: «Dopo l'invio della disdetta, fino a quando l'amministratore può generare il backup?».
5. Tempo di generazione del backup per archivi grandi → prova misurata.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** AlfaDocs Cloud, Italia, rilascio continuo (nessun numero di versione nelle guide). API: specifica 1.1.1. Campione del backup: screenshot del fornitore con file datati 29/09/2023 · **Nessuna prova svolta.**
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
> Dettaglio voluminoso (tracciato API, trascrizione del campione): [`../formati/alfadocs.md`](../formati/alfadocs.md).

### P3.1 Pacchetto e formato effettivo

| Percorso | Natura | File e struttura | Cifratura e strumenti | Evidenza |
|---|---|---|---|---|
| Backup (`Impostazioni > Studio > scarica backup`) | Dati strutturati leggibili + documenti. **Non** ripristinabile in AlfaDocs («non sarà riproducibile», Condizioni §2.2) | ZIP con struttura **piatta**: `data.xml`, `data.zip`, `file_document_N`, `file_signed_document_N` (numerazione unica, **nessuna estensione**). Nome del file: `alfadocs_<numero>_<data-ora>.zip` [C] | ZIP con password per voce scelta dall'utente; algoritmo [N]; WinRAR/WinZip/7-Zip [D] | Guida + screenshot del fornitore (file 29/09/2023; lista backup 09/11/2026) |
| API REST | Risposte JSON | OpenAPI 3.0.0 «AlfaDocs API» 1.1.1; percorsi `/api/v1/practices/{practiceId}/archives/{archiveId}/…` [S-p] | `X-Api-Key` o OAuth2; piano Elite (passo 2); 10 richieste/s | Specifica incorporata in `app.alfadocs.com/api.html`, letta integralmente |
| Fatture CSV / CSV con prestazioni | Dati strutturati (elenco fatture) | Un file CSV; colonne elencate dalla guida [S-p] | Nessuna cifratura documentata | Guida CSV |
| Fatture XML | Documenti fiscali strutturati | FatturaPA, singola o «lotto» [S-std, schema pubblico; download documentato dalla guida]; contenitore del lotto [N] | — | Guida XML; [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md) |
| Export TeamSystem | Tracciato contabile | File «compatibile con TeamSystem» [D]; tracciato [N] | — | Guida TeamSystem |

Il file di backup resta disponibile sul server per un periodo limitato: la pagina «Lista dei backup» avvisa «I backup verranno eliminati dopo 30 giorni» [C].

### P3.2 Struttura interna documentata

- **`data.xml`:** uno screenshot pubblico mostra soltanto elementi `<care_category>` con figli `<id>`, `<name>`, `<deleted>` (0/1) e `<reference>` (es. `care_category_561909`) [C]. Se ne ricava che i nomi degli elementi sono in inglese `snake_case`, che i record cancellati logicamente sono presenti con `deleted=1` e che ogni record porta un riferimento testuale composto da tipo e id. **Non visibili:** radice, codifica, nomi e campi delle altre 22 sezioni, riferimenti fra record e verso gli allegati [N]. Le 23 sezioni sono note solo per nome italiano [D].
- **`data.zip`** (dentro il backup): non descritto dalla guida; contenuto [N].
- **API 1.1.1:** entità, campi e riferimenti in [`../formati/alfadocs.md`](../formati/alfadocs.md) §2. Punti chiave [S-p]: solo l'elenco pazienti è paginato (`offset`/`limit`); fatture e transazioni si leggono **per finestre di massimo 31 giorni**; il dettaglio della singola fattura è un oggetto senza proprietà (righe non descritte); la timeline del paziente ha elementi senza schema.
- **`data.xml` e API sono tracciati distinti:** JSON `camelCase` contro XML `snake_case`, e sezioni del backup senza endpoint. Gli schemi dell'API non descrivono il backup.
- **CSV fatture:** colonne note, separatore, codifica e formati di data/importo non documentati.

### P3.3 Contenuto per categoria

| Categoria | Backup (`data.xml` + file) | API 1.1.1 | CSV fatture (colonne della guida) / XML FatturaPA |
|---|---|---|---|
| Anagrafiche | **D** (sezione Pazienti) | **S-p** (`PatientItem`, telefoni, documento d'identità) | CSV **S-p** parziale (Controparte, codice fiscale, indirizzo); XML cessionario **S-std** |
| Agenda e appuntamenti | **D** (Appuntamenti) | **S-p** (`AppointmentItem`) | — |
| Anamnesi, diario clinico, odontogramma | Anamnesi **D**; Note **D**; Stato parodontale **D**; diario come entità distinta **N**; odontogramma **N** (nessuna sezione con quel nome) | **A** (anamnesi, note, odontogramma, parodontale non descritti negli schemi pubblicati; risposta `patients/{patientId}/stream` non specificata, *rettifica in revisione passo 5*) | — |
| Prestazioni, listini, piani, preventivi | Categorie prestazioni **C** [screenshot del fornitore, file del 29/09/2023, solo `care_category`]; Prestazioni, Listini prezzi, Piani di trattamento **D** | Piani e voci di piano **S-p** (senza dente o superficie); listini e catalogo prestazioni **A** | Voci in «Descrizione» del CSV con prestazioni **S-p** parziale; righe FatturaPA **S-std** |
| Fatture, pagamenti, scadenze | Fatture, Pagamenti, Scadenze, Tipi di pagamento **D** | Testata fattura, scadenze e transazioni **S-p**; righe di fattura **non documentate** (presenza da verificare nella risposta di dettaglio `bills/{billId}`, che ha `data: object` senza proprietà *(rettifica in revisione passo 5)*) | CSV **S-p**; XML FatturaPA **S-std** (download documentato dalla guida; campi facoltativi valorizzati N); proforma e **fatture importate da un altro software esclusi dall'XML (E)** |
| Immagini, radiografie, scansioni | File allegati presenti **C** [stesso screenshot: nomi `file_document_N`], tipo **N**. Radiografie importate nella sezione «Doc.» plausibilmente tra gli allegati [I]; immagini rimaste nel software radiografico locale non in AlfaDocs (passo 2) | Come documenti del paziente (`type` `xray`/`image`, contenuto binario) **S-p**; DICOM strutturato **A** | — |
| Consensi, documenti firmati, allegati | `file_signed_document_N` **C** [stesso screenshot: solo i nomi dei file]; metadati di firma **N** | Documenti **S-p**; firma solo come `isSigned` del piano e accettazione dei termini di firma elettronica **S-p**; firmatario, data, file originale/firmato **A** | — |

La dichiarazione «Il backup contiene tutti i dati inseriti in AlfaDocs» resta in contrasto con le Condizioni §2.2 («dati principali»): nessuna categoria si considera completa solo per quella frase. I **D** del backup valgono per le 23 sezioni **nominate** dalla guida; per ciò che non vi è nominato (diario come entità distinta, odontogramma) vale **N**, non «tutti i dati».

### P3.4 Collegamenti fra dati

- **Backup:** visibili solo `id` e `reference` di un'entità. Come pazienti, appuntamenti, piani, fatture, pagamenti e allegati si riferiscano fra loro **non è documentato** [N]; non lo si ricostruisce dai nomi.
- **API [S-p]:** `patientId` in appuntamenti e piani; appuntamento → voci di piano tramite `…/appointments/{id}/entries`; voce di piano → piano solo tramite il percorso; fattura → `carePlanId`, `companyId`, `operatorId`, `counterpartItalianFiscalCode`, **nessun `patientId`** (il paziente si raggiunge dal piano o dal codice fiscale); scadenze e transazioni → `billId`; transazione → `accountId`, `paymentTypeId`; documento → paziente tramite il percorso, `folderId` senza endpoint delle cartelle.
- **Codifiche:** nessun campo dente o superficie nell'API. Stato appuntamento enumerato; stato del piano con valori non elencati (esempio `estimate`); `done`/`dateDone` per le voci. Date senza fuso orario. Importi interi nei piani e decimali in fatture e transazioni, con unità degli interi non dichiarata.
- **Firma:** nessun metadato di firma documentato oltre ai booleani citati.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato** (non dimostrano limiti dell'export):
1. **Backup recente da archivio fittizio** con almeno un paziente completo (anamnesi, odontogramma, piano accettato, fattura, incasso, radiografia, consenso firmato): elementi e campi delle 23 sezioni, riferimenti fra record e verso `file_document_N`, contenuto di `data.zip`, tipo reale degli allegati, presenza di odontogramma e codifica dei denti.
2. **Dizionario dati di `data.xml`** dal fornitore, se esiste (domanda scritta).
3. **API:** risposte di prova per `GET …/bills/{billId}` (oggetto senza schema) e `…/patients/{id}/stream`; unità degli importi interi; valori ammessi di `state` del piano.
4. **CSV fatture:** un file di esempio per separatore, codifica e formati.

**Per dimostrare un limite effettivo dell'export:**
5. Confronto fra interfaccia e backup dello **stesso** archivio fittizio: se odontogramma, immagini o metadati di firma visibili nell'app mancano dal pacchetto, il limite è provato.
6. Conferma scritta su «dati principali» (Condizioni §2.2): quali dati restano esclusi.
7. Fatture importate da un altro software: già escluse dall'XML secondo la guida [D]; se restino nel backup va verificato sul campione del punto 1.

**Fonti del passo 3:** specifica OpenAPI 1.1.1 (`app.alfadocs.com/api.html`, estratta e letta integralmente); guide `scaricare-un-backup-da-alfadocs` (testo e screenshot), `scaricare-fatture-formato-csv`, `scaricare-fattura-elettronica-xml`, `export-dati-per-teamsystem`, `aprire-software-radiografico`, tutte su `tutorial.alfadocs.com` (lette integralmente il 2026-12-05).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **parziale** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (V4, R1). Le evidenze dei passi 2 e 3 restano valide.

- **Svolto:** la specifica OpenAPI (`app.alfadocs.com/api.html`, v1.1.1) è stata riscaricata. È **identica** a quella del passo 3. È stata analizzata con lo script riproducibile [`openapi_graph.py`](../verifiche/scripts/openapi_graph.py): [output](../verifiche/output/alfadocs_openapi_graph.txt).
- **Osservato nello schema API** (documentazione, non risposte reali):
  - `patientId` esplicito solo in appuntamenti e piani di cura.
  - Fatture, transazioni, voci di piano e scadenze **non hanno un campo paziente**. La fattura si collega via `carePlanId` o tramite il codice fiscale della controparte, che non è necessariamente il paziente.
  - I documenti sono legati al paziente solo dal percorso dell'endpoint. Il loro tipo distingue `xray`, `image`, `identification` e firme.
  - **Nessun campo dente**, nessun endpoint per anamnesi, diario od odontogramma.
- **Conclusione limitata:** l'API copre anagrafica, agenda, piani, fatture, transazioni e documenti. Le categorie cliniche assenti dall'API **non** sono per questo assenti dal backup `data.xml`: schema API ≠ schema del backup.
- **Non eseguito:** nessun backup né chiamata API, perché serve un account. Prova residua: R1 (backup di un archivio di prova con il caso fittizio comune, dizionario di `data.xml`).

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (guide ufficiali e Condizioni lette integralmente; specifica OpenAPI 1.1.1 analizzata in V4; nessuna prova su account reale, R1). I tre percorsi disponibili vanno tenuti distinti: **Backup ZIP (`data.xml` + file)**, **API REST 1.1.1** e **Export contabili (CSV/XML)**.

### A. Ottenimento dei dati

- **Backup ZIP (`data.xml` + allegati):** percorso self-service documentato dalla guida ufficiale (`Impostazioni > Studio > scarica backup > Crea Backup`, con account amministratore, password di accesso e nuova password di protezione dello ZIP, eseguito a studio chiuso; il file viene generato in modo asincrono ed eliminato dal server dopo 30 giorni). Non richiede l'intervento del vecchio fornitore secondo la guida, ma va eseguito **prima della cessazione del contratto** (preavviso di disdetta 90 giorni via PEC; §14.3 prevede il blocco degli accessi alla chiusura e nessun periodo di accesso post-cessazione è documentato). Restano sconosciuti: durata di generazione per archivi grandi, comportamento esatto tra invio della disdetta e scadenza, contenuto del DPA art. 28 (accessibile solo in registrazione).
- **API REST 1.1.1:** il dentista (o chi lo assiste) può generare autonomamente `X-Api-Key`, `Practice ID` e `Archive ID` da `Impostazioni → Studio → Chiavi`, oppure usare OAuth2 (le credenziali OAuth per applicazioni richiedono contatto con `apps@alfadocs.com`). **Condizione vincolante:** le API sono riservate al **piano Elite** [D] (prezzo non pubblico). Vigono rate limit (10 req/s) e finestre massime di 31 giorni per fatture e transazioni.
- **Export contabili (CSV / CSV con prestazioni / Fatture XML / TeamSystem):** self-service da `Contabilità > Fatture > Download` (elaborazione asincrona via email/`Download`).
- **Stato verifica:** nessuno dei percorsi è stato provato operativamente su un account (R1).

### B. Possibilità di trasferimento

- **Backup ZIP (`data.xml` + allegati):** è il percorso con potenziale copertura più ampia verso una destinazione adattabile.
  - *Potenzialmente trasferibili come dati strutturati* (23 sezioni nominate dalla guida [D], ma solo `<care_category>` osservata nello screenshot del 2023 [C]): anagrafiche, agenda, anamnesi, note, stato parodontale, listini, categorie prestazioni, prestazioni, piani di trattamento, fatture, pagamenti, scadenze, prescrizioni, magazzino, operatori, poltrone, banche/casse.
  - *Come documenti storici consultabili / allegati:* `file_document_N` (documenti e plausibilmente radiografie importate in «Doc.» [I]) e `file_signed_document_N` (documenti firmati). Le estensioni dei file mancano nello screenshot 2023.
  - *Collegamenti:* lo screenshot mostra `id`, `deleted` (0/1) e `reference` (`<tipo>_<id>`), ma come i record si colleghino fra loro e agli allegati è **non verificato** [N].
  - *Non verificati (non provati esclusi):* schema di 22 sezioni su 23, contenuto di `data.zip`, presenza di diario clinico e soprattutto di **odontogramma / denti e superfici** (assenti dall'elenco delle 23 sezioni), metadati di firma elettronica, riconciliazione tra la frase della guida («tutti i dati») e le Condizioni §2.2 («dati principali»).
  - *Fuori dall'archivio AlfaDocs:* le radiografie rimaste nel software radiografico locale non importate in AlfaDocs.
  - *Condizione perché funzioni:* ispezionare un backup reale con dati fittizi (R1) per ricavare schema, collegamenti e tipo degli allegati, e disporre della password scelta dall'utente al momento della creazione dello ZIP.
- **API REST 1.1.1 (schema verificato staticamente in V4; copertura dell'intera cartella clinica non dimostrata):**
  - *Campi ed endpoint esplicitamente descritti (dati strutturati):* anagrafiche complete (con telefoni, documento d'identità, campi personalizzati), appuntamenti, **dati clinico-operativi quali piani di cura e voci/prestazioni** (senza campo dente/superficie descritto), testate fatture, scadenze (inclusi codici TS), transazioni/incassi, tabelle di supporto (operatori, poltrone, colori, conti, tipi di pagamento).
  - *Campi ed endpoint esplicitamente descritti (documenti/file binari):* documenti paziente (`xray`, `image`, `identification`, firme) tramite `…/patients/{patientId}/documents` e `…/content`.
  - *Collegamenti conservabili o ricostruibili:* `patientId` diretto in appuntamenti e piani; appuntamento ↔ voci via `…/appointments/{id}/entries`; voce → piano e documento → paziente dal percorso dell'endpoint; scadenze e transazioni → `billId`. Per le **fatture**, l'assenza di `patientId` diretto in `BillItem` **non** impedisce sempre il collegamento: è ricostruibile indirettamente tramite `carePlanId` → `CarePlanItem.patientId` per le fatture associate a un piano, oppure tramite `counterpartItalianFiscalCode` (che però identifica la controparte fiscale e non necessariamente il paziente, es. genitore di un minore o terzo pagante; restano quindi casi ambigui o fatture non legate a piano da gestire).
  - *Informazioni non descritte negli schemi pubblicati:* anamnesi, diario/note cliniche, odontogramma e campo dente sulle voci di piano, stato parodontale, listini e catalogo prestazioni, prescrizioni, magazzino, nomi delle cartelle (`folderId`), metadati completi di firma (oltre al booleano `isSigned` e all'accettazione termini).
  - *Contenuti delle risposte non specificati (da verificare sulle risposte reali, senza presumere che contengano i dati):* **righe fattura** — **non documentate; presenza da verificare nella risposta di dettaglio (`GET …/bills/{billId}`)**, che nella specifica dichiara `data: object` senza proprietà; **timeline paziente (`GET …/patients/{patientId}/stream`)** — array con elementi senza schema, da verificare sulle risposte reali per accertare se compaiano eventuali note, diario o altri eventi clinici. Non documentato non significa certamente assente, ma neppure presente.
  - *Esclusioni esplicite del fornitore:* nella specifica API non risultano esclusioni esplicite dichiarate per queste categorie (a differenza degli XML FatturaPA, da cui la guida esclude proforma e fatture importate [E]). Resta però fermo che, pur esponendo piani di cura, prestazioni e documenti/RX, **una migrazione clinica completa via API resta non dimostrata**.
  - *Condizioni perché funzioni:* piano Elite attivo, verifica su risposte reali dell'unità degli importi interi nei piani (euro vs centesimi) e dei payload `bills/{billId}` e `patients/{id}/stream`.
- **Export contabili (CSV/XML):** coprono solo fatture e dati parziali di cessionario/righe; nell'XML FatturaPA sono **esplicitamente escluse** le proforma e le **fatture importate da altro software** [E]. Utili solo come integrazione o controllo incrociato contabile, non come migrazione dell'archivio.

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Percorso Backup ZIP (`data.xml` + allegati):**
  - *Lavoro iniziale:* **medio-alto, non pienamente quantificabile prima di R1.** Il formato è aperto (ZIP cifrato + XML), ma lo schema è proprietario e non pubblicato: va ricostruito interamente da campioni reali su 23 sezioni, gestendo record cancellati logicamente (`deleted=1`), `data.zip` interno, identificazione del tipo MIME/estensione degli allegati privi di estensione, collegamento record ↔ allegati e verifica dell'eventuale codifica clinica/dentale. La decifratura dello ZIP può essere automatizzata nell'importatore chiedendo la password allo studio.
  - *Manutenzione:* **media.** Essendo un SaaS a rilascio continuo senza schema contrattualmente versionato per il backup (il campione pubblico è del 2023), modifiche silenziose a tag XML o nomi dei file possono rompere il parser.
  - *Lavoro ricorrente per studio:* **basso** una volta stabilizzato l'importatore; eventuali interventi solo per archivi molto pesanti, anomalie dati o radiografie rimaste nel software radiografico locale.
- **Percorso API REST 1.1.1 (parziale):**
  - *Lavoro iniziale:* **basso-medio.** Formato JSON aperto e specifica OpenAPI 3.0.0 pubblica; gli ostacoli concreti sono il rate limit (10 req/s), la paginazione limitata ai soli pazienti, l'estrazione a finestre di massimo 31 giorni per fatture e transazioni, la ricostruzione indiretta del paziente sulle fatture (con eccezioni da gestire), il download binario di molti allegati e le aree non specificate (`bills/{billId}`, `stream`, unità degli importi).
  - *Manutenzione:* **bassa-media** (API versionata `v1`, ma il fornitore si riserva limiti e costi futuri).
  - *Lavoro ricorrente per studio:* **molto basso** per i dati coperti, con eventuale revisione manuale dei soli casi contabili ambigui (fatture senza `carePlanId` o con controparte diversa dal paziente).
- **Percorso combinato (Backup + API/CSV):** tecnicamente possibile per colmare o incrociare i dati, ma introduce la difficoltà aggiuntiva di riconciliare entità tra due tracciati distinti (`snake_case` XML vs `camelCase` JSON).

### D. Autonomia del dentista

- **Autonomia documentata:** alta per la generazione e il download del backup ZIP (6 passaggi via browser da admin), per il download CSV/XML delle fatture e per la creazione della chiave API (solo piano Elite).
- **Autonomia verificata operativamente:** **nessuna** (nessun test su account reale, R1).
- **Autonomia plausibile dopo lo sviluppo (ancora da provare):**
  - *Percorso Backup (tutorial + esportazione + caricamento):* **molto plausibile per un utente poco esperto.** Azioni reali dello studio: accedere da admin la sera a studio chiuso → generare il backup impostando una password → attendere il completamento e scaricare lo ZIP entro 30 giorni → caricare lo ZIP sul nuovo sistema inserendo la password (evitando allo studio di decomprimere con WinRAR/7-Zip) → controllare il riepilogo e confermare. Punti in cui può servire aiuto: tempi/dimensioni di upload per studi con molti GB di immagini, rispetto della finestra prima della disdetta, recupero separato delle RX rimaste nel software radiografico locale.
  - *Percorso API (collegamento autorizzato):* **plausibile** (OAuth2 o copia guidata di API Key, `Practice ID` e `Archive ID`), ma utilizzabile solo da studi con **piano Elite** e con **copertura non dimostrata dell'intera cartella clinica** (espone piani di cura, prestazioni senza campo dente descritto e documenti/RX, mentre il resto della cartella e le righe fattura non sono documentati negli schemi pubblicati e restano da verificare nelle risposte non specificate).

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento backup | Procedura ordinaria da account admin attivo | Studio (nessun intervento del fornitore secondo la guida) | Non necessaria (documentata) |
| Ottenimento backup / dati | Chiarimento o richiesta di dati eventualmente esclusi da «dati principali», assenza credenziali admin o account già chiuso; attivazione OAuth2 app (`apps@alfadocs.com`) | Vecchio fornitore (AlfaDocs) | **Condizionata** al verificarsi del problema (o per OAuth2) |
| Caricamento e controllo | File ZIP molto grandi / upload interrotti; gestione fatture ambigue (controparte ≠ paziente); recupero separato di immagini dal software RX locale; eventuali cambi di schema in `data.xml` | Assistenza del nuovo sistema | **Condizionata** a questi casi specifici, non obbligatoria per ogni studio |

### F. Controlli, limiti e prove decisive

- **Controlli di completezza e correttezza:** confronto numerico su pazienti (filtrando `deleted=1`), appuntamenti, piani di cura e voci, totale fatturato e incassato (quadratura incrociabile con il CSV fatture scaricabile dal menu); verifica di decifratura, tipo MIME e abbinamento paziente di tutti i `file_document_N` e `file_signed_document_N`; controllo a campione su 5–10 cartelle complete (inclusi minori, fatture a terzi e piani parzialmente eseguiti).
- **Limiti/perdite residue note o non ancora smentite:** con la sola API **non è dimostrata** la copertura di anamnesi, diario/note, odontogramma/denti, stato parodontale, listini e righe fattura (non documentate negli schemi pubblicati; presenza di righe fattura ed eventuali contenuti clinici da verificare nelle risposte reali non specificate di `bills/{billId}` e `patients/{patientId}/stream`); con l'XML fatture si perdono esplicitamente proforma e fatture importate da gestionali precedenti [E]; le immagini rimaste nel software radiografico locale non sono incluse nel backup AlfaDocs; i metadati probatori delle firme elettroniche non sono garantiti.
- **Prova decisiva che può cambiare la valutazione (R1):** un backup ZIP recente generato da un account AlfaDocs popolato con il caso fittizio comune (`04_verifiche.md` §6.1), insieme all'eventuale dizionario dati di `data.xml` e a risposte di prova dell'API su `bills/{billId}` e `stream`. Permetterà di confermare se `data.xml` include odontogramma/denti, diario e collegamenti agli allegati e se il percorso self-service copre davvero l'intero archivio.
