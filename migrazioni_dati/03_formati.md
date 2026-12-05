# Migrazioni dati — Passo 3: Formati e contenuti dei dati ottenibili

**Missione:** Migrazioni dati ([`roadmap.md`](roadmap.md)) · **Base:** passo 1 [`01_censimento.md`](01_censimento.md) e passo 2 [`02_esportazione.md`](02_esportazione.md), approvati (revisione del passo 2 nel commit `2896be7`)
**Data di consultazione delle fonti:** 2026-12-05
**Stato:** CONSEGNATO, DA DISCUTERE — 24 schede, 8 checkpoint, chiusura delle lacune e revisione della rappresentazione dopo la consegna (vedi §6 e §7)

---

## 1. Domanda e perimetro

Per ogni prodotto e percorso di estrazione individuato al passo 2: che cosa contengono esattamente i file e le risposte API? Come sono organizzati e collegati i dati? Che cosa è documentato, che cosa manca, che cosa richiede un campione?

Fuori perimetro: prove operative (passo 4), fattibilità e difficoltà del trasferimento (passo 5), progettazione di importatori, formato interno di Toof, codice di Toof.

## 2. Metodo

- **Partenza dalle lacune del passo 2**, senza ripetere ricerche concluse. Per ogni prodotto si cercano specifiche, manuali, documentazione per sviluppatori, schermate e campioni pubblici del fornitore.
- **Strumenti:** `curl` e `pdftotext` su un insieme di host autorizzato per questa sessione (fonti del passo 2 con contenuti tecnici, portale FatturaPA, Sistema TS, poi `infodent.it` per i confronti di settore); ricerca web per gli altri prodotti, dove il passo 2 aveva trovato solo siti commerciali. Le immagini delle guide sono state scaricate e osservate quando mostrano file o tracciati.
- **Siti che respingono i client automatici** (es. `quadernoelettronico.it`, HTTP 999): il blocco non è stato aggirato; valgono i contenuti letti con il browser al passo 2.
- **Host aggiunti al checkpoint 7** (con approvazione dell'utente): `www.deskvibe.ai`, `gestionaledentale.it`, `www.dentus.it`, `www.treatbase.com`. I termini del sito Deskvibe vietano l'estrazione con bot o crawler: dopo aver letto la clausola non sono state scaricate altre pagine (vedi la scheda).
- **Chiusura delle lacune dopo la consegna** (2026-12-05, su richiesta dell'utente, sempre senza account, demo o contatti):
  - **Sistema TS:** letti la specifica ufficiale del servizio asincrono e lo schema XSD del kit di sviluppo ([nota](formati/fatture_xml_e_sistema_ts.md) §2).
  - **Host aggiunti all'ambiente** (con approvazione dell'utente): `imedica.it`, `www.quartex.it`, `www.dentaltrey-uno.it`, `unoblog.dentaltrey.it`, `mlsw.com`, `gipo.it`, tre host `*.andi.it` di MIND, `orisline.com`.
  - **Limiti rispettati, non aggirati:**
    - il `robots.txt` di `www.dentaltrey-uno.it` vieta la lettura ai client diversi da Google e Bing;
    - due pagine Quartex sono protette da password;
    - la guida di Gipo sulla migrazione richiede di lasciare i propri dati;
    - `orisline.com` ha risposto quasi sempre HTTP 520;
    - `quadernoelettronico.it` (Windent) continua a rispondere HTTP 999 e non è stato riprovato.
- **Confronti Infodent 8-9/2024 e 8-9/2025** (dichiarazioni dei fornitori, letti): non hanno righe su formati di export o backup. I simboli sì/no non si leggono in modo affidabile dal PDF e non sono stati usati.
- **Nessuna prova pratica:** nessun account, demo, migrazione, contatto con fornitori o studi. Un campione pubblico (es. uno screenshot del fornitore) mostra un formato, non prova l'export.
- **Tipi di fonte, sempre distinti:** letta integralmente · snippet di ricerca · dichiarazione commerciale · inferenza.
- **Codici di contenuto per categoria** (legenda rivista il 2026-12-05, vedi §7 punto 5). Ogni codice vale **per un percorso di estrazione identificato**: backup, esportazione da menu, servizio del fornitore, API, download di documenti. Non vale per l'applicazione nel suo insieme.

| Codice | Significato |
|---|---|
| **S-p** | Campi descritti dalla documentazione **del prodotto** per quel percorso (es. API AlfaDocs, colonne del CSV fatture AlfaDocs) |
| **S-std** | Il percorso produce un file dichiarato conforme a uno **standard pubblico** (FatturaPA, Sistema TS). Lo standard descrive i campi possibili, distinti in obbligatori e facoltativi, ma non dice quali il prodotto valorizzi. Non dimostra da solo che lo studio possa scaricare il file: lo dice la colonna «Ottenimento» |
| **C** | Osservato in un campione pubblico legittimo; fonte, data o versione e ambito sono indicati accanto (es. «C [screenshot del fornitore, file 2023, una sola sezione]») |
| **D** | Il fornitore dichiara la categoria inclusa **in quel percorso**, nominandola; struttura non nota |
| **Dg** | Il percorso è promesso «completo» o «con tutti i dati» senza elenco: la categoria è coperta solo dalla promessa generale e la sua inclusione non è verificata |
| **N·app** | Il dato esiste nell'applicazione o nella sua archiviazione interna (informazione di contesto); il **contenuto dell'export non è accertato**. Vale come N |
| **A** | Assente da una specifica pubblicata: la specifica non prevede il dato. Non è una dichiarazione di esclusione dall'archivio |
| **E** | Esplicitamente esclusa |
| **N** | Non accertata, cioè nessuna evidenza. «Non elencata» non significa esclusa, e una lacuna non è un'impossibilità tecnica |
| **—** | Il percorso non riguarda la categoria |

- **Regole applicate:**
  - **Dato nell'applicazione ≠ dato nell'export.** Aree a video, moduli, archivi interni di documenti e database del programma sono contesto (**N·app**) finché un percorso non li dichiara inclusi.
  - **Per i database locali** si tengono separati quattro livelli: (1) contenuto interno dichiarato; (2) possibilità documentata per lo studio di ottenere file o backup; (3) contenuto dichiarato o osservato di quei file; (4) possibilità di leggerli e interpretarli fuori dal gestionale. Le fonti coprono quasi sempre solo il primo livello, a volte il secondo.
  - **Standard ≠ file scaricabile.** La conformità di uno schema normativo non dimostra che il gestionale permetta di scaricare il file; l'invio tramite un servizio (SdI, Sistema TS, servizio del fornitore) non equivale alla disponibilità dell'XML per lo studio (vedi [`formati/fatture_xml_e_sistema_ts.md`](formati/fatture_xml_e_sistema_ts.md)).
  - Un formato generico (CSV, XML, JSON, SQL) non è un tracciato.
  - Gli schemi di un'API non descrivono un file di backup dello stesso prodotto.
  - Fatture XML, report e PDF non sostituiscono l'archivio clinico.
  - Immagini dentro l'export, riferimenti a file esterni e dati custoditi in software radiografici separati sono tre casi diversi.

## 3. Sintesi

Sintesi delle 24 schede. Ogni affermazione rimanda alla matrice (§4) e alle sezioni «Passo 3» delle schede. **Nessun export è stato provato**: i risultati descrivono che cosa è documentato, non che cosa funziona.

**1. Un solo schema pubblico di prodotto.** Fra i gestionali censiti, l'unica struttura dati pubblicata dal fornitore (**S-p**) è l'API di **AlfaDocs** (OpenAPI 3.0.0, versione 1.1.1), con identificativi e legami fra entità: `patientId`, `carePlanId`, `billId`. Negli schemi pubblicati non sono descritte entità cliniche come anamnesi, odontogramma, parodontale e note, né le righe di fattura (queste ultime da verificare nella risposta non specificata di `bills/{billId}`, così come eventuali contenuti dello `stream`, *precisazione in revisione passo 5*). Il **backup** di AlfaDocs (`data.xml` più file allegati) è un tracciato distinto dall'API. Se ne vede un campione pubblico parziale (uno screenshot), non uno schema. Per gli altri prodotti gli unici tracciati descritti sono **standard pubblici** (FatturaPA, Sistema TS: **S-std**). Descrivono i campi possibili, non quelli che il prodotto valorizza, e solo per alcuni prodotti è documentato che lo studio possa scaricare il file (punto 3).

**2. Che cosa è documentato, in cinque gruppi** (alcuni prodotti stanno in più gruppi, per variante o percorso):
- **Export complessivo promesso, con il formato nominato ma senza elenco delle entità (Dg):**
  - Open Kanino: XML + ZIP, obbligo nel DPA («tutti i propri dati»); nominati solo immagini e documenti nello ZIP;
  - Hydradent: JSON + file a parte, termini provvisori; nominati i file (radiografie, audio, PDF);
  - AlfaDocs: backup `data.xml` + file, con 23 sezioni nominate (**D**), accanto a «tutti i dati» e «dati principali»;
  - DentalManager: «formati universali»;
  - Odontia: a fine contratto, «formato elettronico di uso comune»;
  - Deskvibe: «formato aperto», solo con la garanzia dei 90 giorni.

  Le promesse sono riportate con le parole esatte nelle schede. Nessuna dimostra che ciascuna categoria sia inclusa.
- **Backup documentato come operazione dello studio, con contenuto in gran parte non elencato:**
  - XDENT [manuale ZA 2016]: contiene immagini e documenti, il resto N;
  - Windent: programma di Manutenzione, contenuto N;
  - Horizon SQL [manuale 2003]: file nominati per pazienti, agenda, contabilità, configurazione;
  - DrawDent Desktop: «archivi del gestionale» (**Dg**);
  - Dento: `Esporta dati` per la reimportazione;
  - Dentus: «procedura di backup», contenuto N.
- **Database dichiarato, senza un percorso documentato con cui lo studio ne ottenga una copia:** Dentina (backup cifrato dichiarato, chi lo esegue N), ConfiDent (database cifrato), Horizon Blue attuale (Firebird; procedura e file attuali N). Qui la presenza dei dati nel programma è solo contesto (**N·app**).

  Per nessuno dei due gruppi precedenti è documentato che i file si possano leggere fuori dal programma d'origine. Per Horizon (InterBase/Firebird) e Dento (FileMaker) il formato è noto, ma credenziali, privilegi e schema non lo sono. Per Dentina, ConfiDent e Dentus la cifratura dichiarata aggiunge una condizione. Sono lacune di evidenza, non impossibilità dimostrate.
- **Solo export parziali, fiscali o statistici:**
  - DentalOpera (XLS, tabelle statistiche);
  - DrawDent Cloud (CSV di agenda, statistiche, UDI; Prima Nota);
  - TGSpeedy (esportazioni contabili e PDF);
  - FACILE.net (Excel contabile, XML dal portale fatture, documenti Word, immagini su CD per paziente);
  - i report di XDENT, UNO, Horizon Blue;
  - gli export per il commercialista di Windent.
- **Nessun percorso documentato:** OrisDent, MIND, GipoDental, GestionaleDentale, Treatbase. DENTIX e ConfiDent hanno soltanto file fiscali FatturaPA: DENTIX li rende scaricabili al commercialista tramite il servizio web; ConfiDent non documenta il download.

**3. Copertura per categoria.**
- **Fatture:** la categoria meglio descritta, quasi sempre solo come FatturaPA (**S-std**). Lo standard fissa i campi obbligatori e lascia facoltativi, fra gli altri, codice articolo, quantità, dati di pagamento e allegati; persino il codice fiscale del cliente è facoltativo nell'XSD. Un file FatturaPA non contiene identificativi interni, denti, stato delle prestazioni né incassi effettivi, e per le prestazioni sanitarie ai privati non transita dallo SdI (vedi la [nota](formati/fatture_xml_e_sistema_ts.md)). Il download dei file è documentato in modi diversi:
  - **scaricabili dallo studio:** AlfaDocs, TGSpeedy, Dento, DrawDent Desktop, Open Kanino; DentalOpera solo per le fatture **ricevute**;
  - **scaricabili dal commercialista tramite portale o servizio:** FACILE.net (BlueNext), DENTIX (servizio web);
  - **generazione o invio documentati, download non documentato:** Horizon Blue (file per fattura, posizione N), Windent, Dentina, ConfiDent, DentalManager, Hydradent (solo B2B), Odontia (XML generati e conservati; il contratto rende esportabili «le fatture» senza nominare il formato);
  - **solo ipotesi:** XDENT, UNO, OrisDent, MIND, GestionaleDentale, Dentus.

  Quali campi facoltativi ciascun prodotto valorizzi è N per tutti.
- **Dati per il Sistema TS:** lo schema ufficiale, letto dopo la consegna, contiene solo dati fiscali per documento di spesa: codici fiscali cifrati, codice `tipoSpesa` al posto della descrizione, nessun dato clinico. **Solo Odontia** documenta il download degli XML inviati. DENTIX, FACILE.net, TGSpeedy, DrawDent Cloud e altri documentano l'invio, che non equivale a un file per lo studio. Dento e DrawDent Desktop producono file di scambio verso altri programmi, non nel tracciato ufficiale.
- **Odontogramma:** nessun export documentato ne descrive la rappresentazione. Nell'API AlfaDocs è assente (A). La notazione FDI è dichiarata **a video** da DrawDent Cloud, Deskvibe, DentalManager e Hydradent; DentalOpera usa anche zone `OS`/`AS`/`AI`/`Q1–Q4`. In nessun file in uscita è documentata.
- **Immagini:** i casi sono tre e vanno tenuti distinti.
  - **dentro l'export:** AlfaDocs (`file_document_N`), Open Kanino (ZIP), Hydradent (file a parte); dichiarato, mai descritto il collegamento ai record;
  - **riferimenti a file o archivi esterni:** Deskvibe (riferimenti DICOM), Horizon Blue («collegare file esterni»), XDENT (PACS «reference» o «copied»);
  - **software radiografico separato** (informazione di contesto, **N·app**): Dentina, DENTIX (Imagex), FACILE.net (IMAGES.net). Per FACILE.net è documentato un solo percorso: l'export «in cartella su CD» delle immagini di un paziente, con formato non nominato;
  - **immagini che possono restare fuori dal cloud:** MIND lascia scegliere quali radiografie caricare e quali tenere sul computer dello studio.

  Dento conserva probabilmente le immagini dentro i file FileMaker (inferenza). Negli altri casi «gestite nella scheda» (DrawDent, DentalOpera, TGSpeedy, DentalManager…) le immagini sono **N·app**: esistono nel programma, ma la loro estrazione non è documentata.
- **Consensi firmati:** quando sono inclusi compaiono come documenti (AlfaDocs `file_signed_document_N`; PDF in Dentina, Odontia, Hydradent). I **metadati di firma** (firma grafometrica cifrata, OTP, FEA) non sono documentati in nessun export.

**4. Collegamenti fra dati.** A parte l'API AlfaDocs, nessun export documenta identificativi o chiavi fra paziente, piano, prestazione, fattura e file. Dove dati e file escono separati (AlfaDocs, Open Kanino, Hydradent), l'indice che lega i record ai file è la prima cosa da osservare in un campione.

**5. Cinque confusioni da evitare.**
- **Dato gestito ≠ dato esportato:** l'esistenza di un'area, di un modulo o di un database con certi dati non dice che quei dati escano da un percorso documentato (**N·app**).
- **Standard ≠ file scaricabile:** uno schema FatturaPA o TS descrive un file possibile; generazione, invio e download per lo studio vanno documentati a parte, e i campi facoltativi effettivamente valorizzati restano da osservare.
- **Tracciati e servizi di importazione:** quelli pubblicati da TGSpeedy (`USERS.CSV`, `TEMPLATES.CSV`), Hydradent e DrawDent descrivono che cosa il prodotto **accetta** in ingresso, non che cosa restituisce. Lo stesso vale per i servizi di conversione **in entrata** di UNO (`conversione-dati/`), ConfiDent (modulo M-DTBS) e MIND (primo import incluso nel canone).
- **Blog dei concorrenti:** sono pieni di indicazioni sugli export *altrui* (Hydradent su OrisDent, Treatbase su AlfaDocs). Restano indizi da verificare (§7).
- **Clausole contrattuali:** «esportare tutti i dati» in un contratto (Open Kanino, Odontia, DentalManager, Hydradent) è una promessa, non una specifica (**Dg**).

**6. Che cosa serve per andare avanti.** Le lacune sono di due tipi. Le prime richiedono un **campione con dati fittizi**: trasformerebbe molti D, Dg e N·app in C, in particolare per Open Kanino, Hydradent, AlfaDocs (backup), DentalManager, Dento e DrawDent Cloud. Le seconde richiedono **documenti o risposte del fornitore**: contratti e DPA non pubblici, schemi interni, chiavi di cifratura. L'elenco è al §5.

## 4. Matrice comparativa

Colonne di contenuto: **Anag.** anagrafiche · **Agenda** · **Clin.** anamnesi, diario, odontogramma · **Prest.** prestazioni, listini, piani, preventivi · **Fatt.** fatture, pagamenti, scadenze · **Img** immagini e radiografie · **Cons.** consensi, documenti firmati, allegati.

Ogni riga è **un percorso**, e i codici valgono solo per quel percorso (legenda al §2). Le colonne «Ottenimento dallo studio» e «Lettura fuori dal programma» tengono separati il file e il suo contenuto. Le righe marcate «contesto» non sono percorsi: dicono che il dato esiste nel programma (**N·app**). Dove una cella ha valori diversi per sottocategorie, la scheda li separa.

| Prodotto / variante | Percorso | Ottenimento dallo studio | Formato e struttura nota | Lettura fuori dal programma | Anag. | Agenda | Clin. | Prest. | Fatt. | Img | Cons. | Collegamenti documentati | Scheda |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| AlfaDocs — Cloud | Backup | Download da `Impostazioni > Studio`; file cancellato dopo 30 giorni [D, C] | ZIP piatto: `data.xml`, `data.zip`, `file_document_N`, `file_signed_document_N` senza estensione. C [screenshot del fornitore, file 29/09/2023]: solo `care_category` (`id`, `name`, `deleted`, `reference`); 23 sezioni nominate | ZIP con password dell'utente; XML senza schema pubblico; non ripristinabile in AlfaDocs | D | D | D (anamnesi, note, parodontale); diario, odontogramma N | C (categorie, stesso screenshot) / D | D | C (nomi `file_document_N`, stesso screenshot); tipo N | C (nomi `file_signed_document_N`); metadati N | Non documentati | [scheda](schede/alfadocs.md#passo-3--formati-e-contenuti) · [dettaglio](formati/alfadocs.md) |
| AlfaDocs — Cloud | API 1.1.1 | Chiave API o OAuth2; piano Elite | JSON, OpenAPI 3.0.0: **S-p**; fatture e transazioni per finestre di 31 giorni | Sì (schema pubblico) | S-p | S-p | A *(risposta `stream` non specificata, rev. passo 5)* | S-p (piani e voci, senza dente); listini A | S-p (testata, scadenze, transazioni); righe N *(da verificare in `bills/{billId}`, rev. passo 5)* | S-p (come documenti) | S-p (`isSigned`); metadati A | `patientId` in appuntamenti e piani; fattura → `carePlanId` (nessun `patientId`); scadenze e transazioni → `billId` | idem |
| AlfaDocs — Cloud | CSV / XML fatture | Download da menu [D] | CSV con colonne della guida (**S-p**); FatturaPA (**S-std**) | Formati aperti; separatore e codifica N | S-p parziale / S-std | — | — | S-p parziale / S-std (righe) | S-p / S-std; proforma e fatture importate escluse dall'XML (E) | — | — | Piano e codice fiscale nel CSV | idem |
| XDENT — Locale [manuale ZA 2016] | Backup da menu | Da menu, cartella con data e ora [D-ZA] | Formato N | N | N | N | N | N | N | D («image» nel ripristino parziale) | D («documents») | Non documentati | [scheda](schede/xdent.md#passo-3--formati-e-contenuti) |
| XDENT — Locale [ZA] | Report ed elenchi | Da menu [D-ZA] | Excel; ricevute HTML/Text/CSV/Excel; elenco pazienti (formato N); capitolo report «Pending» | Formati aperti, colonne N | D | D | D (report anamnesi, aggregato); odontogramma N | N | D | — | — | — | idem |
| XDENT — Cloud / Locale [IT] | Servizio CGM (art. 8.4–8.5) | Consegna del fornitore: interscambio e app di sola lettura (Cloud); copie di backup (Locale) [D-IT] | Formato N | App CGM di sola lettura (Cloud); altro N | Dg | Dg | Dg | Dg | Dg | N | N | — | idem |
| XDENT — [IT] | XML fatture | Generazione [I]; download N | FatturaPA (**S-std**) | Formato aperto | S-std (cessionario) | — | — | S-std (righe) | S-std | — | — | Solo codice fiscale/nominativo | idem |
| OrisDent — Q / Air / Evo | Nessun percorso documentato | — | — | — | N | N | N | N | N (FatturaPA [I]) | N | N | — | [scheda](schede/orisdent.md#passo-3--formati-e-contenuti) |
| Windent — Desktop/LAN, Quaderno Online | Backup di Manutenzione | Programma di Manutenzione [D] | Formato N (build storiche Visual FoxPro [I]) | N | N | N | N | N | N | N | N | — | [scheda](schede/windent.md#passo-3--formati-e-contenuti) |
| Windent | Export RX (singolo paziente); sync calendario e rubrica | Da menu, per paziente; sincronizzazione [D] | File N | N | D | D | D («dati clinici») | N | — | D | — | — | idem |
| Windent | Export commercialista; XML fatture; Backup Immagini e Documenti | Flussi configurati dall'assistenza; XML generati (download N); copia di file [D] | Tracciati per 13 programmi contabili, CSV/XLS su misura; FatturaPA (**S-std**); copia di file | Tracciati N; file in formato originale [I] | S-std (cessionario) | — | — | S-std (righe) / D (documenti) | D (flussi) / S-std | D (copia) | D (copia) | Associazione file–paziente N | idem |
| UNO — Desktop/LAN | Report My Business Cloud | Export dei report [D] | «Principali formati standard», N | N | D (analisi) | D (analisi) | D (riepilogo cartella; contenuto N) | D (aggregati) | D | N | N | — | [scheda](schede/uno.md#passo-3--formati-e-contenuti) |
| ConfiDent — desktop e X (cloud) | Solo FatturaPA (servizio MiaFatturaElettronica) | Download N; il database cifrato non è un percorso documentato | FatturaPA (**S-std**) | Database: N | N | N | N | N | S-std (download N) | N | N | — | [scheda](schede/confident.md#passo-3--formati-e-contenuti) |
| Horizon SQL storico [manuale 2003] | Backup compresso / copia dei file | Utilità di sistema dello studio [D-2003] | `.gbk` (backup InterBase) o file `.gdb`: `config.gdb`, file pazienti, agenda, contabilità | InterBase/Firebird; utility di terzi per i `.gbk` [D-2003]; credenziali e schema N | D | D | N (contenuto dei file pazienti non dettagliato) | N | D | N (non elencate) | N | Solo descrittivi | [scheda](schede/caes_horizon_studiod.md#passo-3--formati-e-contenuti) |
| Horizon Blue attuale | Database Firebird 2.5/5 (contesto) | Procedura e file attuali N | Nomi e file attuali N | N | N·app | N·app | N·app (sondaggi «nel file pazienti») | N·app | N·app | N·app («collegare file esterni») | N·app | Solo descrittivi | idem |
| Horizon Blue | Riepiloghi; XML fatture; documenti firmati | Da menu; un XML per fattura emessa (posizione N); cartella dedicata [D] | Excel, testo, XML, HTML; FatturaPA (**S-std**) | Formati aperti, colonne N | D / S-std | N | D (statistiche) | D / S-std | D / S-std | D (immagini firmate, se configurato) | D (cartella dedicata; firma N) | — | idem |
| Studio D | Riepiloghi PDF | Da menu, anche via e-mail [D] | PDF; motore del database non dichiarato | Documento | N | N | N | N | D (PDF) | N | N | — | idem |
| FACILE.net — on-premise / Remote App / Windows 365 | Export Excel di contabilità e magazzino | Da programma [D] | Excel, colonne N | Formato aperto | D (movimenti per cliente; anagrafica completa N) | — | — | — | D (bilanci, registri, scadenzari) | — | — | — | [scheda](schede/facile_net.md#passo-3--formati-e-contenuti) |
| FACILE.net | XML fatture dal portale BlueNext | Download del commercialista, in sola lettura [D] | FatturaPA (**S-std**) | Formato aperto | S-std (cessionario) | — | — | S-std (righe) | S-std (emesse e ricevute) | — | — | Solo codice fiscale/nominativo | idem |
| FACILE.net | Documenti Word; IMAGES.net export su CD | Generazione dei documenti; immagini di un paziente su CD [D] | Word; immagini in formato N | Documento | — | — | — | D (preventivi, documento) | D (fatture, estratti conto, documento) | D (per paziente) | D (consensi, documento) | — | idem |
| FACILE.net | Contesto: aree di analisi, MEMORIA ISO, invio TS | Export delle aree N; estrazione in blocco di MEMORIA ISO N; invio TS senza file per lo studio | File archiviati in 14 formati elencati (contesto) | N | N·app | N·app (richiami) | N·app (attività clinica; anamnesi archiviata) | N·app | N·app | N·app | N·app (firmati grafometrici) | File legati alla scheda nell'app; su disco N | idem |
| DENTIX — 16.03 | FatturaPA tramite servizio web; invio TS | XML scaricabili dal commercialista tramite il servizio [D]; file TS per lo studio N | FatturaPA (**S-std**); messaggio TS (**S-std**) | Formato aperto (FatturaPA) | N | N | N | N | S-std (FatturaPA); TS: file N | N·app (modulo Imagex) | N | — | [scheda](schede/dentix.md#passo-3--formati-e-contenuti) |
| Dentina — desktop/LAN | Backup del database (cifrato) | Backup dichiarato; chi lo esegue e se lo studio lo ottiene N | SQL Server Express / MS SQL Server; schema N | N (cifratura di livello N) | N (N·app) | N (N·app) | N (N·app) | N (N·app) | N (N·app) | N (N·app; radiografie plausibilmente nei software collegati [I]) | N (N·app) | — | [scheda](schede/dentina.md#passo-3--formati-e-contenuti) |
| Dentina | Collegamenti (GDT/VDDS/HL7/DICOM; contabilità); XML | Interfacce per paziente; flussi contabili; XML (salvataggio N) [D] | Interfacce standard; tracciati contabili N; FatturaPA (**S-std**) | Verso programmi terzi | D (verso apparecchi) | — | — | D (prescrizione RX) / S-std | D (flussi) / S-std | — | N (PDF firmati: N·app) | — | idem |
| MIND — cloud | Nessun percorso documentato | — | — | — | N | N | N | N | N (FatturaPA [I]) | N (radiografie anche solo in locale: N·app) | N | — | [scheda](schede/mind.md#passo-3--formati-e-contenuti) |
| GipoDental / GipoNext — cloud | Nessun percorso documentato («portabilità» generica) | — | — | — | N | N | N | N | N | N | N | — | [scheda](schede/gipodental.md#passo-3--formati-e-contenuti) |
| DentalOpera NEXT — cloud | Download parziali (guide 2019, conferma in NEXT N) | Pulsanti di download [D, 2019] | XLS richiami e magazzino; tabelle statistiche e «file con le specifiche» delle fatture (formato N); ZIP di XML delle fatture **ricevute** (**S-std**) | Formati aperti, colonne N | D («export analitico pazienti», contenuto N) | D (statistica aggregata) | N (struttura a video: N·app) | D (statistica piani) | D parziale; XML ricevute S-std | N (N·app) | N (N·app) | Solo nell'interfaccia | [scheda](schede/dentalopera.md#passo-3--formati-e-contenuti) |
| Dento — FileMaker (Mac/Windows) | `Esporta dati` per la reimportazione in Dento | Comando documentato [D, forum] | 29–34 `temp*.fmp12` (`.fp7` fino a Dento 5); tabelle e campi N | FileMaker Pro con account e privilegi; amministrazione non concessa (2015); resto N | D | Dg | D (scheda dentale, ortodontica, piani); anamnesi, diario Dg | D | Dg | N (inferenza: interne ai file) | N | — | [scheda](schede/dento.md#passo-3--formati-e-contenuti) |
| Dento | XML fatture; Excel 730; elenco fatture | Un XML per fattura in una cartella sul desktop; Excel sulla scrivania [D] | FatturaPA (**S-std**); Excel 730 (colonne N) | Formati aperti | Lista pazienti in Excel E *(forum 2015; 6.9.8 N, rev. passo 5)* | — | — | S-std (righe) | S-std + D (Excel 730; elenco senza anagrafica) | — | — | — | idem |
| DrawDent Desktop | Backup degli archivi | Backup dello studio su disco, rete o cartella [D] | Formato N | N | Dg | Dg | Dg | Dg | Dg | Dg | Dg | — | [scheda](schede/drawdent.md#passo-3--formati-e-contenuti) |
| DrawDent Desktop | XML; Excel; PDF | XML da caricare sul portale; Excel TS e UDI; PDF [D] | FatturaPA (**S-std**); Excel per ANDI Brain (colonne N); PDF | Formati aperti, colonne N | — | — | D (PDF di cartelle e odontogrammi) | D (PDF di piani e preventivi) | S-std + D (Excel TS, ricevute PDF) | — | D (PDF dei consensi) | — | idem |
| DrawDent Cloud | Export filtrati | Da menu [D] | CSV agenda, statistiche prestazioni e UDI; Prima Nota in formato Excel; PDF | Formati aperti, colonne N | N | D (CSV) | D (PDF di diario e note); dati strutturati N | D (CSV aggregato; preventivi PDF) | D (Prima Nota); fatture N | N (N·app) | N (N·app) | Solo nell'interfaccia | idem |
| TGSpeedy — client Windows, dati presso il fornitore | Esportazioni contabili; stampe; conservazione sostitutiva | Maschera di export: C [screenshot del fornitore, 12/2019]; PDF in cartella; conservazione: download N | XML FatturaPA emessi e ricevuti (**S-std**) + metadati SdI; file fiscali; PDF; tracciati CSV solo **in ingresso** (**S-p**) | Formati aperti | N | D (Google Calendar, futuri) | N (N·app) | N | S-std + D (PDF, file fiscali); TS: file N | N (N·app) | N | Solo nel modello interno | [scheda](schede/tgspeedy.md#passo-3--formati-e-contenuti) |
| Dentus — Java, database su PC/NAS/cloud | Backup dichiarato | «procedura di backup» [D] | Motore SQL e formato N | N; campi cifrati per i pazienti senza consenso [D] | N | N | N | N | N (FatturaPA [I]) | N | N | — | [scheda](schede/dentus.md#passo-3--formati-e-contenuti) |
| Open Kanino — cloud | Export autonomo da `Impostazioni → Account` (**obbligo nel DPA**) | Self-service [D, contratto] | Tabelle in XML + immagini e documenti in ZIP; struttura e schema N | Formati aperti, schema N | Dg | Dg | Dg (anamnesi, diario); odontogramma N | Dg | Dg + S-std (FatturaPA esportabile) | D (ZIP) | D (documenti); dati di firma N | Nell'export N | [scheda](schede/open_kanino.md#passo-3--formati-e-contenuti) |
| Deskvibe Dental AI Suite — cloud | Riesportazione assistita (solo garanzia 90 gg) | Servizio del fornitore [D] | «Formato aperto e strutturato» non nominato | N | Dg | Dg | Dg | Dg | Dg | Dg | Dg | — | [scheda](schede/deskvibe.md#passo-3--formati-e-contenuti) |
| Deskvibe | Export contabili; Google Calendar; report dell'agente AI | Da programma [D] | Tracciati contabili N; Excel/PDF ad hoc | N | N | D (Google Calendar) | N (N·app) | N | D (export contabili) | N (riferimenti DICOM: N·app) | N | — | idem |
| odontia.cloud — cloud | Export autonomo durante il contratto | Funzioni del servizio [D, contratto]; download degli XML TS [D] | PDF dei documenti; FatturaPA (**S-std**); XML TS (**S-std**) | Formati aperti | N | N | D (PDF) | N | D (fatture, formato N) + S-std (FatturaPA; TS scaricabili) | N | D (PDF) | — | [scheda](schede/odontia.md#passo-3--formati-e-contenuti) |
| odontia.cloud | Export su richiesta entro 90 gg dalla cessazione | Servizio del fornitore [D, contratto] | «formato elettronico di uso comune» | N | Dg | Dg | Dg | Dg | Dg | Dg | Dg | — | idem |
| GestionaleDentale.it / GesDent — cloud | Nessun percorso documentato (rinvio alla demo) | — | — | — | N | N | N | N | N (FatturaPA [I]) | N | N (PDF [I]) | — | [scheda](schede/gestionaledentale_gesdent.md#passo-3--formati-e-contenuti) |
| DentalManager — cloud | Export previsto dal contratto (§2.1) e dalla FAQ; PDF; XML | Self-service dichiarato [D] | «Formati file universali / standard» non nominati; PDF di piani e preventivi; FatturaPA (**S-std**, download N) | N | Dg | Dg | Dg | Dg + D (PDF) | Dg + S-std | Dg | Dg | — | [scheda](schede/dentalmanager.md#passo-3--formati-e-contenuti) |
| Hydradent — cloud (termini provvisori) | Export totale (Termini §6: «richiedere»; DPIA: «self-service»); export per paziente | Modalità non accertata | JSON + file a parte; PDF di cartelle e fatture; FatturaPA solo B2B (**S-std**); schema citato come documento interno | N (schema non pubblico) | Dg | Dg | Dg + D (PDF cartelle) | Dg | Dg + D (PDF) + S-std (B2B) | D (file a parte) | D (file); dati di firma N | Collegamento JSON → file N | [scheda](schede/hydradent.md#passo-3--formati-e-contenuti) |
| Treatbase — cloud | Nessun percorso documentato | — | — | — | N | N | N | N | N | N | N | — | [scheda](schede/treatbase.md#passo-3--formati-e-contenuti) |

## 5. Evidenze da acquisire nel passo 4

Elenco consolidato dalle sezioni P3.5 delle schede. Nessuna di queste attività è stata svolta: spettano al passo 4. Vincoli da mantenere: solo **dati fittizi**, nessun archivio reale di pazienti, nessuna credenziale pubblicata. Le priorità indicano quanto ciascuna evidenza ridurrebbe l'incertezza sul formato, non un giudizio sui prodotti.

**A. Export da account o prova cloud con dati fittizi.** Un caso di prova uguale per tutti: un paziente con anamnesi, odontogramma, piano accettato, fattura, incasso, radiografia, consenso firmato.

| Priorità | Prodotto | Che cosa osservare | Requisito |
|---|---|---|---|
| Alta | Open Kanino (FREE) | Export da `Impostazioni → Account`: tabelle XML e schema, struttura dello ZIP, riferimenti record → file, odontogramma, firme; «dati principali» o tutto | Registrazione gratuita |
| Alta | Hydradent | Export totale e per paziente: file JSON e schema, archivio dei file, chiavi di collegamento, modalità (self-service o a richiesta) | Prova di 30 giorni senza carta |
| Alta | AlfaDocs | Backup: le 23 sezioni di `data.xml`, `data.zip`, tipo reale degli allegati; confronto app/backup per odontogramma, immagini e firme; separatore e codifica del CSV fatture; risposte API mancanti (`bills/{billId}`, `stream`) | Account di prova |
| Media | DentalManager | Nomi dei «formati universali», entità, DICOM originali, consensi | Prova di 30 giorni |
| Media | DrawDent Cloud | Colonne dei CSV (agenda, statistiche, UDI) e della Prima Nota; esistenza di export di anagrafiche e piani | Prova di 30 giorni |
| Media | Odontia | Funzioni di export reali, formati di report e fatture, XML TS | Prova di 7 giorni con carta |
| Media | GipoDental, GestionaleDentale | Funzioni di export e formati (GestionaleDentale rimanda esplicitamente alla demo) | Prova o demo |
| Bassa | DentalOpera NEXT, Deskvibe, MIND, Treatbase | Pulsanti attuali e colonne (DentalOpera); export oltre la garanzia (Deskvibe); funzioni di export (MIND, Treatbase) | Demo su richiesta o con verifica del fornitore |

**B. Installazioni locali con dati fittizi.**

| Priorità | Prodotto | Che cosa osservare |
|---|---|---|
| Alta | Dento (download gratuito) | `Esporta dati`: elenco dei `temp*.fmp12`, tabelle e campi con FileMaker Pro, privilegi dell'account dello studio, immagini nei campi contenitore |
| Alta | Horizon Blue (demo pubblica) | File Firebird attuali, utility di salvataggio, leggibilità con strumenti Firebird generici, posizione di immagini e firmati; Studio D a parte |
| Media | ConfiDent (demo di 30 giorni) | File del database e cifratura, menu di stampa ed export |
| Media | DrawDent Desktop, XDENT (edizione italiana), Windent, Dentus, FACILE.net, Dentina, UNO | Formato del backup, motore e cifratura, export di report ed elenchi, dove stanno le immagini (dentro il backup, file esterni, software radiografico) |

**C. Documenti e risposte scritte dei fornitori** (da chiedere nel passo 4 o 5, secondo la roadmap):
- **Contratti SaaS e DPA non pubblici:** Deskvibe, GestionaleDentale, Treatbase, DentalOpera, MIND, GipoDental, OrisDent (licenza Q, SaaS Air), TGSpeedy, Dentus.
- **Schemi e dizionari dati:** `data.xml` di AlfaDocs; schema XML di Open Kanino; `docs/PROJECT_OVERVIEW.md` di Hydradent; tracciato del servizio art. 8.5 di XDENT; schema Firebird di Horizon.
- **API:** documentazione di Hydradent, Deskvibe, Treatbase, GipoDental.
- **Cifratura e accesso:** chiavi e possibilità di export decifrato per Dentina, ConfiDent, Dentus; credenziali FileMaker per Dento.
- **Verifica di affermazioni di terzi:** menu di export di OrisDent citato da Hydradent (§7).

**D. Fonte normativa:** il tracciato ufficiale del Sistema TS è stato letto dopo la consegna ([nota](formati/fatture_xml_e_sistema_ts.md) §2). Resta non descritto il CSV del servizio «Report mensile» (colonne e valori di `tipoEstrazione`), che servirebbe solo se al passo 5 si volesse ricostruire lo storico TS dal portale.

## 6. Avanzamento

Ordine e raggruppamento dei checkpoint come al passo 2.

| Checkpoint | Prodotti | Stato | Commit |
|---|---|---|---|
| 1 | AlfaDocs, XDENT, OrisDent | Completato | `07e10f7` |
| 2 | Windent, UNO, ConfiDent | Completato | `aa367d6` |
| 3 | Horizon Blue/Studio D, FACILE.net, DENTIX | Completato | `b947baa` |
| 4 | Dentina, MIND, GipoDental | Completato | `11d0f72` |
| 5 | DentalOpera, Dento, DrawDent | Completato | `764f943` |
| 6 | TGSpeedy, Dentus, Open Kanino | Completato | `314e3af` |
| 7 | Deskvibe Dental, Odontia, GestionaleDentale/GesDent | Completato | `ca30c03` |
| 8 | DentalManager, Hydradent, Treatbase + chiusura (sintesi, evidenze per il passo 4) | Completato | `e2490b7` |
| Dopo la consegna | Lacune: Sistema TS, FACILE.net, DENTIX, UNO, ConfiDent, MIND, GipoDental, OrisDent | Completato nei limiti indicati in §2 | `8418065` |
| Revisione mirata | Rappresentazione delle evidenze: legenda, matrice, sintesi, schede, nota FatturaPA/TS (§7 punto 5) | Completata; nessuna nuova ricerca | (questo commit) |

**Ricerche incomplete aperte** (aggiornate dopo la chiusura delle lacune):
- **XDENT:** nessuna fonte italiana sul formato.
- **OrisDent:** area clienti riservata; `orisline.com` quasi sempre in errore 520.
- **Windent:** sito che respinge i client automatici (HTTP 999), area «Riservato».
- **UNO:** sito del prodotto escluso dal `robots.txt`, nessuna documentazione tecnica sul blog.
- **ConfiDent:** nessuna documentazione di export; moduli del fornitore letti.
- **CAES:** schema Firebird non pubblicato; Studio D senza motore dichiarato.
- **FACILE.net:** sito letto; motore del database ed export completo non descritti.
- **DENTIX:** sito letto; pagine tecniche protette da password, database e backup non descritti.
- **Dentina:** livello della cifratura non documentato.
- **MIND:** DPA non pubblico; nessuna FAQ sull'export in uscita.
- **GipoDental:** nessun help center pubblico; guida sulla migrazione dietro modulo di contatto.
- **DentalOpera:** colonne degli XLS e conferma dei pulsanti in NEXT non verificabili senza account.
- **Dento:** tabelle FileMaker e privilegi non pubblicati.
- **DrawDent:** formato del backup Desktop non dichiarato; pagina di confronto non riscaricata (connessione interrotta).
- **TGSpeedy:** scaricabilità del pacchetto di conservazione ed export delle griglie non documentati.
- **Dentus:** motore e backup non dichiarati.
- **Open Kanino:** schema XML e struttura dello ZIP non pubblicati; export non provato senza account.
- **Deskvibe:** ToS SaaS non pubblici; letture automatiche interrotte per la clausola anti-bot del sito.
- **Odontia:** formati di «report» e dell'export a fine contratto non nominati.
- **GestionaleDentale:** il fornitore rimanda alla demo.
- **DentalManager:** «formati universali» non nominati.
- **Hydradent:** schema solo interno, API non documentate, termini provvisori.
- **Treatbase:** nessun documento tecnico o contrattuale pubblico.
- **Sistema TS:** colonne del CSV «Report mensile» non descritte nel kit.

Le lacune che restano richiedono account, demo o risposte dei fornitori, cioè il passo 4.

## 7. Correzioni e segnalazioni

Nessun errore dei passi 1 e 2 è stato trovato in modo da richiedere una correzione. Il censimento approvato e il passo 2 non sono stati modificati. I punti 1–4 sono segnalazioni sui passi precedenti; il punto 5 corregge la rappresentazione di questo passo 3.

1. **OrisDent, indizio di terzi.** Il blog di Hydradent (07/05/2026) descrive un menu `Strumenti → Esportazione dati → CSV o XML` di OrisDent. Non indica variante e versione e non è confermato dal fornitore. Il passo 2 («nessuna procedura pubblicamente documentata» dal fornitore) resta corretto. L'indizio è annotato nella scheda e va verificato nel passo 4.
2. **Hydradent, discrepanza interna del fornitore.** La FAQ cita una «procedura di emergency export documentata nei termini di servizio», ma i Termini del 29/09/2026 contengono solo la frase del §6. La DPIA parla di export «self-service», i Termini di «richiedere». Il passo 2 aveva già segnato la modalità come non accertata.
3. **TGSpeedy, completamento.** Le voci della maschera «Esportazioni contabili», indicate come non note al passo 2, risultano da uno screenshot del fornitore e sono tutte fiscali o contabili. È un'aggiunta, non una correzione.
4. **Dentus, metodo.** Nel checkpoint 6 la sezione è stata scritta senza poter rileggere `dentus.it`. Nel checkpoint 7, dopo l'aggiunta dell'host, le frasi citate sono state confermate.

5. **Revisione della rappresentazione (2026-12-05, dopo la consegna).** Nella prima stesura alcune celle attribuivano a un export dati visti soltanto nell'applicazione, o davano per scaricabili file descritti solo da uno standard. Non è cambiata nessuna evidenza: è cambiato come la si rappresenta.
   - **Legenda (§2):**
     - **S** diviso in **S-p** (schema del prodotto) e **S-std** (standard pubblico);
     - aggiunti **Dg** (promessa generica di completezza) e **N·app** (dato nell'applicazione, export non accertato);
     - **C** sempre con fonte e data;
     - matrice con le colonne «Ottenimento dallo studio» e «Lettura fuori dal programma».
   - **FACILE.net:** anagrafiche, richiami e attività clinica passano da D a **N·app**: le aree di analisi esistono, ma nessuna fonte dice che escano su file. Lo stesso vale per i file archiviati in MEMORIA ISO. Restano D o S-std, ciascuno nel proprio percorso:
     - Excel contabile;
     - XML dal portale BlueNext, per il commercialista;
     - documenti Word;
     - immagini su CD per paziente.

     L'invio TS sincrono non produce un file per lo studio.
   - **Dentina:** da D a **N·app** per tutte le categorie del database. È documentato solo che esista un backup cifrato, non che lo studio lo ottenga, che cosa contenga o che sia leggibile fuori dal programma. La scheda separa i quattro livelli.
   - **Horizon Blue attuale:** da D a **N·app**. Il manuale 2003 (Horizon SQL) documenta il backup e i suoi file, ma non si estende alla versione attuale. Nella riga 2003, cartella clinica e prestazioni passano da D a N, perché il manuale non dettaglia il contenuto dei file pazienti.
   - **DrawDent:** il backup Desktop passa da D a **Dg** («archivi del gestionale»). Immagini e consensi «archiviati nella scheda» passano da D a **N·app**, sia nel Desktop sia nel Cloud.
   - **Promesse generiche → Dg:**
     - Open Kanino: tabelle XML; restano D immagini e documenti nello ZIP;
     - Hydradent: JSON; restano D i file a parte e i PDF;
     - DentalManager;
     - Odontia, a fine contratto;
     - servizi CGM di XDENT;
     - Deskvibe, solo garanzia;
     - Dento: agenda, anamnesi, diario e fatture nell'`Esporta dati`.
   - **FatturaPA e Sistema TS:**
     - tutte le celle **S** riferite a questi standard diventano **S-std**;
     - la [nota](formati/fatture_xml_e_sistema_ts.md) distingue campi obbligatori e facoltativi (nell'XSD FatturaPA anche il codice fiscale del cliente è facoltativo), oltre a generazione, invio e download;
     - DENTIX passa da «S (FatturaPA, TS)» a FatturaPA S-std scaricabile dal commercialista, con file TS per lo studio N;
     - solo Odontia documenta il download degli XML TS.
   - **Altre celle in N·app:** il contesto clinico in DentalOpera, Deskvibe, TGSpeedy, DentalManager, ConfiDent e MIND, e il modulo immagini di DENTIX. Il codice equivale a N.
   - **Nessuna lacuna è stata trasformata in impossibilità tecnica.**
