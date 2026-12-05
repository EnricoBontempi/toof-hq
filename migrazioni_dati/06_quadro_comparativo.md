# Migrazioni dati — Passo 6: Quadro comparativo finale

**Missione:** Migrazioni dati ([`roadmap.md`](roadmap.md))  
**Base consolidata (passi 1–5 approvati):** [`01_censimento.md`](01_censimento.md) · [`02_esportazione.md`](02_esportazione.md) · [`03_formati.md`](03_formati.md) · [`04_verifiche.md`](04_verifiche.md) · [`05_fattibilita.md`](05_fattibilita.md) (revisione finale del Passo 5: commit `1c861d4`) · 24 schede in [`schede/`](schede/) · dettagli in [`formati/`](formati/) e [`verifiche/`](verifiche/README.md)  
**Data di consolidamento:** 2026-12-05  
**Stato:** In consolidamento progressivo — Checkpoint 1/8 (gestionali 1–3: AlfaDocs, XDENT, OrisDent)

> **Scopo e confini di questo documento.** Questo è il punto d'ingresso leggibile dell'intero dossier di ricerca sulle migrazioni dati dai gestionali odontoiatrici usati in Italia. Fornisce la base fattuale e tracciabile per le decisioni successive. **Non** decide prezzi, raccolta, organico, strategia commerciale o business plan; **non** assume come vincolo la struttura attuale di Toof (considerata adattabile); **non** progetta l'architettura degli importatori né scrive codice; **non** introduce nuove ricerche o assunzioni per riempire i vuoti.

### Legenda epistemica (usata in tutto il quadro)

| Etichetta | Significato | Regola d'uso |
|---|---|---|
| **Osservato su campione** | Verificato direttamente su file o specifica pubblica (con ambito preciso: prodotto, versione, origine) | Non si estende ad altre versioni, edizioni o a backup reali non visti. Nessun export è stato eseguito nei programmi |
| **Dichiarato dal fornitore (non provato)** | Descritto in guide ufficiali, contratti, DPA o pagine prodotto del fornitore, ma mai eseguito | Include «guida operativa», «possibilità contrattuale» e «promessa generica (`Dg`)», tenute distinte |
| **Inferenza motivata** | Deduzione logica fondata su evidenze esplicite (es. viewer proprietario → probabile formato chiuso) | Sempre esplicitata come tale; mai promossa a fatto osservato |
| **Non noto / non accertato** | Nessuna evidenza primaria sufficiente (documentazione riservata, assente o non verificata) | Non equivale mai a «impossibile» né a «assistenza obbligatoria» |

---

## 1. Risposte alle domande della missione

*(Sezione completata al termine del consolidamento dei 24 gestionali.)*

---

## 2. Quadro comparativo dei 24 gestionali

Il dossier copre **24 prodotti** (18 famiglie del blocco A/B + 6 cloud/AI del blocco C in [`01_censimento.md`](01_censimento.md)), ciascuno con una scheda dedicata in [`schede/`](schede/). Quando edizioni, versioni o canali cambiano concretamente il percorso di estrazione o il formato, vengono separati senza gonfiare il numero di prodotti (CAES Horizon Blue e Studio D condividono una scheda e sono separati come `7a` e `7b`; AlfaDocs separa Backup ZIP `1a` e API `1b`; XDENT separa Cloud `2a` e Locale/Xsync `2b`; Windent separa Desktop `4a` e Quaderno Online `4b`; ConfiDent separa Desktop Full 9 `6a` e ConfiDent X Cloud `6b`; DrawDent separa Desktop `15a` e Cloud `15b` → **30 righe/percorsi principali** per **24 gestionali**).

