# Migrazioni dati — Passo 5: Fattibilità del trasferimento e autonomia del dentista

**Missione:** Migrazioni dati ([`roadmap.md`](roadmap.md))  
**Base approvata:** Passo 1 ([`01_censimento.md`](01_censimento.md)), Passo 2 ([`02_esportazione.md`](02_esportazione.md)), Passo 3 ([`03_formati.md`](03_formati.md)), Passo 4 ([`04_verifiche.md`](04_verifiche.md), commit `427c08f`)  
**Data:** 2026-12-05  
**Stato:** In corso — checkpoint 2/8 (aggiunti Windent, UNO, ConfiDent). Sintesi finale e sezioni narrative trasversali in chiusura al completamento dei 24 gestionali.

---

## 1. Domanda centrale, vincoli e uso rigoroso delle evidenze

Questo documento valuta, per tutti i **24 gestionali odontoiatrici** censiti (distinguendo versioni, edizioni e percorsi), se e a quali condizioni sia possibile costruire un sistema in cui il dentista possa:
1. scegliere il gestionale di provenienza;
2. seguire istruzioni semplici per ottenere i dati;
3. caricare i file o autorizzare un collegamento;
4. controllare il risultato e confermare il trasferimento.

**Vincoli metodologici:**
- Lo schema e il codice attuali di Toof **non sono un vincolo**: la destinazione è considerata adattabile per ospitare i dati.
- Sono ammissibili importatori o percorsi distinti per gestionale, versione o formato; non è richiesto un unico motore universale.
- Non vengono formulate stime di giornate/uomo, calendari, budget, organico o valutazioni di business plan; migrazione assistita e demo commerciale restano attività distinte.
- Nessuna progettazione dettagliata o implementazione di importatori.

**Cautele nell'uso del Passo 4** (mantenute in tutto il documento e nelle schede):
- il Passo 4 **non ha eseguito esportazioni dai programmi**: ha svolto ispezioni statiche di materiale pubblico (database dimostrativi negli installer e specifica OpenAPI);
- **database dimostrativo leggibile ≠ backup dello studio ottenibile e completo**;
- **lettura statica di un installer ≠ procedura provata dal dentista**;
- **schema API ≠ schema del backup**;
- **nome di una funzione nell'interfaccia ≠ file prodotto osservato**;
- **assenza di `patientId` diretto ≠ impossibilità di collegamento** (si valutano anche relazioni indirette documentate, segnalando i casi ambigui);
- **DDL distribuito ≠ schema effettivo garantito** (dove osservate discrepanze, fa fede il database reale);
- **«nessuna operazione manuale» nell'ispezione automatica ≠ migrazione dello studio senza lavoro umano**;
- **mancanza di documentazione ≠ assistenza obbligatoria** e **non valutabile ≠ tecnicamente impossibile**.

---

## 2. Sintesi iniziale *(in completamento a chiusura del checkpoint 8)*

> Sezione di sintesi complessiva da redigere al completamento di tutti gli 8 checkpoint (24 gestionali). I dettagli per i primi 3 gestionali sono nelle matrici (§3) e nelle relative schede.

---

## 3. Matrici sintetiche per i 24 gestionali

Per mantenere leggibili tutte le dimensioni richieste, la panoramica è divisa in **due matrici collegate** con la stessa numerazione e separazione di varianti:
- **Matrice 3.1:** ottenimento dei dati, interpretabilità/trasferibilità, copertura strutturata e documentale, livello dell'evidenza, prova mancante.
- **Matrice 3.2:** difficoltà iniziale e manutenzione, lavoro ricorrente per studio, azioni richieste allo studio, autonomia del dentista (distinta in *documentata / verificata / plausibile*) e assistenza.

### 3.1 Matrice 1 — Ottenimento, trasferibilità, copertura, evidenza e prova mancante

