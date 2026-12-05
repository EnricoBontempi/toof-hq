# Migrazioni dati — Passo 3: Formati e contenuti dei dati ottenibili

**Missione:** Migrazioni dati ([`roadmap.md`](roadmap.md)) · **Base:** passo 1 [`01_censimento.md`](01_censimento.md) e passo 2 [`02_esportazione.md`](02_esportazione.md), approvati (revisione del passo 2 nel commit `2896be7`)
**Data di consultazione delle fonti:** 2026-12-05
**Stato:** CONSEGNATO, DA DISCUTERE — 24 schede, 8 checkpoint, più una chiusura delle lacune dopo la consegna (vedi §6)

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
- **Codici di contenuto per categoria:**

| Codice | Significato |
|---|---|
| **S** | Descritta mediante campi o schema documentato |
| **C** | Osservabile in un campione pubblico legittimo |
| **D** | Dichiarata inclusa, senza struttura nota |
| **A** | Assente da una specifica pubblicata: la specifica non prevede il dato. Non è una dichiarazione di esclusione dall'archivio |
| **E** | Esplicitamente esclusa |
| **N** | Non accertata («non elencata» non significa esclusa) |

- **Regole applicate:** un formato generico (CSV, XML, JSON, SQL) non è un tracciato; gli schemi di un'API non descrivono un file di backup dello stesso prodotto; fatture XML, report e PDF non sostituiscono l'archivio clinico (vedi [`formati/fatture_xml_e_sistema_ts.md`](formati/fatture_xml_e_sistema_ts.md)); immagini dentro l'export, riferimenti a file esterni e dati custoditi in software radiografici separati sono tre casi diversi.

## 3. Sintesi

Sintesi delle 24 schede. Ogni affermazione rimanda alla matrice (§4) e alle sezioni «Passo 3» delle schede. **Nessun export è stato provato**: i risultati descrivono che cosa è documentato, non che cosa funziona.

**1. Un solo schema pubblico.** Fra i gestionali censiti, l'unica struttura dati pubblicata è l'API di **AlfaDocs** (OpenAPI 3.0.0, versione 1.1.1), con identificativi e legami fra entità: `patientId`, `carePlanId`, `billId`. Anche lì mancano entità cliniche (anamnesi, odontogramma, parodontale, note) e le righe di fattura. Il **backup** di AlfaDocs (`data.xml` più file allegati) è un tracciato distinto dall'API. Se ne vede un campione pubblico parziale (uno screenshot), non uno schema. Per tutti gli altri prodotti, l'unico tracciato normato è **FatturaPA**.

**2. Che cosa è documentato, in quattro gruppi** (alcuni prodotti stanno in più gruppi, per variante o percorso):
- **Export completo dichiarato, con il formato nominato ma senza schema:**
  - Open Kanino: XML + ZIP, obbligo nel DPA;
  - Hydradent: JSON + file a parte, termini provvisori;
  - AlfaDocs: backup `data.xml` + file;
  - DentalManager: «formati universali»;
  - Odontia: PDF dei documenti, fatture e report durante il contratto, formato di uso comune a fine contratto;
  - Deskvibe: «formato aperto», legato alla garanzia dei 90 giorni.

  In ognuno manca l'elenco delle entità. La formula contrattuale va letta con attenzione: Open Kanino e AlfaDocs parlano anche di «dati principali».
