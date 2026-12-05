# XDENT — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti:** Locale LAN (64-bit post-2019 e 32-bit precedenti), XDENT Cloud, ibrida Xsync · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato da fonte del fornitore, non provato; **[P]** provato (nessuna prova in questo passo); **[I]** inferenza motivata; **[N]** non noto.

## 1. Identificazione

| Voce | Valore |
|---|---|
| Fornitore | CompuGroup Medical Italia S.r.l. (incorporante di CGM Xdent Software S.r.l.) |
| Prodotto | XDENT (Mono-professionista, Studio associato, Clinic, Network) |
| Evidenze sull'interfaccia | Unico manuale pubblico trovato: **«CGM XDENT Software — Quick Guide, Version 1.2»**, edizione **in inglese pubblicata da CGM Sudafrica** (`cgm.com/zaf_en/...`), 156 pagine. Applicabilità all'edizione italiana e corrispondenza dei menu **da verificare** [N]: nessun manuale italiano pubblico (il portale clienti *CGM PORTAL* è riservato). Il manuale resta una pista, con questo ambito |
| Contratto (fonte italiana, distinta dal manuale) | «Condizioni generali per la fornitura di software, prodotti e servizi professionali», CGM Italia, PDF **«Condizioni_Generali_Contratto_CGM_XDent.pdf» [ver. del 02/07/2024]**; esiste anche la versione generale CGM Italia [ver. del 9 luglio 2024] |

## 2. Prerequisiti
- **Locale:** secondo il manuale **dell'edizione sudafricana**, accesso al menu *Operation(s)* e un supporto di destinazione (disco/cartella) [D-ZA]; permessi richiesti non indicati [N]. Procedura documentata nel manuale dell'edizione sudafricana; applicabilità all'edizione italiana e corrispondenza dei menu da verificare.
- **Cloud (edizione italiana):** le Condizioni italiane prevedono un servizio CGM a pagamento per mettere a disposizione i dati (art. 8.5, vedi §5) [D]; se esista anche un export self-service dell'archivio non è documentato [N].
- Contratto di assistenza: le condizioni lo dichiarano «necessario per l'uso appropriato» (art. 1.4) ma non lo legano esplicitamente al backup [D].

## 3. Procedura autonoma

> **Ambito delle §3.1–3.2:** Procedura documentata nel manuale dell'edizione sudafricana; applicabilità all'edizione italiana e corrispondenza dei menu da verificare. I menu sono riportati in inglese come nel manuale; nessuna fonte italiana li conferma.

### 3.1 Backup dall'applicazione (locale) [D — manuale edizione sudafricana v1.2, §6.8]
- Menu **`Operation > Backup`**: «salva tutti i dati in una posizione a scelta… in una cartella con data e ora».
- Ripristino: **`Operations > Restore from Backup`**; si può scegliere backup **completo** o **parziale** («on some log, image, documents»).
- Formato del backup, cifratura, leggibilità esterna: **[N]**. È un backup **ripristinabile in XDENT**, non un export strutturato documentato. Il riferimento a un database 4D presente in ricerche precedenti non è confermato da fonti primarie.

### 3.2 Export parziali da interfaccia [D — manuale edizione sudafricana v1.2, salvo l'ultima riga]
| Export | Percorso nel manuale | Formati |
|---|---|---|
| Elenco ricevute/documenti emessi | `Accounting > Documents to be Issued > Receipts List` (§14.2) | **HTML, Text, CSV, Excel** |
| Report (contabilità, acquisti, anamnesi/medical history, appuntamenti, pazienti, magazzino) | Sezione Reports (§16.1–16.6), con intervallo di date | **Excel** («results can be exported to Excel data sheets») |
| Tabella patologie/condizioni (archivio di configurazione) | Impostazioni, patologie e condizioni (§6) | HTML, Text, Excel |
| Fatturazione elettronica (**fonte italiana**: pagina `xdent.it/fatturazione-elettronica-xdent/`) | modulo dedicato; menu [N] | XML FatturaPA [I] |

Questi export coprono **elenchi e report**, non l'archivio clinico completo (diario, odontogramma, piani di cura con stato, immagini). I campi dei report non sono descritti [N].

### 3.3 Servizi
- **XBackup**: backup remoto automatico cifrato su server CGM [D]; serve alla continuità, non consegna file leggibili allo studio [D/N].
- Sezioni del manuale su *Xsync*, *Xbackup* e *Operations* marcate **«Pending»** (non scritte) nella v1.2.
- Il sito xdent.it (127 pagine HTML scansionate il 2026-12-05) non contiene procedure di esportazione; menziona solo «Migrazione dati sicura dal 98% dei gestionali in commercio» (ingresso) e export PDF/PPT delle presentazioni ortodontiche.