| # | Gestionale / variante | Ottenimento dei dati | Interpretabilità e trasferibilità | Copertura strutturata / documentale | Livello dell'evidenza | Prova mancante | Scheda |
|---|---|---|---|---|---|---|---|
| 1a | **AlfaDocs** — Cloud (Backup ZIP) | Self-service da admin (`Impostazioni > Studio > scarica backup`), a studio chiuso, prima della chiusura; eliminato dopo 30 gg | ZIP cifrato (password utente) + `data.xml` (XML aperto, schema proprietario non pubblico) + allegati senza estensione; trasferibilità completa **condizionata** a decodifica schema | **Strutturata (dichiarata, schema N):** 23 sezioni (anagrafiche, agenda, anamnesi, note, parodontale, listini, piani, fatture, pagamenti, prescrizioni). **Documentale:** `file_document_N`, `file_signed_document_N`. **Non verificati:** odontogramma/denti, diario, collegamenti, «dati principali» vs «tutti» | Documentato dal fornitore + campione parziale 2023 (1 sezione); **non provato** | **R1:** backup ZIP recente su caso fittizio 6.1 + dizionario `data.xml` | [scheda](schede/alfadocs.md#passo-5--fattibilità-e-autonomia) |
| 1b | **AlfaDocs** — Cloud (API 1.1.1) | Self-service chiave API o OAuth2; **solo piano Elite**; rate limit 10 req/s; finestre ≤31 gg per fatture/transazioni | **Alta per le entità esposte:** JSON OpenAPI 3.0.0 verificato staticamente; fattura → paziente ricostruibile indirettamente via `carePlanId` o CF controparte (casi ambigui) | **Strutturata (schema pubblico):** anagrafiche, agenda, piani/voci (senza dente), testate fatture, scadenze, transazioni. **Documentale:** download binario documenti/RX. **Assenti [A]:** anamnesi, diario, odontogramma, parodontale, listini, righe fattura, metadati firma | Specifica OpenAPI verificata staticamente (V4); **nessuna chiamata reale** | **R1:** risposte reali su `bills/{billId}`, `stream` e unità importi interi | [scheda](schede/alfadocs.md#passo-5--fattibilità-e-autonomia) |
| 2a | **XDENT** — Cloud (IT) | Nessun self-service documentato in Italia; consegna contrattuale CGM a pagamento (art. 8.5: €30/€80 + IVA) entro 30 gg dalla chiusura | **Non valutabile:** formato non dichiarato; la consegna a fine contratto con app CGM di sola lettura fa presumere formato proprietario/cifrato [I] | **Dichiarata generica (Dg):** «dati presenti sui server CGM»; incerta inclusione di documenti locali e immagini PACS | Condizioni contrattuali IT 2024; **non provato** | **R2:** specifica o campione fittizio della consegna art. 8.5 | [scheda](schede/xdent.md#passo-5--fattibilità-e-autonomia) |
| 2b | **XDENT** — Locale LAN (32/64-bit) e Xsync | Nessuna procedura italiana documentata (backup `Operation > Backup` e report Excel solo in manuale **ZA** 2016; CGM art. 8.4 copie a pagamento) | **Non valutabile** per l'edizione italiana: motore DB non confermato, dati clinici dichiarati cifrati, formato backup ignoto | **Non verificata** per l'archivio completo IT; eventuali report Excel (se presenti in IT) coprirebbero solo elenchi/aggregati, non clinica/odontogramma/piani | Solo manuale ZA 2016 + Condizioni IT; **non provato** | **R2:** backup di prova XDENT italiano (caso 6.1) + sessione menu IT | [scheda](schede/xdent.md#passo-5--fattibilità-e-autonomia) |
| 3 | **OrisDent** — Q (desktop/LAN), Air (cloud), Evo (legacy) | Nessun percorso pubblico documentato (area clienti riservata; indizio non verificato di terzi su `Strumenti → Esportazione dati`) | **Non valutabile** (motore, cifratura di Q, formati di Air e presenza residua di Evo sconosciuti) | **Non verificata** su tutte le categorie (fatture XML solo inferite; indizio terzi coprirebbe solo anagrafica, storico cure e fatture) | Nessuna fonte primaria su export; **non provato** | **R3:** sessione osservata Q e Air (caso 6.1) + risposta scritta Henry Schein One | [scheda](schede/orisdent.md#passo-5--fattibilità-e-autonomia) |
| 4a | **Windent** — Desktop/LAN Windows | Nessun export massivo documentato; programma di Manutenzione (backup locale) + add-on parziali (Export RX singolo paziente, sync calendario/rubrica, Backup Immagini, Export Commercialista via assistenza) | **Non valutabile** per l'archivio completo (motore attuale non noto; sigle VFP3/VFP6 del 2003 sono solo pista storica [I]) | **Parziale (frammentata):** contatti/calendario, flussi contabili CSV/XLS su misura, copia file immagini/documenti (legame al paziente N). Clinica/odontogramma massivi **non verificati** | Pagine prodotto/servizi; **non provato** (blocco HTTP 999) | **R4:** installer dimostrativo in VM isolata + output Backup Immagini e CSV/XLS | [scheda](schede/windent.md#passo-5--fattibilità-e-autonomia) |
| 4b | **Windent** — Quaderno Online (hosting) | Dati sui server remoti del fornitore; nessuna procedura di consegna documentata | **Non valutabile** (stessi limiti del Desktop + accesso ai file dipendente dal fornitore [I]) | **Non verificata** | Pagina servizio; contratto non pubblico; **non provato** | **R4:** modalità di consegna alla cessazione + formato archivio | [scheda](schede/windent.md#passo-5--fattibilità-e-autonomia) |
| 5 | **UNO** — Desktop/LAN + My Business Cloud | Nessun export archivio o backup documentato; solo report/analisi MBC «nei principali formati standard» (modulo opzionale) | **Non valutabile** (motore DB, backup e formati MBC sconosciuti) | **Solo report/analisi (D):** riepiloghi MBC (dettaglio per record o aggregato N). Archivio clinico, odontogramma, immagini e consensi **non verificati** | Pagine prodotto/MBC; **non provato** (`robots.txt`) | **R5:** sessione osservata UNO/MBC (caso 6.1) + risposta Dental Trey su DB/export | [scheda](schede/uno.md#passo-5--fattibilità-e-autonomia) |
| 6a | **ConfiDent** — Desktop Full 9 *(Basic/Pro non verificate)* | Nessuna guida pubblica; in V3 osservate struttura locale (`ConfiDENT.mdb`, `STORICO`, `IMMAGINI.MDB`, `DOCPAZIENTI`, `SKDENT`, `xml`) e funzioni di layout `UtilityBackup`/vCard/export immagini (**N·app**) | **Condizionata a R6:** DB dimostrativi sono Access Jet 3/4 leggibili con `mdbtools` senza password, **ma** 0 FK dichiarate (5 nomi colonna per paziente, `CodPazFor` promiscuo), `.MDR` proprietario, e contraddizione con FAQ «database criptato» | **Strutturata (osservata su demo V3, da confermare su studio):** anagrafiche, agenda, anamnesi, diario, parodontale, orto/gnato, schede, preventivi, fatture, TS, pagamenti, prima nota. **Documentale:** `DOCPAZIENTI`, XML fatture, immagini (percorso fisico da verificare). **Limite:** odontogrammi grafici `.MDR` non riconosciuti | Ispezione statica installer Full 9 (V3); **nessun export eseguito** | **R6:** VM isolata su caso 6.1 (`UtilityBackup`, password/cifratura reale, percorso immagini, `.MDR`, eventuale SQL Server) | [scheda](schede/confident.md#passo-5--fattibilità-e-autonomia) |
| 6b | **ConfiDent X** — Cloud | Nessuna procedura documentata; contratto/DPA non pubblici | **Non valutabile** | **Non verificata** su tutte le categorie | Sito/FAQ; demo non raggiungibile (SSL/DNS); **non provato** | **R6:** accesso valido alla demo Cloud + risposta Media Lab su export/contratto | [scheda](schede/confident.md#passo-5--fattibilità-e-autonomia) |

### 3.2 Matrice 2 — Difficoltà, lavoro ricorrente, autonomia del dentista e assistenza

| # | Gestionale / variante | Difficoltà iniziale e manutenzione | Lavoro ricorrente per studio | Azioni richieste allo studio | Autonomia del dentista *(doc. / verif. / plausibile)* | Assistenza *(necessaria / condizionata / possibile)* | Scheda |
|---|---|---|---|---|---|---|---|
| 1a | **AlfaDocs** — Cloud (Backup ZIP) | **Iniziale:** medio-alta (non finale senza R1: schema XML proprietario su 23 sezioni, allegati senza estensione, `data.zip`). **Manutenzione:** media (SaaS senza schema versionato) | **Basso** (dopo costruzione), salvo archivi molto pesanti o RX locali separate | Accedere da admin a studio chiuso → Crea Backup + password → scaricare ZIP entro 30 gg → caricare ZIP + password → controllare e confermare | **Doc.:** alta (download) · **Verif.:** nessuna · **Plausibile:** alta (tutorial + export + caricamento guidato) | **Vecchio fornitore:** non necessaria per download; condizionata per esclusioni/account chiuso. **Nuovo sistema:** condizionata (file grandi, RX locali, anomalie, cambi schema) | [scheda](schede/alfadocs.md#passo-5--fattibilità-e-autonomia) |
| 1b | **AlfaDocs** — Cloud (API 1.1.1) | **Iniziale:** bassa-media (OpenAPI pubblica, finestre 31 gg, rate limit, join indiretto fatture). **Manutenzione:** bassa-media | **Molto basso** (solo revisione casi contabili ambigui) | Avere piano Elite → autorizzare OAuth2 o copiare API Key/ID → controllare e confermare | **Doc.:** alta (chiave API) · **Verif.:** nessuna · **Plausibile:** alta (collegamento autorizzato), ma **solo migrazione parziale** | **Vecchio fornitore:** solo per credenziali OAuth app. **Nuovo sistema:** condizionata (casi fatture senza piano o controparte ≠ paziente) | [scheda](schede/alfadocs.md#passo-5--fattibilità-e-autonomia) |
| 2a | **XDENT** — Cloud (IT) | **Iniziale e manutenzione:** non valutabili (formato art. 8.5 sconosciuto; probabile formato proprietario) | Non valutabile | Inviare richiesta formale a CGM entro i 30 gg dalla chiusura, pagare €30/€80+IVA, ricevere i file | **Doc.:** solo richiesta al fornitore · **Verif.:** nessuna · **Plausibile:** richiesta al fornitore + caricamento **non valutabile** | **Vecchio fornitore:** documentata come via contrattuale prevista (art. 8.5). **Nuovo sistema:** non valutabile / possibile | [scheda](schede/xdent.md#passo-5--fattibilità-e-autonomia) |
| 2b | **XDENT** — Locale LAN / Xsync | **Iniziale e manutenzione:** non valutabili (motore IT, cifratura e differenze 32/64-bit non verificati) | Non valutabile (possibile raccolta separata documenti locali / PACS) | Non accertate per l'edizione italiana | **Doc.:** nessuna (IT) · **Verif.:** nessuna · **Plausibile:** percorso ancora non valutabile | **Vecchio fornitore e nuovo sistema:** non accertata / possibile | [scheda](schede/xdent.md#passo-5--fattibilità-e-autonomia) |
| 3 | **OrisDent** — Q / Air / Evo | **Iniziale e manutenzione:** non valutabili | Non valutabile | Non accertate | **Doc.:** nessuna · **Verif.:** nessuna · **Plausibile:** percorso ancora non valutabile | **Vecchio fornitore e nuovo sistema:** non accertata (mancanza di documentazione ≠ obbligo) | [scheda](schede/orisdent.md#passo-5--fattibilità-e-autonomia) |
| 4a | **Windent** — Desktop/LAN Windows | **Iniziale e manutenzione:** non valutabili (formato/motore ignoti; versioni dal 2002/2017; moduli separati) | Non valutabile (alto se si usano flussi CSV/XLS personalizzati) | Non accertate per archivio completo (per parziali: add-on + Manutenzione + contatto assistenza per Export Commercialista) | **Doc.:** solo add-on parziali · **Verif.:** nessuna · **Plausibile:** percorso ancora non valutabile | **Vecchio fornitore:** necessaria per Export Commercialista; non accertata per archivio completo. **Nuovo sistema:** non valutabile / possibile | [scheda](schede/windent.md#passo-5--fattibilità-e-autonomia) |
| 4b | **Windent** — Quaderno Online | **Iniziale e manutenzione:** non valutabili | Non valutabile | Richiesta consegna archivio al fornitore [I] | **Doc.:** nessuna · **Verif.:** nessuna · **Plausibile:** richiesta al fornitore + caricamento non valutabile | **Vecchio fornitore:** plausibilmente necessaria [I] per accesso ai server remoti. **Nuovo sistema:** non valutabile | [scheda](schede/windent.md#passo-5--fattibilità-e-autonomia) |
| 5 | **UNO** — Desktop/LAN + MBC | **Iniziale e manutenzione:** non valutabili | Non valutabile | Non accertate (solo export report MBC se modulo attivo) | **Doc.:** solo report MBC · **Verif.:** nessuna · **Plausibile:** percorso ancora non valutabile | **Vecchio fornitore e nuovo sistema:** non accertata / non valutabile | [scheda](schede/uno.md#passo-5--fattibilità-e-autonomia) |
| 6a | **ConfiDent** — Desktop Full 9 | **Iniziale:** alta (161 tabelle senza FK, 5 nomi chiave paziente, DB multipli, `.MDR` proprietario, incognita cifratura/SQL). **Manutenzione:** media (versioni `VERDB`, Basic/Pro/Full) | **Basso-medio** (raccolta multi-cartella/`STORICO`, gestione record orfani e `CodPazFor`) | Eseguire backup a programma chiuso o raccogliere cartelle `Dati`/`STORICO`/`Immagini` su PC/LAN → caricare → controllare e confermare | **Doc.:** nessuna · **Verif.:** nessuna (V3 è statica) · **Plausibile:** condizionata a R6 (guidata se `UtilityBackup` è unico e leggibile; con aiuto raccolta se multi-cartella LAN) | **Vecchio fornitore:** condizionata (solo se DB reale cifrato/SQL Server; richiede contratto annuo). **Nuovo sistema / IT studio:** condizionata (raccolta LAN, orfani, `.MDR`) | [scheda](schede/confident.md#passo-5--fattibilità-e-autonomia) |
| 6b | **ConfiDent X** — Cloud | **Iniziale e manutenzione:** non valutabili | Non valutabile | Non accertate | **Doc.:** nessuna · **Verif.:** nessuna · **Plausibile:** percorso ancora non valutabile | **Vecchio fornitore e nuovo sistema:** non accertata / non valutabile | [scheda](schede/confident.md#passo-5--fattibilità-e-autonomia) |

---

## 4. Percorsi possibili e condizioni *(da consolidare al checkpoint 8)*

> In aggiornamento al termine dei 24 gestionali.

## 5. Difficoltà di costruzione, manutenzione e lavoro ricorrente *(da consolidare al checkpoint 8)*

> In aggiornamento al termine dei 24 gestionali.

## 6. Autonomia del dentista e assistenza *(da consolidare al checkpoint 8)*

> In aggiornamento al termine dei 24 gestionali.

## 7. Incertezze, controlli e verifiche decisive *(da consolidare al checkpoint 8)*

> In aggiornamento al termine dei 24 gestionali.

---

## 8. Avanzamento e questioni aperte

| Checkpoint | Gestionali | Stato | Note / questioni aperte principali |
|---|---|---|---|
| 1 | AlfaDocs, XDENT, OrisDent | Completato | **AlfaDocs:** R1 decisiva su `data.xml` (odontogramma, denti, allegati, «dati principali» vs «tutti»); API solo piano Elite e senza dati clinici. **XDENT:** divario manuale ZA / edizione IT; formato consegna Cloud art. 8.5 (€30/€80+IVA) con app di sola lettura; documenti locali/PACS. **OrisDent:** buio documentale su Q/Air/Evo; indizio terzi `Strumenti → Esportazione dati` da verificare (R3). |
| 2 | Windent, UNO, ConfiDent | Completato | **Windent:** formati archivi/backup e versioni pre-2017 ignoti (R4); Quaderno Online su server fornitore. **UNO:** buio documentale su DB/export, solo report MBC (R5). **ConfiDent Full 9:** `.mdb` dimostrativi leggibili in V3, ma 161 tabelle senza FK, `.MDR` proprietario, contraddizione con FAQ «database criptato» e possibile SQL Server (R6); **ConfiDent X Cloud** non raggiungibile. |
| 3 | Horizon Blue / Studio D, FACILE.net, DENTIX | In attesa | — |
| 4 | Dentina, MIND, GipoDental | In attesa | — |
| 5 | DentalOpera, Dento, DrawDent | In attesa | — |
| 6 | TGSpeedy, Dentus, Open Kanino | In attesa | — |
| 7 | Deskvibe, Odontia, GestionaleDentale | In attesa | — |
| 8 | DentalManager, Hydradent, Treatbase | In attesa | — |
| Chiusura | Sintesi trasversale §2, §4–§7 e aggiornamento `roadmap.md` | In attesa | — |