Per mantenere leggibili tutte le dimensioni senza comprimerle in un singolo semaforo, il quadro è diviso in **tre tabelle collegate** dalla stessa chiave `#`:
- **Tabella 2.1:** ottenimento, azioni del dentista, autonomia vs richiesta al fornitore, file/formati precisi, costi e tempi documentati, livello dell'evidenza e collegamenti.
- **Tabella 2.2:** categorie trasferibili come dati strutturati vs solo come documenti storici, collegamenti conservabili o da ricostruire, condizioni e ostacoli.
- **Tabella 2.3:** difficoltà distinta (iniziale / manutenzione / ricorrente), autonomia (documentata / verificata / plausibile), interventi umani (necessari / condizionati / non accertati) e verifica mancante decisiva.

### Tabella 2.1 — Ottenimento, formati conosciuti, costi/tempi documentati ed evidenze

| # | Prodotto / versione / ambiente | Percorso di ottenimento e azioni del dentista | Autonomo o richiesta al fornitore | File e formati precisi conosciuti | Costi e tempi *(solo documentati o misurati)* | Livello evidenza e scheda/prova |
|---|---|---|---|---|---|---|
| 1a | **AlfaDocs** — Cloud SaaS (rilascio continuo; browser; server DE/AWS UE) — *Percorso Backup ZIP* | Da account **admin**, a studio chiuso e prima della cessazione: `Impostazioni > Studio > scarica backup > Crea Backup` → inserire password account + nuova password ZIP → attendere elaborazione asincrona → scaricare ZIP entro 30 gg → caricare ZIP + password | **Autonomo** secondo la guida (non provato). Fornitore non serve per il download; necessario/condizionato solo per eccezioni o dati esclusi | ZIP piatto cifrato (password utente): `data.xml` (XML `snake_case`, schema proprietario non pubblico; 23 sezioni nominate), `data.zip` (contenuto N), `file_document_N` e `file_signed_document_N` privi di estensione. A parte: CSV fatture (colonne note) e XML FatturaPA | **Costi:** nessun costo documentato per il backup. **Tempi:** durata generazione e lavoro umano **non noti**; file cancellato dal server dopo **30 gg**; preavviso disdetta **90 gg** via PEC (blocco accesso alla cessazione §14.3) | **Dichiarato dal fornitore (non provato)** + **osservato su campione parziale** (screenshot fornitore file 29/09/2023: solo `care_category`; lista backup 09/11/2026). [Scheda](schede/alfadocs.md) · [Formati](formati/alfadocs.md) |
| 1b | **AlfaDocs** — Cloud SaaS (API `v1`, OpenAPI `1.1.1`; **solo piano Elite**) — *Percorso API REST* | Avere piano **Elite** → `Impostazioni → Studio → Chiavi` per generare `X-Api-Key`, `Practice ID`, `Archive ID` (o autorizzare OAuth2) → collegare l'importatore → controllare e confermare | **Autonomo** per chiave API su piano Elite (per credenziali app OAuth2 serve contatto con `apps@alfadocs.com`) | Risposte JSON descritte da **OpenAPI 3.0.0 v1.1.1** (40 endpoint GET, 61 path, 88 schemi) + download binario documenti (`…/documents/{id}/content`). Limiti: 10 req/s; finestre ≤31 gg per fatture e transazioni | **Costi:** richiede piano Elite (prezzo non pubblico; il fornitore si riserva costi/limiti futuri API). **Tempi:** non misurati (nessuna chiamata eseguita) | **Osservato su specifica pubblica** (V4: OpenAPI `1.1.1` analizzata con [`openapi_graph.py`](verifiche/scripts/openapi_graph.py), [output](verifiche/output/alfadocs_openapi_graph.txt)); **nessuna chiamata reale**. [Scheda](schede/alfadocs.md#passo-4--verifiche) |
| 2a | **XDENT** (CGM Italia) — **Cloud** (SaaS, Italia) | Nessun export self-service documentato in Italia. Inviare richiesta formale a CGM Italia entro 30 gg dalla chiusura (art. 8.5 Condizioni CGM XDent 02/07/2024), corrispondere il corrispettivo e ricevere i file via «interscambio elettronico» | **Richiesta al fornitore** (unica via contrattuale documentata in Italia; non accertato se esista anche un self-service) | Formato dei file consegnati **non noto**; a fine contratto include un'applicazione CGM desktop (Win/Mac) di sola lettura → **inferenza motivata** di formato proprietario o cifrato | **Costi:** **€30 + IVA** (copia durante il contratto); **€80 + IVA** (dati + app sola lettura a fine contratto). **Tempi:** consegna **non nota**; cancellazione dati entro **30 gg** dalla chiusura (Condizioni CGM Italia 09/07/2024 art. 8.4) | **Dichiarato dal fornitore (non provato)** (Condizioni IT 2024); nessun campione né prova. [Scheda](schede/xdent.md) |
| 2b | **XDENT** (CGM Italia) — **Locale LAN** (Win/Mac/Linux; 64-bit post-2019 e 32-bit pre-2019) e **ibrida Xsync** | Nessuna procedura italiana documentata pubblicamente (CGM PORTAL riservato). Solo il manuale **edizione sudafricana** (v1.2, 2016) cita `Operation > Backup` (cartella data/ora) e report/elenchi; applicabilità all'Italia da verificare. Art. 8.4 IT cita copie backup inviate da CGM a pagamento | **Non accertato** per l'edizione italiana (copia locale documentata solo nel manuale ZA; servizio CGM a pagamento documentato in IT) | Backup locale: formato e motore DB **non noti** (pista 4D non confermata). Nel solo manuale ZA: ricevute HTML/Text/CSV/Excel, report Excel (colonne N). Fatture XML FatturaPA [I, IT; download N] | **Costi:** copie backup CGM art. 8.4 a pagamento (tariffe non pubbliche); backup da menu senza costo nel manuale ZA. **Tempi:** non noti | **Non noto** per l'edizione IT (solo manuale ZA 2016/2022 + Condizioni IT 2024; nessuna prova). [Scheda](schede/xdent.md) |
| 3 | **OrisDent** (Henry Schein One Italia) — **Q** (desktop/LAN Win/Mac), **Air** (cloud), **Evo** (legacy) | Nessuna procedura pubblica documentata dal fornitore (area clienti `customersarea.orisline.com` riservata). Un blog concorrente (Hydradent, 07/05/2026) cita `Strumenti → Esportazione dati → CSV/XML` senza variante né prove: solo indizio da verificare | **Non accertato** per Q, Air ed Evo («backup da remoto» e «trasferimento dati» elencati tra i servizi, ambito non specificato) | **Non noti** per tutte le varianti (XML FatturaPA solo inferito; snippet MedicalExpo su DB SQL crittografato di Q non verificato) | **Costi e tempi:** non noti | **Non noto** (nessuna fonte primaria su export; nessuna prova). [Scheda](schede/orisdent.md) |

