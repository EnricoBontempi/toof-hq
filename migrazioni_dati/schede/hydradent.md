# Hydradent (MindBitLabs) — scheda di esportazione (Passo 2)

**Blocco:** C · **Variante:** 100% cloud (web) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | MindBitLabs, «in corso di formalizzazione come SRLS», «P.IVA in registrazione» [D] |
| Piani | Starter €20/mese, Solo €39, Studio €69, Clinica €139 (IVA esclusa); prova di 30 giorni senza carta [D] |
| Hosting | Database Convex su AWS in Irlanda (UE); file cifrati su Backblaze B2 Frankfurt [D] |
| Contratto | «Termini di Servizio», ultimo aggiornamento **29/09/2026**, pubblici. Nota in calce del fornitore: «Queste informative sono un template iniziale. Verranno aggiornate prima del primo cliente pagante con consulenza legale specializzata» [D] → **testo provvisorio** |

## 2. Prerequisiti
Account dello studio. L'export vale anche su piano scaduto (vedi sotto) [D]. Ruoli [N].

## 3. Procedura autonoma
> **Sintesi:** export JSON e file dichiarato dal fornitore. Se l'export sia autonomo o su richiesta non è accertato. Nessuna procedura self-service (menu, passaggi) è documentata e i Termini sono un «template iniziale» provvisorio.

- Termini §6: «Il Cliente può richiedere in qualsiasi momento, gratuitamente, l'esportazione completa dei dati in formato strutturato (**JSON**); i file (radiografie, audio, PDF) si scaricano a parte» [D]. Il verbo «richiedere» lascia aperto se l'export sia self-service o a richiesta [N].
- FAQ: «Export dei dati in JSON in qualsiasi momento (art. 20 GDPR)» [D]. Nella tabella comparativa: «GDPR export totale studio» [D].
- Pagina sicurezza: «Esportazione completa dei dati del paziente (JSON, file a parte)» — ✓ Attivo [D]. Riguarda il singolo paziente.
- «API & webhook pubblici» dichiarati (piano Studio: «API + webhook») [D]; documentazione [N].
- Fatture B2B in XML FatturaPA 1.2.2 [D].

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Tutte le entità dello studio (anagrafiche, cartelle, fatture «ecc.») | JSON strutturato dichiarato [D]; modalità (autonoma o su richiesta) [N]; schema e completezza per categoria [N] |
| Radiografie, CBCT, STL, foto, audio, PDF | Scaricabili a parte [D]; struttura dell'archivio [N] |
| Fatture B2B | XML FatturaPA [D] |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** supporto via e-mail (support@hydradent.com) nei giorni lavorativi [D]. Per i piani Enterprise: «Repository codice cliente disponibile come escrow» [D].
- **(b) Estrazione:** i Termini §6 prevedono che il Cliente possa «**richiedere**» gratuitamente l'esportazione completa in JSON [D]. Il testo non chiarisce se la richiesta si soddisfi con una funzione dell'applicazione o con un'esportazione eseguita dal fornitore [N].
- **(c) Necessità:** **non accertata**. Non c'è una procedura self-service documentata (menu, passaggi) per l'export dell'intero studio. La FAQ («Export dei dati in JSON in qualsiasi momento») non indica chi lo esegua [D/N]. Non si può quindi considerare superflua l'assistenza. I termini sono dichiarati dal fornitore stesso «template iniziale» provvisorio [D].

## 6. Costi e tempi
Export «gratuitamente» [D]; tempi [N].

