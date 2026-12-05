# ConfiDent (Media Lab S.p.A.) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti:** Desktop *Basic*, *Pro*, *Full* (Windows) · Cloud *ConfiDent X* (= «ConfiDent Cloud») · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune ampie, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Media Lab S.p.A., sede legale Milano, sede operativa Follo (SP), P.IVA 01228050116 |
| Edizioni | FAQ: «quattro: tre installabili localmente sui PC e una in versione Cloud» [D]. La pagina `confident/` chiama la versione cloud **«Confident X Cloud»** e scrive «PRO e FULL versione desktop e **Confident X per la versione in Cloud**» → **ConfiDent X e ConfiDent Cloud sono la stessa edizione** [D] (chiarisce la lacuna del censimento) |
| Requisiti desktop | Full: Windows 7 o successivo (consigliato 10), 2 GB RAM [D] |
| Licenza | Basic/Pro/Full una tantum (Full €1950); Cloud a canone mensile [D] |
| Fonti | `mlsw.com` **ora leggibile via browser** (2026-12-05) |

## 2. Prerequisiti
- Supporto e aggiornamenti per Basic/Pro/Full solo con **contratto di assistenza annuale** (livelli BASE: chat in-app, e-mail, aggiornamenti; UNIVERSAL: anche telefono illimitato e connessione remota); nel Cloud l'assistenza è inclusa nel canone [D].

## 3. Procedura autonoma
**Nessuna procedura di esportazione o di backup dell'archivio è pubblicamente documentata.**
Elementi documentati:
- FAQ GDPR: «database criptato»; «Per il paziente… diritto alla portabilità dei dati» [D] — riguarda il singolo interessato, senza formato né procedura.
- Fatture elettroniche XML generate dal gestionale (servizio MiaFatturaElettronica per invio/conservazione) [D].
- «Statistiche» (Full): su pazienti, fatturato, prestazioni, incassi e acquisti [D]; export [N].
- Funzione «Storicizzazione dei dati» nell'elenco funzioni [D]; significato [N].

## 4. Risultato ottenuto
[N] per tutte le categorie salvo fatture XML [D]. Desktop: il database è dichiarato **cifrato** → la copia dei file del database da parte dello studio non garantirebbe dati leggibili [I].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** per Basic/Pro/Full solo con contratto di assistenza annuale; canali: pagina contatti `mlsw.com/confident/contatti/`, chat in-app, e-mail supporto; `info@mlsw.com`, +39 0187 517775 (da censimento, snippet) [D].
- **(b) Estrazione in uscita:** nessun servizio documentato [N].
- **(c) Necessità:** **non accertata**. Mancano documentazione pubblica su export o backup e il contratto Cloud. Il database è dichiarato cifrato [D], ma non è noto se lo studio possa ottenerne da sé una copia o un export leggibile [N].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
- Cloud: dati su server cifrati UE, una copia in Francia e una in Germania [D]. Contratto SaaS, DPA e clausole di uscita non pubblici [N].
- «Il titolare dei dati è sempre e comunque il Proprietario della Licenza in tutte le versioni» [D] (dichiarazione di principio, non procedura).

## 8. Evidenze e lacune
**Fonti (browser, 2026-12-05):**
- https://mlsw.com/confident/faq/
- https://mlsw.com/confident/ (edizioni, prezzi, «Confident X Cloud»)
- https://mlsw.com/confident/confident-cloud/
- https://mlsw.com/confident/confident-full/ (requisiti, statistiche)
- https://mlsw.com/confident/miafatturaelettronica/
- https://mlsw.com/page-sitemap.xml (nessuna pagina manuale/condizioni)
- Ricerca web «ConfiDent backup/esportare»: nessun risultato pertinente.

**Verifiche necessarie:**
1. Domanda a Media Lab, distinta per desktop e ConfiDent X: «Come può lo studio esportare l'archivio completo (anagrafiche, agenda, scheda dentale, schede parodontale/ortodontica/gnatologica, piani/preventivi, fatture, pagamenti, immagini, documenti)? Il database cifrato può essere consegnato decifrato o in tracciati aperti? Con quali costi e tempi? Cosa prevede il contratto Cloud alla cessazione?».
2. Prova sulla demo desktop di 30 giorni (download pubblico) con dati fittizi: menu di stampa/esportazione, file del database.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** ConfiDent Basic/Pro/Full (desktop) e ConfiDent X (cloud), Italia · **Nessuna prova svolta.**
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