### Tabella 2.2 — Contenuto trasferibile (strutturato vs documentale), collegamenti e ostacoli

| # | Prodotto / variante | Categorie trasferibili come dati strutturati | Categorie solo come documenti storici | Collegamenti conservabili o da ricostruire | Condizioni e ostacoli concreti |
|---|---|---|---|---|---|
| 1a | **AlfaDocs** — Cloud *(Backup ZIP)* | **Dichiarate (schema N, 23 sezioni):** anagrafiche, agenda, anamnesi, note, stato parodontale, listini, categorie prestazioni (osservato `<care_category>` nello screenshot 2023), prestazioni, piani di trattamento, fatture, pagamenti, scadenze, prescrizioni, magazzino, operatori/poltrone/conti. **Non verificati:** odontogramma/denti (non elencato), diario distinto | `file_document_N` (documenti e plausibilmente RX importate in «Doc.» [I]) e `file_signed_document_N` (documenti firmati; metadati firma N); file privi di estensione nello screenshot 2023 | Screenshot 2023 mostra `id`, `deleted` (0/1) e `reference` (`<tipo>_<id>`). Chiavi tra record e legame `data.xml` ↔ allegati **non noti** (da ricostruire da campione R1) | Contraddizione guida («tutti i dati») vs Condizioni §2.2 («dati principali», «non riproducibile»); schema di 22/23 sezioni non pubblico; `data.zip` interno di contenuto ignoto; allegati senza estensione; RX rimaste nel software radiografico locale non stanno in AlfaDocs; fare backup a studio chiuso e prima della disdetta |
| 1b | **AlfaDocs** — Cloud *(API 1.1.1)* | **Esplicitamente descritte (OpenAPI 1.1.1):** anagrafiche (+ telefoni, documento identità, campi custom), agenda, **piani di cura e prestazioni** (senza campo dente descritto), testate fatture, scadenze (con codici TS), transazioni/incassi, tabelle di supporto. **Non documentati negli schemi pubblicati** *(nessuna esclusione esplicita; presenza da verificare nelle risposte reali non specificate senza presumerla)*: righe fattura (`bills/{billId}` = `data: object` senza proprietà), anamnesi, diario/note (`patients/{id}/stream` = array senza schema), odontogramma/denti, parodontale, listini, prescrizioni, magazzino | Documenti paziente (`xray`, `image`, `identification`, firme) scaricabili come file binari via `…/content`; firma solo booleano `isSigned` + accettazione termini (metadati firma non descritti) | `patientId` diretto in appuntamenti e piani; appuntamento ↔ voci via `…/entries`; documento → paziente dal percorso URL; scadenze/transazioni → `billId`. **Fattura senza `patientId`:** ricostruibile via `carePlanId` o `counterpartItalianFiscalCode` (casi ambigui se controparte ≠ paziente o fattura senza piano) | **Solo piano Elite**; rate limit 10 req/s; paginazione solo su `patients`; fatture e transazioni in finestre ≤31 gg; unità importi interi nei piani (euro vs centesimi) non dichiarata; `folderId` senza endpoint cartelle; **copertura dell'intera cartella clinica non dimostrata** |
| 2a | **XDENT** — Cloud *(IT)* | **Non valutabile** (promessa generica `Dg`: «dati presenti sui server CGM»; formato ignoto, probabile proprietario/cifrato [I]) | **Non valutabile** (inclusione di documenti locali e immagini PACS non accertata) | **Non noti** | App CGM di sola lettura a fine contratto fa presumere formato chiuso [I]; finestra cancellazione 30 gg; costo €30/€80 + IVA; ambiguità residenza documenti/PACS in configurazioni ibride |
| 2b | **XDENT** — Locale LAN / Xsync | **Non valutabile** per l'archivio IT (eventuali report Excel/CSV del solo manuale ZA coprirebbero al più elenchi/aggregati, non clinica/odontogramma/piani; XML FatturaPA solo fiscale [I, download N]) | Nel solo manuale ZA il backup cita ripristino parziale «image, documents» (formato N) | **Non noti**; nel manuale ZA ambiguità PACS («reference» vs «copied») e archivio documenti su server locale | Nessun manuale italiano pubblico; motore DB non confermato; dati clinici dichiarati cifrati (pagina GDPR); possibili differenze tra 32-bit pre-2019, 64-bit e Xsync |
| 3 | **OrisDent** — Q / Air / Evo | **Non valutabile** su tutte le categorie (fatture XML solo inferite; indizio terzi non verificato coprirebbe al più anagrafica, storico cure e fatture) | **Non valutabile** (album immagini e OrisPaperless sono solo contesto `N·app`) | **Non noti** | Area clienti riservata; contratti/DPA non pubblici; motore e cifratura di Q non verificati; diffusione residua di Evo non verificata; nessuna demo pubblica |