- **Backup o database proprietario, ripristinabile nel programma d'origine:**
  - XDENT;
  - Windent;
  - Horizon (InterBase/Firebird `.gdb`/`.gbk`);
  - Dentina (SQL Server, dichiarato cifrato);
  - ConfiDent (dichiarato cifrato);
  - Dento (file FileMaker `temp*.fmp12`, accesso legato all'account);
  - DrawDent Desktop;
  - Dentus (SQL, cifratura dei pazienti senza consenso).

  Non è documentato che altri programmi possano leggerli. Cifratura, credenziali e privilegi decidono la leggibilità prima ancora del formato.
- **Solo export parziali, fiscali o statistici:**
  - DentalOpera (XLS, tabelle statistiche);
  - DrawDent Cloud (CSV di agenda, statistiche, UDI; Prima Nota);
  - TGSpeedy (esportazioni contabili e PDF);
  - i report di XDENT, UNO, Horizon Blue, FACILE.net;
  - gli export per il commercialista di Windent.
- **Nessun percorso documentato:** OrisDent, MIND, GipoDental, GestionaleDentale, Treatbase. DENTIX e ConfiDent hanno soltanto file fiscali: FatturaPA e, per DENTIX, l'invio al Sistema TS tramite un servizio web accessorio.

**3. Copertura per categoria.**
- **Fatture:** la categoria meglio descritta, quasi sempre solo come FatturaPA. Un file FatturaPA non contiene identificativi interni, denti, stato delle prestazioni né incassi effettivi. Per le prestazioni sanitarie ai privati non transita dallo SdI (vedi la [nota](formati/fatture_xml_e_sistema_ts.md)). Gli export per il Sistema TS (Dento, DrawDent, Odontia, TGSpeedy) sono dati fiscali per documento. Il tracciato ufficiale TS, letto dopo la consegna, lo conferma per schema: codici fiscali cifrati con il certificato del Sistema TS, nessuna descrizione della prestazione oltre al codice `tipoSpesa`, nessun dato clinico.
- **Odontogramma:** nessun export documentato ne descrive la rappresentazione. Nell'API AlfaDocs è assente (A). La notazione FDI è dichiarata **a video** da DrawDent Cloud, Deskvibe, DentalManager e Hydradent; DentalOpera usa anche zone `OS`/`AS`/`AI`/`Q1–Q4`. In nessun file in uscita è documentata.
- **Immagini:** i casi sono tre e vanno tenuti distinti.
  - **dentro l'export:** AlfaDocs (`file_document_N`), Open Kanino (ZIP), Hydradent (file a parte); dichiarato, mai descritto il collegamento ai record;
  - **riferimenti a file o archivi esterni:** Deskvibe (riferimenti DICOM), Horizon Blue («collegare file esterni»), XDENT (PACS «reference» o «copied»);
  - **software radiografico separato:** Dentina, DENTIX (Imagex), FACILE.net (IMAGES.net: export «in cartella su CD» per il paziente, formato non nominato);
  - **immagini che possono restare fuori dal cloud:** MIND lascia scegliere quali radiografie caricare e quali tenere sul computer dello studio.

  Dento conserva probabilmente le immagini dentro i file FileMaker (inferenza).
- **Consensi firmati:** quando sono inclusi compaiono come documenti (AlfaDocs `file_signed_document_N`; PDF in Dentina, Odontia, Hydradent). I **metadati di firma** (firma grafometrica cifrata, OTP, FEA) non sono documentati in nessun export.

**4. Collegamenti fra dati.** A parte l'API AlfaDocs, nessun export documenta identificativi o chiavi fra paziente, piano, prestazione, fattura e file. Dove dati e file escono separati (AlfaDocs, Open Kanino, Hydradent), l'indice che lega i record ai file è la prima cosa da osservare in un campione.

**5. Tre confusioni da evitare.**
- **Tracciati e servizi di importazione:** quelli pubblicati da TGSpeedy (`USERS.CSV`, `TEMPLATES.CSV`), Hydradent e DrawDent descrivono che cosa il prodotto **accetta** in ingresso, non che cosa restituisce. Lo stesso vale per i servizi di conversione **in entrata** di UNO (`conversione-dati/`), ConfiDent (modulo M-DTBS) e MIND (primo import incluso nel canone).
- **Blog dei concorrenti:** sono pieni di indicazioni sugli export *altrui* (Hydradent su OrisDent, Treatbase su AlfaDocs). Restano indizi da verificare (§7).
- **Clausole contrattuali:** «esportare tutti i dati» in un contratto (Open Kanino, Odontia, DentalManager, Hydradent) è una promessa, non una specifica.

**6. Che cosa serve per andare avanti.** Le lacune sono di due tipi. Le prime richiedono un **campione con dati fittizi**: trasformerebbe molti D in S/C, in particolare per Open Kanino, Hydradent, AlfaDocs (backup), DentalManager, Dento e DrawDent Cloud. Le seconde richiedono **documenti o risposte del fornitore**: contratti e DPA non pubblici, schemi interni, chiavi di cifratura. L'elenco è al §5.

## 4. Matrice comparativa

Colonne di contenuto: **Anag.** anagrafiche · **Agenda** · **Clin.** anamnesi, diario, odontogramma · **Prest.** prestazioni, listini, piani, preventivi · **Fatt.** fatture, pagamenti, scadenze · **Img** immagini e radiografie · **Cons.** consensi, documenti firmati, allegati. Dove una cella ha valori diversi per sottocategorie, la scheda li separa.

| Prodotto / variante | Percorso | Pacchetto e formato effettivo | Struttura nota | Anag. | Agenda | Clin. | Prest. | Fatt. | Img | Cons. | Collegamenti documentati | Scheda |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| AlfaDocs — Cloud | Backup | ZIP con password per voce, piatto: `data.xml`, `data.zip`, `file_document_N`, `file_signed_document_N` senza estensione | Campione di un solo elemento (`care_category`: `id`, `name`, `deleted`, `reference`); 23 sezioni note per nome | D | D | D (anamnesi, note, parodontale); odontogramma N | C/D | D | C (file presenti), tipo N | C (file), metadati N | Non documentati | [scheda](schede/alfadocs.md#passo-3--formati-e-contenuti) · [dettaglio](formati/alfadocs.md) |
| AlfaDocs — Cloud | API 1.1.1 | JSON, OpenAPI 3.0.0 | **Schema pubblico**; fatture e transazioni per finestre di 31 giorni; righe di fattura non descritte | S | S | A | S (piani e voci, senza dente); listini A | S (testata, scadenze, transazioni) | S (come documenti) | S (`isSigned`), metadati A | `patientId` in appuntamenti e piani; fattura → `carePlanId` (nessun `patientId`); scadenze e transazioni → `billId` | idem |
| AlfaDocs — Cloud | CSV / XML fatture | CSV con colonne elencate; FatturaPA | Colonne note; separatore e codifica N; XML esclude proforma e fatture importate | S parziale | — | — | S parziale | S | — | — | Piano e codice fiscale nel CSV | idem |
| XDENT — Locale [manuale ZA 2016] | Backup da menu | Cartella con data e ora; formato N | Nessuna | N | N | N | N | N | D (ripristino parziale «image») | D («documents») | Non documentati | [scheda](schede/xdent.md#passo-3--formati-e-contenuti) |
| XDENT — Locale [ZA] | Report ed elenchi | Excel; ricevute HTML/Text/CSV/Excel; elenco pazienti (formato N) | Nessuna (capitolo report «Pending») | D | D | D (report anamnesi, aggregato) | N | D | — | — | — | idem |
| XDENT — Cloud / Locale [IT] | Servizio CGM (art. 8.4–8.5) | File via interscambio + app di sola lettura (Cloud); copie di backup (Locale); formato N | Nessuna | D generica | D generica | D generica | D generica | D generica | N | N | — | idem |
| XDENT — [IT] | XML fatture | FatturaPA [I] | Schema pubblico | S parziale | — | — | S (righe) | S | — | — | Solo codice fiscale/nominativo | idem |
| OrisDent — Q / Air / Evo | Nessun percorso documentato | — | Nessuna | N | N | N | N | N | N | N | — | [scheda](schede/orisdent.md#passo-3--formati-e-contenuti) |
| Windent — Desktop/LAN, Quaderno Online | Backup di Manutenzione | Backup ripristinabile; formato N (build storiche Visual FoxPro: tabelle leggibili non accertate) | Nessuna | N | N | N | N | N | N | N | — | [scheda](schede/windent.md#passo-3--formati-e-contenuti) |
| Windent | Export RX (singolo paziente), sync calendario/rubrica | Supporto per paziente; eventi e contatti sincronizzati; file N | Nessuna | D | D | D («dati clinici») | N | — | D | — | — | idem |
| Windent | Export commercialista, XML, Backup Immagini e Documenti | Tracciati per 13 programmi contabili, CSV/XLS su misura; FatturaPA; copia di file | Solo FatturaPA (schema pubblico) | S parziale | — | — | S (righe) / D (preventivi come documenti) | D / S | D | D | Associazione file–paziente N | idem |
| UNO — Desktop/LAN | Report My Business Cloud | «Principali formati standard», N | Nessuna | D | D | D (riepilogo cartella) | D (aggregati) | D | N | N | — | [scheda](schede/uno.md#passo-3--formati-e-contenuti) |
| ConfiDent — desktop e X (cloud) | Nessun percorso documentato salvo FatturaPA | Database desktop dichiarato cifrato | Nessuna | N | N | N | N | S (solo FatturaPA) | N | N | — | [scheda](schede/confident.md#passo-3--formati-e-contenuti) |
| Horizon SQL storico [manuale 2003] | Backup compresso / copia file | `.gbk` (backup InterBase) o file `.gdb`: `config.gdb`, più file pazienti, agenda, contabilità | Nessuno schema; solo l'organizzazione in file | D | D | D (cartella e sondaggi nel file pazienti); odontogramma N | D | D | N (non elencate) | D (collocazione N) | Solo descrittivi | [scheda](schede/caes_horizon_studiod.md#passo-3--formati-e-contenuti) |
| Horizon Blue attuale | File di database Firebird 2.5/5 | Nomi e file attuali N | Nessuno schema | D | D | D | D | D | N («collegare file esterni») | D (cartella dedicata per firmati) | Solo descrittivi | idem |
| Horizon Blue | Riepiloghi; XML fatture | Excel, testo, XML, HTML; FatturaPA per ogni fattura emessa | Solo FatturaPA | D / S | N | D (statistiche) | D / S | D / S | — | — | — | idem |
| Studio D | Riepiloghi PDF | PDF; motore del database non dichiarato | Nessuna | N | N | N | N | D (PDF) | N | N | — | idem |
| FACILE.net — on-premise / Remote App / Windows 365 | Excel, analisi, XML, Word, MEMORIA ISO | Excel contabile; FatturaPA; Word; file allegati in 14 formati elencati | Solo FatturaPA | D | D (richiami) | D (attività clinica; anamnesi come documento) | D | D / S | D (file importati; IMAGES.net su CD) | D (firmati grafometrici; metadati N) | File legati alla scheda nell'app; su disco N | [scheda](schede/facile_net.md#passo-3--formati-e-contenuti) |
| DENTIX — 16.03 | Solo file fiscali documentati | FatturaPA; invio TS asincrono tramite servizio web accessorio; immagini in un modulo distinto (Imagex) | FatturaPA, tracciato TS | N | N | N | N | S (FatturaPA, TS) | D (modulo separato) | N | — | [scheda](schede/dentix.md#passo-3--formati-e-contenuti) |
| Dentina — desktop/LAN | Database SQL Server (dichiarato cifrato) | SQL Server Express / MS SQL Server; archiviazione e backup cifrati | Nessuno schema | D | D | D (anamnesi, parodontale); odontogramma N | D | D | D (radiografie plausibilmente nei software radiografici collegati) | D | — | [scheda](schede/dentina.md#passo-3--formati-e-contenuti) |
| Dentina | Collegamenti (GDT/VDDS/HL7/DICOM; contabilità), firma, XML | Interfacce per paziente; flussi contabili; PDF firmati; FatturaPA | Solo FatturaPA | D (verso apparecchi) | — | D (anamnesi firmata PDF) | D (prescrizione RX) | D / S | — | D (PDF) | — | idem |
| MIND — cloud | Nessun percorso documentato | — | Nessuna | N | N | N | N | N (FatturaPA ipotetica) | N (radiografie anche solo in locale) | N | — | [scheda](schede/mind.md#passo-3--formati-e-contenuti) |
| GipoDental / GipoNext — cloud | Nessun percorso documentato («portabilità» generica) | — | Nessuna | N | N | N | N | N | N | N | — | [scheda](schede/gipodental.md#passo-3--formati-e-contenuti) |
| DentalOpera NEXT — cloud | Download parziali (guide 2019, conferma in NEXT N) | XLS richiami e magazzino; tabelle statistiche e «file con le specifiche» delle fatture (formato N); ZIP di XML solo per le fatture **ricevute** | Nessuna (solo campi a video: listino, piano con dente/OS/AS/AI/Q1–4) | D («export analitico pazienti») | D (statistica) | N | D (statistica piani) | D parziale | N | N | Solo nell'interfaccia | [scheda](schede/dentalopera.md#passo-3--formati-e-contenuti) |
| Dento — FileMaker (Mac/Windows) | `Esporta dati` per la reimportazione in Dento | 29–34 `temp*.fmp12` (`.fp7` fino a Dento 5); cartella del programma con file FileMaker `.usr`; account FileMaker richiesto, «esporta record» disattivato | Nessuna | D (Excel escluso nella copia distribuita) | D | D | D | D + FatturaPA per fattura + Excel 730 | N (indizi di campi contenitore interni) | N | — | [scheda](schede/dento.md#passo-3--formati-e-contenuti) |
| DrawDent Desktop | Backup degli archivi; XML; Excel | Backup in formato N; FatturaPA; Excel per ANDI Brain (TS); Excel registro UDI; PDF | Solo campi a video (UDI, odontogramma) | D (backup) | D (backup) | D (backup); PDF | D (backup); PDF | D / S (FatturaPA) | D (estrazione N) | D (estrazione N) | — | [scheda](schede/drawdent.md#passo-3--formati-e-contenuti) |
| DrawDent Cloud | Export filtrati | CSV agenda, statistiche prestazioni e UDI; Prima Nota in formato Excel; PDF | Solo campi a video (FDI, superfici, stati; UDI con SHA-256) | N | D (CSV) | N (PDF) | D (CSV aggregato) | D (Prima Nota) | D (estrazione N) | D (estrazione N) | Solo nell'interfaccia | idem |
| TGSpeedy — client Windows, dati presso il fornitore | Esportazioni contabili; stampe; conservazione sostitutiva | XML FatturaPA emessi/ricevuti (+ metadati SdI); file fiscali (IVA, CU, 770, Ri.Ba.); PDF per documento; pacchetto di conservazione firmato (scaricabilità N) | Solo FatturaPA; tracciati CSV documentati soltanto **in ingresso** (`USERS.CSV`, `TEMPLATES.CSV`) | N | D (Google Calendar, futuri) | N | N | S + PDF | N | N | Solo nel modello interno (persone/ruolo, interventi, prescrizioni) | [scheda](schede/tgspeedy.md#passo-3--formati-e-contenuti) |
| Dentus — Java, database su PC/NAS/cloud | Backup dichiarato | Motore SQL e formato del backup N; campi cifrati per i pazienti senza consenso | Nessuna | N | N | N | N | N (FatturaPA plausibile) | N | N | — | [scheda](schede/dentus.md#passo-3--formati-e-contenuti) |
| Open Kanino — cloud | Export autonomo da `Impostazioni → Account` (**obbligo nel DPA**) | Tabelle in XML + immagini e documenti in ZIP; struttura, nomi e schema non pubblicati | Nessuna (solo l'elenco dei dati trattati, DPA all. 1) | D | D | D (anamnesi, diario); odontogramma N | D | D + FatturaPA | D | D (documenti); dati di firma N | Immagine → piano/dente nel modello interno; nell'export N | [scheda](schede/open_kanino.md#passo-3--formati-e-contenuti) |
| Deskvibe Dental AI Suite — cloud | Riesportazione assistita (solo garanzia 90 gg); export contabili e radiologico; report Excel/PDF generati dall'agente AI | «Formato aperto e strutturato» non nominato; tracciati contabili non descritti | Nessuna (modello a video: FDI, diario SOAP, lastre con riferimenti DICOM) | N | D (Google Calendar) | N | N | D (export contabili) | N (riferimenti DICOM: incluse o referenziate N) | N | Solo nel modello interno | [scheda](schede/deskvibe.md#passo-3--formati-e-contenuti) |
| odontia.cloud — cloud | Export autonomo di documenti, fatture e report (contratto); export su richiesta entro 90 gg dalla cessazione | PDF dei documenti dei pazienti; XML FatturaPA; XML dei dati inviati al Sistema TS; «formato elettronico di uso comune» a fine contratto | Solo file normati | N / D a fine contratto | N / D a fine contratto | D (PDF) / D a fine contratto | N / D a fine contratto | D + S (FatturaPA, TS) | N / D a fine contratto | D (PDF) | Solo nel modello interno (dente, superficie, storico) | [scheda](schede/odontia.md#passo-3--formati-e-contenuti) |
| GestionaleDentale.it / GesDent — cloud | Nessun percorso documentato (rinvio alla demo) | — | Nessuna | N | N | N | N | N (FatturaPA plausibile) | N | N (PDF plausibile) | — | [scheda](schede/gestionaledentale_gesdent.md#passo-3--formati-e-contenuti) |
| DentalManager — cloud | Export previsto dal contratto (§2.1) e dalla FAQ | «Formati file universali / standard» non nominati; PDF di piani e preventivi; XML FatturaPA | Solo FatturaPA (modello a video: FDI, odontogramma 2D/3D, viewer DICOM) | D | D | D | D + PDF | S + D | D (DICOM originali N) | D | Solo nel modello interno | [scheda](schede/dentalmanager.md#passo-3--formati-e-contenuti) |
| Hydradent — cloud (termini provvisori) | Export totale (Termini §6: «richiedere»; DPIA: «self-service»); export per paziente | **JSON** («JSON dump») + file a parte (DICOM, immagini, STL/OBJ/PLY/GLB, MP4, PDF, Word, audio); PDF di cartelle e fatture; FatturaPA solo B2B | Schema citato come documento interno (`docs/PROJECT_OVERVIEW.md`), non pubblico; CSV documentati solo in ingresso | D | D | D (eventi per dente nel JSON N) | D | D + PDF + S (B2B) | D | D (file); dati di firma N | Foto e RX «legate al dente» nel modello interno; collegamento JSON → file N | [scheda](schede/hydradent.md#passo-3--formati-e-contenuti) |
| Treatbase — cloud | Nessun percorso documentato (API «non pubblicamente elencate») | — | Nessuna | N | N | N | N | N | N | N | — | [scheda](schede/treatbase.md#passo-3--formati-e-contenuti) |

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
| Dopo la consegna | Lacune: Sistema TS, FACILE.net, DENTIX, UNO, ConfiDent, MIND, GipoDental, OrisDent | Completato nei limiti indicati in §2 | (questo commit) |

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

## 7. Correzioni e segnalazioni sui passi precedenti

Nessun errore dei passi 1 e 2 è stato trovato in modo da richiedere una correzione. Segnalazioni (il censimento approvato e il passo 2 non sono stati modificati):

1. **OrisDent, indizio di terzi.** Il blog di Hydradent (07/05/2026) descrive un menu `Strumenti → Esportazione dati → CSV o XML` di OrisDent. Non indica variante e versione e non è confermato dal fornitore. Il passo 2 («nessuna procedura pubblicamente documentata» dal fornitore) resta corretto. L'indizio è annotato nella scheda e va verificato nel passo 4.
2. **Hydradent, discrepanza interna del fornitore.** La FAQ cita una «procedura di emergency export documentata nei termini di servizio», ma i Termini del 29/09/2026 contengono solo la frase del §6. La DPIA parla di export «self-service», i Termini di «richiedere». Il passo 2 aveva già segnato la modalità come non accertata.
3. **TGSpeedy, completamento.** Le voci della maschera «Esportazioni contabili», indicate come non note al passo 2, risultano da uno screenshot del fornitore e sono tutte fiscali o contabili. È un'aggiunta, non una correzione.
4. **Dentus, metodo.** Nel checkpoint 6 la sezione è stata scritta senza poter rileggere `dentus.it`. Nel checkpoint 7, dopo l'aggiunta dell'host, le frasi citate sono state confermate.