## 7. Condizioni pratiche
- Recesso in qualsiasi momento da `Impostazioni → Abbonamento` o via e-mail (Termini §8) [D].
- «Dalla cessazione i dati restano disponibili per l'export per **90 giorni**, poi vengono cancellati definitivamente e in automatico, file compresi»; avvisi via e-mail 30 e 7 giorni prima [D].
- A scadenza della prova l'app va «in modalità sola lettura» (FAQ) [D].
- FAQ: «Export totale dei dati garantito gratis sempre, anche su piano scaduto» [D] (dichiarazione commerciale; i Termini fissano il limite dei 90 giorni).
- Fornitore in fase di avvio, con termini dichiaratamente provvisori → stabilità delle garanzie [I: da riverificare].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Termini di Servizio (29/09/2026; §3, §5, §6, §8) — https://hydradent.com/termini
- Home, prezzi, FAQ, confronto — https://hydradent.com/
- Sicurezza (tabella delle misure GDPR) — https://hydradent.com/sicurezza

**Verifiche necessarie:**
1. Prova di 30 giorni con dati fittizi: eseguire l'export JSON e documentare schema, entità (agenda, odontogramma, piani, preventivi, pagamenti, consensi) e modalità di download dei file (non svolta).
2. Testo definitivo dei Termini e DPA, quando pubblicati.
3. Documentazione delle API pubbliche.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** Hydradent (cloud: database Convex su AWS Irlanda, file su Backblaze B2 Francoforte), Italia; fornitore in fase di avvio · **Nessuna prova svolta**: la prova di 30 giorni richiede un account. **Termini provvisori:** i Termini (29/09/2026) sono dichiarati dal fornitore stesso «un template iniziale». Tutto ciò che segue vale per quel testo e va riverificato sulla versione definitiva.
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

| Fonte | Testo | Che cosa aggiunge |
|---|---|---|
| Termini §6 | «Il Cliente può **richiedere** in qualsiasi momento, gratuitamente, l'esportazione completa dei dati in formato strutturato (**JSON**); i file (radiografie, audio, PDF) si scaricano a parte» | Formato JSON per i dati; file separati. Il verbo «richiedere» non dice chi esegue l'export |
| FAQ | «Export totale in formato JSON strutturato… **o PDF per cartelle e fatture**. L'export è disponibile anche dopo la fine del piano per almeno 90 giorni **in formato scaricabile**» | Seconda forma di uscita: PDF di cartelle e fatture |
| FAQ («se Hydradent chiude») | «Procedura di emergency export documentata nei termini di servizio»; «Repository codice cliente disponibile come escrow per i piani Enterprise» | **Discrepanza:** i Termini del 29/09/2026 non contengono una procedura di emergency export, solo la frase del §6 |
| DPIA v1.0 (19/05/2026), pagina «Sicurezza» | Fra le misure: «Export + cancellazione **self-service**»; per il rischio di lock-in: «Export totale art. 20 disponibile sempre (**JSON dump**)» e «Schema dati documentato in `docs/PROJECT_OVERVIEW.md`» | Indica un export eseguito dallo studio, ma senza menu né passaggi. Lo schema è citato come documento **interno al repository** del fornitore, non pubblicato |
| Pagina «Sicurezza», tabella GDPR | «Esportazione completa dei dati **del paziente** (JSON, file a parte) — ✓ Attivo» | Export per singolo paziente (art. 15 e 20) |
| Home | «API & webhook pubblici» (piano Studio: «API + webhook») | Nessuna documentazione delle API nella sitemap (17 URL); `/api/` è escluso in `robots.txt` |
| FatturaPA | «generazione XML FatturaPA 1.2.2 per B2B»; per le spese sanitarie ai privati fatturazione senza SdI e invio al Sistema TS | Vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md) |

**Modalità dell'export: ancora non accertata, ma con indizi più forti che al passo 2.** La DPIA parla di export «self-service» e la FAQ di «formato scaricabile». I Termini usano invece «richiedere». Nessuna fonte indica menu, nomi dei file, struttura del JSON (un file o più file, un archivio unico o più archivi) o modalità di download dei file.

**File gestiti, quindi potenzialmente presenti fra i «file a parte»:** DICOM (`.dcm`), JPG/PNG/HEIC/TIFF, video MP4, modelli 3D STL/OBJ/PLY/GLB, referti PDF e Word, audio delle visite (FAQ e home). Che si scarichino nel formato originale è plausibile [I], ma non è dichiarato.