## 4. Risultato ottenuto
| Categoria | Percorso autonomo documentato (**manuale edizione sudafricana**, applicabilità all'edizione italiana da verificare; salvo dove indicato) |
|---|---|
| Anagrafiche | Report pazienti in Excel [D] (campi [N]) |
| Agenda | Report appuntamenti in Excel [D] (campi [N]) |
| Cartella clinica, odontogramma, piani di cura | Nessun export strutturato documentato [N] |
| Fatture / ricevute | Elenco ricevute HTML/Text/CSV/Excel [D-ZA]; XML FatturaPA [I, fonte italiana] |
| Pagamenti | Report contabili Excel [D] (contenuto [N]) |
| Immagini, documenti, consensi | Solo nel backup (opzione partial «image, documents») [D]; formato [N] |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

Le evidenze di questa sezione provengono dalle **Condizioni contrattuali italiane** di CGM (fonte distinta dal manuale sudafricano del §3).

**XDENT Cloud (SaaS)**, Condizioni CGM XDent ver. 02/07/2024, **art. 8.5** [D]:
- *Durante il contratto*: «su richiesta del Cliente, i dati presenti sui server CGM possono essere messi a disposizione del Cliente mediante sistema di interscambio elettronico; il costo di tale servizio è di **euro 30,00 oltre IVA**».
- *A conclusione*: i dati «saranno messi a disposizione… mediante sistema di interscambio elettronico **insieme ad una applicazione software CGM per computer desktop Windows o MacOS in grado di leggere i dati. Tale applicazione non avrà funzionalità operativa**»; il costo… è di **euro 80,00 oltre IVA**».
- Il formato dei dati consegnati non è specificato [N]. La presenza di un'applicazione di lettura dedicata suggerisce un formato non immediatamente leggibile da terzi [I].
- Versione generale CGM Italia (9/7/2024) art. 8.4: per i SaaS «CGM garantisce la **portabilità dei dati** su richiesta del Cliente e la cancellazione degli stessi entro **30 giorni** successivi alla chiusura» [D]. Non specifica formato né costo.

**XDENT Locale**, art. 8.4 (ver. XDent): copie di backup «eseguite ed inviate da CGM al Cliente previo pagamento del corrispettivo convenuto», anche su supporto ottico [D]. Nessun servizio documentato di export strutturato per migrazione verso terzi [N].

**Distinzione dei tre fatti:**
- **(a) Assistenza:** numero verde `800.011.781`, portale clienti CGM PORTAL (riservato); contratto di assistenza «necessario per l'uso appropriato» (art. 1.4) [D]. `commerciale@xdent.it` è il canale commerciale.
- **(b) Estrazione:** esiste come servizio contrattuale a pagamento: Cloud art. 8.5; Locale, copie di backup art. 8.4 [D].
- **(c) Necessità:**
  - *Cloud*: **non accertata**. Per l'edizione italiana Cloud non è documentata una funzione self-service di export dell'archivio. Il servizio art. 8.5 è l'unica via descritta, ma non risulta che sia l'unica possibile [N].
  - *Locale*: **non accertata**. Il backup da menu è documentato solo nel manuale dell'edizione sudafricana. Applicabilità all'edizione italiana, formato e leggibilità esterna del backup sono da verificare [N].

## 6. Costi e tempi
- Cloud: €30 + IVA (copia durante il contratto); €80 + IVA (dati + lettore a fine contratto) [D]. Tempi di attesa [N].
- Locale: backup dal menu (manuale dell'edizione sudafricana, applicabilità all'edizione italiana da verificare) senza costo documentato; lavoro umano e durata [N]. Servizi CGM a listino non pubblico [N].

## 7. Condizioni pratiche
- Cloud: cancellazione entro 30 giorni dalla chiusura (versione generale CGM Italia) → la richiesta va fatta **prima o al momento della cessazione** [D/I].
- Locale: obblighi del cliente di eseguire backup regolari e prima di ogni intervento CGM (art. 8.1–8.2) [D].
- Password/cifratura del backup locale [N]; dati clinici dichiarati cifrati (pagina GDPR) [D].

## 8. Evidenze e lacune
**Fonti:**
- Manuale «CGM XDENT Software | Quick Guide v1.2» (PDF, CGM ZA) — https://www.cgm.com/zaf_en/data/downloads/xdent-training/xdent-user-guide-v1-2.html (letto integralmente: §6.8 Back-Up; §14.2 Receipts; §16 Reports; §17–18 «Pending»)
- Quick guide v0.9 2016 (CGM ZA) — https://www.cgm.com/zaf_en/data/downloads/xdent-training/xdent-quick-user-guide-v0-9-20160317.html
- Condizioni CGM XDent ver. 02/07/2024 — https://www.cgm.com/_Resources/Persistent/4b24ec5efeefce22352ff25c0d098dad8cadf3db/Condizioni_Generali_Contratto_CGM_XDent.pdf (art. 8.4, 8.5)
- Condizioni CGM Italia ver. 9/7/2024 — https://www.cgm.com/_Resources/Persistent/b1bd5855a46e8425dbc7448fb8d383056f99a1f1/Condizioni_Generali_Contratto_CGM_Italia_09072024.pdf (art. 8.4)
- Pagina condizioni — https://www.cgm.com/ita_it/chi-siamo/condizioni-generali-di-vendita.html
- Scansione testuale delle 127 pagine HTML in https://www.xdent.it/page-sitemap.xml (2026-12-05)

**Sconosciuto e verifiche:**
1. Esistenza nell'edizione italiana, formato e leggibilità del backup locale (`Operation > Backup` nel manuale ZA) → ispezione di un backup di prova da installazione con dati fittizi.
2. Esistenza di un export strutturato completo (cartella, odontogramma, piani) → domanda a CGM: «Esiste una funzione o un servizio per esportare l'intero archivio XDENT (pazienti, diario, odontogramma, piani, preventivi, fatture, pagamenti, immagini) in formati aperti? Con quale costo e tempo?».
3. Formato della consegna cloud ex art. 8.5 e natura dell'applicazione di lettura → stessa domanda + richiesta di specifica.
4. Menu italiani corrispondenti al manuale dell'edizione sudafricana (backup, ricevute, report) → sessione osservata su XDENT italiano.
5. Differenze 32-bit/64-bit e Xsync → [N].

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Nessuna prova svolta.**
> **Ambito delle fonti, tenuto distinto:** **[ZA]** manuale «CGM XDENT Software — Quick Guide» v1.2, **dicembre 2016**, edizione sudafricana (revisione letta nel PDF), e schede di formazione «Dentalwize XDENT training reference sheet» dell'11/05/2022, sempre CGM Sudafrica. **[IT]** Condizioni CGM XDent 02/07/2024 e sito `xdent.it`. Nulla di [ZA] si estende automaticamente all'edizione italiana.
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

| Percorso | Natura | File e struttura | Cifratura e strumenti | Evidenza |
|---|---|---|---|---|
| Backup `Operation > Backup` (locale) | **Backup ripristinabile** in XDENT (`Operations > Restore from Backup`, completo o parziale «on some log, image, documents») | Una cartella con data e ora nella destinazione scelta [D-ZA]; file, nomi e formato [N] | [N] | [ZA] 2016, §6.8; applicabilità all'Italia da verificare |
| Elenco ricevute (`Accounting > Documents to be Issued > Receipts List`) | Dati tabellari | HTML, Text, CSV, Excel [D-ZA]; colonne [N] | — | [ZA] §14.2 |
| Report (contabilità, acquisti, anamnesi, appuntamenti, pazienti, magazzino) | Aggregati/statistiche su intervallo di date | «exported to Excel data sheets» [D-ZA]; il capitolo 16 è marcato **«Pending»**: nessun report descritto campo per campo | — | [ZA] §16; schede 2022 (stesso testo) |
| Elenco pazienti | Dati tabellari | La lista pazienti consente di «find, add, delete, browse, duplicate, print and **export** patients' data» [D-ZA 2022]; formato e campi [N] | — | Scheda «Reception and admin» 2022, che rimanda a una guida completa non pubblica («Full Guide_XDENT_English_Clinical», pp. 38–42) |
| Tabella patologie/condizioni | Tabella di configurazione | HTML, Text, Excel [D-ZA] | — | [ZA] |
| XML fatture | Documenti fiscali | FatturaPA [I, fonte IT]; vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md) | — | `xdent.it/fatturazione-elettronica-xdent/` |
| Copia dati Cloud (art. 8.5) | Consegna del fornitore | File via «sistema di interscambio elettronico» + a fine contratto **applicazione CGM di sola lettura** [D-IT]; formato [N] | [N] | [IT] Condizioni 02/07/2024 |
| Copie di backup inviate da CGM (locale, art. 8.4) | Backup | Anche su supporto ottico [D-IT]; formato [N] | [N] | [IT] |

