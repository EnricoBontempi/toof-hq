# Migrazioni dati — Passo 3: Formati e contenuti dei dati ottenibili

**Missione:** Migrazioni dati ([`roadmap.md`](roadmap.md)) · **Base:** passo 1 [`01_censimento.md`](01_censimento.md) e passo 2 [`02_esportazione.md`](02_esportazione.md), approvati (revisione del passo 2 nel commit `2896be7`)
**Data di consultazione delle fonti:** 2026-12-05
**Stato:** IN CORSO — checkpoint 7/8 (vedi §6)

---

## 1. Domanda e perimetro

Per ogni prodotto e percorso di estrazione individuato al passo 2: che cosa contengono esattamente i file e le risposte API? Come sono organizzati e collegati i dati? Che cosa è documentato, che cosa manca, che cosa richiede un campione?

Fuori perimetro: prove operative (passo 4), fattibilità e difficoltà del trasferimento (passo 5), progettazione di importatori, formato interno di Toof, codice di Toof.

## 2. Metodo

- **Partenza dalle lacune del passo 2**, senza ripetere ricerche concluse. Per ogni prodotto si cercano specifiche, manuali, documentazione per sviluppatori, schermate e campioni pubblici del fornitore.
- **Strumenti:** `curl` e `pdftotext` su un insieme di host autorizzato per questa sessione (fonti del passo 2 con contenuti tecnici, portale FatturaPA, Sistema TS, poi `infodent.it` per i confronti di settore); ricerca web per gli altri prodotti, dove il passo 2 aveva trovato solo siti commerciali. Le immagini delle guide sono state scaricate e osservate quando mostrano file o tracciati.
- **Siti che respingono i client automatici** (es. `quadernoelettronico.it`, HTTP 999): il blocco non è stato aggirato; valgono i contenuti letti con il browser al passo 2.
- **Host aggiunti al checkpoint 7** (con approvazione dell'utente): `www.deskvibe.ai`, `gestionaledentale.it`, `www.dentus.it`, `www.treatbase.com`. I termini del sito Deskvibe vietano l'estrazione con bot o crawler: dopo aver letto la clausola non sono state scaricate altre pagine (vedi la scheda).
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

*(Da completare alla consegna.)*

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
| FACILE.net — on-premise / Remote App / Windows 365 | Excel, analisi, XML, Word, MEMORIA ISO | Excel contabile; FatturaPA; Word; file allegati in 14 formati elencati | Solo FatturaPA | D | D (richiami) | D (attività clinica; anamnesi come documento) | D | D / S | D (file importati); IMAGES.net N | D (firmati grafometrici; metadati N) | File legati alla scheda nell'app; su disco N | [scheda](schede/facile_net.md#passo-3--formati-e-contenuti) |
| DENTIX — 16.03 | Solo FatturaPA documentata | Immagini in un modulo distinto (Imagex) | Solo FatturaPA | N | N | N | N | S (FatturaPA) | D (modulo separato) | N | — | [scheda](schede/dentix.md#passo-3--formati-e-contenuti) |
| Dentina — desktop/LAN | Database SQL Server (dichiarato cifrato) | SQL Server Express / MS SQL Server; archiviazione e backup cifrati | Nessuno schema | D | D | D (anamnesi, parodontale); odontogramma N | D | D | D (radiografie plausibilmente nei software radiografici collegati) | D | — | [scheda](schede/dentina.md#passo-3--formati-e-contenuti) |
| Dentina | Collegamenti (GDT/VDDS/HL7/DICOM; contabilità), firma, XML | Interfacce per paziente; flussi contabili; PDF firmati; FatturaPA | Solo FatturaPA | D (verso apparecchi) | — | D (anamnesi firmata PDF) | D (prescrizione RX) | D / S | — | D (PDF) | — | idem |
| MIND — cloud | Nessun percorso documentato | — | Nessuna | N | N | N | N | N (FatturaPA ipotetica) | N | N | — | [scheda](schede/mind.md#passo-3--formati-e-contenuti) |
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

## 5. Evidenze da acquisire nel passo 4

*(Elenco consolidato alla consegna; per ora vedi le sezioni P3.5 delle schede trattate.)*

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
| 7 | Deskvibe Dental, Odontia, GestionaleDentale/GesDent | Completato | (questo commit) |
| 8 | DentalManager, Hydradent, Treatbase | Da fare | — |

**Ricerche incomplete aperte:** XDENT — nessuna fonte italiana sul formato; OrisDent — area clienti riservata; Windent — sito non leggibile da client automatico in questo passo, area «Riservato»; UNO e ConfiDent — nessuna documentazione tecnica pubblica; CAES — schema Firebird non pubblicato, Studio D senza motore dichiarato; FACILE.net e DENTIX — siti non inclusi tra gli host di questa sessione (contenuti del passo 2), nessuna fonte tecnica in rete; Dentina — livello della cifratura non documentato; MIND — DPA non pubblico; GipoDental — nessun help center pubblico; DentalOpera — colonne degli XLS e conferma dei pulsanti in NEXT non verificabili senza account; Dento — tabelle FileMaker e privilegi non pubblicati; DrawDent — formato del backup Desktop non dichiarato, pagina di confronto non riscaricata (connessione interrotta); TGSpeedy — scaricabilità del pacchetto di conservazione ed export delle griglie non documentati; Dentus — motore e backup non dichiarati (pagine rilette dopo l'aggiunta dell'host); Open Kanino — schema XML e struttura dello ZIP non pubblicati, export non provato senza account; Deskvibe — ToS SaaS non pubblici, letture automatiche interrotte per la clausola anti-bot del sito; Odontia — formati di «report» e dell'export a fine contratto non nominati; GestionaleDentale — il fornitore rimanda alla demo; Sistema TS — tracciato ufficiale non letto (portale non raggiunto).

## 7. Correzioni e segnalazioni sui passi precedenti

Nessuna finora.