### P3.2 Struttura interna documentata

Nessuno schema pubblico. Lo schema esiste come documento interno citato dalla DPIA (`docs/PROJECT_OVERVIEW.md`), non accessibile. Dal sito emerge il modello:
- «cartella clinica FDI», «Schema dentale interattivo, parodontogramma a 6 siti, eventi per dente con storico, foto e RX legate al dente»;
- dettatura vocale trascritta e proposta sullo schema dei denti («otturazione sul 46»);
- agenda multi-operatore sincronizzata con Google Calendar;
- fatturazione B2C sanitaria con bollo virtuale e opposizione al 730; anamnesi digitale; firma elettronica.

**Tracciati in ingresso, da non confondere con l'export:** Hydradent importa CSV «con i formati di Esagono, Easy Dental, OrisDental, Dentista.it e generici» (FAQ). Le colonne non sono pubblicate.

### P3.3 Contenuto per categoria

L'«esportazione completa dei dati» (Termini §6), l'«Export totale» (FAQ, DPIA) e il «JSON dump» non elencano entità. Le categorie che i Termini citano come **dati del Cliente** non sono per questo nominate come contenuto del JSON: sono **Dg**. Sono invece **D** i file che i Termini dicono scaricabili a parte e i PDF della FAQ.

| Categoria | JSON (export totale) | File a parte / PDF | Evidenza |
|---|---|---|---|
| Anagrafiche | **Dg** | — | «anagrafiche pazienti» fra i dati del Cliente (Termini §6) |
| Agenda | **Dg** | — | Solo tramite l'«export totale» |
| Anamnesi, diario, odontogramma | **Dg** | PDF delle cartelle **D** (FAQ) | Eventi per dente a video: **N·app**; rappresentazione nel JSON N |
| Prestazioni, listini, piani, preventivi | **Dg** | — | Solo tramite l'«export totale» |
| Fatture, pagamenti, scadenze | **Dg** | PDF delle fatture **D** (FAQ); XML FatturaPA **S-std** solo B2B (generazione [D], download N) | |
| Immagini | **N** (riferimenti ai file nel JSON non descritti) | «radiografie… si scaricano a parte» **D** (formato originale [I]) | DICOM, JPG/PNG/HEIC/TIFF, STL/OBJ/PLY/GLB gestiti dal programma: **N·app** per i formati non nominati nei Termini |
| Consensi e allegati | **N** | «audio, PDF» **D**; dati di firma **N** | |

### P3.4 Collegamenti fra dati

Non documentati nell'export. Nel modello interno foto e radiografie sono «legate al dente». Come il JSON colleghi i record ai file scaricati a parte (nomi, percorsi, chiavi) è **[N]**, ed è la verifica più importante per un export con dati e file separati.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Prova di 30 giorni con dati fittizi (passo 4). Eseguire l'export totale e quello per paziente e descrivere:
   - menu;
   - file JSON e loro schema;
   - archivio dei file;
   - chiavi di collegamento;
   - presenza di agenda, odontogramma, piani, pagamenti, consensi e audio.
2. Richiesta al fornitore di `docs/PROJECT_OVERVIEW.md` o di uno schema pubblico, e della documentazione delle API.
3. Versione definitiva dei Termini e del DPA, con la «procedura di emergency export» citata nella FAQ.

**Per dimostrare un limite effettivo:** nessuna esclusione dichiarata. I limiti oggi riguardano la **stabilità delle garanzie** (testo contrattuale provvisorio, fornitore in costituzione) e la **modalità** («richiedere» contro «self-service»), non i contenuti.