### Tabella 2.3 — Difficoltà distinta, autonomia, interventi umani e verifica decisiva

| # | Prodotto / variante | Difficoltà *(iniziale / manutenzione / ricorrente)* | Autonomia *(documentata / verificata / plausibile dopo sviluppo)* | Interventi umani *(necessari / condizionati / non accertati)* | Verifica mancante decisiva |
|---|---|---|---|---|---|
| 1a | **AlfaDocs** — Cloud *(Backup ZIP)* | **Iniziale:** medio-alta *(non finale senza R1: 23 sezioni XML non pubbliche, allegati senza estensione, `data.zip`)*. **Manutenzione:** media *(SaaS senza schema versionato)*. **Ricorrente:** basso *(salvo ZIP pesanti / RX locali)* | **Doc.:** alta (download da guida) · **Verif.:** nessuna · **Plausibile:** alta (tutorial + export + caricamento ZIP con password) | **Necessari (fornitore):** no per download secondo guida. **Condizionati:** AlfaDocs solo per account chiuso/dati esclusi; nuovo sistema per ZIP grandi, RX locali, anomalie, cambi schema | **R1:** backup ZIP recente sul caso fittizio 6.1 + dizionario `data.xml` (verifica odontogramma/denti, legami allegati, «dati principali») |
| 1b | **AlfaDocs** — Cloud *(API 1.1.1)* | **Iniziale:** bassa-media *(OpenAPI pubblica, rate limit, finestre 31 gg, join indiretto fatture)*. **Manutenzione:** bassa-media. **Ricorrente:** molto basso *(solo casi contabili ambigui)* | **Doc.:** alta (chiave API, solo Elite) · **Verif.:** nessuna · **Plausibile:** alta (collegamento autorizzato), ma **copertura completa non dimostrata** | **Condizionati:** AlfaDocs per credenziali app OAuth2; nuovo sistema per casi fatture senza piano o controparte ≠ paziente | **R1:** chiamate reali su `bills/{billId}`, `patients/{patientId}/stream` e unità importi interi nei piani |
| 2a | **XDENT** — Cloud *(IT)* | **Iniziale / manutenzione / ricorrente:** non valutabili | **Doc.:** solo richiesta al fornitore · **Verif.:** nessuna · **Plausibile:** richiesta a CGM + caricamento non valutabile | **Necessari / previsti (fornitore):** consegna contrattuale art. 8.5 (€30/€80+IVA) unica via documentata in IT (non accertato se esistano alternative). **Nuovo sistema:** non valutabile | **R2:** specifica o campione fittizio della consegna Cloud art. 8.5 |
| 2b | **XDENT** — Locale LAN / Xsync | **Iniziale / manutenzione / ricorrente:** non valutabili | **Doc.:** nessuna (IT) · **Verif.:** nessuna · **Plausibile:** non valutabile | **Fornitore e nuovo sistema:** non accertati / non valutabili (possibile raccolta locale documenti/PACS) | **R2:** backup di prova XDENT italiano (caso 6.1) + sessione sui menu IT |
| 3 | **OrisDent** — Q / Air / Evo | **Iniziale / manutenzione / ricorrente:** non valutabili | **Doc.:** nessuna · **Verif.:** nessuna · **Plausibile:** non valutabile | **Fornitore e nuovo sistema:** non accertati / non valutabili *(assenza documentazione ≠ obbligo)* | **R3:** sessione osservata Q e Air (caso 6.1) + risposta scritta Henry Schein One su formati, DB, cifratura e contratti |

---

## 3. Percorsi possibili

*(Sezione completata al termine del consolidamento dei 24 gestionali.)*

---

## 4. Lavoro umano e automazione

*(Sezione completata al termine del consolidamento dei 24 gestionali.)*

---

## 5. Registro delle questioni aperte

*(Sezione completata al termine del consolidamento dei 24 gestionali.)*

---

## 6. Tracciabilità

### Checkpoint di consolidamento

| Checkpoint | Gestionali | Stato |
|---|---|---|
| 1 | AlfaDocs, XDENT, OrisDent | Completato |
| 2–8 | Windent … Treatbase | In corso |