| Percorso | Natura | File e struttura | Evidenza |
|---|---|---|---|
| Fatture elettroniche (MiaFatturaElettronica) | Documenti fiscali | FatturaPA [D], struttura **S-std** (vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md)); download dei file per lo studio e campi valorizzati [N] | Pagina servizio (passo 2) |
| Database desktop | Archiviazione interna, **non** un percorso di estrazione documentato | Dichiarato **cifrato** [D]; motore, file e chiavi [N]. Possibilità per lo studio di ottenerne una copia, contenuto e leggibilità fuori da ConfiDent [N] | FAQ GDPR (passo 2) |
| «Statistiche» (Full), «Storicizzazione dei dati» | — | Export e formato [N] | Elenco funzioni (passo 2) |
| ConfiDent X (cloud) | — | Nessun percorso di estrazione documentato [N]; dati «su Server criptati all'interno dell'Unione Europea… una copia in Francia e una in Germania» [D] | FAQ (riletta dopo la consegna) |
| Conversione database (modulo M-DTBS) | Servizio del fornitore **in entrata** | Lettera con cui lo studio autorizza Media Lab a visionare il database «di un precedente gestionale» per convertirlo nel database di ConfiDent [D]. Non è un percorso di uscita da ConfiDent | `mlsw.com/documenti/` (letto dopo la consegna) |

### P3.2 Struttura interna documentata

Nessuna.

### P3.3 Contenuto per categoria

Tutte le categorie: **N**, per entrambe le edizioni. Il programma gestisce anagrafiche, ciclo di cura, schede dentale, parodontale, ortodontica e gnatologica, contabilità e immagini (**N·app**), ma nessun percorso di uscita documentato li contiene. Fatture: **S-std** solo come FatturaPA (dati del cliente e righe), non come registro completo di fatture e incassi, e con download per lo studio non documentato.

### P3.4 Collegamenti fra dati

Non documentati. La cifratura dichiarata del database desktop implica che una copia dei file, anche ottenuta, non garantirebbe dati leggibili senza chiavi o strumenti del fornitore [I].

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Demo desktop di 30 giorni (download pubblico) con dati fittizi: menu di stampa/esportazione, file prodotti, file del database e loro cifratura.
2. Risposta scritta di Media Lab: export decifrato o tracciati aperti, separatamente per desktop e ConfiDent X.

**Per dimostrare un limite effettivo:** nessuna fonte esclude categorie; servono gli elementi 1–2.

**Aggiornamento dopo la consegna (2026-12-05):** dopo l'aggiunta di `mlsw.com` all'ambiente sono state lette la FAQ, le pagine delle quattro edizioni e la pagina dei moduli scaricabili, con i PDF.
- La FAQ conferma il «database criptato» e dichiara, fra le misure GDPR, il «diritto alla portabilità dei dati» per il paziente [D], senza formato né procedura.
- Il modulo di disdetta dell'assistenza (M-DSA) dice che dopo la disdetta non si ricevono aggiornamenti né supporto, e che Media Lab fornisce i codici di accesso alla licenza «solo in caso di smarrimento o sostituzione del PC» [D]. Inferenza [I]: con la licenza perpetua il programma e il database restano sul PC dello studio anche senza assistenza; resta non documentato come se ne estraggano i dati.
- La conversione del database (M-DTBS) è un servizio **in entrata** verso ConfiDent (vedi [03_formati](../03_formati.md) §3, punto 5: specifiche di import scambiate per export).

I codici N restano.

**Fonti del passo 3:** https://mlsw.com/en/faq/, https://mlsw.com/confident/confident-basic/ (e `-pro/`, `-full/`, `-cloud/`), https://mlsw.com/documenti/ con i moduli `M-DTBS_Lettera_Visione-database.pdf`, `M-DSA_Disdetta_Servizio_Assistenza.pdf`, `M-TLUS_Rev3_Trasferimento_Licenza_d_uso_software.pdf` (letti il 2026-12-05 dopo la consegna); fonti del passo 2; ricerca web del 2026-12-05 su backup e formati di ConfiDent (nessuna fonte pertinente).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **svolta** per l'installer desktop **ConfiDent Full 9** (file ispezionato, nessun export) · **non eseguibile** per ConfiDent Cloud · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (V3, R6). Le evidenze dei passi 2 e 3 restano valide. Questa sezione aggiorna il punto «file del database e loro cifratura».