**Fonti del passo 3 (lette integralmente il 2026-12-05):** https://hydradent.com/ ; https://hydradent.com/faq ; https://hydradent.com/termini (29/09/2026) ; https://hydradent.com/sicurezza ; https://hydradent.com/sicurezza/dpia (v1.0, 19/05/2026; nomi di persone non riportati) ; https://hydradent.com/sicurezza/sub-processori ; https://hydradent.com/sitemap.xml ; https://hydradent.com/robots.txt ; https://hydradent.com/blog/passare-da-orisdent-a-gestionale-cloud (vedi la segnalazione su OrisDent in [`03_formati.md`](../03_formati.md) §7).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R23). Le evidenze dei passi 2 e 3 restano valide.

- La prova di 30 giorni richiede un account: non creato.
- **Serve:** una decisione interna sull'account, poi export totale ed export per paziente sul caso fittizio comune. Vanno chiesti al fornitore `docs/PROJECT_OVERVIEW.md` o uno schema pubblico, la documentazione delle API, la versione definitiva di Termini e DPA e la «procedura di emergency export». **Sospeso:** completezza dell'export dichiarato.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (Termini 29/09/2026 **dichiaratamente provvisori**, DPIA v1.0 19/05/2026, pagine sicurezza/FAQ lette integralmente; nessuna prova su account di prova eseguita, R23). Variante unica: **100% cloud SaaS** (Convex su AWS Irlanda + Backblaze B2 Francoforte), fornitore in costituzione (*MindBitLabs*).

### A. Ottenimento dei dati

- **Export JSON + file dichiarato gratuitamente, con modalità non accertata e garanzie provvisorie:**
  - *Termini §6 (29/09/2026):* «Il Cliente può **richiedere** in qualsiasi momento, gratuitamente, l'esportazione completa dei dati in formato strutturato (**JSON**); i file (radiografie, audio, PDF) si scaricano a parte» [D]. **Avvertenza cruciale:** i Termini riportano la nota «Queste informative sono un **template iniziale**. Verranno aggiornate prima del primo cliente pagante» [D].
  - *DPIA v1.0 e FAQ:* la DPIA parla di «Export + cancellazione **self-service**» e «JSON dump», la FAQ di «formato scaricabile» e «PDF per cartelle e fatture», ma **nessun menu né procedura operativa** è documentato e c'è una discrepanza interna (la FAQ cita una «procedura di emergency export documentata nei termini di servizio» che nei Termini del 29/09/2026 non è presente).
  - *Altri percorsi dichiarati:* export JSON per **singolo paziente** (dichiarato attivo nella pagina Sicurezza); **API & webhook pubblici** dichiarati nel piano Studio, ma senza documentazione pubblica (`/api/` escluso in `robots.txt`); fatture XML FatturaPA 1.2.2 solo B2B (download non descritto).
  - *Finestra post-cessazione:* secondo i Termini provvisori, i dati restano disponibili per l'export per **90 giorni** anche dopo la cessazione (app in modalità sola lettura a scadenza), con avvisi a 30 e 7 giorni prima della cancellazione automatica [D].
- **Condizioni sconosciute:** modalità effettiva (pulsante self-service in blocco vs richiesta via email), ruoli abilitati, schema JSON (citato solo come documento interno `docs/PROJECT_OVERVIEW.md`), struttura del download dei file a parte, testo definitivo di Termini e DPA.

### B. Possibilità di trasferimento