### P3.2 Struttura interna documentata

Nessun tracciato pubblico, né per il backup né per i report. Il formato dichiarato (HTML/Text/CSV/Excel) non dice nulla di colonne, codifica o separatori. Il motore di database dell'edizione italiana non è documentato da fonti primarie (la pista «4D» di ricerche precedenti resta non confermata; una ricerca del 2026-12-05 non ha trovato fonti).

### P3.3 Contenuto per categoria

| Categoria | Backup locale [ZA] | Report / elenchi [ZA] | Servizi CGM [IT] | XML fatture [IT] (generazione [I], download N) |
|---|---|---|---|---|
| Anagrafiche | **N** (contenuto del backup non elencato) | Export elenco pazienti **D**; report pazienti **D** | **Dg** («i dati presenti sui server CGM») | Dati del cessionario **S-std** |
| Agenda | **N** | Report appuntamenti **D** | **Dg** | — |
| Anamnesi, diario, odontogramma | **N** | Report «Medical History» **D** (aggregato, campi N); odontogramma **N** | **Dg** | — |
| Prestazioni, piani, preventivi | **N** | **N** | **Dg** | Righe fattura **S-std** |
| Fatture, pagamenti | **N** | Elenco ricevute **D**; report contabili **D** | **Dg** | **S-std** |
| Immagini, radiografie | Ripristino parziale «image» **D** [ZA]: il backup contiene immagini, formato N | — | **N** | — |
| Consensi, documenti, allegati | Ripristino parziale «documents» **D** [ZA] | — | **N** | — |