**Fonte.** Pagina `mlsw.com/confident/download-confident-link/`, menu «Scegli la versione»: Basic, Pro e Full sono link pubblici a Google Drive; Cloud punta a `demo.mlsw.com`. Scaricata la **Full** (`CONFIDENT-FULL-9.EXE`, 115 MB, sha256 `039320cf…e18c`) il 2026-12-05.

**Procedura.** L'installer è di tipo **Wise**. Non è stato eseguito: lo script [`wise_extract.py`](../verifiche/scripts/wise_extract.py) ne ha estratto 1.244 file con CRC verificato. I database sono stati letti con `mdbtools`. [Output](../verifiche/output/confident_full9_mdb.txt): solo struttura e conteggi.

**Osservato** (archivio **dimostrativo** del fornitore, versione 9; non è il backup di uno studio):

| Aspetto | Osservazione |
|---|---|
| Formato | Database **Microsoft Access (Jet 4 e Jet 3)**, leggibili con uno strumento libero **senza fornire password**. Se usino una password o la cifratura Jet non è stato determinato |
| File | `Dati\ConfiDENT.mdb` (principale: 161 tabelle, 89 con righe), `EVENTS.mdb`, `STORICO\ConfiDENT.mdb`; `Immagini\IMMAGINI.MDB` e varianti (DB separato per le immagini); `Dati\SKDENT\<data><codice paziente>.MDR` (odontogrammi disegnati, formato non riconosciuto); `Dati\DOCPAZIENTI\`; `Dati\xml\INVIATE\` ed `ELIMINATE\` (fatture elettroniche); `xml\schema.xsd` = XSD FatturaPA 1.2 |
| Tabelle principali | `PAZIENTI` (121 colonne), `AGENDA`, `DIARIO`, `ANAMNESI`, `PARODONT`, `SKEDA`, `TESTPREV`/`RIGPREV` (preventivi), `FATTURE`, `FATT_ELE`, `SPESETS` (spese TS, con `Inviato`, `DtInvio`), `PAGAME`, `MOVCONT`, `DOC_PAZ`, `NewSKDent` |
| Collegamento al paziente | **Nessun vincolo dichiarato.** Funziona per convenzione verso `PAZIENTI.Codice`, con colonne dai nomi diversi: `Cod_Paz`, `CodPaz`, `Cod_Cli`, `CodPazFor` (paziente **o fornitore**), `Cod_PazF`. L'agenda ha anche il nome copiato (`NomePaz`). Il dente compare in diario, preventivo, scheda e immagini |
| File collegati | Immagini: codice in `Immagini.Immagine` (codice paziente + progressivo), senza percorso. Odontogramma: nome file = data + codice paziente. Fattura elettronica: nome del file XML in `FATT_ELE.Progr` |
| Funzioni presenti nell'interfaccia (**N·app**) | Dal file di layout delle maschere: `UtilityBackup`, export pazienti in **vCard**, **export immagini** con scelta della cartella, export TS, generazione e invio XML, **13 export contabili** (COGE, Zucchetti, IPSOA, Profis, …), import pazienti. **Nessuna eseguita**: i file prodotti non sono stati visti |
| Dati sensibili tecnici | `PAZIENTI` contiene le credenziali dell'app paziente (`Pwd_MIODENTISTA`): un'estrazione dovrebbe escluderle |

**Conclusioni consentite.** Per la versione desktop 9, i dati dell'archivio dimostrativo stanno in file Access leggibili fuori dal programma. Le relazioni vanno però **ricostruite dai nomi delle colonne**, e immagini e odontogrammi stanno in file e database separati.

**Conclusioni non consentite:**
- che il backup di uno studio contenga gli stessi file;
- che sia senza password;
- che valga per Basic, Pro, ConfiDent X o Cloud;
- che le funzioni di export producano file completi.

**Residuo (R6):**
- installare la demo in una **macchina virtuale isolata**, inserire il caso fittizio comune, eseguire Backup, vCard ed export immagini e confrontarne i file con i `.mdb`;
- decodificare il formato `.MDR`;
- per Cloud: `demo.mlsw.com` presenta un certificato autofirmato in HTTPS e il suo nome non si risolve in HTTP. Va chiesto a Media Lab un accesso valido.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4: ispezione statica dell'installer pubblico **ConfiDent Full 9** (V3 svolta, 12 DB Access dimostrativi letti con `mdbtools`, nessun export eseguito), FAQ/moduli `mlsw.com`; **ConfiDent Basic/Pro** e **ConfiDent X (Cloud)** non ispezionati (R6). Le varianti desktop e cloud vanno tenute nettamente separate.

### A. Ottenimento dei dati

- **ConfiDent Full 9 (desktop Windows):** nessuna procedura operativa di esportazione o backup è pubblicamente documentata dal fornitore. Tuttavia:
  - con la licenza perpetua, software e archivio restano sul PC/server locale dello studio anche dopo la disdetta del contratto di assistenza (modulo M-DSA [D/I]);
  - l'ispezione statica dell'installer (V3) mostra l'organizzazione locale (`C:\CONFIDENT\Archivi\dati\`: `ConfiDENT.mdb`, `EVENTS.mdb`, `STORICO\ConfiDENT.mdb`, `SKDENT\*.MDR`, `DOCPAZIENTI\`, `xml\INVIATE\`, più `Immagini\IMMAGINI.MDB`, `IMMAGINIOLD.mdb`, `IMMAGINICF.mdb`, `STORIMG\`, `COPIE\`) e individua nel file di layout delle maschere (**N·app**) le funzioni `UtilityBackup`, `UtilityEsportaVCF`, `EsportaImg`, `UtilityExportDatiTS`, `btnGeneraXML` e 13 export contabili.
  - **Condizioni decisive ancora sconosciute:** un database dimostrativo leggibile nell'installer **non dimostra** che l'archivio reale di uno studio o l'output di `UtilityBackup` sia identico, completo e privo di password/cifratura. In particolare, la FAQ GDPR di Media Lab dichiara un «database criptato» [D], mentre i `.mdb` dimostrativi si sono aperti con `mdbtools` senza fornire password; inoltre l'installer contiene icone «sql» e «conversione archivi» che lasciano aperta la possibilità di installazioni su SQL Server anziché Access.
- **ConfiDent Basic e Pro (desktop):** installer pubblici disponibili su Google Drive ma non ispezionati; estensione della struttura di Full 9 non verificata.
- **ConfiDent X (Cloud):** nessuna procedura autonoma o servizio di estrazione documentato; contratto SaaS e DPA non pubblici; la demo `demo.mlsw.com` non era raggiungibile (certificato autofirmato / DNS, R6).

### B. Possibilità di trasferimento

- **ConfiDent Full 9 (desktop) — condizionata alla conferma che i file/backup reali dello studio siano leggibili come quelli dimostrativi (R6):**
  - *Potenzialmente trasferibili come dati strutturati* (161 tabelle utente osservate in `ConfiDENT.mdb` dimostrativo + `IMMAGINI.MDB`): anagrafiche (`PAZIENTI`, 121 colonne), agenda (`AGENDA`), anamnesi (`ANAMNESI`), diario clinico (`DIARIO`, con `Rif_Dente`), parodontale (`PARODONT`, `DIARPARO`, `PSRPARO`), ortodonzia e gnatologia (`ORTODES`, `ORTOGNAT`, `GNATDES`), schede dentali (`SKEDA`–`SKEDA4`, con `Cod_Dent`/`Cod_Sez`), preventivi/piani (`TESTPREV`, `RIGPREV` con dente, stato e data esecuzione), fatture (`FATTURE`, `FATT_ELE`), spese TS (`SPESETS`), pagamenti/scadenze (`PAGAME`), prima nota (`MOVCONT`), richiami (`RICHIAMI`), ricette (`PAZRICETTE`), metadati immagini (`IMMAGINI.MDB` con `RifDenti`, `TipoImmagine`, `Dose`), metadati documenti (`DOC_PAZ`). **Dati da escludere esplicitamente:** credenziali dell'app paziente memorizzate in `PAZIENTI` (`Pwd_MIODENTISTA`).
  - *Come documenti storici consultabili / allegati:* documenti in `DOCPAZIENTI\` (riferiti da `DOC_PAZ.Nom_File`), XML fatture in `xml\INVIATE\` (`FATT_ELE.Progr`), PDF fatture numerati per anno e file immagine associati a `IMMAGINI.MDB` (dove la colonna `Immagine` contiene un identificativo paziente+progressivo senza percorso né estensione: la mappatura sul file fisico su disco va verificata in R6).
  - *Odontogramma disegnato (limite concreto osservato):* mentre i riferimenti al dente sono presenti in forma tabellare (`SKEDA`, `RIGPREV`, `DIARIO`, `Immagini`), la rappresentazione grafica salvata risiede in file proprietari **`Dati\SKDENT\<AAAAMMGG><codice paziente>.MDR`** (formato non riconosciuto, legati a `NewSKDent`) e in coordinate `DISEGNI` (`CordX`, `CordY`, `Tipo`). Senza decodifica di `.MDR`, la componente disegnata non è trasferibile come dato strutturato.
  - *Collegamenti ricostruibili:* il DB ha **0 vincoli `FOREIGN KEY` dichiarati** (`mdb-schema`), ma le relazioni sono ricostruibili per convenzione verso `PAZIENTI.Codice` gestendo **5 nomi colonna diversi**: `Cod_Paz` (agenda, preventivi, documenti, `NewSKDent`), `CodPaz` (anamnesi, fatture, TS, immagini), `Cod_Cli` (diario, schede), `CodPazFor` (pagamenti, registro passivo: **paziente o fornitore**, richiede filtro di disambiguazione) e `Cod_PazF` (`MOVCONT`).
  - *Funzioni nel layout (vCard, export immagini, 13 export contabili, TS):* solo nomi osservati nel layout (**N·app**), mai eseguiti; i loro file non sono stati visti e comunque non sostituiscono una migrazione dell'intero archivio (vCard coprirebbe solo contatti).
  - *Condizioni perché funzioni:* (1) confermare in R6 che il database/backup reale di uno studio sia Access non cifrato (o legittimamente leggibile) e capire il significato pratico della dichiarazione «database criptato»; (2) verificare la risoluzione fisica dei file immagine e l'eventuale presenza di dati storicizzati in `STORICO\ConfiDENT.mdb` e `IMMAGINIOLD.mdb`; (3) escludere o gestire separatamente eventuali installazioni su SQL Server.
- **ConfiDent Basic / Pro (desktop):** **non verificato** (da riscontrare se condividano gli stessi `.mdb` della Full 9).
- **ConfiDent X (Cloud):** **non valutabile** per tutte le categorie [N].

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **ConfiDent Full 9 (desktop, condizionata alla leggibilità dei file reali):**
  - *Lavoro iniziale:* **alto.** Pur essendo Microsoft Access (Jet 3/4) un formato leggibile con strumenti open-source (`mdbtools`), gli ostacoli concreti osservati in V3 sono rilevanti: 161 tabelle utente prive di documentazione e senza chiavi esterne dichiarate; 5 convenzioni di colonna per la chiave paziente inclusa una chiave promiscua paziente/fornitore (`CodPazFor`); dati distribuiti su più file `.mdb` (`ConfiDENT.mdb`, `STORICO`, `EVENTS`, `IMMAGINI`, `IMMAGINIOLD`, `IMMAGINICF`) e più sottocartelle (`SKDENT`, `DOCPAZIENTI`, `xml`, `STORIMG`); formato proprietario `.MDR` per gli odontogrammi grafici; filtraggio obbligatorio di dati tecnici sensibili (`Pwd_MIODENTISTA`); incognita sulla cifratura in produzione e sull'eventuale variante SQL Server.
  - *Manutenzione:* **media** — possibili differenze di schema tra versioni storiche (tracciate da `VERDB`), edizioni (Basic/Pro/Full) e aggiornamenti nel tempo.
  - *Lavoro ricorrente per studio:* **basso-medio** una volta costruito l'importatore, condizionato alla raccolta completa di tutti i DB/cartelle (inclusi `STORICO` e `Immagini`) e alla gestione di eventuali record orfani (assenza di vincoli FK).
- **ConfiDent X (Cloud):** **non valutabile** (lavoro iniziale, manutenzione e lavoro ricorrente).

### D. Autonomia del dentista

- **Autonomia documentata:** nessuna (nessuna guida pubblica del fornitore).
- **Autonomia verificata operativamente:** **nessuna** (V3 è lettura statica dell'installer: «nessuna operazione manuale» nell'ispezione automatica **non** equivale a migrazione autonoma dello studio).
- **Autonomia plausibile dopo lo sviluppo (ancora da provare):**
  - *ConfiDent Desktop (Full 9):* **parzialmente plausibile con tutorial + caricamento guidato, ma con rischio di attrito nella raccolta file.** Tutta la complessità di lettura Access e riconciliazione delle 161 tabelle può stare sotto il cofano dell'importatore. Tuttavia, per un utente poco esperto il punto critico è **ottenere il set completo di file**: se `UtilityBackup` (da verificare in R6) produce un unico archivio leggibile contenente sia `Dati` sia `Immagini`, l'autonomia del dentista sarebbe buona (esegui backup → carica file → controlla e conferma). Se invece occorresse chiudere il programma e copiare/zippare manualmente più cartelle (`Dati`, `STORICO`, `Immagini`, `DOCPAZIENTI`, `xml`) spesso residenti su un server di rete LAN, è realistico che molti studi abbiano bisogno di supporto tecnico in fase di raccolta (o di un tool guidato di raccolta locale).
  - *ConfiDent X (Cloud):* **percorso ancora non valutabile.**

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento / leggibilità — Desktop | Verifica se i DB di uno studio reale siano cifrati/protetti da password (FAQ «database criptato») o su SQL Server; supporto solo con contratto annuo attivo | Vecchio fornitore (Media Lab) | **Condizionata** (non necessaria se i file reali sono Access in chiaro come V3; potenzialmente necessaria se cifrati senza chiave utente) |
| Raccolta file su PC/LAN — Desktop | Individuazione completa di `Dati`, `STORICO`, `Immagini` e cartelle allegati su server locale/LAN; esecuzione a programma chiuso | Assistenza del nuovo sistema o tecnico IT dello studio | **Condizionata** (dipende da cosa include realmente `UtilityBackup`, R6, e dalla configurazione LAN dello studio) |
| Controllo e anomalie — Desktop | Record orfani (0 FK dichiarate), disambiguazione `CodPazFor` (pazienti vs fornitori), gestione file `.MDR` | Assistenza del nuovo sistema | **Condizionata** ad anomalie del singolo archivio |
| Ottenimento — ConfiDent X (Cloud) | Nessun export né contratto pubblico documentato | Vecchio fornitore (Media Lab) | **Non accertata** (mancanza di documentazione ≠ obbligo) |

### F. Controlli, limiti e prove decisive

- **Controlli di completezza e correttezza:** verifica di integrità referenziale su tutte le relazioni ricostruite per convenzione (conteggio e segnalazione di record orfani su `Cod_Paz`/`CodPaz`/`Cod_Cli`/`CodPazFor`/`Cod_PazF`); controllo che fornitori in `PAGAME`/`MOVCONT` non vengano associati a pazienti; verifica dell'esclusione di `Pwd_MIODENTISTA`; quadratura tra archivio attivo e `STORICO\ConfiDENT.mdb`; verifica del numero e dell'apertura di immagini (`IMMAGINI.MDB`) e documenti (`DOCPAZIENTI`); controllo a campione di 5–10 cartelle complete (anamnesi, diario, parodontale, preventivi, fatture, TS).
- **Limiti e perdite probabili:** gli odontogrammi grafici in formato proprietario `.MDR` restano non importabili come disegno strutturato finché il formato non viene decodificato (restano però i dati tabellari per dente in `SKEDA`, `RIGPREV` e `DIARIO`).
- **Prova decisiva che può cambiare la valutazione (R6):** (1) installare `CONFIDENT-FULL-9.EXE` in una **macchina virtuale Windows isolata**, inserire il caso fittizio 6.1, eseguire `UtilityBackup`, `UtilityEsportaVCF` ed `EsportaImg`, e verificare se il backup è una copia leggibile degli `.mdb` + immagini o un formato cifrato/diverso, risolvendo la contraddizione con la FAQ «database criptato»; (2) verificare la mappatura fisica dei file immagine e il formato `.MDR`; (3) ottenere da Media Lab conferma sull'eventuale variante SQL Server e un accesso funzionante alla demo di **ConfiDent X (Cloud)**.