- **Archivio completo (JSON + file a parte) — potenzialmente favorevole, ma oggi non verificato e soggetto a termini provvisori (R23):**
  - *Potenzialmente trasferibili come dati strutturati (promessa generica `Dg`, schema `N`):* il «JSON dump» totale promesso da Termini/DPIA/FAQ (nel modello a video: anagrafiche, agenda, cartella clinica FDI, parodontogramma a 6 siti, eventi per dente con storico, piani, fatture B2C/B2B, anamnesi).
  - *Come documenti storici consultabili / allegati (`D`):* «radiografie, audio, PDF» scaricabili a parte, più PDF di cartelle e fatture (FAQ). In-app sono gestiti anche DICOM (`.dcm`), JPG/PNG/HEIC/TIFF, MP4, STL/OBJ/PLY/GLB, Word: che escano nel formato originale è plausibile [I], non dichiarato.
  - *Collegamenti e punti critici non verificati:* come il JSON colleghi i record (paziente, dente, visita) ai file scaricati a parte (chiavi, nomi file, percorsi), se i file si scarichino in un unico archivio o singolarmente, codifica di odontogramma FDI e parodontogramma 6 siti nel JSON, metadati di firma elettronica.
  - *Esclusioni:* nessuna categoria è dichiarata esclusa.
  - *Condizioni perché funzioni:* ispezionare l'export totale reale sul caso fittizio 6.1 (R23) e verificare stabilità dello schema e testo definitivo di Termini/DPA.

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Lavoro iniziale:** **medio (non definitivo prima di R23).** Formato aperto JSON senza cifratura proprietaria dichiarata e modello dati moderno (FDI); gli ostacoli concreti sono l'assenza di schema pubblico e di documentazione API, la verifica dei riferimenti JSON ↔ file a parte (DICOM, STL, audio, PDF) e il fatto che il fornitore è in fase di avvio con termini provvisori.
- **Manutenzione:** **media-alta** (prodotto giovane in evoluzione rapida, con termini provvisori e probabili cambi di schema JSON prima di una stabilizzazione).
- **Lavoro ricorrente per studio:** **basso** se confermato il download self-service in blocco (JSON + archivio file); **medio** se i file andassero scaricati separatamente o richiesti ogni volta al supporto.

### D. Autonomia del dentista

- **Autonomia documentata:** non accertata — la DPIA dichiara «self-service», i Termini usano «richiedere», e manca una procedura passo-passo pubblica.
- **Autonomia verificata operativamente:** **nessuna** (R23).
- **Autonomia plausibile dopo lo sviluppo (ancora da provare):** **potenzialmente alta (tutorial + export + caricamento)** qualora R23 confermi che l'export totale JSON + file è scaricabile in blocco in autonomia (con il vantaggio dei 90 giorni in sola lettura post-cessazione), oppure **collegamento autorizzato** se venissero pubblicate le API del piano Studio. Se invece l'export totale richiedesse un ticket email, il percorso diventerebbe «richiesta al vecchio fornitore + caricamento».

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento export | Ambiguità tra «richiedere» (Termini provvisori §6) e «self-service» (DPIA); assenza di procedura documentata | Vecchio fornitore (MindBitLabs) | **Non accertata** (non dichiarabile superflua prima di R23 e dei Termini definitivi) |
| Caricamento e controllo | File pesanti separati (DICOM/STL/video/audio), verifica chiavi JSON ↔ file, eventuali cambi rapidi di schema | Assistenza del nuovo sistema | **Condizionata** (se confermato self-service) |

### F. Controlli, limiti e prove decisive

- **Controlli di completezza e correttezza:** verifica della copertura di tutte le categorie del caso fittizio 6.1 nel JSON dump (inclusi odontogramma FDI, parodontogramma 6 siti, agenda, pagamenti, consensi); controllo 1:1 che ogni file scaricato a parte (DICOM, STL, audio, PDF) sia integro e correttamente collegato al record paziente/dente nel JSON.
- **Limiti/rischi noti:** instabilità giuridico-contrattuale (Termini dichiarati «template iniziale», società in costituzione) e discrepanza interna sulla «procedura di emergency export».
- **Prova decisiva che può cambiare la valutazione (R23):** previa decisione interna, attivare la prova gratuita di 30 giorni senza carta con il caso fittizio 6.1, verificare se l'export totale e per paziente siano self-service, ispezionare JSON + archivio file + chiavi di collegamento e chiedere al fornitore `docs/PROJECT_OVERVIEW.md` (o schema pubblico), documentazione API e versione definitiva di Termini e DPA.