«Dg» per i servizi CGM: le Condizioni promettono la consegna dei dati senza elencare categorie. L'inclusione di ciascuna categoria non è verificata. L'XML fatture è uno standard (**S-std**): che l'edizione italiana generi FatturaPA è un'inferenza, e il salvataggio dei file per lo studio non è documentato.

### P3.4 Collegamenti fra dati

Non documentati in nessuna fonte. Due elementi del manuale [ZA] contano per l'associazione degli allegati:
- Radiografie da PACS: dopo l'acquisizione «the patient multimedia archive will contain a **reference** to the scan acquired», ma poco dopo il testo aggiunge che, salvata, l'immagine «will be **copied** in Patient Multimedia Record». Se l'archivio contenga l'immagine o solo un riferimento al PACS esterno **non è chiaro** [N].
- Archivio documenti: «Document archive is managed in **local server**» perché i file sono troppo pesanti per il cloud; con XSync sono sincronizzati tra sedi. Per le installazioni ibride o Cloud, se documenti e immagini stiano sul server CGM, e quindi nella copia dell'art. 8.5, **non è accertato** [N].

Codifiche di denti e superfici: il manuale descrive l'odontogramma grafico (simboli trascinati sul dente), non il dato salvato [N].

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Backup di prova da **XDENT italiano** con dati fittizi: struttura della cartella, motore, cifratura, possibilità di leggerla senza XDENT.
2. File di esempio dell'elenco ricevute e dell'elenco pazienti (edizione italiana): colonne e codifica.
3. Specifica del formato consegnato con il servizio art. 8.5 e natura dell'applicazione di sola lettura (domanda a CGM Italia).
4. Corrispondenza dei menu [ZA] nell'edizione italiana (sessione osservata).

**Per dimostrare un limite effettivo:**
5. Se l'edizione italiana non offre export strutturati di cartella, odontogramma e piani: verificabile solo con sessione osservata o risposta scritta di CGM. L'assenza nel manuale ZA non lo prova.
6. Inclusione delle immagini PACS e dei documenti su server locale nella copia Cloud (art. 8.5): domanda a CGM o confronto su un caso di prova.

**Fonti del passo 3:** manuale ZA v1.2 (PDF servito da `cgm.com/zaf_en/data/downloads/xdent-training/xdent-user-guide-v1-2.html`, rilettura mirata di §6.8, §7.1.4, §7.1.8, §14.2, §16–18 e della tabella revisioni); schede «Dentalwize XDENT training reference sheet» (dentist and oral hygienist; reception and admin), 11/05/2022, stesso percorso `cgm.com/zaf_en/…`; ricerca web del 2026-12-05 su backup/database XDENT (nessuna fonte pertinente).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R2). Le evidenze dei passi 2 e 3 restano valide.

- Nessuna demo pubblica dell'edizione italiana: la home page `www.xdent.it` non ha link di download. Il manuale sudafricano (passo 3) resta l'unica fonte sul backup, e vale per l'edizione ZA.
- **Serve:** un backup di prova dell'edizione italiana con dati fittizi, e la specifica del formato consegnato con il servizio dell'art. 8.5. **Richiesta:** a CGM Italia, testo in R2. **Controllo:** motore, cifratura, apertura senza XDENT, caso fittizio comune. **Sospeso:** ottenibilità e leggibilità per l'edizione italiana.
